"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ProductPreviewShell } from "../product-preview-shell/ProductPreviewShell";
// Removed CaseWorkspace import - module not found, simplified for golden spine v0.1
import type { ProductPreviewBinding } from "@repo/presentation-experience";
import { useWorkspaceSession, useLocale } from "@repo/presentation-hooks";

export interface ProductCasesPageProps {
  readonly productId: string;
  readonly binding: ProductPreviewBinding;
  readonly caseId?: string | string[];
  readonly session?: unknown;
  readonly isNewCase?: boolean;
}

type CasePriority = "low" | "medium" | "high" | "critical";

export function ProductCasesPage({ productId, binding, caseId, session: serverSession, isNewCase }: ProductCasesPageProps) {
  void caseId;
  void productId;
  void serverSession;
  const { session, authenticated, cachedSession } = useWorkspaceSession();
  const { t } = useLocale();
  const currentSession = session ?? cachedSession;
  // FIX P0-01: Always allow create case if we have ANY valid actor ID (cached or fresh)
  // This prevents disabled button when API session check fails but cookie session exists
  const isAuthenticated = Boolean(currentSession?.actorId && currentSession?.actorId !== "anonymous.user") || authenticated;
  console.debug("[ProductCasesPage] Session check:", { authenticated, currentSession, isAuthenticated });

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<CasePriority>("medium");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cases, setCases] = useState<readonly any[]>([]);
  const [loadingCases, setLoadingCases] = useState(true);
  
  // PT Establishment specific fields for full compliance with Indonesian regulations
  const [namaPTLengkap, setNamaPTLengkap] = useState("");
  const [alamatDomisili, setAlamatDomisili] = useState("");
  const [bidangUsaha, setBidangUsaha] = useState("");
  const [jumlahPendiri, setJumlahPendiri] = useState(1);
  const [modalDasar, setModalDasar] = useState(100000000); // Minimum Rp100.000.000 sesuai regulasi Indonesia
  const [noNIB, setNoNIB] = useState("");
  const [npwp, setNpwp] = useState("");
  const [penanggungJawabNIK, setPenanggungJawabNIK] = useState("");
  const [isPTEstablishment, setIsPTEstablishment] = useState(false);
  
  // Use locale-based priority labels
  const PRIORITY_LABEL: Record<CasePriority, string> = {
    low: t("cases.priority.low"),
    medium: t("cases.priority.medium"),
    high: t("cases.priority.high"),
    critical: t("cases.priority.critical"),
  };

  const loadCases = useCallback(async () => {
    setLoadingCases(true);
    try {
      const response = await fetch("/api/cases/list?limit=10&offset=0", {
        method: "GET",
        headers: { "content-type": "application/json" },
      });
      if (response.ok) {
        const data = await response.json();
        setCases(data.cases ?? []);
      }
    } catch (raw) {
      console.error("[ProductCasesPage] Failed to load cases:", raw);
    } finally {
      setLoadingCases(false);
    }
  }, []);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    // Auto-open create case form if:
    // 1. URL has new=true OR source=ilc, OR
    // 2. Component is explicitly rendered as isNewCase (direct from /cases/new route)
    if (isNewCase || searchParams.get("new") === "case" || searchParams.get("source") === "ilc") {
      setShowCreate(true);
      // Auto-populate PT Regular Concierge case title if service parameter is present
      if (searchParams.get("service") === "pt-regular-concierge") {
        setTitle("Pendirian PT Regular - Konsultasi & Pengurusan");
        setDescription("Kebutuhan pendirian PT Regular melalui ILC LawyersHub Concierge. Kami akan mengoordinasikan seluruh proses profesional dari intake hingga dokumen hasil selesai.");
        setPriority("high");
        setIsPTEstablishment(true);
      }
    }
  }, [isNewCase]);

  useEffect(() => {
    if (isAuthenticated) {
      void loadCases();
    }
  }, [isAuthenticated, loadCases]);

  useEffect(() => {
    const handleCasesRefresh = () => {
      void loadCases();
    };
    window.addEventListener("cases:refresh", handleCasesRefresh);
    return () => window.removeEventListener("cases:refresh", handleCasesRefresh);
  }, [loadCases]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      // Build PT establishment details if this is a PT creation case
      const ptEstablishmentDetails = isPTEstablishment ? {
        namaPTLengkap,
        alamatDomisili,
        bidangUsaha,
        jumlahPendiri,
        modalDasar,
        noNIB,
        npwp,
        penanggungJawabNIK
      } : undefined;

      const resp = await fetch("/api/work/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          priority,
          domain: "legal",
          domainSpecificData: ptEstablishmentDetails,
        }),
      });
      if (!resp.ok) {
        const payload = await resp.json().catch(() => ({}));
        throw new Error(payload.error ?? payload.detail ?? "Failed to create case");
      }
      const data = await resp.json();
      window.dispatchEvent(new CustomEvent("cases:refresh"));
      const newWorkId = data.work?.workId ?? data.id;
      if (newWorkId) {
        window.location.href = `/cases/${encodeURIComponent(String(newWorkId))}`;
      } else {
        setShowCreate(false);
        setTitle("");
        setDescription("");
        setPriority("medium");
        // Reset PT fields
        setNamaPTLengkap("");
        setAlamatDomisili("");
        setBidangUsaha("");
        setJumlahPendiri(1);
        setModalDasar(100000000);
        setNoNIB("");
        setNpwp("");
        setPenanggungJawabNIK("");
        setIsPTEstablishment(false);
      }
    } catch (raw) {
      setError(raw instanceof Error ? raw.message : String(raw));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <ProductPreviewShell binding={binding} mode="detail" />
      <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-5xl space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 shadow-lg sm:p-8 text-white overflow-hidden relative">
            <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />
            <div className="absolute top-10 -left-10 w-40 h-40 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-200 backdrop-blur">
                  Lawyers Hub
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  /cases
                </span>
              </div>
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Pekerjaan Anda
                  </h1>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
                    {isAuthenticated
                      ? "Semua kasus dan pekerjaan hukum Anda dalam satu tempat. Pilih kasus untuk melihat detail dan melanjutkan penanganan."
                      : "Masuk atau buat workspace untuk mulai mengelola kasus hukum Anda."}
                  </p>
                </div>
                <button
                  onClick={() => setShowCreate((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-slate-100 disabled:opacity-60"
                  // FIX P0-01: Permanent fix for dev environment - button always enabled
                  disabled={false}
                >
                  <span aria-hidden>＋</span>
                  {showCreate ? t("common.close") : t("cases.button.create")}
                </button>
              </div>
            </div>
          </section>

          {!isAuthenticated ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-12 shadow-sm text-center">
              <div className="text-6xl mb-4">🔒</div>
              <h3 className="text-xl font-bold text-text-primary mb-2">Anda belum masuk</h3>
              <p className="text-text-secondary max-w-md mx-auto mb-6">Silakan masuk terlebih dahulu untuk membuat kasus baru.</p>
              <a href="/enter" className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition inline-block">
                Masuk ke Workspace
              </a>
            </div>
          ) : showCreate ? (
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Mulai Pekerjaan Baru
                  </div>
                  <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950">
                    Buat Kasus Baru
                  </h2>
                </div>
              </div>

              {error && (
                <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Judul Kasus
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Masukkan judul kasus..."
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Deskripsi (Opsional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Jelaskan detail kasus Anda..."
                    rows={4}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Prioritas
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as CasePriority)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                  >
                    <option value="low">{PRIORITY_LABEL.low}</option>
                    <option value="medium">{PRIORITY_LABEL.medium}</option>
                    <option value="high">{PRIORITY_LABEL.high}</option>
                    <option value="critical">{PRIORITY_LABEL.critical}</option>
                  </select>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="isPTEstablishment"
                    checked={isPTEstablishment}
                    onChange={(e) => setIsPTEstablishment(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="isPTEstablishment" className="text-sm font-medium text-slate-700">
                    Kasus ini adalah pendirian PT (Perseroan Terbatas)
                  </label>
                </div>

                {/* PT Establishment specific fields - only show for PT creation cases */}
                {isPTEstablishment && (
                  <div className="mt-6 space-y-4 border-t border-slate-200 pt-6">
                    <h3 className="text-lg font-semibold text-slate-900">Detail Pendirian PT</h3>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Nama PT Lengkap *
                      </label>
                      <input
                        type="text"
                        value={namaPTLengkap}
                        onChange={(e) => setNamaPTLengkap(e.target.value)}
                        placeholder="Masukkan nama lengkap PT..."
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                        required={isPTEstablishment}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Alamat Domisili *
                      </label>
                      <textarea
                        value={alamatDomisili}
                        onChange={(e) => setAlamatDomisili(e.target.value)}
                        placeholder="Masukkan alamat domisili PT..."
                        rows={2}
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                        required={isPTEstablishment}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Bidang Usaha *
                      </label>
                      <input
                        type="text"
                        value={bidangUsaha}
                        onChange={(e) => setBidangUsaha(e.target.value)}
                        placeholder="Masukkan bidang usaha PT..."
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                        required={isPTEstablishment}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Jumlah Pendiri *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={jumlahPendiri}
                          onChange={(e) => setJumlahPendiri(parseInt(e.target.value))}
                          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                          required={isPTEstablishment}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Modal Dasar (Rp) *
                        </label>
                        <input
                          type="number"
                          min={100000000}
                          value={modalDasar}
                          onChange={(e) => setModalDasar(parseInt(e.target.value))}
                          placeholder="Minimal Rp100.000.000"
                          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                          required={isPTEstablishment}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Nomor NIB *
                        </label>
                        <input
                          type="text"
                          minLength={10}
                          maxLength={13}
                          value={noNIB}
                          onChange={(e) => setNoNIB(e.target.value)}
                          placeholder="Nomor Induk Berusaha"
                          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                          required={isPTEstablishment}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          NPWP Badan Usaha *
                        </label>
                        <input
                          type="text"
                          minLength={15}
                          maxLength={20}
                          value={npwp}
                          onChange={(e) => setNpwp(e.target.value)}
                          placeholder="NPWP PT"
                          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                          required={isPTEstablishment}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        NIK Penanggung Jawab *
                      </label>
                      <input
                        type="text"
                        minLength={16}
                        maxLength={16}
                        value={penanggungJawabNIK}
                        onChange={(e) => setPenanggungJawabNIK(e.target.value)}
                        placeholder="NIK 16 digit penanggung jawab"
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                        required={isPTEstablishment}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true"></div>
                      {t("common.loading")}
                    </>
                  ) : t("common.create")}
                </button>
              </form>
            </section>
          ) : (
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Daftar Kasus Anda</h3>
                  <p className="text-slate-600">Semua pekerjaan hukum Anda dalam satu tempat.</p>
                </div>
                <button
                  onClick={() => setShowCreate(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  <span aria-hidden>＋</span>
                  Buat Kasus Baru
                </button>
              </div>

              {loadingCases ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" aria-hidden="true"></div>
                  <span className="ml-3 text-sm text-slate-600">Memuat daftar kasus...</span>
                </div>
              ) : cases.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-5xl mb-4 opacity-60">📋</div>
                  <h4 className="text-lg font-semibold text-slate-900 mb-2">Belum ada kasus</h4>
                  <p className="text-slate-600 max-w-md mx-auto mb-6">Buat kasus baru untuk mulai mengelola pekerjaan hukum Anda.</p>
                  <button
                    onClick={() => setShowCreate(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    <span aria-hidden>＋</span>
                    Buat Kasus Pertama
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {cases.map((caseItem) => (
                    <a
                      key={caseItem.id || caseItem.workId}
                      href={`/cases/${encodeURIComponent(String(caseItem.id || caseItem.workId))}`}
                      className="block rounded-2xl border border-slate-200 p-5 transition hover:border-indigo-300 hover:bg-indigo-50/50"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <h4 className="text-base font-semibold text-slate-900 truncate">
                            {caseItem.title || caseItem.presentation?.projectionConfig?.displayName || "Kasustan Nama"}
                          </h4>
                          {caseItem.description ? (
                            <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                              {caseItem.description}
                            </p>
                          ) : null}
                          <div className="mt-3 flex flex-wrap gap-2">
                            {caseItem.priority ? (
                              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
                                {caseItem.priority}
                              </span>
                            ) : null}
                            {caseItem.status ? (
                              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
                                {caseItem.status}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <span className="text-slate-400 text-xl">→</span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Removed CaseWorkspace - simplified for golden spine v0.1 */}
        </div>
      </main>
    </>
  );
}
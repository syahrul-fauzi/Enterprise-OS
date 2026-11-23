import type { ProductExperience } from '@repo/presentation-entities';

export const commsme: ProductExperience = {
  identity: {
    productId: "commsme",
    name: "UMKM Business Creation, Production & Growth Ecosystem",
    description: "Ekosistem terpadu untuk pelaku UMKM Indonesia: dari ide dan desain, menuju produk, pasar, transaksi, dan pertumbuhan usaha. Termasuk legalitas, kreatif, produksi digital, konten, operasional, dan perdagangan.",
    category: "ekosistem produk, kapabilitas, dan layanan untuk kebutuhan bisnis UMKM secara menyeluruh"
  },
  audience: {
    primary: "pelaku UMKM, creative entrepreneurs, product makers, fashion & craft businesses, food & beverage, digital creators, small manufacturers, online merchants, growing businesses",
    secondary: ["asisten usaha UMKM", "konsultan UMKM lokal", "inkubator startup regional", "lembaga pembina UMKM", "penyedia jasa profesional", "mitra produksi"],
    description: "Pemilik UMKM dan pengusaha skala kecil-menengah di Indonesia yang butuh dukungan end-to-end: mulai dari validasi ide, branding & desain, produksi digital, foto produk & konten, operasional usaha, sampai penjualan dan pertumbuhan. Termasuk kebutuhan legalitas dan bisnis yang mendukung seluruh rantai nilai."
  },
  positioning: {
    valueTitle: "Ekosistem UMKM 1 Pintu — Dari Ide Sampai Produk & Pertumbuhan",
    valueDescription: "Satu permukaan untuk seluruh kebutuhan bisnis UMKM: Business Creation (pendirian usaha, legalitas), Creative & Design (branding, desain produk), Digital Production (3D printing, prototipe), Content & Media (foto produk, konten), Business Operations (sourcing, koordinasi vendor), Commerce & Growth (penjualan, analisis). Semua terhubung dengan ekosistem produk EOS yang sudah terverifikasi."
  },
  narrative: {
    summary: "COMMSME adalah pintu masuk ekosistem EOS bagi pelaku UMKM dan bisnis kreatif Indonesia. Menggabungkan seluruh kapabilitas produk EOS (SMACE, LawyersHub, Services.ID, Deal Coordinator, Ecommerce-Ops, BPD, Genesis) ke dalam alur kerja bisnis yang sederhana dan terintegrasi. Tidak membangun platform baru — menghubungkan ekosistem yang sudah ada.",
    journey: ["pilih jenis kebutuhan bisnis", "pilih domain yang sesuai (ide/desain/produksi/konten/operasional/penjualan)", "sesuaikan detail usaha", "alur kerja terhubung ke kapabilitas EOS yang sesuai", "pantau progress dan bukti transaksi", "lanjutkan ke tahap pertumbuhan berikutnya"]
  },
  navigation: {
    primaryCta: {
      label: "Mulai Kebutuhan Bisnis UMKM",
      href: "/umkm"
    },
    secondaryCta: {
      label: "Lihat Domain Ekosistem",
      href: "/umkm/ecosystem"
    },
    tertiaryCta: {
      label: "Ajukan Kebutuhan",
      href: "/products/commsme/requirements"
    }
  },
  trustSignals: {
    title: "Ekosistem Terverifikasi untuk Pelaku UMKM",
    description: "Semua kapabilitas COMMSME berasal dari produk EOS yang sudah teruji dan terverifikasi. Setiap proses dijalankan melalui Work Core EOS yang menjaga kesinambungan, authority, dan evidence end-to-end.",
    bullets: [
      "Terhubung ke ekosistem produk EOS yang sudah terverifikasi (SMACE, LawyersHub, Services.ID, dll.)",
      "Harga dan alur kerja disesuaikan skala UMKM — bukan solusi korporasi yang mahal",
      "Semua status, dokumen, dan bukti transaksi usaha tersimpan aman dengan enkripsi penuh",
      "Dukungan Bahasa Indonesia lokal untuk seluruh domain dan alur kerja",
      "Tidak membangun platform baru — menghubungkan kapabilitas yang sudah ada"
    ]
  },
  journeys: [
    {
      id: "dashboard",
      label: "Dashboard UMKM",
      description: "Ringkasan seluruh domain ekosistem UMKM + progress tiap kebutuhan bisnis"
    },
    {
      id: "business-creation",
      label: "Business Creation",
      description: "Pembentukan usaha, business model, legalitas, perencanaan, validasi ide — terhubung ke LawyersHub, Services.ID, Genesis"
    },
    {
      id: "creative-design",
      label: "Creative & Design",
      description: "Branding, graphic design, packaging, product design, 3D modeling, digital assets — terhubung ke SMACE"
    },
    {
      id: "digital-production",
      label: "Digital Production",
      description: "3D printing, prototyping, fabrication, CNC/laser services, custom production — terhubung ke provider eksternal"
    },
    {
      id: "content-media",
      label: "Content & Media",
      description: "Product photography, AI creative production, video, catalog, marketing assets — terhubung ke SMACE, ReDesign"
    },
    {
      id: "business-operations",
      label: "Business Operations",
      description: "Sourcing, service providers, production coordination, fulfillment, quality and documentation — terhubung ke Digital Operations, Deal Coordinator"
    },
    {
      id: "commerce-growth",
      label: "Commerce & Growth",
      description: "Marketplace, sales, customer acquisition, deals, business intelligence, expansion — terhubung ke Ecommerce-Ops, BPD"
    },
    {
      id: "service-marketplace",
      label: "Service Marketplace",
      description: "Discovery, quotation, provider matching, booking jasa profesional — terhubung ke Services.ID"
    }
  ],
  theme: {
    primaryColor: "#b45309",
    accentColor: "#f59e0b",
    brandName: "COMMSME — UMKM Business Creation, Production & Growth Ecosystem"
  },
  entry: {
    primaryIntent: "Ekosistem terpadu untuk kebutuhan bisnis UMKM dari ide sampai produksi dan pertumbuhan — termasuk legalitas, kreatif, produksi digital, konten, operasional, dan perdagangan",
    primaryActionLabel: "Mulai Kebutuhan Bisnis UMKM",
    discoveryMode: "topic",
    searchPlaceholder: "Cari kebutuhan bisnis UMKM Anda (cth: buat brand, desain produk, 3D printing, foto produk, daftar PT, cari vendor)",
    topics: [
      { id: "business-creation", label: "Business Creation", description: "Pendirian badan usaha, legalitas, perencanaan, validasi ide" },
      { id: "creative-design", label: "Creative & Design", description: "Branding, desain grafis, kemasan, desain produk, 3D modeling" },
      { id: "digital-production", label: "Digital Production", description: "3D printing, prototipe, CNC, laser cutting, produksi custom" },
      { id: "content-media", label: "Content & Media", description: "Foto produk, video, katalog, aset pemasaran" },
      { id: "business-operations", label: "Business Operations", description: "Sourcing, koordinasi vendor, fulfillment, dokumentasi kualitas" },
      { id: "commerce-growth", label: "Commerce & Growth", description: "Marketplace, penjualan, akuisisi pelanggan, business intelligence" },
      { id: "legal-compliance", label: "Legal & Compliance", description: "Kontrak, perizinan, konsultasi hukum, SOP HR" },
      { id: "service-marketplace", label: "Service Marketplace", description: "Temukan penyedia jasa profesional terverifikasi" }
    ]
  },
  workflow: {
    requirementTitle: "Pengajuan kebutuhan bisnis UMKM via COMMSME Ecosystem",
    requirementSummary: "Pilih salah satu domain ekosistem UMKM, isi detail spesifik usaha, lalu alur kerja otomatis menghubungkan ke kapabilitas produk EOS yang sesuai (SMACE untuk kreatif/konten, LawyersHub untuk legal, Services.ID untuk marketplace, Deal Coordinator untuk koordinasi, Ecommerce-Ops untuk penjualan, BPD untuk analisis). Semua bukti perubahan tersimpan end-to-end di Work Core EOS.",
    createHelper: "Pilih domain kebutuhan bisnis dan isi data UMKM Anda (nama usaha, jenis produk, detail kebutuhan)",
    updateHelper: "Pantau progress tiap langkah atau ubah detail kebutuhan sebelum tahap terminal",
    createLabel: "Ajukan Kebutuhan Bisnis UMKM",
    updateLabel: "Perbarui Detail Kebutuhan"
  }
};
'use client';

import { Section, SectionCard } from './section';

interface AdoptionGuideProps {
  type: 'capability' | 'procedure' | 'surface' | 'evidence' | 'gate';
}

export function AdoptionGuide({ type }: AdoptionGuideProps) {
  const guides = {
    capability: {
      title: 'Cara Menggunakan Capability',
      items: [
        { title: 'Tutorial', description: 'Panduan langkah demi langkah untuk menggunakan kemampuan ini' },
        { title: 'How-To', description: 'Contoh implementasi dan pola penggunaan yang disarankan' },
        { title: 'Reference', description: 'Dokumentasi teknis lengkap dan spesifikasi interface' },
        { title: 'Explanation', description: 'Penjelasan konseptual dan alasan desain kemampuan ini' }
      ]
    },
    procedure: {
      title: 'Cara Menggunakan Procedure',
      items: [
        { title: 'Tutorial', description: 'Panduan langkah demi langkah untuk menjalankan prosedur ini' },
        { title: 'How-To', description: 'Contoh skenario penggunaan dan parameter yang dibutuhkan' },
        { title: 'Reference', description: 'Dokumentasi teknis lengkap dan input/output yang diharapkan' },
        { title: 'Explanation', description: 'Penjelasan konseptual dan alur kerja prosedur ini' }
      ]
    },
    surface: {
      title: 'Cara Menggunakan Surface',
      items: [
        { title: 'Tutorial', description: 'Panduan langkah demi langkah untuk berinteraksi dengan surface ini' },
        { title: 'How-To', description: 'Contoh alur penggunaan dan fitur utama' },
        { title: 'Reference', description: 'Dokumentasi teknis lengkap dan komponen UI yang tersedia' },
        { title: 'Explanation', description: 'Penjelasan konseptual dan desain pengalaman pengguna' }
      ]
    },
    evidence: {
      title: 'Cara Menggunakan Evidence',
      items: [
        { title: 'Tutorial', description: 'Panduan langkah demi langkah untuk memverifikasi bukti ini' },
        { title: 'How-To', description: 'Contoh cara menginterpretasikan dan menggunakan bukti' },
        { title: 'Reference', description: 'Dokumentasi teknis lengkap dan metodologi verifikasi' },
        { title: 'Explanation', description: 'Penjelasan konseptual dan alasan bukti ini penting' }
      ]
    },
    gate: {
      title: 'Cara Menggunakan Gate',
      items: [
        { title: 'Tutorial', description: 'Panduan langkah demi langkah untuk melewati gate ini' },
        { title: 'How-To', description: 'Contoh persyaratan dan cara memenuhi kriteria gate' },
        { title: 'Reference', description: 'Dokumentasi teknis lengkap dan kriteria penilaian' },
        { title: 'Explanation', description: 'Penjelasan konseptual dan alasan gate ini ada' }
      ]
    }
  };

  const guide = guides[type];

  return (
    <Section eyebrow="Adoption" title={guide.title}>
      <SectionCard>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guide.items.map((item, index) => (
            <div key={index} className="p-4 rounded-lg border border-neutral-800 bg-neutral-900/20">
              <h4 className="font-bold text-white mb-2">{item.title}</h4>
              <p className="text-sm text-neutral-400">{item.description}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </Section>
  );
}
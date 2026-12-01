import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Copy, Check, MessageSquare } from 'lucide-react';
import {
  CASE_STUDIES,
  PLN_TARIFFS,
  formatNumber,
  formatRupiah,
} from '../data/campaignData';
import type { CalculatorSummary } from './EnergyCalculator';

interface SolarConsultationProps {
  transferredSummary: CalculatorSummary | null;
  onOpenChat: () => void;
}

interface ConsultationFormData {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  propertyType: 'Rumah Tinggal' | 'Ruko / Kantor' | 'Pabrik / Gudang';
  roofType: 'Genteng Keramik / Beton' | 'Spandek / Metal' | 'Dak Beton';
  plnPower: string;
  monthlyBill: string;
  consultationMode: 'Survei Lokasi Langsung' | 'Konsultasi Video Teknis';
  preferredDate: string;
  preferredSlot: string;
  notes: string;
}

interface SubmittedTicket {
  referenceId: string;
  data: ConsultationFormData;
  recommendedKwp: number;
  estimatedPanels: number;
  requiredRoofAreaM2: number;
  estimatedAnnualKwh: number;
}

const TIME_SLOTS = [
  '09.00 – 11.00 WIB',
  '13.00 – 15.00 WIB',
  '15.30 – 17.30 WIB',
];

function getTomorrowIsoDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 2);
  return date.toISOString().split('T')[0];
}

export function SolarConsultation({
  transferredSummary,
  onOpenChat,
}: SolarConsultationProps) {
  const [formData, setFormData] = useState<ConsultationFormData>({
    fullName: '',
    phone: '',
    email: '',
    city: '',
    propertyType: 'Rumah Tinggal',
    roofType: 'Genteng Keramik / Beton',
    plnPower: '2.200 VA',
    monthlyBill: '1350000',
    consultationMode: 'Survei Lokasi Langsung',
    preferredDate: getTomorrowIsoDate(),
    preferredSlot: TIME_SLOTS[0],
    notes: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ConsultationFormData, string>>>({});
  const [submittedTicket, setSubmittedTicket] = useState<SubmittedTicket | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (!transferredSummary) return;
    setSubmittedTicket(null);
    setFormData((prev) => ({
      ...prev,
      plnPower: transferredSummary.tariffLabel,
      monthlyBill: String(Math.round(transferredSummary.monthlyBill)),
      notes: `Simulasi kalkulator: ${transferredSummary.solarPackageLabel} (${transferredSummary.regionLabel}), target hemat ${formatRupiah(transferredSummary.monthlySavingsIdr)}/bulan.`,
    }));
  }, [transferredSummary]);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof ConsultationFormData, string>> = {};

    if (formData.fullName.trim().length < 3) {
      nextErrors.fullName = 'Masukkan nama lengkap minimal 3 karakter.';
    }

    const cleanedPhone = formData.phone.replace(/[\s-]/g, '');
    if (!/^(\+62|62|0)8[1-9][0-9]{6,10}$/.test(cleanedPhone)) {
      nextErrors.phone = 'Gunakan format WhatsApp Indonesia yang valid (contoh: 081234567890).';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Masukkan alamat email yang valid.';
    }

    if (formData.city.trim().length < 3) {
      nextErrors.city = 'Masukkan kota atau kabupaten lokasi pemasangan.';
    }

    const billNum = Number(formData.monthlyBill);
    if (!billNum || billNum < 150000) {
      nextErrors.monthlyBill = 'Masukkan perkiraan tagihan listrik bulanan minimal Rp 150.000.';
    }

    if (!formData.preferredDate) {
      nextErrors.preferredDate = 'Pilih tanggal jadwal konsultasi.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const billNum = Number(formData.monthlyBill);
    // Preliminary engineering sizing based on monthly bill (~1.550 Rp/kWh avg)
    const monthlyKwh = billNum / 1550;
    const rawKwp = Math.max(1.65, Math.min(11, (monthlyKwh * 0.65) / (4.5 * 30 * 0.78)));
    // Round to nearest 550Wp module multiple
    const estimatedPanels = Math.max(4, Math.round((rawKwp * 1000) / 550));
    const recommendedKwp = Number(((estimatedPanels * 550) / 1000).toFixed(2));
    const requiredRoofAreaM2 = Math.round(estimatedPanels * 2.65);
    const estimatedAnnualKwh = Math.round(recommendedKwp * 4.5 * 365 * 0.78);

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    setSubmittedTicket({
      referenceId: `SL-${new Date().getFullYear()}-${randomCode}`,
      data: { ...formData },
      recommendedKwp,
      estimatedPanels,
      requiredRoofAreaM2,
      estimatedAnnualKwh,
    });
    setCopiedSummary(false);
  };

  const handleCopyTicket = async () => {
    if (!submittedTicket) return;
    const text = [
      `Tiket Konsultasi SuryaLoka (${submittedTicket.referenceId})`,
      `Nama: ${submittedTicket.data.fullName}`,
      `Lokasi: ${submittedTicket.data.city} (${submittedTicket.data.propertyType})`,
      `Daya PLN: ${submittedTicket.data.plnPower} | Tagihan: ${formatRupiah(Number(submittedTicket.data.monthlyBill))}/bln`,
      `Jenis Atap: ${submittedTicket.data.roofType}`,
      `Jadwal: ${submittedTicket.data.preferredDate}, ${submittedTicket.data.preferredSlot} (${submittedTicket.data.consultationMode})`,
      `Estimasi Awal: ${submittedTicket.recommendedKwp} kWp (${submittedTicket.estimatedPanels} modul 550 Wp, luas atap ~${submittedTicket.requiredRoofAreaM2} m²)`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <section id="konsultasi" className="py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Attributable Proof Adjacent to Consultation Conversion */}
        <div className="pb-14 mb-14 border-b border-[#E2E8E5]">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#0F6B4A]">
              Bukti Penerapan Lapangan
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1916]">
              Hasil Nyata Rumah Tangga &amp; Fasilitas Usaha di Indonesia.
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {CASE_STUDIES.map((cs) => (
              <figure
                key={cs.id}
                className="p-6 sm:p-8 rounded-2xl bg-white border border-[#DCE4E0] flex flex-col justify-between"
              >
                <div>
                  <p className="font-mono tabular-nums text-sm font-semibold text-[#0F6B4A]">
                    {cs.headlineMetric}
                  </p>
                  <p className="mt-1 text-xs text-[#5E716A]">{cs.beforeAfter}</p>
                  <blockquote className="mt-4 text-sm sm:text-base text-[#1E2E28] leading-relaxed">
                    “{cs.quote}”
                  </blockquote>
                </div>

                <figcaption className="mt-6 pt-5 border-t border-[#E6EEEA]">
                  <p className="text-sm font-semibold text-[#0F1916]">{cs.name}</p>
                  <p className="mt-0.5 text-xs text-[#4A5D56]">
                    {cs.role} · {cs.location}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#5E716A]">{cs.systemSpec}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Solar Panel Expert Consultation Booking Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Explanation Column */}
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#0F6B4A]">
              05. Konsultasi Ahli Instalasi Panel Surya
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1916] leading-tight">
              Diskusikan Desain Atap &amp; Skema PLTS Bersama Insinyur Tersertifikasi.
            </h2>
            <p className="mt-4 text-base text-[#4A5D56] leading-relaxed">
              Setiap atap memiliki orientasi matahari, struktur rangka, dan pola beban siang yang
              berbeda. Dapatkan analisis bayangan (shading), rancangan jumlah modul, serta rincian
              RAB transparan tanpa biaya konsultasi awal.
            </p>

            <div className="mt-8 space-y-5 pt-6 border-t border-[#E2E8E5]">
              <div>
                <h3 className="text-sm font-semibold text-[#0F1916]">
                  01. Evaluasi Profil Tagihan &amp; Struktur Atap
                </h3>
                <p className="mt-1 text-sm text-[#4A5D56]">
                  Insinyur mengecek kecocokan kemiringan genteng/spandek, arah hadap, dan kapasitas
                  MCB eksisting.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0F1916]">
                  02. Pemodelan Produksi Energi &amp; ROI
                </h3>
                <p className="mt-1 text-sm text-[#4A5D56]">
                  Simulasi produksi kWh bulanan berbasis data iradiasi satelit kota Anda lengkap
                  dengan perbandingan On-Grid vs Hybrid.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0F1916]">
                  03. Pendampingan Instalasi &amp; Administrasi PLN
                </h3>
                <p className="mt-1 text-sm text-[#4A5D56]">
                  Pemasangan sesuai standar keselamatan PUIL, pengurusan SLO, serta garansi instalasi
                  dan performa komponen.
                </p>
              </div>
            </div>

            <div className="mt-8 p-5 rounded-xl bg-[#EEF3F0] border border-[#DCE4E0]">
              <p className="text-sm font-semibold text-[#0F1916]">
                Ingin tanya jawab cepat sebelum menjadwalkan survei?
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#4A5D56] leading-relaxed">
                Tanyakan kecocokan atap, estimasi biaya On-Grid vs Hybrid, atau tips hemat listrik
                langsung lewat asisten konsultasi interaktif.
              </p>
              <button
                type="button"
                onClick={onOpenChat}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0F1916] bg-white border border-[#CFDAD4] rounded-lg hover:border-[#0F6B4A] hover:text-[#0F6B4A] transition-colors whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                Buka Chatbot Konsultasi
              </button>
            </div>
          </div>

          {/* Right Form or Confirmation Ticket */}
          <div className="lg:col-span-7">
            {submittedTicket ? (
              <div className="rounded-2xl bg-white border border-[#BFE0CE] p-6 sm:p-8">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-6 h-6 text-[#0F6B4A] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-mono tabular-nums text-[#0F6B4A] font-semibold">
                      Referensi Konsultasi · {submittedTicket.referenceId}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold text-[#0F1916]">
                      Jadwal Konsultasi Teknis Berhasil Dicatat
                    </h3>
                    <p className="mt-2 text-sm text-[#4A5D56] leading-relaxed">
                      Terima kasih, <strong className="text-[#0F1916]">{submittedTicket.data.fullName}</strong>.
                      Tim insinyur PLTS kami akan menghubungi Anda melalui WhatsApp{' '}
                      <span className="font-mono">{submittedTicket.data.phone}</span> sebelum sesi{' '}
                      <strong>{submittedTicket.data.consultationMode}</strong> pada{' '}
                      <span className="font-mono">{submittedTicket.data.preferredDate}</span> pukul{' '}
                      <span className="font-mono">{submittedTicket.data.preferredSlot}</span>.
                    </p>
                  </div>
                </div>

                {/* Preliminary Engineering Sizing Box */}
                <div className="mt-6 p-5 rounded-xl bg-[#F7F9F8] border border-[#DCE4E0]">
                  <p className="text-xs font-semibold text-[#0F1916]">
                    Estimasi Awal Kapasitas PLTS untuk Lokasi Anda ({submittedTicket.data.city})
                  </p>
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-[#5E716A]">Rekomendasi Daya</p>
                      <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-[#0F6B4A]">
                        {formatNumber(submittedTicket.recommendedKwp, 2)} kWp
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#5E716A]">Jumlah Modul 550Wp</p>
                      <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-[#0F1916]">
                        {submittedTicket.estimatedPanels} panel
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#5E716A]">Estimasi Luas Atap</p>
                      <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-[#0F1916]">
                        ~{submittedTicket.requiredRoofAreaM2} m²
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#5E716A]">Produksi / Tahun</p>
                      <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-[#0F1916]">
                        {formatNumber(submittedTicket.estimatedAnnualKwh)} kWh
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 pt-3 border-t border-[#E2E8E5] text-xs text-[#4A5D56]">
                    Properti: {submittedTicket.data.propertyType} · Atap:{' '}
                    {submittedTicket.data.roofType} · Daya PLN: {submittedTicket.data.plnPower}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyTicket}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F6B4A] rounded-lg hover:bg-[#0B5339] transition-colors whitespace-nowrap"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        Ringkasan Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        Salin Ringkasan Jadwal
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubmittedTicket(null)}
                    className="px-5 py-2.5 text-sm font-medium text-[#0F1916] border border-[#CFDAD4] rounded-lg hover:bg-[#EEF3F0] transition-colors whitespace-nowrap"
                  >
                    Ubah atau Buat Jadwal Lain
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl bg-white border border-[#DCE4E0] p-6 sm:p-8 space-y-6"
              >
                {transferredSummary && (
                  <div className="p-4 rounded-xl bg-[#EEF6F2] border border-[#C6E2D3] text-xs sm:text-sm text-[#144B35]">
                    <strong className="font-semibold">Data Kalkulator Terhubung: </strong>
                    {transferredSummary.tariffLabel} · Tagihan{' '}
                    <span className="font-mono tabular-nums">
                      {formatRupiah(transferredSummary.monthlyBill)}
                    </span>{' '}
                    · Paket {transferredSummary.solarPackageLabel}. Anda tetap dapat menyesuaikan
                    detail di bawah ini.
                  </div>
                )}

                {/* Property & Roof Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="property-type"
                      className="block text-sm font-semibold text-[#0F1916]"
                    >
                      Tipe Bangunan
                    </label>
                    <select
                      id="property-type"
                      value={formData.propertyType}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          propertyType: e.target.value as ConsultationFormData['propertyType'],
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 text-sm text-[#0F1916] focus:border-[#0F6B4A] focus:outline-none"
                    >
                      <option value="Rumah Tinggal">Rumah Tinggal</option>
                      <option value="Ruko / Kantor">Ruko / Kantor</option>
                      <option value="Pabrik / Gudang">Pabrik / Gudang</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="roof-type"
                      className="block text-sm font-semibold text-[#0F1916]"
                    >
                      Material Atap Eksisting
                    </label>
                    <select
                      id="roof-type"
                      value={formData.roofType}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          roofType: e.target.value as ConsultationFormData['roofType'],
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 text-sm text-[#0F1916] focus:border-[#0F6B4A] focus:outline-none"
                    >
                      <option value="Genteng Keramik / Beton">Genteng Keramik / Beton</option>
                      <option value="Spandek / Metal">Spandek / Metal</option>
                      <option value="Dak Beton">Dak Beton</option>
                    </select>
                  </div>
                </div>

                {/* PLN Power & Monthly Bill */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="consult-pln-power"
                      className="block text-sm font-semibold text-[#0F1916]"
                    >
                      Kapasitas Daya PLN
                    </label>
                    <select
                      id="consult-pln-power"
                      value={formData.plnPower}
                      onChange={(e) => setFormData({ ...formData, plnPower: e.target.value })}
                      className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 text-sm text-[#0F1916] focus:border-[#0F6B4A] focus:outline-none"
                    >
                      {PLN_TARIFFS.map((t) => (
                        <option key={t.id} value={t.label}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="consult-bill"
                      className="block text-sm font-semibold text-[#0F1916]"
                    >
                      Rata-Rata Tagihan / Bulan (Rp)
                    </label>
                    <input
                      id="consult-bill"
                      type="number"
                      min={150000}
                      step={50000}
                      value={formData.monthlyBill}
                      onChange={(e) => {
                        setFormData({ ...formData, monthlyBill: e.target.value });
                        if (errors.monthlyBill) setErrors({ ...errors, monthlyBill: undefined });
                      }}
                      className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 font-mono tabular-nums text-sm text-[#0F1916] focus:border-[#0F6B4A] focus:outline-none"
                    />
                    {errors.monthlyBill && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.monthlyBill}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Personal & Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[#E6EEEA]">
                  <div>
                    <label
                      htmlFor="consult-name"
                      className="block text-sm font-semibold text-[#0F1916]"
                    >
                      Nama Lengkap
                    </label>
                    <input
                      id="consult-name"
                      type="text"
                      placeholder="Contoh: Budi Santoso"
                      value={formData.fullName}
                      onChange={(e) => {
                        setFormData({ ...formData, fullName: e.target.value });
                        if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                      }}
                      className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 text-sm text-[#0F1916] placeholder:text-[#869990] focus:border-[#0F6B4A] focus:outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="consult-city"
                      className="block text-sm font-semibold text-[#0F1916]"
                    >
                      Kota / Kabupaten Pemasangan
                    </label>
                    <input
                      id="consult-city"
                      type="text"
                      placeholder="Contoh: Bandung, Surabaya, Bekasi"
                      value={formData.city}
                      onChange={(e) => {
                        setFormData({ ...formData, city: e.target.value });
                        if (errors.city) setErrors({ ...errors, city: undefined });
                      }}
                      className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 text-sm text-[#0F1916] placeholder:text-[#869990] focus:border-[#0F6B4A] focus:outline-none"
                    />
                    {errors.city && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.city}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="consult-phone"
                      className="block text-sm font-semibold text-[#0F1916]"
                    >
                      Nomor WhatsApp Aktif
                    </label>
                    <input
                      id="consult-phone"
                      type="tel"
                      placeholder="081234567890"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (errors.phone) setErrors({ ...errors, phone: undefined });
                      }}
                      className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 font-mono text-sm text-[#0F1916] placeholder:text-[#869990] focus:border-[#0F6B4A] focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="consult-email"
                      className="block text-sm font-semibold text-[#0F1916]"
                    >
                      Alamat Email
                    </label>
                    <input
                      id="consult-email"
                      type="email"
                      placeholder="nama@domain.com"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                      }}
                      className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 text-sm text-[#0F1916] placeholder:text-[#869990] focus:border-[#0F6B4A] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Mode & Schedule */}
                <div className="pt-2 border-t border-[#E6EEEA] space-y-4">
                  <div>
                    <span className="block text-sm font-semibold text-[#0F1916]">
                      Metode Konsultasi Pilihan
                    </span>
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(
                        [
                          'Survei Lokasi Langsung',
                          'Konsultasi Video Teknis',
                        ] as const
                      ).map((mode) => {
                        const active = formData.consultationMode === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, consultationMode: mode })
                            }
                            className={`px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                              active
                                ? 'bg-[#0F1916] border-[#0F1916] text-white'
                                : 'bg-[#F7F9F8] border-[#DCE4E0] text-[#0F1916] hover:border-[#0F6B4A]'
                            }`}
                          >
                            {mode}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="consult-date"
                        className="block text-sm font-semibold text-[#0F1916]"
                      >
                        Tanggal Pilihan
                      </label>
                      <input
                        id="consult-date"
                        type="date"
                        min={getTomorrowIsoDate()}
                        value={formData.preferredDate}
                        onChange={(e) => {
                          setFormData({ ...formData, preferredDate: e.target.value });
                          if (errors.preferredDate) {
                            setErrors({ ...errors, preferredDate: undefined });
                          }
                        }}
                        className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 font-mono text-sm text-[#0F1916] focus:border-[#0F6B4A] focus:outline-none"
                      />
                      {errors.preferredDate && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.preferredDate}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="consult-slot"
                        className="block text-sm font-semibold text-[#0F1916]"
                      >
                        Slot Waktu
                      </label>
                      <select
                        id="consult-slot"
                        value={formData.preferredSlot}
                        onChange={(e) =>
                          setFormData({ ...formData, preferredSlot: e.target.value })
                        }
                        className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 font-mono text-sm text-[#0F1916] focus:border-[#0F6B4A] focus:outline-none"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="consult-notes"
                      className="block text-sm font-semibold text-[#0F1916]"
                    >
                      Catatan Tambahan (Opsional)
                    </label>
                    <textarea
                      id="consult-notes"
                      rows={3}
                      placeholder="Contoh: Rencana tambah pengisi daya mobil listrik (EV charger) atau butuh cadangan baterai."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 text-sm text-[#0F1916] placeholder:text-[#869990] focus:border-[#0F6B4A] focus:outline-none resize-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#0F6B4A] rounded-lg hover:bg-[#0B5339] transition-colors duration-150"
                  >
                    Jadwalkan Konsultasi Panel Surya Gratis
                  </button>
                  <p className="mt-2.5 text-xs text-center text-[#5E716A]">
                    Estimasi kapasitas panel &amp; luas atap ditampilkan segera setelah pengiriman.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

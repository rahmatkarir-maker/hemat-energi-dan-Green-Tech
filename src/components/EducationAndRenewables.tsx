import { useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import {
  ENERGY_HABITS,
  RENEWABLE_SOURCES,
  formatRupiah,
  formatNumber,
} from '../data/campaignData';
import { SafeImage } from './SafeImage';

const COMPARISON_ROWS = [
  {
    parameter: 'Sumber Energi Utama',
    solar: 'Radiasi matahari langsung (4,3–5,2 kWh/m²/hari)',
    wind: 'Kecepatan angin pesisir & bukit (5–8 m/detik)',
  },
  {
    parameter: 'Waktu Produksi Optimal',
    solar: 'Siang hari pukul 08.30 – 16.00 WIB',
    wind: '24 jam, sering meningkat pada sore & malam hari',
  },
  {
    parameter: 'Kecocokan Skala Rumah',
    solar: 'Sangat ideal di atap rumah kota maupun pinggiran',
    wind: 'Cocok untuk lahan terbuka pesisir, bukit, atau hybrid',
  },
  {
    parameter: 'Kebutuhan Perawatan',
    solar: 'Rendah (tanpa bagian bergerak, cuci panel 2–3x/tahun)',
    wind: 'Berkala (inspeksi bantalan rotor & bilah tahunan)',
  },
  {
    parameter: 'Estimasi Usia Sistem',
    solar: '25 – 30 tahun (inverter 10–12 tahun)',
    wind: '20 – 25 tahun dengan servis rutin',
  },
];

export function EducationAndRenewables() {
  const [checkedHabits, setCheckedHabits] = useState<string[]>([
    'ac-25c',
    'led-conversion',
  ]);
  const [expandedHabitId, setExpandedHabitId] = useState<string>('ac-25c');
  const [activeRenewableTab, setActiveRenewableTab] = useState<'all' | 'solar' | 'wind'>('all');

  const toggleHabit = (id: string) => {
    setCheckedHabits((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const totalKwhSaved = ENERGY_HABITS.filter((h) => checkedHabits.includes(h.id)).reduce(
    (sum, item) => sum + item.monthlyKwhSaved,
    0,
  );
  const maxPossibleKwh = ENERGY_HABITS.reduce((sum, item) => sum + item.monthlyKwhSaved, 0);
  const estimatedMonthlyRupiah = totalKwhSaved * 1444.7;
  const estimatedAnnualCo2 = totalKwhSaved * 12 * 0.85;
  const progressPercent = Math.round((totalKwhSaved / maxPossibleKwh) * 100);

  const visibleRenewables =
    activeRenewableTab === 'all'
      ? RENEWABLE_SOURCES
      : RENEWABLE_SOURCES.filter((src) => src.id === activeRenewableTab);

  return (
    <>
      {/* SECTION 1: EDUKASI MENGURANGI KONSUMSI LISTRIK */}
      <section id="edukasi" className="py-16 lg:py-24 border-b border-[#E2E8E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Sticky Editorial Intro + Live Habit Audit Summary */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <p className="text-sm font-medium text-[#0F6B4A]">
                01. Edukasi Efisiensi Rumah Tangga
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1916] leading-tight">
                Lima Kebiasaan Praktis untuk Menekan Konsumsi Listrik.
              </h2>
              <p className="mt-4 text-base text-[#4A5D56] leading-relaxed">
                Energi termurah adalah energi yang tidak terbuang. Centang kebiasaan yang ingin
                Anda terapkan di rumah untuk melihat perkiraan pengurangan kWh dan tagihan setiap
                bulan.
              </p>

              {/* Interactive Habit Savings Readout */}
              <div className="mt-8 p-6 rounded-xl bg-white border border-[#DCE4E0]">
                <div className="flex items-center justify-between text-xs text-[#4A5D56]">
                  <span>
                    Audit Kebiasaan Aktif · {checkedHabits.length} dari {ENERGY_HABITS.length}{' '}
                    langkah
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-[#0F6B4A]">
                    {progressPercent}%
                  </span>
                </div>

                <div
                  className="mt-3 h-2 w-full rounded-full bg-[#E6EEEA] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Persentase potensi penghematan kebiasaan rumah tangga"
                >
                  <div
                    className="h-full bg-[#0F6B4A] transition-transform duration-200 origin-left"
                    style={{ transform: `scaleX(${Math.max(progressPercent / 100, 0.02)})` }}
                  />
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 pt-5 border-t border-[#E6EEEA]">
                  <div>
                    <p className="text-xs text-[#4A5D56]">Estimasi Hemat / Bulan</p>
                    <p className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-semibold text-[#0F1916]">
                      {formatRupiah(estimatedMonthlyRupiah)}
                    </p>
                    <p className="mt-0.5 font-mono tabular-nums text-xs text-[#0F6B4A]">
                      {formatNumber(totalKwhSaved)} kWh berkurang
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#4A5D56]">Reduksi Emisi / Tahun</p>
                    <p className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-semibold text-[#0F1916]">
                      {formatNumber(estimatedAnnualCo2, 0)} kg
                    </p>
                    <p className="mt-0.5 text-xs text-[#4A5D56]">
                      Karbon dioksida (CO₂) dicegah
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs text-[#5E716A]">
                  Basis acuan tarif non-subsidi 1.300–2.200 VA (Rp 1.444,70/kWh).
                </p>
              </div>
            </div>

            {/* Interactive Actionable Habit List */}
            <div className="lg:col-span-7 divide-y divide-[#E2E8E5] border-y border-[#E2E8E5]">
              {ENERGY_HABITS.map((habit) => {
                const isChecked = checkedHabits.includes(habit.id);
                const isExpanded = expandedHabitId === habit.id;

                return (
                  <div key={habit.id} className="py-5 sm:py-6">
                    <div className="flex items-start gap-4">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isChecked}
                        aria-label={`Tandai kebiasaan ${habit.title}`}
                        onClick={() => toggleHabit(habit.id)}
                        className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors duration-150 ${
                          isChecked
                            ? 'bg-[#0F6B4A] border-[#0F6B4A] text-white'
                            : 'bg-white border-[#B9C7C0] text-transparent hover:border-[#0F6B4A]'
                        }`}
                      >
                        <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs text-[#4A5D56]">
                            <span>{habit.category}</span>
                            <span className="mx-2" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono tabular-nums font-medium text-[#0F6B4A]">
                              Hemat ~{habit.monthlyKwhSaved} kWh/bulan
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedHabitId(isExpanded ? '' : habit.id)
                            }
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#4A5D56] hover:text-[#0F1916] py-1 px-2 -mr-2 rounded transition-colors whitespace-nowrap shrink-0"
                          >
                            {isExpanded ? 'Tutup panduan' : 'Lihat cara penerapan'}
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>

                        <h3 className="mt-1.5 font-display text-lg sm:text-xl font-semibold text-[#0F1916]">
                          <span className="font-mono text-[#0F6B4A] mr-2">{habit.number}</span>
                          {habit.title}
                        </h3>

                        <p className="mt-2 text-sm sm:text-base text-[#4A5D56] leading-relaxed">
                          {habit.summary}
                        </p>

                        {isExpanded && (
                          <div className="mt-4 p-4 rounded-lg bg-[#EEF3F0] text-sm text-[#1E2E28] space-y-2">
                            <p>
                              <strong className="font-semibold text-[#0F1916]">
                                Langkah penerapan:{' '}
                              </strong>
                              {habit.actionStep}
                            </p>
                            <p className="text-xs text-[#3C5249]">
                              <strong className="font-semibold text-[#0F6B4A]">
                                Dampak terukur:{' '}
                              </strong>
                              {habit.impactDetail}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: MANFAAT ENERGI TERBARUKAN (SURYA & ANGIN) */}
      <section id="energi-bersih" className="py-16 lg:py-24 bg-white border-b border-[#E2E8E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#0F6B4A]">
                02. Manfaat Energi Terbarukan
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1916] leading-tight">
                Panel Surya &amp; Tenaga Angin sebagai Pilar Kemandirian Energi.
              </h2>
              <p className="mt-4 text-base text-[#4A5D56] leading-relaxed">
                Indonesia memiliki kombinasi radiasi matahari tropis dan koridor angin pesisir yang
                saling melengkapi sepanjang musim kemarau maupun penghujan.
              </p>
            </div>

            {/* Functional Interactive Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter sumber energi terbarukan"
              className="inline-flex items-center p-1 bg-[#EEF3F0] rounded-lg self-start md:self-auto shrink-0"
            >
              {(
                [
                  { id: 'all', label: 'Bandingkan Keduanya' },
                  { id: 'solar', label: 'Panel Surya' },
                  { id: 'wind', label: 'Tenaga Angin' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeRenewableTab === tab.id}
                  onClick={() => setActiveRenewableTab(tab.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    activeRenewableTab === tab.id
                      ? 'bg-white text-[#0F1916] shadow-xs'
                      : 'text-[#4A5D56] hover:text-[#0F1916]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Editorial Renewable Cards */}
          <div
            className={`mt-10 grid grid-cols-1 gap-8 ${
              visibleRenewables.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-1 max-w-4xl'
            }`}
          >
            {visibleRenewables.map((source) => (
              <article
                key={source.id}
                className="flex flex-col rounded-2xl border border-[#DCE4E0] bg-[#F7F9F8] overflow-hidden"
              >
                <div className="aspect-[4/3] max-h-[320px] w-full overflow-hidden bg-[#E5ECE8]">
                  <SafeImage
                    src={source.image}
                    alt={source.imageAlt}
                    fallbackTitle={source.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#4A5D56]">{source.subtitle}</p>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#0F1916]">
                      {source.name}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-[#4A5D56] leading-relaxed">
                      {source.overview}
                    </p>

                    {/* Quantitative Specs Strip */}
                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-[#DCE4E0]">
                      <div>
                        <p className="text-xs text-[#5E716A]">Potensi Indonesia</p>
                        <p className="mt-1 font-mono tabular-nums text-sm font-semibold text-[#0F1916]">
                          {source.indonesiaPotential}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#5E716A]">Karakter Produksi</p>
                        <p className="mt-1 font-mono tabular-nums text-sm font-semibold text-[#0F1916]">
                          {source.avgCapacityFactor}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#5E716A]">Reduksi Emisi</p>
                        <p className="mt-1 font-mono tabular-nums text-sm font-semibold text-[#0F6B4A]">
                          {source.co2Reduction}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-6 space-y-4">
                      {source.keyBenefits.map((benefit) => (
                        <li key={benefit.label}>
                          <p className="text-sm font-semibold text-[#0F1916]">{benefit.label}</p>
                          <p className="mt-1 text-sm text-[#4A5D56] leading-relaxed">
                            {benefit.detail}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#DCE4E0] text-xs sm:text-sm text-[#354840]">
                    <span className="font-semibold text-[#0F1916]">Penerapan paling efektif: </span>
                    {source.bestUseCase}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Clean Comparison Matrix */}
          <div className="mt-12 rounded-xl border border-[#DCE4E0] overflow-hidden">
            <div className="px-6 py-4 bg-[#F7F9F8] border-b border-[#DCE4E0]">
              <h3 className="font-display text-lg font-semibold text-[#0F1916]">
                Ringkasan Perbandingan Teknis Surya vs. Angin
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#DCE4E0] bg-white text-xs text-[#5E716A]">
                    <th className="py-3.5 px-6 font-semibold">Parameter Evaluasi</th>
                    <th className="py-3.5 px-6 font-semibold text-[#0F1916]">
                      Panel Surya (PLTS Atap)
                    </th>
                    <th className="py-3.5 px-6 font-semibold text-[#0F1916]">
                      Tenaga Angin (PLTB / Mikro)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EEEA] bg-white">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.parameter}>
                      <td className="py-4 px-6 font-medium text-[#0F1916] whitespace-nowrap">
                        {row.parameter}
                      </td>
                      <td className="py-4 px-6 text-[#4A5D56]">{row.solar}</td>
                      <td className="py-4 px-6 text-[#4A5D56]">{row.wind}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

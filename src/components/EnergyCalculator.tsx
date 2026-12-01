import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  PLN_TARIFFS,
  SOLAR_PACKAGES,
  SOLAR_REGIONS,
  SolarPackage,
  formatNumber,
  formatRupiah,
} from '../data/campaignData';

export interface CalculatorState {
  tariffId: string;
  monthlyBill: number;
  ledCount: number;
  useSmartControl: boolean;
  acUnits: number;
  solarPackageId: SolarPackage['id'];
  regionId: string;
}

export interface CalculatorSummary {
  tariffLabel: string;
  monthlyBill: number;
  monthlySavingsIdr: number;
  monthlyKwhSaved: number;
  annualSavingsIdr: number;
  fiveYearSavingsIdr: number;
  annualCo2Kg: number;
  solarPackageLabel: string;
  solarKwp: number;
  regionLabel: string;
  paybackYears: number | null;
}

interface EnergyCalculatorProps {
  state: CalculatorState;
  onChange: (next: CalculatorState) => void;
  onReset: () => void;
  onTransferToConsultation: (summary: CalculatorSummary) => void;
  appliedNotice: string | null;
}

export function EnergyCalculator({
  state,
  onChange,
  onReset,
  onTransferToConsultation,
  appliedNotice,
}: EnergyCalculatorProps) {
  const tariff = PLN_TARIFFS.find((t) => t.id === state.tariffId) ?? PLN_TARIFFS[2];
  const region = SOLAR_REGIONS.find((r) => r.id === state.regionId) ?? SOLAR_REGIONS[0];
  const solarPkg =
    SOLAR_PACKAGES.find((p) => p.id === state.solarPackageId) ?? SOLAR_PACKAGES[2];

  // Current estimated monthly kWh usage
  const currentMonthlyKwh = state.monthlyBill / tariff.ratePerKwh;

  // 1. LED conversion savings: replacing incandescent/CFL (~35W avg delta) x 5.5 hrs/day x 30 days
  const ledMonthlyKwh = state.ledCount * 0.035 * 5.5 * 30;

  // 2. Smart AC & Standby plug optimization: ~18% on AC share + 18 kWh standby elimination
  const smartMonthlyKwh = state.useSmartControl
    ? state.acUnits * 34 + 18
    : 0;

  // 3. Rooftop Solar generation: kWp * Peak Sun Hours * 30 days * 0.78 performance ratio (inverter + temp loss)
  const rawSolarMonthlyKwh = solarPkg.kwp * region.peakSunHours * 30 * 0.78;

  // Self-consumption + bill offset capped realistically at 88% of remaining grid load
  const efficiencyKwh = Math.min(ledMonthlyKwh + smartMonthlyKwh, currentMonthlyKwh * 0.45);
  const remainingLoadAfterEfficiency = Math.max(currentMonthlyKwh - efficiencyKwh, 0);
  const effectiveSolarKwh = Math.min(
    rawSolarMonthlyKwh,
    remainingLoadAfterEfficiency * 0.88,
  );

  const totalMonthlyKwhSaved = efficiencyKwh + effectiveSolarKwh;
  const totalMonthlySavingsIdr = Math.min(
    totalMonthlyKwhSaved * tariff.ratePerKwh,
    state.monthlyBill * 0.88,
  );
  const newEstimatedBillIdr = Math.max(state.monthlyBill - totalMonthlySavingsIdr, 0);
  const annualSavingsIdr = totalMonthlySavingsIdr * 12;

  // 5-year projection factoring conservative 3.5% annual electricity tariff inflation
  const yearlyProjections = [1, 2, 3, 4, 5].map((year) => {
    let cumulative = 0;
    for (let y = 0; y < year; y++) {
      cumulative += annualSavingsIdr * Math.pow(1.035, y);
    }
    return { year, cumulative };
  });
  const fiveYearSavingsIdr = yearlyProjections[4].cumulative;

  // Carbon impact: Indonesia grid emission factor ~0.85 kg CO2 / kWh; 1 mature tree absorbs ~21 kg CO2/year
  const annualCo2Kg = totalMonthlyKwhSaved * 12 * 0.85;
  const equivalentTrees = Math.max(Math.round(annualCo2Kg / 21), 0);

  // Investment & ROI estimation
  const efficiencyCapex =
    state.ledCount * 54000 + (state.useSmartControl ? 425000 + state.acUnits * 360000 : 0);
  const totalCapex = solarPkg.estimatedCapexIdr + efficiencyCapex;
  const paybackYears =
    totalCapex > 0 && annualSavingsIdr > 0
      ? Number((totalCapex / annualSavingsIdr).toFixed(1))
      : null;

  const savingShareEfficiency =
    totalMonthlyKwhSaved > 0 ? Math.round((efficiencyKwh / totalMonthlyKwhSaved) * 100) : 0;
  const savingShareSolar =
    totalMonthlyKwhSaved > 0 ? 100 - savingShareEfficiency : 0;

  const summaryPayload: CalculatorSummary = {
    tariffLabel: tariff.label,
    monthlyBill: state.monthlyBill,
    monthlySavingsIdr: totalMonthlySavingsIdr,
    monthlyKwhSaved: totalMonthlyKwhSaved,
    annualSavingsIdr,
    fiveYearSavingsIdr,
    annualCo2Kg,
    solarPackageLabel: solarPkg.label,
    solarKwp: solarPkg.kwp,
    regionLabel: region.label,
    paybackYears,
  };

  return (
    <section id="kalkulator" className="py-16 lg:py-24 bg-white border-b border-[#E2E8E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#0F6B4A]">
              04. Kalkulator Penghematan Energi
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1916] leading-tight">
              Simulasikan Penghematan Tagihan Listrik &amp; Investasi PLTS Anda.
            </h2>
            <p className="mt-4 text-base text-[#4A5D56] leading-relaxed">
              Sesuaikan golongan daya PLN, jumlah lampu LED, kontrol AC pintar, serta kapasitas
              panel surya untuk melihat proyeksi penghematan 5 tahun dan pengurangan emisi CO₂.
            </p>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#4A5D56] border border-[#DCE4E0] rounded-lg hover:text-[#0F1916] hover:bg-[#F7F9F8] transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Atur Ulang Simulasi
          </button>
        </div>

        {appliedNotice && (
          <div
            role="status"
            className="mt-6 px-4 py-3 rounded-lg bg-[#EAF4EF] border border-[#BFE0CE] text-sm text-[#0F4F36] font-medium"
          >
            {appliedNotice}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* LEFT: Interactive Input Controls */}
          <div className="lg:col-span-6 rounded-2xl bg-[#F7F9F8] border border-[#DCE4E0] p-6 sm:p-8 flex flex-col justify-between gap-7">
            <div className="space-y-6">
              {/* Golongan Daya PLN */}
              <div>
                <label className="block text-sm font-semibold text-[#0F1916]">
                  Golongan Daya Listrik PLN
                </label>
                <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PLN_TARIFFS.map((item) => {
                    const active = state.tariffId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...state,
                            tariffId: item.id,
                            monthlyBill: item.defaultBill,
                          })
                        }
                        className={`px-3 py-2.5 text-left rounded-lg border text-xs sm:text-sm transition-colors duration-150 ${
                          active
                            ? 'bg-[#0F6B4A] border-[#0F6B4A] text-white font-semibold'
                            : 'bg-white border-[#DCE4E0] text-[#0F1916] hover:border-[#0F6B4A]'
                        }`}
                      >
                        <span className="block whitespace-nowrap truncate">{item.label}</span>
                        <span
                          className={`block mt-0.5 font-mono tabular-nums text-[11px] ${
                            active ? 'text-[#D6EFE4]' : 'text-[#5E716A]'
                          }`}
                        >
                          Rp {formatNumber(item.ratePerKwh, 0)}/kWh
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tagihan Listrik Bulanan */}
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <label
                    htmlFor="monthly-bill-slider"
                    className="text-sm font-semibold text-[#0F1916]"
                  >
                    Tagihan Listrik Bulanan Saat Ini
                  </label>
                  <span className="font-mono tabular-nums text-lg font-semibold text-[#0F6B4A]">
                    {formatRupiah(state.monthlyBill)}
                  </span>
                </div>
                <input
                  id="monthly-bill-slider"
                  type="range"
                  min={300000}
                  max={8000000}
                  step={50000}
                  value={state.monthlyBill}
                  onChange={(e) =>
                    onChange({ ...state, monthlyBill: Number(e.target.value) })
                  }
                  className="eco-range mt-3"
                />
                <div className="mt-1.5 flex justify-between text-xs font-mono tabular-nums text-[#5E716A]">
                  <span>Rp 300 rb</span>
                  <span>~{formatNumber(currentMonthlyKwh, 0)} kWh/bulan</span>
                  <span>Rp 8 jt</span>
                </div>
              </div>

              {/* Penggantian Lampu LED */}
              <div className="pt-5 border-t border-[#E2E8E5]">
                <div className="flex items-baseline justify-between gap-4">
                  <label
                    htmlFor="led-count-slider"
                    className="text-sm font-semibold text-[#0F1916]"
                  >
                    Jumlah Lampu Diganti ke LED 9W
                  </label>
                  <span className="font-mono tabular-nums text-base font-semibold text-[#0F1916]">
                    {state.ledCount} lampu
                  </span>
                </div>
                <input
                  id="led-count-slider"
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={state.ledCount}
                  onChange={(e) =>
                    onChange({ ...state, ledCount: Number(e.target.value) })
                  }
                  className="eco-range mt-3"
                />
                <p className="mt-1.5 text-xs text-[#5E716A]">
                  Asumsi rata-rata nyala 5,5 jam/hari menggantikan lampu pijar/CFL lama.
                </p>
              </div>

              {/* Smart Home AC & Standby Plug */}
              <div className="pt-5 border-t border-[#E2E8E5]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#0F1916]">
                      Kontrol AC Pintar &amp; Smart Plug Siaga
                    </p>
                    <p className="text-xs text-[#5E716A] mt-0.5">
                      Otomatisasi suhu 25°C dan pemutus daya siaga malam hari
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={state.useSmartControl}
                    aria-label="Aktifkan kontrol AC pintar dan smart plug"
                    onClick={() =>
                      onChange({ ...state, useSmartControl: !state.useSmartControl })
                    }
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150 ${
                      state.useSmartControl ? 'bg-[#0F6B4A]' : 'bg-[#C4D0CA]'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-150 ${
                        state.useSmartControl ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {state.useSmartControl && (
                  <div className="mt-4 flex items-center justify-between gap-4 bg-white px-4 py-3 rounded-lg border border-[#DCE4E0]">
                    <span className="text-xs sm:text-sm text-[#4A5D56]">
                      Jumlah unit AC yang diotomasi
                    </span>
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Kurangi jumlah unit AC"
                        onClick={() =>
                          onChange({ ...state, acUnits: Math.max(1, state.acUnits - 1) })
                        }
                        className="w-8 h-8 rounded-md border border-[#DCE4E0] text-[#0F1916] font-semibold hover:bg-[#EEF3F0]"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-mono tabular-nums text-sm font-semibold text-[#0F1916]">
                        {state.acUnits}
                      </span>
                      <button
                        type="button"
                        aria-label="Tambah jumlah unit AC"
                        onClick={() =>
                          onChange({ ...state, acUnits: Math.min(6, state.acUnits + 1) })
                        }
                        className="w-8 h-8 rounded-md border border-[#DCE4E0] text-[#0F1916] font-semibold hover:bg-[#EEF3F0]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Pilihan Paket Panel Surya & Wilayah */}
              <div className="pt-5 border-t border-[#E2E8E5] space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#0F1916]">
                    Opsi Instalasi Panel Surya Atap (PLTS)
                  </label>
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SOLAR_PACKAGES.map((pkg) => {
                      const active = state.solarPackageId === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() =>
                            onChange({ ...state, solarPackageId: pkg.id })
                          }
                          className={`p-3 text-left rounded-lg border transition-colors duration-150 ${
                            active
                              ? 'bg-[#0F1916] border-[#0F1916] text-white'
                              : 'bg-white border-[#DCE4E0] text-[#0F1916] hover:border-[#0F6B4A]'
                          }`}
                        >
                          <span className="block text-xs sm:text-sm font-semibold">
                            {pkg.label}
                          </span>
                          <span
                            className={`block mt-0.5 text-xs ${
                              active ? 'text-[#B5C6BE]' : 'text-[#5E716A]'
                            }`}
                          >
                            {pkg.kwp > 0
                              ? `${pkg.systemType} · ~${pkg.roofAreaM2} m²`
                              : pkg.systemType}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="solar-region-select"
                    className="block text-sm font-semibold text-[#0F1916]"
                  >
                    Wilayah Radiasi Matahari
                  </label>
                  <select
                    id="solar-region-select"
                    value={state.regionId}
                    onChange={(e) => onChange({ ...state, regionId: e.target.value })}
                    className="mt-2 w-full rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2.5 text-sm text-[#0F1916] focus:border-[#0F6B4A] focus:outline-none"
                  >
                    {SOLAR_REGIONS.map((reg) => (
                      <option key={reg.id} value={reg.id}>
                        {reg.label} (Rata-rata {formatNumber(reg.peakSunHours, 1)} jam puncak/hari)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Live High-Contrast Results Panel */}
          <div className="lg:col-span-6 rounded-2xl bg-[#0F1916] text-white p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A3B8AE]">
                <span>Hasil Simulasi Real-Time · {tariff.label}</span>
                <span>{region.label}</span>
              </div>

              <div className="mt-5 pb-6 border-b border-white/12">
                <p className="text-sm text-[#BDD0C7]">Estimasi Penghematan Bulanan</p>
                <p className="mt-1 font-mono tabular-nums text-4xl sm:text-5xl font-semibold tracking-tight text-white">
                  {formatRupiah(totalMonthlySavingsIdr)}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#98D9BC]">
                  <span className="font-mono tabular-nums">
                    Hemat {formatNumber(totalMonthlyKwhSaved, 0)} kWh/bulan
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#C7D7D0]">
                    Sisa tagihan perkiraan{' '}
                    <strong className="font-mono tabular-nums text-white">
                      {formatRupiah(newEstimatedBillIdr)}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Savings Breakdown Bar */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs text-[#BDD0C7]">
                  <span>Proporsi Sumber Penghematan</span>
                  <span className="font-mono tabular-nums">
                    Efisiensi {savingShareEfficiency}% · PLTS {savingShareSolar}%
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full rounded-full bg-white/10 overflow-hidden flex">
                  <div
                    className="h-full bg-[#38B483]"
                    style={{ width: `${savingShareEfficiency}%` }}
                  />
                  <div
                    className="h-full bg-[#E5A93C]"
                    style={{ width: `${savingShareSolar}%` }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#A3B8AE]">
                  <span>Hijau: LED &amp; Smart Home ({formatNumber(efficiencyKwh, 0)} kWh)</span>
                  <span>Kuning: Panel Surya ({formatNumber(effectiveSolarKwh, 0)} kWh)</span>
                </div>
              </div>

              {/* Secondary KPI Metrics */}
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white/6 border border-white/10">
                  <p className="text-xs text-[#A3B8AE]">Akumulasi 5 Tahun</p>
                  <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-white">
                    {formatRupiah(fiveYearSavingsIdr)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#9EB2A8]">Asumsi inflasi tarif 3,5%/thn</p>
                </div>

                <div className="p-4 rounded-xl bg-white/6 border border-white/10">
                  <p className="text-xs text-[#A3B8AE]">Reduksi Karbon</p>
                  <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-[#98D9BC]">
                    {formatNumber(annualCo2Kg, 0)} kg CO₂
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#9EB2A8]">
                    Setara {formatNumber(equivalentTrees)} pohon/tahun
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/6 border border-white/10">
                  <p className="text-xs text-[#A3B8AE]">Estimasi Balik Modal</p>
                  <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-white">
                    {paybackYears !== null ? `${formatNumber(paybackYears, 1)} Tahun` : '—'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#9EB2A8]">
                    {totalCapex > 0
                      ? `Est. investasi ${formatRupiah(totalCapex)}`
                      : 'Pilih perangkat/PLTS'}
                  </p>
                </div>
              </div>

              {/* 5-Year Cumulative Projection SVG Bar Chart */}
              <div className="mt-7 pt-6 border-t border-white/12">
                <div className="flex items-center justify-between text-xs text-[#BDD0C7] mb-4">
                  <span>Proyeksi Akumulasi Penghematan (Tahun 1 – 5)</span>
                  <span className="font-mono tabular-nums text-[#98D9BC]">
                    {formatRupiah(annualSavingsIdr)}/tahun awal
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-3 items-end h-32">
                  {yearlyProjections.map((item) => {
                    const heightPct =
                      fiveYearSavingsIdr > 0
                        ? Math.max((item.cumulative / fiveYearSavingsIdr) * 100, 10)
                        : 10;
                    return (
                      <div key={item.year} className="flex flex-col items-center h-full justify-end">
                        <span className="font-mono tabular-nums text-[10px] sm:text-[11px] text-[#C7D7D0] mb-1.5">
                          {item.cumulative >= 1_000_000
                            ? `${formatNumber(item.cumulative / 1_000_000, 1)} jt`
                            : `${formatNumber(item.cumulative / 1_000, 0)} rb`}
                        </span>
                        <div className="w-full bg-white/8 rounded-t-md h-20 flex items-end overflow-hidden">
                          <div
                            className="w-full bg-[#249469] rounded-t-md transition-all duration-200"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="mt-2 font-mono tabular-nums text-[11px] text-[#9EB2A8]">
                          Thn {item.year}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/12">
              <button
                type="button"
                onClick={() => onTransferToConsultation(summaryPayload)}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-[#0F1916] bg-[#98D9BC] rounded-lg hover:bg-[#B2E6CE] transition-colors duration-150"
              >
                Bawa Hasil Simulasi ke Konsultasi Ahli
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <p className="mt-2.5 text-xs text-center text-[#9EB2A8]">
                Data simulasi akan mengisi otomatis formulir survei &amp; perhitungan teknis atap.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

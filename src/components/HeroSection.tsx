import { ArrowRight } from 'lucide-react';
import { CAMPAIGN_IMAGES } from '../data/campaignData';
import { SafeImage } from './SafeImage';

const HERO_METRICS = [
  {
    value: 'Rp 1,4 Juta',
    unit: 'per bulan',
    description: 'Rata-rata penghematan tagihan rumah 3.500 VA dengan PLTS Atap 3,3 kWp',
  },
  {
    value: '80%',
    unit: 'lebih hemat',
    description: 'Penurunan konsumsi daya pencahayaan saat beralih dari pijar ke LED 9W',
  },
  {
    value: '4,2 Ton',
    unit: 'CO₂ per tahun',
    description: 'Emisi karbon yang dicegah setiap satu instalasi surya residensial',
  },
  {
    value: '25 Tahun',
    unit: 'garansi output',
    description: 'Jaminan performa modul surya monokristalin Tier-1 bersertifikasi IEC',
  },
];

export function HeroSection() {
  return (
    <section id="beranda" className="pt-10 pb-16 lg:pt-14 lg:pb-20 border-b border-[#E2E8E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Balanced 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-[#0F6B4A] mb-4">
                Gerakan Nasional Efisiensi Listrik &amp; Transisi Energi Bersih
              </p>

              <h1 className="font-display font-bold tracking-tight text-[#0F1916] leading-[1.08] text-[clamp(2.25rem,4vw,3.65rem)] max-w-2xl">
                Kurangi Tagihan Listrik, Bangun Rumah Berdaya Energi Bersih.
              </h1>

              <p className="mt-6 text-base sm:text-lg text-[#4A5D56] leading-relaxed max-w-xl">
                Mulai dari penataan kebiasaan pemakaian harian, beralih ke lampu LED dan perangkat
                smart home, hingga memproduksi listrik sendiri dari panel surya atap. Hitung
                estimasi hemat Anda dalam hitungan detik.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <a
                  href="#kalkulator"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#0F6B4A] rounded-lg hover:bg-[#0B5339] transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  Hitung Penghematan Anda
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href="#edukasi"
                  className="inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-[#0F1916] hover:text-[#0F6B4A] transition-colors duration-150 py-2 whitespace-nowrap shrink-0"
                >
                  Pelajari Panduan Hemat Listrik
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E2E8E5] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#4A5D56]">
              <span>Standar Instalasi SNI &amp; PUIL</span>
              <span aria-hidden="true">·</span>
              <span>Konsultasi Teknis Tersertifikasi</span>
              <span aria-hidden="true">·</span>
              <span>Layanan Jawa, Bali, Sumatera &amp; Sulawesi</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-[#DCE4E0] bg-[#E8EFEA]">
              <SafeImage
                src={CAMPAIGN_IMAGES.heroSolarResidence}
                alt="Rumah tropis modern di Indonesia dengan panel surya monokristalin terpasang rapi di atap"
                fallbackTitle="Hunian Tropis Berdaya Panel Surya"
                priority
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1411]/85 via-[#0B1411]/40 to-transparent p-5 sm:p-6">
                <p className="text-xs sm:text-sm text-[#E4ECE8] font-medium">
                  Instalasi Residensial Tropis · Sistem On-Grid 3,3 kWp Monokristalin
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Proof Strip */}
        <div className="mt-12 lg:mt-16 pt-8 border-t border-[#E2E8E5] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {HERO_METRICS.map((metric) => (
            <div key={metric.value} className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#0F1916] tracking-tight">
                  {metric.value}
                </span>
                <span className="text-xs font-medium text-[#0F6B4A]">{metric.unit}</span>
              </div>
              <p className="mt-2 text-sm text-[#4A5D56] leading-relaxed">{metric.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

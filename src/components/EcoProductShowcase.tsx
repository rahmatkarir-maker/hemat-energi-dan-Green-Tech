import { useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import {
  ECO_PRODUCTS,
  EcoProduct,
  ProductCategory,
  formatRupiah,
} from '../data/campaignData';
import { SafeImage } from './SafeImage';

interface EcoProductShowcaseProps {
  onApplyToCalculator: (product: EcoProduct) => void;
}

const CATEGORIES: ProductCategory[] = [
  'Semua',
  'Lampu LED',
  'Smart Home',
  'Monitoring Daya',
];

function ProductTechnicalDiagram({
  variant,
}: {
  variant: NonNullable<EcoProduct['svgVariant']>;
}) {
  if (variant === 'thermostat') {
    return (
      <svg
        viewBox="0 0 320 220"
        className="w-full h-full"
        role="img"
        aria-label="Diagram teknis kontroler AC pintar"
      >
        <rect width="320" height="220" fill="#EDF2EF" />
        <g stroke="#C6D4CD" strokeWidth="1">
          <line x1="0" y1="55" x2="320" y2="55" />
          <line x1="0" y1="110" x2="320" y2="110" />
          <line x1="0" y1="165" x2="320" y2="165" />
          <line x1="80" y1="0" x2="80" y2="220" />
          <line x1="160" y1="0" x2="160" y2="220" />
          <line x1="240" y1="0" x2="240" y2="220" />
        </g>
        <rect
          x="92"
          y="36"
          width="136"
          height="148"
          rx="18"
          fill="#FFFFFF"
          stroke="#0F1916"
          strokeWidth="1.75"
        />
        <circle cx="160" cy="100" r="42" fill="#F4F8F6" stroke="#0F6B4A" strokeWidth="2.5" />
        <path
          d="M 130 128 A 42 42 0 1 1 190 128"
          fill="none"
          stroke="#0F6B4A"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <text
          x="160"
          y="105"
          textAnchor="middle"
          fill="#0F1916"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="22"
          fontWeight="600"
        >
          25°C
        </text>
        <text
          x="160"
          y="123"
          textAnchor="middle"
          fill="#0F6B4A"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="9"
          fontWeight="600"
        >
          MODE ECO AKTIF
        </text>
        <rect x="116" y="154" width="38" height="14" rx="4" fill="#E6EEEA" />
        <rect x="166" y="154" width="38" height="14" rx="4" fill="#0F1916" />
      </svg>
    );
  }

  if (variant === 'meter') {
    return (
      <svg
        viewBox="0 0 320 220"
        className="w-full h-full"
        role="img"
        aria-label="Diagram teknis panel meter arus CT clamp"
      >
        <rect width="320" height="220" fill="#EDF2EF" />
        <rect
          x="56"
          y="42"
          width="132"
          height="136"
          rx="10"
          fill="#FFFFFF"
          stroke="#0F1916"
          strokeWidth="1.75"
        />
        <rect x="72" y="58" width="100" height="50" rx="6" fill="#0F1916" />
        <text
          x="122"
          y="83"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="15"
          fontWeight="600"
        >
          1.42 kW
        </text>
        <text
          x="122"
          y="99"
          textAnchor="middle"
          fill="#7AD3AE"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="9"
        >
          PV +2.10 kW
        </text>
        <rect x="74" y="124" width="14" height="36" rx="2" fill="#DCE5E0" />
        <rect x="96" y="132" width="14" height="28" rx="2" fill="#DCE5E0" />
        <rect x="118" y="118" width="14" height="42" rx="2" fill="#0F6B4A" />
        <rect x="140" y="128" width="14" height="32" rx="2" fill="#0F6B4A" />
        <path
          d="M 188 110 C 212 110, 212 88, 232 88"
          fill="none"
          stroke="#0F6B4A"
          strokeWidth="2.5"
        />
        <circle cx="248" cy="88" r="22" fill="#FFFFFF" stroke="#0F1916" strokeWidth="2" />
        <circle cx="248" cy="88" r="10" fill="#EDF2EF" stroke="#0F6B4A" strokeWidth="2" />
        <line x1="248" y1="54" x2="248" y2="168" stroke="#4A5D56" strokeWidth="3" />
      </svg>
    );
  }

  if (variant === 'downlight') {
    return (
      <svg
        viewBox="0 0 320 220"
        className="w-full h-full"
        role="img"
        aria-label="Diagram teknis lampu LED downlight plafon 12W"
      >
        <rect width="320" height="220" fill="#EDF2EF" />
        <line x1="28" y1="86" x2="292" y2="86" stroke="#9EB0A7" strokeWidth="2" strokeDasharray="5 4" />
        <path
          d="M 104 86 L 116 54 L 204 54 L 216 86 Z"
          fill="#FFFFFF"
          stroke="#0F1916"
          strokeWidth="1.75"
        />
        <rect x="86" y="84" width="148" height="12" rx="6" fill="#FFFFFF" stroke="#0F1916" strokeWidth="1.75" />
        <path
          d="M 110 96 L 68 186 L 252 186 L 210 96 Z"
          fill="#0F6B4A"
          fillOpacity="0.12"
        />
        <line x1="110" y1="96" x2="72" y2="180" stroke="#0F6B4A" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="210" y1="96" x2="248" y2="180" stroke="#0F6B4A" strokeWidth="1.5" strokeDasharray="4 4" />
        <text
          x="160"
          y="156"
          textAnchor="middle"
          fill="#0F1916"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="12"
          fontWeight="600"
        >
          110° · 1.320 lm
        </text>
        <text
          x="160"
          y="172"
          textAnchor="middle"
          fill="#4A5D56"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="10"
        >
          CUTOUT 125 MM
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 320 220"
      className="w-full h-full"
      role="img"
      aria-label="Diagram teknis sensor cahaya alami dan gerak"
    >
      <rect width="320" height="220" fill="#EDF2EF" />
      <path
        d="M 160 66 L 78 164 A 118 118 0 0 0 242 164 Z"
        fill="#0F6B4A"
        fillOpacity="0.1"
      />
      <circle cx="160" cy="66" r="56" fill="none" stroke="#0F6B4A" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="160" cy="66" r="92" fill="none" stroke="#0F6B4A" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="4 4" />
      <rect x="128" y="38" width="64" height="36" rx="10" fill="#FFFFFF" stroke="#0F1916" strokeWidth="1.75" />
      <circle cx="160" cy="56" r="10" fill="#0F6B4A" />
      <text
        x="160"
        y="194"
        textAnchor="middle"
        fill="#0F1916"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="11"
        fontWeight="600"
      >
        DETEKSI 8M · 180° · IP54
      </text>
    </svg>
  );
}

export function EcoProductShowcase({ onApplyToCalculator }: EcoProductShowcaseProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('Semua');
  const [activeProductModal, setActiveProductModal] = useState<EcoProduct | null>(null);

  const filteredProducts =
    selectedCategory === 'Semua'
      ? ECO_PRODUCTS
      : ECO_PRODUCTS.filter((item) => item.category === selectedCategory);

  return (
    <section id="produk" className="py-16 lg:py-24 border-b border-[#E2E8E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#0F6B4A]">
              03. Promosi Perangkat Hemat Energi
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1916] leading-tight">
              Perangkat LED &amp; Smart Home Terkurasi untuk Efisiensi Terukur.
            </h2>
            <p className="mt-4 text-base text-[#4A5D56] leading-relaxed">
              Setiap produk dipilih berdasarkan rasio penghematan daya tahunan dan masa pakai.
              Klik tombol simulasi untuk langsung menguji dampaknya pada tagihan Anda.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori produk hemat energi"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E9EFEC] rounded-lg self-start md:self-auto"
          >
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  selectedCategory === category
                    ? 'bg-white text-[#0F1916] shadow-xs'
                    : 'text-[#4A5D56] hover:text-[#0F1916]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="flex flex-col rounded-xl bg-white border border-[#DCE4E0] overflow-hidden"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EDF2EF] border-b border-[#E6EEEA]">
                {product.image ? (
                  <SafeImage
                    src={product.image}
                    alt={product.imageAlt ?? product.name}
                    fallbackTitle={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : product.svgVariant ? (
                  <ProductTechnicalDiagram variant={product.svgVariant} />
                ) : null}
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  {/* Zero-pill unboxed metadata */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4A5D56]">
                    <span className="font-medium text-[#0F6B4A]">{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{product.wattage}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.lifespan}</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-bold text-[#0F1916]">
                    {product.name}
                  </h3>

                  <p className="mt-2.5 text-sm text-[#4A5D56] leading-relaxed">
                    {product.shortDesc}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-[#E6EEEA]">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#5E716A]">Harga Estimasi</p>
                      <p className="font-mono tabular-nums text-lg font-semibold text-[#0F1916]">
                        {formatRupiah(product.priceIdr)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[#5E716A]">Potensi Hemat / Tahun</p>
                      <p className="font-mono tabular-nums text-sm font-semibold text-[#0F6B4A]">
                        ~{formatRupiah(product.annualSavingIdr)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onApplyToCalculator(product)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0F6B4A] rounded-lg hover:bg-[#0B5339] transition-colors duration-150 whitespace-nowrap"
                    >
                      Simulasikan
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveProductModal(product)}
                      className="px-4 py-2.5 text-xs sm:text-sm font-medium text-[#0F1916] border border-[#CFDAD4] rounded-lg hover:bg-[#EEF3F0] transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      Spesifikasi
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Product Specifications Modal */}
      {activeProductModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1916]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={() => setActiveProductModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-[#DCE4E0] p-6 sm:p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#0F6B4A] font-medium">
                  {activeProductModal.category} · {activeProductModal.wattage}
                </p>
                <h3
                  id="product-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-[#0F1916]"
                >
                  {activeProductModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProductModal(null)}
                aria-label="Tutup jendela spesifikasi"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DCE4E0] text-[#4A5D56] hover:text-[#0F1916] hover:bg-[#EEF3F0] transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-4 text-sm text-[#4A5D56] leading-relaxed">
              {activeProductModal.shortDesc}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 p-4 rounded-xl bg-[#F7F9F8] border border-[#E6EEEA]">
              <div>
                <p className="text-xs text-[#5E716A]">Perbandingan Efisiensi</p>
                <p className="mt-0.5 text-sm font-semibold text-[#0F1916]">
                  {activeProductModal.comparisonWatt}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5E716A]">Estimasi Hemat Tahunan</p>
                <p className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-[#0F6B4A]">
                  {formatRupiah(activeProductModal.annualSavingIdr)}/tahun
                </p>
              </div>
            </div>

            <div className="mt-5">
              <h4 className="text-sm font-semibold text-[#0F1916]">Spesifikasi Teknis Utama</h4>
              <ul className="mt-3 space-y-2.5 text-sm text-[#4A5D56]">
                {activeProductModal.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0F6B4A] shrink-0" aria-hidden="true" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 pt-5 border-t border-[#E6EEEA] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5E716A]">Harga Estimasi Unit</p>
                <p className="font-mono tabular-nums text-xl font-bold text-[#0F1916]">
                  {formatRupiah(activeProductModal.priceIdr)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const chosen = activeProductModal;
                  setActiveProductModal(null);
                  onApplyToCalculator(chosen);
                }}
                className="px-5 py-3 text-sm font-semibold text-white bg-[#0F6B4A] rounded-lg hover:bg-[#0B5339] transition-colors whitespace-nowrap shrink-0"
              >
                Simulasikan di Kalkulator
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

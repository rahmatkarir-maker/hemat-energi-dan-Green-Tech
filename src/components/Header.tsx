import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { href: '#edukasi', label: 'Edukasi' },
  { href: '#energi-bersih', label: 'Energi Bersih' },
  { href: '#produk', label: 'Produk' },
  { href: '#kalkulator', label: 'Kalkulator' },
  { href: '#konsultasi', label: 'Konsultasi' },
] as const;

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F9F8]/95 backdrop-blur-sm border-b border-[#E2E8E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#beranda"
          className="font-display text-xl font-bold tracking-tight text-[#0F1916] whitespace-nowrap shrink-0"
        >
          SuryaLoka
        </a>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5D56]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="py-1 border-b border-transparent hover:text-[#0F1916] hover:border-[#0F6B4A] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#konsultasi"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#0F6B4A] rounded-lg hover:bg-[#0B5339] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Konsultasi Surya
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#D4DDD8] text-[#0F1916] hover:bg-[#EEF3F0] transition-colors duration-150"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E8E5] bg-[#F7F9F8] px-4 py-4">
          <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className="px-3 py-3 text-base font-medium text-[#0F1916] rounded-lg hover:bg-[#EEF3F0] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#konsultasi"
              onClick={handleNavClick}
              className="mt-2 inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-[#0F6B4A] rounded-lg hover:bg-[#0B5339] transition-colors whitespace-nowrap"
            >
              Konsultasi Surya
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}

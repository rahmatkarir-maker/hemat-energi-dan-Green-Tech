export function Footer() {
  return (
    <footer className="bg-[#0F1916] text-[#C5D5CD] border-t border-[#1D2D27]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-5">
            <a
              href="#beranda"
              className="font-display text-xl font-bold tracking-tight text-white"
            >
              SuryaLoka
            </a>
            <p className="mt-3 text-sm text-[#9FB3A9] leading-relaxed max-w-sm">
              Inisiatif edukasi efisiensi energi, perangkat rumah pintar hemat daya, dan layanan
              konsultasi instalasi pembangkit listrik tenaga surya atap di Indonesia.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white">Navigasi</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a href="#edukasi" className="hover:text-white transition-colors">
                  Edukasi Hemat Listrik
                </a>
              </li>
              <li>
                <a href="#energi-bersih" className="hover:text-white transition-colors">
                  Energi Surya &amp; Angin
                </a>
              </li>
              <li>
                <a href="#produk" className="hover:text-white transition-colors">
                  Produk Hemat Energi
                </a>
              </li>
              <li>
                <a href="#kalkulator" className="hover:text-white transition-colors">
                  Kalkulator Penghematan
                </a>
              </li>
              <li>
                <a href="#konsultasi" className="hover:text-white transition-colors">
                  Konsultasi Panel Surya
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-white">Cakupan Survei &amp; Kontak</h3>
            <p className="mt-3 text-sm text-[#9FB3A9] leading-relaxed">
              Jabodetabek · Bandung · Semarang · Yogyakarta · Surabaya · Denpasar · Medan · Makassar
            </p>
            <p className="mt-4 font-mono text-xs text-[#9FB3A9]">
              konsultasi@suryaloka.id · Senin – Sabtu, 08.30 – 17.30 WIB
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#899E94]">
          <p>© {new Date().getFullYear()} SuryaLoka. Kampanye Hemat Energi &amp; Green Tech Indonesia.</p>
          <p>Acuan perhitungan menggunakan tarif listrik residensial PLN dan data iradiasi standar.</p>
        </div>
      </div>
    </footer>
  );
}

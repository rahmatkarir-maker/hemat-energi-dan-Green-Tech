export const CAMPAIGN_IMAGES = {
  heroSolarResidence: '/src/assets/images/hero_solar_residence_1796092792793.jpg',
  renewableSolarRoof: '/src/assets/images/renewable_solar_roof_1796092794287.jpg',
  renewableWindTurbine: '/src/assets/images/renewable_wind_turbine_1796092795414.jpg',
  productLedLighting: '/src/assets/images/product_led_lighting_1796092796732.jpg',
  productSmartHomeHub: '/src/assets/images/product_smart_home_hub_1796092796930.jpg',
} as const;

export interface EnergyHabit {
  id: string;
  number: string;
  title: string;
  category: string;
  monthlyKwhSaved: number;
  summary: string;
  actionStep: string;
  impactDetail: string;
}

export const ENERGY_HABITS: EnergyHabit[] = [
  {
    id: 'ac-25c',
    number: '01.',
    title: 'Atur Suhu AC di 25°C dan Aktifkan Mode Eco',
    category: 'Pendinginan Ruangan',
    monthlyKwhSaved: 58,
    summary:
      'Setiap penurunan 1°C di bawah 24°C memaksa kompresor bekerja 6–8% lebih berat. Menjaga suhu di 25°C tetap sejuk untuk iklim tropis.',
    actionStep:
      'Gunakan timer tidur (sleep mode) 2 jam sebelum bangun dan pastikan celah pintu tertutup rapat agar udara dingin tidak bocor.',
    impactDetail: 'Mengurangi beban kompresor hingga 22% pada pemakaian 8 jam/hari.',
  },
  {
    id: 'vampire-power',
    number: '02.',
    title: 'Putus Beban Siaga (Standby Power) Elektronik',
    category: 'Manajemen Stopkontak',
    monthlyKwhSaved: 26,
    summary:
      'Televisi, konsol gim, adaptor laptop, dan dispenser tetap menarik 15–45 Watt terus-menerus meski tidak dipakai.',
    actionStep:
      'Kelompokkan perangkat hiburan pada stopkontak bersaklar individual atau smart plug terjadwal otomatis pukul 23.00–06.00.',
    impactDetail: 'Menghilangkan 7–10% kebocoran tagihan listrik rumah tangga per bulan.',
  },
  {
    id: 'led-conversion',
    number: '03.',
    title: 'Beralih Penuh ke Lampu LED Efisiensi Tinggi',
    category: 'Pencahayaan',
    monthlyKwhSaved: 42,
    summary:
      'Lampu LED 9W menghasilkan kecerahan setara bohlam pijar 60W atau lampu CFL 18W dengan panas buangan jauh lebih rendah.',
    actionStep:
      'Prioritaskan penggantian di ruang keluarga, teras, dan dapur yang menyala lebih dari 6 jam setiap hari.',
    impactDetail: 'Hemat daya pencahayaan hingga 80% dengan usia pakai rata-rata 25.000 jam.',
  },
  {
    id: 'refrigerator-seal',
    number: '04.',
    title: 'Optimalkan Sirkulasi & Suhu Lemari Pendingin',
    category: 'Peralatan Dapur',
    monthlyKwhSaved: 22,
    summary:
      'Kulkas menyala 24 jam penuh. Menempelkan bodi belakang terlalu rapat ke dinding membuat kondensor panas dan boros daya.',
    actionStep:
      'Beri jarak ventilasi minimal 10 cm dari dinding, hindari memasukkan makanan panas, dan periksa kerapatan karet pintu setiap 6 bulan.',
    impactDetail: 'Menekan konsumsi listrik kulkas 2 pintu hingga 18% secara konsisten.',
  },
  {
    id: 'water-pump-laundry',
    number: '05.',
    title: 'Jadwalkan Pompa Air, Setrika & Mesin Cuci Sekaligus',
    category: 'Beban Pemanas & Motor',
    monthlyKwhSaved: 31,
    summary:
      'Menyalakan mesin cuci setengah muatan atau menyetrika berulang kali memicu lonjakan tarikan awal (inrush current) berulang.',
    actionStep:
      'Gunakan tangki air bertandon dengan pelampung otomatis agar pompa tidak hidup-mati tiap keran dibuka, serta cuci pakaian saat kapasitas penuh.',
    impactDetail: 'Mengurangi frekuensi start-stop motor pompa hingga 70% setiap pekan.',
  },
];

export interface RenewableSource {
  id: 'solar' | 'wind';
  name: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  indonesiaPotential: string;
  avgCapacityFactor: string;
  co2Reduction: string;
  overview: string;
  keyBenefits: {
    label: string;
    detail: string;
  }[];
  bestUseCase: string;
}

export const RENEWABLE_SOURCES: RenewableSource[] = [
  {
    id: 'solar',
    name: 'Energi Surya (PLTS Atap)',
    subtitle: 'Fotovoltaik Monokristalin · Skala Rumah & Komersial',
    image: CAMPAIGN_IMAGES.renewableSolarRoof,
    imageAlt: 'Panel surya monokristalin terpasang rapi di atas atap rumah modern',
    indonesiaPotential: '4,8 kWh/m² per hari',
    avgCapacityFactor: '4,2 – 5,2 jam puncak/hari',
    co2Reduction: '0,85 kg CO₂ per kWh',
    overview:
      'Letak geografis Indonesia di garis khatulistiwa menyediakan radiasi matahari yang stabil sepanjang tahun. Modul surya monokristalin mengubah cahaya langsung menjadi listrik arus searah lalu dikonversi inverter menjadi listrik AC rumah tangga tanpa suara dan tanpa bagian bergerak.',
    keyBenefits: [
      {
        label: 'Pangkas Tagihan Siang Hari hingga 70%',
        detail: 'Produksi listrik memuncak pukul 09.00–15.00, tepat saat beban AC, kulkas, dan aktivitas kerja dari rumah tertinggi.',
      },
      {
        label: 'Perawatan Minimal & Garansi 25 Tahun',
        detail: 'Cukup pembersihan debu permukaan 2–3 kali setahun. Panel Tier-1 menjamin output minimal 84% hingga tahun ke-25.',
      },
      {
        label: 'Opsi Hybrid dengan Baterai LFP',
        detail: 'Tambahkan penyimpanan energi Lithium Iron Phosphate untuk cadangan otomatis saat pemadaman jaringan dan pemakaian malam hari.',
      },
    ],
    bestUseCase: 'Rumah tinggal daya 2.200 VA ke atas, ruko, klinik, dan perkantoran dengan atap menghadap utara/selatan bebas bayangan.',
  },
  {
    id: 'wind',
    name: 'Energi Angin (PLTB & Mikro-Turbin)',
    subtitle: 'Turbin Aerodinamis · Pesisir & Dataran Tinggi',
    image: CAMPAIGN_IMAGES.renewableWindTurbine,
    imageAlt: 'Deretan turbin angin putih modern di perbukitan hijau pesisir Indonesia',
    indonesiaPotential: '60,6 GW potensi nasional',
    avgCapacityFactor: 'Operasi 24 jam (siang & malam)',
    co2Reduction: '0,84 kg CO₂ per kWh',
    overview:
      'Energi kinetik hembusan angin memutar bilah aerodinamis yang terhubung ke generator sinkron magnet permanen. Di kawasan pesisir selatan Jawa, Sulawesi Selatan (seperti PLTB Sidrap & Jeneponto), dan Nusa Tenggara, kecepatan angin 6–8 m/detik memberikan pasokan bersih bernilai tinggi.',
    keyBenefits: [
      {
        label: 'Pasokan Berkelanjutan Hingga Malam Hari',
        detail: 'Berbeda dengan panel surya yang bergantung sinar matahari, angin laut dan lembah tetap berembus di malam hari.',
      },
      {
        label: 'Sinergi Ideal Sistem Hybrid Surya–Angin',
        detail: 'Saat musim hujan mendung, kecepatan angin cenderung meningkat sehingga menutup penurunan produksi panel surya.',
      },
      {
        label: 'Jejak Lahan Sangat Efisien',
        detail: 'Menara turbin hanya memakai sebagian kecil tapak tanah; lahan sekitarnya tetap bisa dimanfaatkan untuk pertanian atau konservasi.',
      },
    ],
    bestUseCase: 'Kawasan pesisir, pulau terluar, vila dataran tinggi, serta integrasi pembangkit skala komunitas dan utilitas.',
  },
];

export type ProductCategory = 'Semua' | 'Lampu LED' | 'Smart Home' | 'Monitoring Daya';

export interface EcoProduct {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'Semua'>;
  image?: string;
  imageAlt?: string;
  svgVariant?: 'thermostat' | 'meter' | 'sensor' | 'downlight';
  wattage: string;
  comparisonWatt: string;
  lifespan: string;
  priceIdr: number;
  annualSavingIdr: number;
  shortDesc: string;
  specs: string[];
  calculatorPreset: {
    ledCount?: number;
    useSmartControl?: boolean;
  };
}

export const ECO_PRODUCTS: EcoProduct[] = [
  {
    id: 'led-pro-9w',
    name: 'Lumina LED Architectural 9W',
    category: 'Lampu LED',
    image: CAMPAIGN_IMAGES.productLedLighting,
    imageAlt: 'Bohlam LED hemat energi dan downlight matte putih di atas batu limestone',
    wattage: '9 Watt (950 lm)',
    comparisonWatt: 'Setara pijar 60W',
    lifespan: '25.000 Jam',
    priceIdr: 54000,
    annualSavingIdr: 168000,
    shortDesc:
      'Indeks warna CRI 92+ yang nyaman di mata dengan driver bebas kedip (flicker-free) dan efisiensi 105 lumen per Watt.',
    specs: [
      'Konsumsi daya 9W menggantikan bohlam 60W (hemat 85%)',
      'Pilihan temperatur warna 3000K Warm White & 4000K Neutral',
      'Garansi resmi 3 tahun, sertifikasi SNI & IEC',
    ],
    calculatorPreset: { ledCount: 12 },
  },
  {
    id: 'smart-hub-plug',
    name: 'NusaGrid Smart Hub & Energy Plug',
    category: 'Smart Home',
    image: CAMPAIGN_IMAGES.productSmartHomeHub,
    imageAlt: 'Smart home energy hub dan smart plug pengukur daya di atas meja beton terang',
    wattage: 'Siaga < 0,8 Watt',
    comparisonWatt: 'Beban maks 3.500W',
    lifespan: 'Garansi 2 Tahun',
    priceIdr: 425000,
    annualSavingIdr: 540000,
    shortDesc:
      'Otomatisasi pemutusan daya siaga pada perangkat hiburan, dispenser, dan charger dengan jadwal harian langsung dari ponsel.',
    specs: [
      'Pemantauan arus (Ampere), tegangan (Volt), dan kWh real-time',
      'Proteksi otomatis beban berlebih dan jadwal pemadaman malam',
      'Kompatibel Wi-Fi 2.4 GHz, Matter, dan otomasi lokal tanpa cloud',
    ],
    calculatorPreset: { useSmartControl: true },
  },
  {
    id: 'smart-ir-ac',
    name: 'SuryaSense Smart AC Controller',
    category: 'Smart Home',
    svgVariant: 'thermostat',
    wattage: '1,2 Watt',
    comparisonWatt: 'Hemat AC hingga 24%',
    lifespan: 'Garansi 2 Tahun',
    priceIdr: 360000,
    annualSavingIdr: 1150000,
    shortDesc:
      'Mengubah AC konvensional menjadi pendingin pintar dengan sensor kelembapan ruang, kurva suhu tidur, dan geofencing otomatis.',
    specs: [
      'Mendukung lebih dari 400 merek AC split & inverter di Indonesia',
      'Otomatis menaikkan suhu ke 26°C saat ruang kosong terdeteksi',
      'Laporan estimasi biaya AC mingguan dalam Rupiah',
    ],
    calculatorPreset: { useSmartControl: true },
  },
  {
    id: 'panel-meter-ct',
    name: 'VoltTrack Smart Panel Meter (CT Clamp)',
    category: 'Monitoring Daya',
    svgVariant: 'meter',
    wattage: '1,5 Watt',
    comparisonWatt: 'Akurasi Kelas 1 (±1%)',
    lifespan: 'Garansi 3 Tahun',
    priceIdr: 790000,
    annualSavingIdr: 920000,
    shortDesc:
      'Sensor jepit arus di boks MCB utama yang melacak konsumsi listrik rumah sekaligus produksi inverter PLTS secara dua arah.',
    specs: [
      'Dual-channel CT clamp: pantau jaringan PLN dan produksi Panel Surya',
      'Peringatan dini saat tarikan daya mendekati batas MCB',
      'Ekspor riwayat konsumsi per jam dalam format CSV',
    ],
    calculatorPreset: { useSmartControl: true },
  },
  {
    id: 'downlight-12w',
    name: 'AeroSlim Recessed LED Downlight 12W',
    category: 'Lampu LED',
    svgVariant: 'downlight',
    wattage: '12 Watt (1.320 lm)',
    comparisonWatt: 'Setara CFL 28W',
    lifespan: '30.000 Jam',
    priceIdr: 115000,
    annualSavingIdr: 195000,
    shortDesc:
      'Profil tipis aluminium die-cast dengan pembuangan panas optimal untuk plafon ruang tamu, koridor, dan kantor.',
    specs: [
      'Sudut sebaran 110° anti-silau (UGR < 19)',
      'Rentang tegangan lebar 170–265V tahan fluktuasi listrik',
      'Lubang potong standar 125 mm, pemasangan cepat dengan klip pegas',
    ],
    calculatorPreset: { ledCount: 16 },
  },
  {
    id: 'motion-daylight-sensor',
    name: 'EcoLux Daylight & Motion Sensor',
    category: 'Monitoring Daya',
    svgVariant: 'sensor',
    wattage: '0,5 Watt',
    comparisonWatt: 'Hemat area luar 65%',
    lifespan: 'Garansi 2 Tahun',
    priceIdr: 195000,
    annualSavingIdr: 310000,
    shortDesc:
      'Sensor gerak inframerah dan cahaya alami (lux) untuk teras, garasi, dan koridor agar lampu hanya menyala saat dibutuhkan.',
    specs: [
      'Jangkauan deteksi 8 meter dengan sudut 180°',
      'Pengaturan sensitivitas cahaya matahari dan durasi tunda 10 dtk – 15 mnt',
      'Ketahanan cuaca IP54 aman untuk area semi-terbuka',
    ],
    calculatorPreset: { ledCount: 8, useSmartControl: true },
  },
];

export interface PlnTariff {
  id: string;
  label: string;
  va: number;
  ratePerKwh: number;
  defaultBill: number;
}

export const PLN_TARIFFS: PlnTariff[] = [
  { id: '900', label: '900 VA (RTM)', va: 900, ratePerKwh: 1352, defaultBill: 450000 },
  { id: '1300', label: '1.300 VA', va: 1300, ratePerKwh: 1444.7, defaultBill: 750000 },
  { id: '2200', label: '2.200 VA', va: 2200, ratePerKwh: 1444.7, defaultBill: 1350000 },
  { id: '3500', label: '3.500 – 5.500 VA', va: 3500, ratePerKwh: 1699.53, defaultBill: 2400000 },
  { id: '6600', label: '6.600 VA ke atas', va: 6600, ratePerKwh: 1699.53, defaultBill: 4200000 },
];

export interface SolarRegion {
  id: string;
  label: string;
  peakSunHours: number;
}

export const SOLAR_REGIONS: SolarRegion[] = [
  { id: 'jawa-bali', label: 'Jawa & Bali', peakSunHours: 4.5 },
  { id: 'sumatera', label: 'Sumatera', peakSunHours: 4.3 },
  { id: 'kalimantan', label: 'Kalimantan', peakSunHours: 4.4 },
  { id: 'sulawesi-ntt', label: 'Sulawesi, NTB & NTT', peakSunHours: 5.1 },
];

export interface SolarPackage {
  id: 'none' | '2.2kwp' | '3.3kwp' | '5.5kwp';
  label: string;
  kwp: number;
  systemType: string;
  estimatedCapexIdr: number;
  panelCount: number;
  roofAreaM2: number;
}

export const SOLAR_PACKAGES: SolarPackage[] = [
  {
    id: 'none',
    label: 'Tanpa PLTS (Efisiensi Saja)',
    kwp: 0,
    systemType: 'Efisiensi Perangkat',
    estimatedCapexIdr: 0,
    panelCount: 0,
    roofAreaM2: 0,
  },
  {
    id: '2.2kwp',
    label: 'PLTS On-Grid 2,2 kWp',
    kwp: 2.2,
    systemType: 'On-Grid 4 Modul',
    estimatedCapexIdr: 31000000,
    panelCount: 4,
    roofAreaM2: 11,
  },
  {
    id: '3.3kwp',
    label: 'PLTS On-Grid 3,3 kWp',
    kwp: 3.3,
    systemType: 'On-Grid 6 Modul',
    estimatedCapexIdr: 44500000,
    panelCount: 6,
    roofAreaM2: 16,
  },
  {
    id: '5.5kwp',
    label: 'PLTS Hybrid 5,5 kWp + Baterai',
    kwp: 5.5,
    systemType: 'Hybrid 10 Modul + LFP 5 kWh',
    estimatedCapexIdr: 86000000,
    panelCount: 10,
    roofAreaM2: 26,
  },
];

export interface CaseStudy {
  id: string;
  name: string;
  role: string;
  location: string;
  systemSpec: string;
  headlineMetric: string;
  beforeAfter: string;
  quote: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'cs-hendra',
    name: 'Ir. Hendra Wijaya',
    role: 'Pemilik Hunian Daya 5.500 VA',
    location: 'BSD City, Tangerang Selatan',
    systemSpec: 'PLTS On-Grid 3,3 kWp + Smart AC Controller',
    headlineMetric: 'Tagihan turun 64% dalam 12 bulan pertama',
    beforeAfter: 'Dari Rp 2.650.000/bln menjadi rata-rata Rp 955.000/bln',
    quote:
      'Sebelum pasang panel surya, kami mulai dari audit stopkontak dan ganti 18 lampu ke LED. Setelah ditambah PLTS 3,3 kWp, AC siang hari untuk kerja dari rumah sepenuhnya ditopang energi matahari dengan estimasi balik modal 4,6 tahun.',
  },
  {
    id: 'cs-ratna',
    name: 'dr. Ratna Kusuma',
    role: 'Pengelola Klinik Pratama Sehat',
    location: 'Sleman, DI Yogyakarta',
    systemSpec: 'PLTS Hybrid 5,5 kWp + Baterai LFP 10 kWh',
    headlineMetric: 'Hemat Rp 26,4 Juta/tahun & nol gangguan operasional',
    beforeAfter: 'Pengurangan emisi 6,1 Ton CO₂/tahun, cadangan baterai 6 jam',
    quote:
      'Operasional klinik pada pukul 08.00–17.00 sangat cocok dengan kurva produksi surya. Selain menekan biaya operasional listrik bulanan, sistem baterai hybrid menjaga kulkas vaksin dan peralatan medis tetap aman saat terjadi gangguan jaringan.',
  },
];

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

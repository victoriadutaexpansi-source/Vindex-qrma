import {
  BiomarkerParam,
  Gender,
  OrganCategory,
  OrganReport,
  PatientProfile,
  ScanPresetProfile,
  ScanRecord,
  StatusLevel,
} from '../types/quantum';

interface ParamTemplate {
  id: string;
  name: string;
  unit: string;
  minNormal: number;
  maxNormal: number;
  precision: number;
  lowNote: string;
  highNote: string;
  normalNote: string;
}

interface OrganTemplate {
  index: number;
  id: string;
  name: string;
  shortName: string;
  category: OrganCategory;
  region3D: OrganReport['region3D'];
  anchor3D: [number, number, number];
  resonanceFreqHz: number;
  summaryNormal: string;
  summaryDeviation: string;
  recommendations: string[];
  nutritionTips: string[];
  parameters: ParamTemplate[];
}

export const ORGAN_TEMPLATES: OrganTemplate[] = [
  {
    index: 1,
    id: 'kardiovaskular',
    name: 'Kardiovaskular & Serebrovaskular',
    shortName: 'Jantung & Vaskular',
    category: 'Organ Vital',
    region3D: 'chest',
    anchor3D: [0.06, 1.32, 0.08],
    resonanceFreqHz: 1.28,
    summaryNormal: 'Viskositas darah, elastisitas pembuluh darah, dan suplai oksigen miokard berada pada rentang seimbang.',
    summaryDeviation: 'Terdeteksi peningkatan resistensi vaskular atau penurunan elastisitas pembuluh darah perifer.',
    recommendations: [
      'Lakukan latihan aerobik intensitas sedang 30 menit per hari (jalan cepat atau bersepeda).',
      'Pantau tekanan darah secara berkala dan kelola kualitas tidur minimal 7 jam.',
      'Hindari konsumsi lemak trans dan makanan tinggi natrium berlebih.',
    ],
    nutritionTips: ['Ikan berlemak (omega-3)', 'Alpukat', 'Minyak zaitun ekstra virgin', 'Oatmeal utuh'],
    parameters: [
      { id: 'cv-visc', name: 'Viskositas Darah', unit: 'mPa·s', minNormal: 4.08, maxNormal: 5.28, precision: 2, lowNote: 'Darah cenderung encer, perhatikan asupan zat besi & hidrasi seimbang.', highNote: 'Kekentalan darah meningkat, perbanyak minum air putih dan aktivitas fisik.', normalNote: 'Aliran mikrosirkulasi lancar.' },
      { id: 'cv-elast', name: 'Elastisitas Pembuluh Darah', unit: 'kPa', minNormal: 1.55, maxNormal: 2.38, precision: 2, lowNote: 'Kekakuan arteri ringan terdeteksi, kurangi garam dan gula tambahan.', highNote: 'Elastisitas optimal dengan respons dilatasi baik.', normalNote: 'Kelenturan dinding pembuluh darah baik.' },
      { id: 'cv-myo', name: 'Kebutuhan Darah Miokard', unit: 'mL/min', minNormal: 0.19, maxNormal: 0.35, precision: 2, lowNote: 'Perfusi otot jantung efisien.', highNote: 'Beban kerja otot jantung meningkat, hindari stres mendadak dan kafein berlebih.', normalNote: 'Kebutuhan oksigen miokard seimbang.' },
      { id: 'cv-cereb', name: 'Elastisitas Pembuluh Otak', unit: 'Index', minNormal: 0.71, maxNormal: 1.28, precision: 2, lowNote: 'Aliran darah serebral sedikit melambat, perhatikan postur leher dan hidrasi.', highNote: 'Tekanan perfusi serebral meningkat.', normalNote: 'Sirkulasi pembuluh darah otak stabil.' },
    ],
  },
  {
    index: 2,
    id: 'gastrointestinal',
    name: 'Fungsi Gastrointestinal (Lambung)',
    shortName: 'Lambung',
    category: 'Organ Vital',
    region3D: 'abdomen',
    anchor3D: [0.09, 1.06, 0.08],
    resonanceFreqHz: 2.45,
    summaryNormal: 'Sekresi pepsin dan motilitas peristaltik lambung berjalan ritmis dengan absorpsi nutrisi baik.',
    summaryDeviation: 'Ditemukan fluktuasi sekresi asam lambung dan perlambatan peristaltik usus halus.',
    recommendations: [
      'Makan dalam porsi kecil namun teratur dan kunyah makanan secara perlahan.',
      'Hindari langsung berbaring dalam 2 jam setelah makan malam.',
      'Kurangi makanan pedas, asam tajam, dan minuman bersoda saat perut kosong.',
    ],
    nutritionTips: ['Pepaya matang', 'Jahe hangat', 'Yogurt probiotik', 'Oat & pisang'],
    parameters: [
      { id: 'gi-pepsin', name: 'Koefisien Sekresi Pepsin', unit: 'U/mL', minNormal: 59.84, maxNormal: 65.24, precision: 2, lowNote: 'Sekresi enzim pencernaan protein sedikit menurun.', highNote: 'Aktivitas asam & pepsin berlebih, jaga jadwal makan tepat waktu.', normalNote: 'Produksi enzim pencernaan lambung optimal.' },
      { id: 'gi-peris', name: 'Koefisien Peristaltik Lambung', unit: 'Hz/m', minNormal: 58.42, maxNormal: 61.21, precision: 2, lowNote: 'Gerak lambung melambat, risiko rasa penuh setelah makan.', highNote: 'Motilitas lambung sangat aktif.', normalNote: 'Ritme pengosongan lambung normal.' },
      { id: 'gi-absorb', name: 'Koefisien Absorpsi Usus Halus', unit: 'Index', minNormal: 3.57, maxNormal: 6.48, precision: 2, lowNote: 'Penyerapan makronutrien kurang optimal.', highNote: 'Penyerapan nutrisi sangat cepat.', normalNote: 'Vili usus halus menyerap nutrisi dengan baik.' },
    ],
  },
  {
    index: 3,
    id: 'usus_besar',
    name: 'Fungsi Usus Besar',
    shortName: 'Usus Besar',
    category: 'Organ Vital',
    region3D: 'abdomen',
    anchor3D: [-0.08, 0.92, 0.06],
    resonanceFreqHz: 2.18,
    summaryNormal: 'Keseimbangan flora mikrobioma dan penyerapan air di kolon berjalan normal.',
    summaryDeviation: 'Peristaltik kolon melambat atau terdapat tanda ketidakseimbangan bakteri baik usus.',
    recommendations: [
      'Penuhi kebutuhan serat harian 25–30 gram dari sayur hijau, buah, dan biji-bijian.',
      'Minum minimal 2 liter air putih setiap hari untuk menjaga konsistensi feses.',
    ],
    nutritionTips: ['Sayuran berserat tinggi', 'Kefir / tempe', 'Biji chia', 'Apel dengan kulit'],
    parameters: [
      { id: 'ub-peris', name: 'Koefisien Peristaltik Usus Besar', unit: 'Index', minNormal: 4.57, maxNormal: 6.48, precision: 2, lowNote: 'Risiko konstipasi ringan karena gerakan kolon melambat.', highNote: 'Gerak usus meningkat, hindari pemicu iritasi makanan.', normalNote: 'Frekuensi peristaltik kolon teratur.' },
      { id: 'ub-flora', name: 'Koefisien Flora Bakteri Usus', unit: 'Index', minNormal: 1.73, maxNormal: 2.94, precision: 2, lowNote: 'Probiotik alami menurun, perbanyak makanan fermentasi sehat.', highNote: 'Kepadatan bakteri aktif meningkat.', normalNote: 'Keseimbangan mikrobioma usus terjaga.' },
      { id: 'ub-intra', name: 'Tekanan Intraluminal Kolon', unit: 'kPa', minNormal: 1.17, maxNormal: 2.19, precision: 2, lowNote: 'Tekanan lumen rendah.', highNote: 'Adanya akumulasi gas ringan di usus besar.', normalNote: 'Tekanan gas saluran cerna normal.' },
    ],
  },
  {
    index: 4,
    id: 'hati',
    name: 'Fungsi Hati (Liver)',
    shortName: 'Hati',
    category: 'Organ Vital',
    region3D: 'abdomen',
    anchor3D: [-0.11, 1.11, 0.07],
    resonanceFreqHz: 3.12,
    summaryNormal: 'Metabolisme protein, fungsi detoksifikasi hepatik, dan profil lemak hati berada pada kondisi prima.',
    summaryDeviation: 'Terdeteksi beban detoksifikasi atau kecenderungan akumulasi lemak ringan pada jaringan hati.',
    recommendations: [
      'Batasi gula fruktosa tinggi, gorengan berulang, serta hindari alkohol.',
      'Pertahankan berat badan ideal dan tidur sebelum pukul 23.00 untuk regenerasi sel hati.',
    ],
    nutritionTips: ['Kunyit & temulawak', 'Brokoli', 'Bawang putih', 'Teh hijau tanpa gula'],
    parameters: [
      { id: 'lv-prot', name: 'Metabolisme Protein Hati', unit: 'Index', minNormal: 116.34, maxNormal: 220.62, precision: 2, lowNote: 'Sintesis protein hepatik agak menurun.', highNote: 'Aktivitas metabolisme protein meningkat.', normalNote: 'Sintesis albumin dan protein hati baik.' },
      { id: 'lv-detox', name: 'Fungsi Detoksifikasi', unit: 'Index', minNormal: 0.20, maxNormal: 0.81, precision: 2, lowNote: 'Kapasitas detoksifikasi melambat, kurangi makanan olahan.', highNote: 'Beban detoksifikasi fase I/II aktif.', normalNote: 'Proses penetralan toksin berjalan efisien.' },
      { id: 'lv-fat', name: 'Kadar Lemak Hati', unit: '%', minNormal: 0.09, maxNormal: 0.41, precision: 2, lowNote: 'Cadangan lipid hati rendah.', highNote: 'Indikasi infiltrasi lemak hati ringan, kurangi karbohidrat sederhana.', normalNote: 'Jaringan hati bersih dari penumpukan lemak.' },
    ],
  },
  {
    index: 5,
    id: 'kantung_empedu',
    name: 'Fungsi Kantung Empedu',
    shortName: 'Kantung Empedu',
    category: 'Organ Vital',
    region3D: 'abdomen',
    anchor3D: [-0.08, 1.05, 0.09],
    resonanceFreqHz: 2.86,
    summaryNormal: 'Sekresi garam empedu dan pemecahan lemak makanan berlangsung lancar tanpa hambatan.',
    summaryDeviation: 'Terdapat kekentalan ringan cairan empedu atau perubahan kadar bilirubin tak langsung.',
    recommendations: [
      'Jangan melewatkan sarapan pagi agar pengosongan kantung empedu teratur.',
      'Kurangi makanan bersantan pekat dan daging berlemak jenuh tinggi.',
    ],
    nutritionTips: ['Sayuran pahit sehat (pare/daun pepaya)', 'Lemon hangat', 'Kacang almond', 'Serat larut'],
    parameters: [
      { id: 'gb-glob', name: 'Serum Globulin (A/G)', unit: 'g/L', minNormal: 126.0, maxNormal: 159.0, precision: 1, lowNote: 'Kadar globulin sedikit di bawah rentang acuan.', highNote: 'Peningkatan respons protein empedu ringan.', normalNote: 'Keseimbangan globulin serum stabil.' },
      { id: 'gb-tbil', name: 'Total Bilirubin (TBIL)', unit: 'μmol/L', minNormal: 0.23, maxNormal: 0.76, precision: 2, lowNote: 'Kadar bilirubin sangat rendah.', highNote: 'Bilirubin meningkat ringan, pantau kecukupan cairan dan istirahat.', normalNote: 'Sekresi bilirubin normal.' },
      { id: 'gb-alk', name: 'Alkaline Phosphatase (ALP)', unit: 'U/L', minNormal: 0.08, maxNormal: 0.34, precision: 2, lowNote: 'Aktivitas enzim rendah.', highNote: 'Indikasi aliran empedu agak melambat.', normalNote: 'Saluran bilier berfungsi baik.' },
    ],
  },
  {
    index: 6,
    id: 'pankreas',
    name: 'Fungsi Pankreas',
    shortName: 'Pankreas',
    category: 'Organ Vital',
    region3D: 'abdomen',
    anchor3D: [0.02, 1.03, 0.05],
    resonanceFreqHz: 3.41,
    summaryNormal: 'Produksi insulin endogen dan enzim pencernaan pankreas bekerja stabil.',
    summaryDeviation: 'Respon sekresi insulin dan beban kerja sel beta pankreas memerlukan perhatian nutrisi.',
    recommendations: [
      'Pilih karbohidrat indeks glikemik rendah dan kombinasikan selalu dengan protein & serat.',
      'Hindari ngemil makanan manis di antara waktu makan utama.',
    ],
    nutritionTips: ['Beras merah / quinoa', 'Kayu manis', 'Biji labu', 'Ikan kembung / salmon'],
    parameters: [
      { id: 'pk-ins', name: 'Koefisien Sekresi Insulin', unit: 'mIU/L', minNormal: 2.84, maxNormal: 4.02, precision: 2, lowNote: 'Sekresi insulin cenderung melemah, waspadai kenaikan gula darah.', highNote: 'Hipersekresi insulin kompensasi (tanda awal resistensi insulin).', normalNote: 'Pelepasan insulin responsif terhadap glukosa.' },
      { id: 'pk-poly', name: 'Polipeptida Pankreas', unit: 'pg/mL', minNormal: 3.21, maxNormal: 6.85, precision: 2, lowNote: 'Regulasi hormon pencernaan menurun.', highNote: 'Stimulasi pankreas meningkat.', normalNote: 'Keseimbangan peptida pankreas baik.' },
      { id: 'pk-gluk', name: 'Glukagon', unit: 'pg/mL', minNormal: 2.41, maxNormal: 2.93, precision: 2, lowNote: 'Respons pelepasan cadangan energi rendah.', highNote: 'Aktivitas glukagon tinggi memicu pelepasan glukosa hati.', normalNote: 'Regulasi glukagon seimbang.' },
    ],
  },
  {
    index: 7,
    id: 'ginjal',
    name: 'Fungsi Ginjal',
    shortName: 'Ginjal',
    category: 'Organ Vital',
    region3D: 'abdomen',
    anchor3D: [-0.11, 1.04, -0.06],
    resonanceFreqHz: 3.75,
    summaryNormal: 'Filtrasi glomerulus, klirens kreatinin, dan keseimbangan elektrolit ginjal optimal.',
    summaryDeviation: 'Terdapat indikasi beban filtrasi nitrogen atau kecenderungan kurang hidrasi.',
    recommendations: [
      'Cukupi asupan air putih bertahap sepanjang hari (30–35 mL/kg berat badan).',
      'Kurangi makanan tinggi garam, pengawet, dan konsumsi obat pereda nyeri tanpa anjuran dokter.',
    ],
    nutritionTips: ['Air putih cukup', 'Semangka & timun', 'Paprika merah', 'Kembang kol'],
    parameters: [
      { id: 'rn-uro', name: 'Indeks Urobilinogen', unit: 'Index', minNormal: 2.76, maxNormal: 5.42, precision: 2, lowNote: 'Kadar urobilinogen rendah.', highNote: 'Peningkatan beban ekskresi metabolit.', normalNote: 'Ekskresi urin normal.' },
      { id: 'rn-bun', name: 'Nitrogen Urea Darah (BUN)', unit: 'mmol/L', minNormal: 4.57, maxNormal: 6.48, precision: 2, lowNote: 'Asupan protein sangat rendah.', highNote: 'BUN meningkat, perbanyak hidrasi dan seimbangkan porsi protein hewani.', normalNote: 'Klirens urea darah normal.' },
      { id: 'rn-prot', name: 'Proteinuria Resonansi', unit: 'mg/dL', minNormal: 1.57, maxNormal: 4.07, precision: 2, lowNote: 'Membran filtrasi ginjal rapat dan sehat.', highNote: 'Indikasi kebocoran protein mikro ringan, evaluasi hidrasi & tekanan darah.', normalNote: 'Filtrasi protein glomerulus baik.' },
    ],
  },
  {
    index: 8,
    id: 'paru_paru',
    name: 'Fungsi Paru-Paru (Respirasi)',
    shortName: 'Paru-Paru',
    category: 'Organ Vital',
    region3D: 'chest',
    anchor3D: [-0.12, 1.36, 0.06],
    resonanceFreqHz: 1.94,
    summaryNormal: 'Kapasitas vital paru, pertukaran oksigen alveolar, dan resistensi saluran napas baik.',
    summaryDeviation: 'Kapasitas ekspirasi sedikit menurun atau terdapat iritasi ringan pada saluran napas.',
    recommendations: [
      'Latih pernapasan diafragma dalam 10 menit setiap pagi di ruang terbuka.',
      'Hindari paparan asap rokok, debu halus, dan gunakan masker saat kualitas udara buruk.',
    ],
    nutritionTips: ['Apel & pir', 'Jahe & madu', 'Bayam', 'Tomat kaya likopen'],
    parameters: [
      { id: 'lg-vc', name: 'Kapasitas Vital Paru (VC)', unit: 'mL', minNormal: 3348, maxNormal: 3529, precision: 0, lowNote: 'Volume ekspansi paru agak terbatas, lakukan olahraga kardio rutin.', highNote: 'Kapasitas vital paru sangat prima.', normalNote: 'Volume pernapasan optimal.' },
      { id: 'lg-tlc', name: 'Kapasitas Total Paru (TLC)', unit: 'mL', minNormal: 4301, maxNormal: 4782, precision: 0, lowNote: 'Kapasitas total sedikit menurun.', highNote: 'Kapasitas udara paru luas.', normalNote: 'Volume total paru seimbang.' },
      { id: 'lg-ao2', name: 'Kadar Oksigen Arteri (PaO2)', unit: 'mmHg', minNormal: 17.90, maxNormal: 22.84, precision: 2, lowNote: 'Saturasi pertukaran gas sedikit menurun, perbaiki ventilasi ruangan.', highNote: 'Oksigenasi jaringan sangat tinggi.', normalNote: 'Pertukaran O2-CO2 alveolar efisien.' },
    ],
  },
  {
    index: 9,
    id: 'saraf_otak',
    name: 'Saraf Otak (Serebral)',
    shortName: 'Saraf Otak',
    category: 'Organ Vital',
    region3D: 'head',
    anchor3D: [0.0, 1.73, 0.02],
    resonanceFreqHz: 7.83,
    summaryNormal: 'Suplai oksigen jaringan otak, indeks memori, dan kestabilan saraf otonom sangat baik.',
    summaryDeviation: 'Indeks kelelahan mental atau penurunan sirkulasi mikroserebral terdeteksi.',
    recommendations: [
      'Terapkan teknik jeda kerja 5 menit tiap 50 menit menatap layar.',
      'Jaga jadwal tidur konsisten dan kurangi paparan cahaya biru sebelum tidur.',
    ],
    nutritionTips: ['Kacang kenari (walnut)', 'Blueberry', 'Telur (kolin)', 'Ikan teri / sarden'],
    parameters: [
      { id: 'br-supp', name: 'Status Suplai Darah Otak', unit: 'Index', minNormal: 143.37, maxNormal: 210.81, precision: 2, lowNote: 'Aliran darah serebral melemah, sering memicu pusing atau kurang fokus.', highNote: 'Aliran perfusi serebral sangat aktif.', normalNote: 'Perfusi darah jaringan otak seimbang.' },
      { id: 'br-emo', name: 'Indeks Sentimen & Stres Saraf', unit: 'Index', minNormal: 0.11, maxNormal: 0.41, precision: 2, lowNote: 'Ketenangan saraf terjaga.', highNote: 'Beban stres saraf simpatis tinggi, lakukan relaksasi napas.', normalNote: 'Keseimbangan emosi & saraf baik.' },
      { id: 'br-mem', name: 'Indeks Memori (ZS)', unit: 'Index', minNormal: 0.44, maxNormal: 1.21, precision: 2, lowNote: 'Konsentrasi & daya ingat jangka pendek menurun akibat kelelahan.', highNote: 'Daya tangkap memori sangat tajam.', normalNote: 'Kinerja kognitif & memori stabil.' },
    ],
  },
  {
    index: 10,
    id: 'penyakit_tulang',
    name: 'Penyakit Tulang & Sendi Vertebra',
    shortName: 'Tulang Belakang',
    category: 'Tulang & Sendi',
    region3D: 'skeleton',
    anchor3D: [0.0, 1.25, -0.07],
    resonanceFreqHz: 4.52,
    summaryNormal: 'Integritas tulang belakang leher, pinggang, dan bantalan sendi berada dalam kondisi stabil.',
    summaryDeviation: 'Terdapat indikasi ketegangan otot paraspinal atau pengerasan ringan ligamen servikal/lumbal.',
    recommendations: [
      'Perbaiki ergonomi duduk: layar sejajar mata dan gunakan penyangga pinggang.',
      'Lakukan peregangan leher dan punggung bawah setiap 1–2 jam bekerja.',
    ],
    nutritionTips: ['Kaldu tulang', 'Ikan teri tawar', 'Sayuran hijau tua', 'Biji wijen'],
    parameters: [
      { id: 'bn-lum', name: 'Protrusi Diskus Lumbalis', unit: 'Index', minNormal: 1.25, maxNormal: 4.30, precision: 2, lowNote: 'Kelenturan bantalan pinggang baik.', highNote: 'Tekanan mekanis pada ruas pinggang meningkat, hindari mengangkat beban membungkuk.', normalNote: 'Ruas tulang belakang pinggang stabil.' },
      { id: 'bn-cerv', name: 'Kalsifikasi Servikal (Leher)', unit: 'Index', minNormal: 1.40, maxNormal: 4.21, precision: 2, lowNote: 'Mobilitas leher leluasa.', highNote: 'Ketegangan/kekakuan leher terdeteksi, kurangi menunduk lama.', normalNote: 'Struktur tulang leher normal.' },
      { id: 'bn-adh', name: 'Adhesi Otot Bahu', unit: 'Index', minNormal: 0.14, maxNormal: 0.40, precision: 2, lowNote: 'Otot bahu rileks.', highNote: 'Kekakuan jaringan ikat bahu meningkat, lakukan peregangan rotasi bahu.', normalNote: 'Fleksibilitas sendi bahu baik.' },
    ],
  },
  {
    index: 11,
    id: 'kepadatan_tulang',
    name: 'Kepadatan Mineral Tulang (BMD)',
    shortName: 'Kepadatan Tulang',
    category: 'Tulang & Sendi',
    region3D: 'skeleton',
    anchor3D: [-0.14, 0.72, 0.0],
    resonanceFreqHz: 4.88,
    summaryNormal: 'Kepadatan massa tulang (BMD), indeks kalsium matriks tulang, dan keseimbangan osteoklas terjaga.',
    summaryDeviation: 'Terdeteksi penurunan awal kepadatan mineral tulang atau peningkatan laju kehilangan kalsium tulang.',
    recommendations: [
      'Lakukan olahraga beban tubuh (jalan kaki, naik tangga, atau angkat beban ringan) 3x seminggu.',
      'Dapatkan paparan sinar matahari pagi 10–15 menit untuk aktivasi Vitamin D3 alami.',
    ],
    nutritionTips: ['Susu / yogurt rendah lemak', 'Tahu & tempe', 'Sarden bertulang lunak', 'Brokoli'],
    parameters: [
      { id: 'bmd-ost', name: 'Koefisien Osteoklas', unit: 'Index', minNormal: 86.73, maxNormal: 180.97, precision: 2, lowNote: 'Resorpsi tulang lambat dan stabil.', highNote: 'Aktivitas perombakan tulang meningkat, perhatikan kecukupan kalsium & vitamin D.', normalNote: 'Laju remodeling tulang normal.' },
      { id: 'bmd-loss', name: 'Laju Kehilangan Kalsium Tulang', unit: 'Index', minNormal: 0.21, maxNormal: 0.78, precision: 2, lowNote: 'Retensi kalsium tulang kuat.', highNote: 'Kehilangan kalsium tulang meningkat, batasi kopi & minuman bersoda berlebih.', normalNote: 'Keseimbangan mineral tulang terjaga.' },
      { id: 'bmd-bmd', name: 'Kepadatan Mineral Tulang (BMD)', unit: 'g/cm²', minNormal: 0.43, maxNormal: 0.79, precision: 2, lowNote: 'Kepadatan massa tulang menurun (risiko osteopenia awal).', highNote: 'Massa tulang padat dan kuat.', normalNote: 'Kepadatan tulang berada di rentang sehat.' },
    ],
  },
  {
    index: 12,
    id: 'rematik_tulang',
    name: 'Penyakit Tulang Rematik & Sendi',
    shortName: 'Sendi & Rematik',
    category: 'Tulang & Sendi',
    region3D: 'skeleton',
    anchor3D: [0.15, 0.65, 0.03],
    resonanceFreqHz: 4.64,
    summaryNormal: 'Sendi lutut, pergelangan, dan jaringan sinovial bebas dari inflamasi maupun penumpukan kristal.',
    summaryDeviation: 'Terdeteksi sensitivitas inflamasi sendi ringan atau peningkatan faktor kekakuan pagi hari.',
    recommendations: [
      'Jaga sendi tetap aktif dengan latihan low-impact seperti berenang atau yoga.',
      'Kompres hangat area sendi yang terasa kaku pada pagi hari.',
    ],
    nutritionTips: ['Kunyit (kurkumin)', 'Jahe merah', 'Ikan kembung', 'Ceri / beri'],
    parameters: [
      { id: 'rm-rf', name: 'Koefisien Faktor Rematik', unit: 'IU/mL', minNormal: 0.34, maxNormal: 1.56, precision: 2, lowNote: 'Aktivitas inflamasi sendi sangat minimal.', highNote: 'Faktor peradangan sendi meningkat, kurangi gula rafinasi dan daging olahan.', normalNote: 'Tidak ada tanda inflamasi aktif.' },
      { id: 'rm-hy', name: 'Indeks Hiperosteogeni', unit: 'Index', minNormal: 2.95, maxNormal: 5.54, precision: 2, lowNote: 'Struktur tepi sendi halus.', highNote: 'Beban gesekan sendi meningkat.', normalNote: 'Bantalan rawan sendi baik.' },
    ],
  },
  {
    index: 13,
    id: 'pertumbuhan_tulang',
    name: 'Indeks Pertumbuhan & Regenerasi Tulang',
    shortName: 'Regenerasi Tulang',
    category: 'Tulang & Sendi',
    region3D: 'skeleton',
    anchor3D: [0.0, 0.45, 0.0],
    resonanceFreqHz: 4.95,
    summaryNormal: 'Aktivitas osteoblas, alkalin fosfatase tulang, dan regenerasi kartilago berfungsi seimbang.',
    summaryDeviation: 'Laju regenerasi jaringan tulang rawan dan sintesis kolagen tipe-II agak melambat.',
    recommendations: [
      'Kombinasikan asupan protein berkualitas dengan vitamin C untuk sintesis kolagen tulang.',
      'Pastikan tidur malam nyenyak karena hormon pertumbuhan dan perbaikan jaringan aktif saat tidur dalam.',
    ],
    nutritionTips: ['Telur', 'Jeruk & jambu biji (Vit C)', 'Kacang kedelai', 'Ikan kakap'],
    parameters: [
      { id: 'pt-bap', name: 'Alkaline Phosphatase Tulang', unit: 'μg/L', minNormal: 0.43, maxNormal: 0.79, precision: 2, lowNote: 'Aktivitas pembentukan sel tulang baru melambat.', highNote: 'Pembentukan matriks tulang sangat aktif.', normalNote: 'Regenerasi sel tulang stabil.' },
      { id: 'pt-ost', name: 'Osteokalsin', unit: 'ng/mL', minNormal: 0.52, maxNormal: 0.88, precision: 2, lowNote: 'Kadar osteokalsin rendah, butuh dukungan Vitamin K2 & D3.', highNote: 'Osteokalsin optimal.', normalNote: 'Pengikatan kalsium pada matriks tulang baik.' },
      { id: 'pt-cart', name: 'Indeks Penyembuhan Kartilago', unit: 'Index', minNormal: 0.48, maxNormal: 0.91, precision: 2, lowNote: 'Elastisitas tulang rawan menurun.', highNote: 'Pemulihan tulang rawan baik.', normalNote: 'Kondisi kartilago sendi normal.' },
    ],
  },
  {
    index: 14,
    id: 'gula_darah',
    name: 'Gula Darah & Metabolisme Glukosa',
    shortName: 'Gula Darah',
    category: 'Metabolisme & Darah',
    region3D: 'vascular',
    anchor3D: [0.08, 0.98, 0.08],
    resonanceFreqHz: 5.15,
    summaryNormal: 'Kadar glukosa darah puasa, koefisien sensitivitas insulin, dan kontrol glikemik harian stabil.',
    summaryDeviation: 'Terdeteksi peningkatan kecenderungan gula darah atau kenaikan gula urin resonansi.',
    recommendations: [
      'Terapkan urutan makan: konsumsi sayur/serat dulu, lalu protein, baru karbohidrat.',
      'Berjalan santai 10–15 menit setelah makan utama untuk membantu otot menyerap glukosa.',
      'Batasi minuman manis kemasan, teh manis berlebih, dan tepung olahan.',
    ],
    nutritionTips: ['Beras merah / shirataki', 'Brokoli & buncis', 'Kacang almond', 'Kayu manis'],
    parameters: [
      { id: 'gd-fast', name: 'Koefisien Gula Darah Puasa', unit: 'mg/dL', minNormal: 72.0, maxNormal: 99.0, precision: 1, lowNote: 'Gula darah cenderung rendah, jangan menunda jam makan terlalu lama.', highNote: 'Kecenderungan hiperglikemia ringan, kurangi karbohidrat sederhana & cek lab GDP.', normalNote: 'Kadar glukosa darah puasa ideal.' },
      { id: 'gd-hba1c', name: 'Estimasi Indeks Glikasi (HbA1c)', unit: '%', minNormal: 4.3, maxNormal: 5.6, precision: 2, lowNote: 'Indeks glikasi rendah.', highNote: 'Indeks glikasi meningkat (area pradiabetes), perketat pola makan rendah indeks glikemik.', normalNote: 'Kontrol gula darah 3 bulan terakhir baik.' },
      { id: 'gd-ins', name: 'Indeks Resistensi Insulin (HOMA)', unit: 'Index', minNormal: 0.85, maxNormal: 2.15, precision: 2, lowNote: 'Sensitivitas insulin sangat tinggi.', highNote: 'Resistensi insulin meningkat, tingkatkan latihan kekuatan otot & kurangi lingkar pinggang.', normalNote: 'Sel tubuh merespons insulin dengan baik.' },
      { id: 'gd-urine', name: 'Koefisien Gula Urin', unit: 'Index', minNormal: 1.80, maxNormal: 3.90, precision: 2, lowNote: 'Tidak ada glukosuria.', highNote: 'Ambang ekskresi glukosa terlampaui ringan.', normalNote: 'Kadar gula urin normal.' },
    ],
  },
  {
    index: 15,
    id: 'kolesterol_total',
    name: 'Profil Lipid & Kolesterol Total',
    shortName: 'Kolesterol Total',
    category: 'Metabolisme & Darah',
    region3D: 'vascular',
    anchor3D: [-0.07, 1.24, 0.08],
    resonanceFreqHz: 5.38,
    summaryNormal: 'Kolesterol total, keseimbangan HDL/LDL, serta kadar trigliserida berada di rentang protektif.',
    summaryDeviation: 'Terdapat peningkatan kolesterol total, LDL, atau trigliserida yang perlu dikontrol lewat diet.',
    recommendations: [
      'Ganti metode menggoreng dengan mengukus, memanggang, atau menumis sedikit minyak zaitun.',
      'Konsumsi serat larut (oat, apel, kacang-kacangan) untuk membantu mengikat kolesterol berlebih.',
      'Lakukan olahraga kardio rutin untuk meningkatkan kolesterol baik (HDL).',
    ],
    nutritionTips: ['Oatmeal & chia seed', 'Ikan kembung / salmon', 'Alpukat', 'Edamame & tempe'],
    parameters: [
      { id: 'kl-tot', name: 'Kolesterol Total', unit: 'mg/dL', minNormal: 130.0, maxNormal: 199.0, precision: 1, lowNote: 'Kolesterol total rendah, pastikan asupan lemak sehat cukup untuk hormon.', highNote: 'Kolesterol total melampaui batas optimal (<200 mg/dL), kurangi lemak jenuh & jeroan.', normalNote: 'Kadar kolesterol total sehat.' },
      { id: 'kl-ldl', name: 'LDL (Kolesterol Jahat)', unit: 'mg/dL', minNormal: 60.0, maxNormal: 129.0, precision: 1, lowNote: 'LDL sangat rendah.', highNote: 'LDL meningkat, perbanyak serat larut dan hindari gorengan berulang.', normalNote: 'LDL berada pada batas aman.' },
      { id: 'kl-hdl', name: 'HDL (Kolesterol Baik)', unit: 'mg/dL', minNormal: 45.0, maxNormal: 85.0, precision: 1, lowNote: 'HDL rendah, perlu ditingkatkan dengan olahraga aerobik dan lemak tak jenuh.', highNote: 'HDL tinggi memberikan perlindungan vaskular baik.', normalNote: 'Kadar HDL protektif.' },
      { id: 'kl-tg', name: 'Trigliserida (TG)', unit: 'mg/dL', minNormal: 55.0, maxNormal: 149.0, precision: 1, lowNote: 'Trigliserida rendah.', highNote: 'Trigliserida tinggi, kurangi gula, minuman manis, dan tepung putih.', normalNote: 'Trigliserida stabil.' },
    ],
  },
  {
    index: 16,
    id: 'asam_urat',
    name: 'Asam Urat & Metabolisme Purin',
    shortName: 'Asam Urat',
    category: 'Metabolisme & Darah',
    region3D: 'pelvis',
    anchor3D: [0.11, 0.85, 0.02],
    resonanceFreqHz: 5.62,
    summaryNormal: 'Ekskresi asam urat ginjal dan metabolisme purin harian seimbang tanpa penumpukan kristal.',
    summaryDeviation: 'Terdeteksi kecenderungan peningkatan asam urat atau perlambatan ekskresi purin.',
    recommendations: [
      'Batasi makanan tinggi purin seperti jeroan, ekstrak kaldu daging pekat, emping melinjo, dan seafood tertentu.',
      'Minum air putih minimal 2.5 liter/hari untuk membantu ginjal membuang kelebihan asam urat.',
      'Hindari minuman tinggi fruktosa (sirup/soda) yang menghambat pembuangan asam urat.',
    ],
    nutritionTips: ['Buah ceri & stroberi', 'Seledri & timun', 'Air putih hangat', 'Vitamin C alami'],
    parameters: [
      { id: 'au-val', name: 'Kadar Asam Urat Darah', unit: 'mg/dL', minNormal: 3.1, maxNormal: 6.8, precision: 2, lowNote: 'Asam urat rendah.', highNote: 'Asam urat meningkat, kurangi purin & perbanyak air putih serta sayur alkali.', normalNote: 'Kadar asam urat darah normal.' },
      { id: 'au-pur', name: 'Koefisien Metabolisme Purin', unit: 'Index', minNormal: 0.45, maxNormal: 1.25, precision: 2, lowNote: 'Pemecahan purin efisien.', highNote: 'Beban pemecahan purin tinggi.', normalNote: 'Metabolisme purin seimbang.' },
      { id: 'au-crys', name: 'Indeks Kristalisasi Sendi Perifer', unit: 'Index', minNormal: 0.12, maxNormal: 0.48, precision: 2, lowNote: 'Sendi bebas endapan kristal.', highNote: 'Risiko penumpukan kristal urat di ujung sendi kaki/tangan.', normalNote: 'Tidak ada indikasi kristalisasi.' },
    ],
  },
  {
    index: 17,
    id: 'kalsium_magnesium',
    name: 'Elemen Jejak — Kalsium & Magnesium',
    shortName: 'Kalsium & Mg',
    category: 'Vitamin & Mineral',
    region3D: 'skeleton',
    anchor3D: [-0.08, 1.38, 0.03],
    resonanceFreqHz: 6.04,
    summaryNormal: 'Ketersediaan ion Kalsium (Ca) dan Magnesium (Mg) untuk saraf, otot, dan tulang tercukupi.',
    summaryDeviation: 'Asupan atau penyerapan Kalsium dan Magnesium berada di bawah ambang optimal tubuh.',
    recommendations: [
      'Penuhi kebutuhan kalsium harian (1000 mg) dari sumber alami yang mudah diserap.',
      'Hindari konsumsi teh/kopi pekat bersamaan dengan makanan kaya mineral karena menghambat penyerapan.',
    ],
    nutritionTips: ['Ikan teri / sarden', 'Tahu sutra & tempe', 'Bayam & kale', 'Kacang mete / labu'],
    parameters: [
      { id: 'mn-ca', name: 'Kalsium (Ca)', unit: 'mg/L', minNormal: 1.21, maxNormal: 3.30, precision: 2, lowNote: 'Defisiensi kalsium ringan, tingkatkan konsumsi susu/ikan bertulang lunak & berjemur pagi.', highNote: 'Kadar kalsium sirkulasi tinggi, pastikan kecukupan hidrasi & Vitamin K2.', normalNote: 'Kadar kalsium jaringan optimal.' },
      { id: 'mn-mg', name: 'Magnesium (Mg)', unit: 'mg/L', minNormal: 0.45, maxNormal: 1.32, precision: 2, lowNote: 'Magnesium rendah sering memicu kram otot, kedutan, atau sulit tidur nyenyak.', highNote: 'Magnesium mencukupi.', normalNote: 'Keseimbangan magnesium neuromuskular baik.' },
      { id: 'mn-p', name: 'Fosfor (P)', unit: 'mg/L', minNormal: 1.19, maxNormal: 1.98, precision: 2, lowNote: 'Fosfor rendah.', highNote: 'Fosfor berlebih (sering dari minuman bersoda/makanan olahan).', normalNote: 'Rasio kalsium-fosfor seimbang.' },
    ],
  },
  {
    index: 18,
    id: 'zinc_trace',
    name: 'Elemen Jejak — Zinc, Zat Besi & Selenium',
    shortName: 'Zinc & Trace Mineral',
    category: 'Vitamin & Mineral',
    region3D: 'vascular',
    anchor3D: [0.12, 1.24, 0.04],
    resonanceFreqHz: 6.28,
    summaryNormal: 'Kadar Zinc (Zn), Zat Besi (Fe), Selenium (Se), dan Yodium mendukung imunitas serta regenerasi sel.',
    summaryDeviation: 'Terdapat penurunan cadangan Zinc atau Zat Besi yang memengaruhi imunitas dan energi.',
    recommendations: [
      'Konsumsi sumber Zinc alami seperti biji labu, daging tanpa lemak, telur, dan kacang-kacangan.',
      'Padukan makanan sumber zat besi dengan buah tinggi Vitamin C agar penyerapan maksimal.',
    ],
    nutritionTips: ['Biji labu (pumpkin seed)', 'Tiram / udang', 'Daging sapi tanpa lemak', 'Kacang Brazil (Selenium)'],
    parameters: [
      { id: 'zn-val', name: 'Zinc / Seng (Zn)', unit: 'mg/L', minNormal: 1.14, maxNormal: 1.98, precision: 2, lowNote: 'Zinc rendah dapat menurunkan imunitas, pemulihan luka, serta nafsu makan.', highNote: 'Kadar zinc tinggi.', normalNote: 'Kadar Zinc optimal untuk sintesis enzim & imun.' },
      { id: 'zn-fe', name: 'Zat Besi (Fe)', unit: 'mg/L', minNormal: 1.15, maxNormal: 1.84, precision: 2, lowNote: 'Cadangan zat besi menurun, berisiko mudah lelah dan pucat.', highNote: 'Cadangan besi tinggi.', normalNote: 'Zat besi mendukung transport oksigen darah.' },
      { id: 'zn-se', name: 'Selenium (Se)', unit: 'μg/L', minNormal: 0.84, maxNormal: 1.44, precision: 2, lowNote: 'Selenium rendah mengurangi perlindungan antioksidan tiroid.', highNote: 'Selenium cukup.', normalNote: 'Selenium mendukung fungsi tiroid & antioksidan.' },
      { id: 'zn-i', name: 'Yodium (I)', unit: 'μg/L', minNormal: 1.42, maxNormal: 2.24, precision: 2, lowNote: 'Yodium kurang optimal untuk hormon tiroid.', highNote: 'Yodium berlebih.', normalNote: 'Kadar yodium seimbang.' },
    ],
  },
  {
    index: 19,
    id: 'vitamin',
    name: 'Profil Vitamin Lengkap (A, B, C, D3, E, K)',
    shortName: 'Vitamin',
    category: 'Vitamin & Mineral',
    region3D: 'vascular',
    anchor3D: [0.0, 1.45, 0.07],
    resonanceFreqHz: 6.74,
    summaryNormal: 'Status mikronutrien Vitamin A, kompleks B, Vitamin C, Vitamin D3, E, dan K berada pada level memadai.',
    summaryDeviation: 'Terdeteksi defisiensi pada satu atau lebih vitamin esensial (terutama Vitamin D3 / B kompleks / C).',
    recommendations: [
      'Terapkan prinsip piring makan berwarna (minimal 3 warna sayur & buah per hari).',
      'Berjemur sinar matahari pagi pukul 08.00–09.30 selama 10–15 menit untuk menjaga Vitamin D3.',
    ],
    nutritionTips: ['Jambu biji & jeruk (Vit C)', 'Ikan salmon & telur (Vit D3)', 'Wortel & ubi (Vit A)', 'Biji bunga matahari (Vit E)'],
    parameters: [
      { id: 'vit-a', name: 'Vitamin A', unit: 'mg/L', minNormal: 0.34, maxNormal: 0.84, precision: 2, lowNote: 'Vitamin A rendah, tingkatkan asupan beta-karoten untuk kesehatan mata & kulit.', highNote: 'Vitamin A cukup tinggi.', normalNote: 'Vitamin A mencukupi.' },
      { id: 'vit-b6', name: 'Vitamin B6 & B12', unit: 'μg/L', minNormal: 1.24, maxNormal: 2.38, precision: 2, lowNote: 'Vitamin B neurotropik rendah, perbanyak telur, ikan, dan kacang-kacangan.', highNote: 'Vitamin B kompleks optimal.', normalNote: 'Metabolisme energi saraf terjaga.' },
      { id: 'vit-c', name: 'Vitamin C', unit: 'mg/L', minNormal: 4.54, maxNormal: 6.02, precision: 2, lowNote: 'Vitamin C rendah, daya tahan tubuh dan produksi kolagen kurang optimal.', highNote: 'Antioksidan Vitamin C tinggi.', normalNote: 'Kadar Vitamin C sangat baik.' },
      { id: 'vit-d3', name: 'Vitamin D3 (25-OH)', unit: 'ng/mL', minNormal: 30.0, maxNormal: 65.0, precision: 1, lowNote: 'Vitamin D3 rendah (<30 ng/mL), sangat penting untuk penyerapan kalsium & imun.', highNote: 'Vitamin D3 cukup tinggi.', normalNote: 'Kadar Vitamin D3 ideal.' },
      { id: 'vit-e', name: 'Vitamin E & K', unit: 'mg/L', minNormal: 4.82, maxNormal: 7.01, precision: 2, lowNote: 'Perlindungan membran sel antioksidan agak rendah.', highNote: 'Kadar Vitamin E & K baik.', normalNote: 'Vitamin E & K seimbang.' },
    ],
  },
  {
    index: 20,
    id: 'asam_amino',
    name: 'Asam Amino Esensial',
    shortName: 'Asam Amino',
    category: 'Vitamin & Mineral',
    region3D: 'chest',
    anchor3D: [0.14, 1.32, -0.02],
    resonanceFreqHz: 6.91,
    summaryNormal: 'Keseimbangan Lisin, Triptofan, Fenilalanin, dan Valin mendukung perbaikan otot & neurotransmiter.',
    summaryDeviation: 'Ketersediaan asam amino pembangun jaringan dan prekursor tidur (triptofan) agak menurun.',
    recommendations: [
      'Pastikan setiap porsi makan utama mengandung sumber protein lengkap (hewani atau kombinasi nabati).',
      'Konsumsi protein pasca-aktivitas fisik untuk mencegah pemecahan massa otot.',
    ],
    nutritionTips: ['Telur utuh', 'Dada ayam / ikan', 'Tempe & tahu', 'Kacang kedelai edamame'],
    parameters: [
      { id: 'aa-lys', name: 'Lisin (Lysine)', unit: 'μmol/L', minNormal: 0.25, maxNormal: 0.78, precision: 2, lowNote: 'Lisin rendah dapat memperlambat perbaikan jaringan dan penyerapan kalsium.', highNote: 'Lisin optimal.', normalNote: 'Kadar lisin normal.' },
      { id: 'aa-trp', name: 'Triptofan (Tryptophan)', unit: 'μmol/L', minNormal: 2.37, maxNormal: 3.70, precision: 2, lowNote: 'Triptofan rendah memengaruhi produksi serotonin & kualitas tidur.', highNote: 'Triptofan memadai.', normalNote: 'Prekursor relaksasi & tidur baik.' },
      { id: 'aa-bcaa', name: 'Valin & Leusin (BCAA)', unit: 'μmol/L', minNormal: 2.01, maxNormal: 4.56, precision: 2, lowNote: 'Cadangan asam amino otot menurun.', highNote: 'Kapasitas pemulihan otot baik.', normalNote: 'Massa protein otot terjaga.' },
    ],
  },
  {
    index: 21,
    id: 'koenzim',
    name: 'Koenzim & Energi Seluler (CoQ10)',
    shortName: 'Koenzim',
    category: 'Vitamin & Mineral',
    region3D: 'chest',
    anchor3D: [-0.03, 1.29, 0.09],
    resonanceFreqHz: 7.12,
    summaryNormal: 'Kadar CoQ10, Glutathione, dan Nikotinamida mendukung produksi ATP mitokondria secara optimal.',
    summaryDeviation: 'Penurunan koenzim seluler dapat menyebabkan tubuh lebih cepat lelah dan pemulihan lambat.',
    recommendations: [
      'Kurangi stres oksidatif dengan tidur berkualitas dan hindari begadang kronis.',
      'Konsumsi makanan kaya antioksidan alami dan lemak sehat untuk mendukung mitokondria.',
    ],
    nutritionTips: ['Jantung/daging ikan sarden', 'Bayam', 'Brokoli', 'Kacang tanah panggang tanpa garam'],
    parameters: [
      { id: 'kz-coq10', name: 'Koenzim Q10 (CoQ10)', unit: 'mg/L', minNormal: 0.71, maxNormal: 1.54, precision: 2, lowNote: 'Energi seluler mitokondria menurun, sering terasa cepat lelah.', highNote: 'Produksi energi sel sangat baik.', normalNote: 'Kadar CoQ10 memadai.' },
      { id: 'kz-gsh', name: 'Glutathione (GSH)', unit: 'mg/L', minNormal: 0.92, maxNormal: 1.85, precision: 2, lowNote: 'Pertahanan antioksidan utama tubuh menurun.', highNote: 'Kapasitas netralisir radikal bebas kuat.', normalNote: 'Antioksidan seluler normal.' },
    ],
  },
  {
    index: 22,
    id: 'endokrin',
    name: 'Sistem Endokrin & Tiroid',
    shortName: 'Endokrin & Tiroid',
    category: 'Organ Vital',
    region3D: 'head',
    anchor3D: [0.0, 1.53, 0.06],
    resonanceFreqHz: 7.42,
    summaryNormal: 'Sekresi hormon tiroid, kelenjar adrenal, dan pituitari mengatur metabolisme basal secara harmonis.',
    summaryDeviation: 'Terdapat fluktuasi ringan hormon stres adrenal (kortisol) atau keseimbangan sekresi tiroid.',
    recommendations: [
      'Kelola stres harian agar aksis hipotalamus-pituitari-adrenal tetap seimbang.',
      'Jaga jam tidur dan hindari diet ekstrem yang menekan fungsi tiroid.',
    ],
    nutritionTips: ['Rumput laut (yodium alami)', 'Telur', 'Kacang Brazil', 'Makanan tinggi magnesium'],
    parameters: [
      { id: 'ed-tsh', name: 'Indeks Sekresi Tiroid (FT4/TSH)', unit: 'Index', minNormal: 2.95, maxNormal: 5.54, precision: 2, lowNote: 'Metabolisme basal cenderung melambat (hipoaktif ringan).', highNote: 'Aktivitas tiroid meningkat, pantau detak jantung & berat badan.', normalNote: 'Keseimbangan hormon tiroid baik.' },
      { id: 'ed-adr', name: 'Indeks Kelenjar Adrenal', unit: 'Index', minNormal: 2.41, maxNormal: 3.13, precision: 2, lowNote: 'Kelelahan kelenjar adrenal akibat stres berkepanjangan.', highNote: 'Respons kortisol stres meningkat.', normalNote: 'Adaptasi stres adrenal stabil.' },
      { id: 'ed-pit', name: 'Indeks Sekresi Pituitari', unit: 'Index', minNormal: 2.16, maxNormal: 3.84, precision: 2, lowNote: 'Regulasi hormon sentral agak melemah.', highNote: 'Aktivitas pituitari meningkat.', normalNote: 'Koordinasi hormon pituitari normal.' },
    ],
  },
  {
    index: 23,
    id: 'imunitas',
    name: 'Sistem Kekebalan Tubuh (Imunitas)',
    shortName: 'Imunitas',
    category: 'Organ Vital',
    region3D: 'chest',
    anchor3D: [0.0, 1.41, 0.05],
    resonanceFreqHz: 7.65,
    summaryNormal: 'Indeks limfa, imunoglobulin, dan respons pertahanan mukosa pernapasan/pencernaan sangat solid.',
    summaryDeviation: 'Daya tahan imun menurun sementara akibat kelelahan, kurang tidur, atau defisiensi mikronutrien.',
    recommendations: [
      'Prioritaskan tidur nyenyak 7–8 jam untuk menjaga regenerasi sel T dan antibodi.',
      'Rutin berolahraga moderat dan kelola kebersihan saluran cerna (70% imun berada di usus).',
    ],
    nutritionTips: ['Bawang putih', 'Jamur shiitake', 'Yogurt probiotik', 'Jeruk & kiwi'],
    parameters: [
      { id: 'im-lym', name: 'Indeks Kelenjar Limfa', unit: 'Index', minNormal: 133.4, maxNormal: 140.8, precision: 1, lowNote: 'Respons limfatik menurun.', highNote: 'Kelenjar limfa sedang aktif merespons paparan patogen.', normalNote: 'Sistem limfatik seimbang.' },
      { id: 'im-ig', name: 'Indeks Imunoglobulin (IgG/IgA)', unit: 'Index', minNormal: 3.71, maxNormal: 6.98, precision: 2, lowNote: 'Pertahanan antibodi agak rendah, perkuat asupan protein, Zinc, dan Vitamin C.', highNote: 'Respons antibodi tinggi.', normalNote: 'Kadar imunoglobulin normal.' },
      { id: 'im-muco', name: 'Indeks Kekebalan Mukosa', unit: 'Index', minNormal: 0.71, maxNormal: 1.45, precision: 2, lowNote: 'Pertahanan mukosa hidung/tenggorokan menurun.', highNote: 'Perlindungan mukosa kuat.', normalNote: 'Imunitas mukosa sehat.' },
    ],
  },
  {
    index: 24,
    id: 'toksin',
    name: 'Toksin Manusia & Logam Berat',
    shortName: 'Toksin & Detoks',
    category: 'Sistem Lainnya',
    region3D: 'abdomen',
    anchor3D: [-0.04, 1.14, 0.05],
    resonanceFreqHz: 8.10,
    summaryNormal: 'Beban radikal bebas, residu pestisida, dan akumulasi logam berat berada pada tingkat minimal.',
    summaryDeviation: 'Terdapat peningkatan beban radikal bebas atau paparan polutan lingkungan yang perlu didetoksifikasi.',
    recommendations: [
      'Cuci bersih sayur dan buah dengan air mengalir sebelum dikonsumsi.',
      'Perbanyak konsumsi sayuran silangan (brokoli, kubis) dan cukup air putih untuk membantu detoks hati & ginjal.',
    ],
    nutritionTips: ['Daun ketumbar (cilantro)', 'Brokoli', 'Teh hijau', 'Air lemon'],
    parameters: [
      { id: 'tx-rad', name: 'Indeks Radikal Bebas', unit: 'Index', minNormal: 0.12, maxNormal: 0.45, precision: 2, lowNote: 'Stres oksidatif rendah.', highNote: 'Radikal bebas tinggi akibat polusi, gorengan, atau kurang tidur.', normalNote: 'Keseimbangan oksidan-antioksidan baik.' },
      { id: 'tx-hm', name: 'Residu Logam Berat (Pb/Hg)', unit: 'Index', minNormal: 0.05, maxNormal: 0.34, precision: 2, lowNote: 'Akumulasi logam berat minimal.', highNote: 'Terdeteksi paparan logam berat ringan dari polusi/makanan laut besar.', normalNote: 'Batas aman logam berat.' },
      { id: 'tx-pest', name: 'Residu Bahan Kimia & Pestisida', unit: 'Index', minNormal: 0.08, maxNormal: 0.38, precision: 2, lowNote: 'Residu rendah.', highNote: 'Cuci bahan pangan lebih teliti dan kurangi kemasan plastik panas.', normalNote: 'Beban residu kimia rendah.' },
    ],
  },
  {
    index: 25,
    id: 'kualitas_fisik',
    name: 'Kualitas Fisik Dasar & pH Tubuh',
    shortName: 'Fisik Dasar & pH',
    category: 'Sistem Lainnya',
    region3D: 'vascular',
    anchor3D: [0.0, 1.18, 0.0],
    resonanceFreqHz: 8.44,
    summaryNormal: 'Tingkat hidrasi seluler, kapasitas respons tubuh, dan keseimbangan asam-basa (pH) sangat stabil.',
    summaryDeviation: 'Terdeteksi tanda dehidrasi ringan intraseluler atau kecenderungan kondisi tubuh lebih asam.',
    recommendations: [
      'Minum air putih segera setelah bangun tidur dan jaga asupan mineral seimbang.',
      'Seimbangkan porsi daging/gula dengan lebih banyak sayuran hijau yang bersifat alkali alami.',
    ],
    nutritionTips: ['Air mineral pH netral/alkali', 'Mentimun & seledri', 'Alpukat', 'Sayur bayam'],
    parameters: [
      { id: 'kf-hyd', name: 'Status Kekurangan Air (Hidrasi)', unit: 'Index', minNormal: 33.96, maxNormal: 37.64, precision: 2, lowNote: 'Hidrasi seluler kurang optimal, perbanyak minum air secara bertahap.', highNote: 'Keseimbangan cairan jaringan sangat baik.', normalNote: 'Hidrasi sel tubuh mencukupi.' },
      { id: 'kf-ph', name: 'Keseimbangan pH Jaringan', unit: 'pH', minNormal: 7.35, maxNormal: 7.45, precision: 2, lowNote: 'Jaringan cenderung sedikit asam (acidic), perbanyak sayur hijau.', highNote: 'Keseimbangan sedikit basa.', normalNote: 'pH fisiologis tubuh ideal.' },
      { id: 'kf-hypo', name: 'Indeks Hipoksia Jaringan', unit: 'Index', minNormal: 0.25, maxNormal: 0.65, precision: 2, lowNote: 'Oksigenasi sel sangat baik.', highNote: 'Suplai oksigen ke jaringan perifer menurun, lakukan latihan napas & kardio.', normalNote: 'Suplai oksigen seluler normal.' },
    ],
  },
  {
    index: 26,
    id: 'alergi',
    name: 'Alergi & Sensitivitas Imun',
    shortName: 'Alergi',
    category: 'Sistem Lainnya',
    region3D: 'head',
    anchor3D: [-0.08, 1.62, 0.07],
    resonanceFreqHz: 8.85,
    summaryNormal: 'Ambang sensitivitas terhadap debu, serbuk sari, protein susu, maupun makanan laut terkendali.',
    summaryDeviation: 'Terdapat peningkatan reaktivitas histamin terhadap pemicu lingkungan atau makanan tertentu.',
    recommendations: [
      'Jaga kebersihan sprei, bantal, dan sirkulasi filter AC di kamar tidur.',
      'Catat reaksi tubuh setelah mengonsumsi makanan pemicu alergi (food diary).',
    ],
    nutritionTips: ['Apel (quercetin)', 'Kunyit', 'Makanan tinggi Vitamin C', 'Teh chamomile'],
    parameters: [
      { id: 'al-dust', name: 'Sensitivitas Debu & Tungau', unit: 'Index', minNormal: 0.43, maxNormal: 1.15, precision: 2, lowNote: 'Toleransi baik terhadap debu.', highNote: 'Reaktivitas terhadap debu meningkat, bersihkan filter udara secara rutin.', normalNote: 'Respons saluran napas normal.' },
      { id: 'al-food', name: 'Indeks Sensitivitas Makanan', unit: 'Index', minNormal: 0.38, maxNormal: 1.08, precision: 2, lowNote: 'Toleransi pencernaan makanan baik.', highNote: 'Sensitivitas ringan terhadap bahan pangan tertentu (seafood/laktosa/gluten).', normalNote: 'Tidak ada reaktivitas makanan tinggi.' },
    ],
  },
  {
    index: 27,
    id: 'obesitas',
    name: 'Metabolisme Lemak & Komposisi Tubuh',
    shortName: 'Metabolisme Lemak',
    category: 'Metabolisme & Darah',
    region3D: 'abdomen',
    anchor3D: [0.05, 0.96, 0.11],
    resonanceFreqHz: 5.89,
    summaryNormal: 'Koefisien metabolisme lipid dan rasio pembakaran lemak brown adipose bekerja efisien.',
    summaryDeviation: 'Laju pembakaran lipid agak lambat sehingga berisiko menumpuk sebagai lemak viseral.',
    recommendations: [
      'Kombinasikan latihan kekuatan otot (2–3x/minggu) dan jalan kaki 8.000+ langkah harian.',
      'Hindari makan larut malam dan jaga defisit kalori moderat jika IMT berlebih.',
    ],
    nutritionTips: ['Teh hijau', 'Cabai (capsaicin)', 'Protein tanpa lemak', 'Sayuran tinggi serat'],
    parameters: [
      { id: 'ob-lip', name: 'Koefisien Metabolisme Lipid', unit: 'Index', minNormal: 1.99, maxNormal: 3.71, precision: 2, lowNote: 'Laju pemecahan lemak tubuh melambat.', highNote: 'Pembakaran energi lemak aktif.', normalNote: 'Metabolisme lemak seimbang.' },
      { id: 'ob-vis', name: 'Indeks Lemak Viseral', unit: 'Index', minNormal: 0.25, maxNormal: 0.85, precision: 2, lowNote: 'Lemak organ dalam sangat rendah.', highNote: 'Akumulasi lemak di sekitar rongga perut meningkat.', normalNote: 'Lemak viseral dalam batas sehat.' },
    ],
  },
  {
    index: 28,
    id: 'kulit_kolagen',
    name: 'Kulit & Jaringan Kolagen',
    shortName: 'Kulit & Kolagen',
    category: 'Sistem Lainnya',
    region3D: 'vascular',
    anchor3D: [0.16, 1.38, 0.04],
    resonanceFreqHz: 9.14,
    summaryNormal: 'Elastisitas dermis, indeks kelembapan kulit, dan kepadatan serat kolagen sangat terjaga.',
    summaryDeviation: 'Terdapat penurunan hidrasi kulit atau peningkatan stres oksidatif kolagen.',
    recommendations: [
      'Gunakan tabir surya SPF 30+ setiap beraktivitas di luar ruangan.',
      'Cukupi asupan air putih, protein, dan Vitamin C untuk merangsang sintesis kolagen alami.',
    ],
    nutritionTips: ['Kaldu tulang', 'Ikan kembung / salmon', 'Stroberi & kiwi', 'Tomat'],
    parameters: [
      { id: 'sk-col', name: 'Indeks Kolagen Kulit', unit: 'Index', minNormal: 4.47, maxNormal: 6.26, precision: 2, lowNote: 'Kepadatan kolagen menurun, perkuat asupan protein & Vitamin C.', highNote: 'Struktur kolagen kulit padat dan kenyal.', normalNote: 'Kolagen kulit terjaga baik.' },
      { id: 'sk-moi', name: 'Indeks Kelembapan Kulit', unit: 'Index', minNormal: 0.21, maxNormal: 0.68, precision: 2, lowNote: 'Kulit cenderung kering.', highNote: 'Kadar air lapisan dermis optimal.', normalNote: 'Hidrasi kulit seimbang.' },
    ],
  },
  {
    index: 29,
    id: 'mata',
    name: 'Mata & Penglihatan',
    shortName: 'Mata',
    category: 'Organ Vital',
    region3D: 'head',
    anchor3D: [0.06, 1.71, 0.09],
    resonanceFreqHz: 9.52,
    summaryNormal: 'Kejernihan lensa, sirkulasi mikrovaskular retina, dan kelembapan kornea dalam kondisi baik.',
    summaryDeviation: 'Terdeteksi kelelahan otot akomodasi mata (digital eye strain) atau mata kering ringan.',
    recommendations: [
      'Terapkan aturan 20-20-20: setiap 20 menit menatap layar, lihat objek berjarak 6 meter selama 20 detik.',
      'Atur kecerahan layar sejajar dengan pencahayaan ruangan dan kedipkan mata lebih sering.',
    ],
    nutritionTips: ['Wortel', 'Bayam (lutein & zeaxanthin)', 'Kuning telur', 'Ikan tuna'],
    parameters: [
      { id: 'ey-fat', name: 'Indeks Kelelahan Otot Mata', unit: 'Index', minNormal: 1.50, maxNormal: 3.15, precision: 2, lowNote: 'Otot mata rileks.', highNote: 'Kelelahan penglihatan tinggi akibat paparan layar berkepanjangan.', normalNote: 'Akomodasi penglihatan normal.' },
      { id: 'ey-ret', name: 'Mikrosirkulasi Retina', unit: 'Index', minNormal: 0.65, maxNormal: 1.32, precision: 2, lowNote: 'Perfusi pembuluh halus retina agak menurun.', highNote: 'Suplai nutrisi retina baik.', normalNote: 'Sirkulasi mata sehat.' },
    ],
  },
  {
    index: 30,
    id: 'reproduksi',
    name: 'Fungsi Reproduksi & Vitalitas Hormonal',
    shortName: 'Reproduksi',
    category: 'Organ Vital',
    region3D: 'pelvis',
    anchor3D: [0.0, 0.88, 0.04],
    resonanceFreqHz: 7.98,
    summaryNormal: 'Keseimbangan hormon reproduksi, sirkulasi area panggul, dan vitalitas kelenjar dalam kondisi sehat.',
    summaryDeviation: 'Terdapat indikasi kelelahan hormonal atau penurunan sirkulasi lokal di area panggul.',
    recommendations: [
      'Hindari duduk statis terlalu lama; bangun dan berjalan ringan setiap jam untuk sirkulasi panggul.',
      'Jaga kecukupan Zinc, Vitamin E, dan kurangi pakaian dalam yang terlalu ketat.',
    ],
    nutritionTips: ['Biji labu (Zinc)', 'Alpukat', 'Tomat matang (likopen)', 'Kacang almond'],
    parameters: [
      { id: 'rp-horm', name: 'Keseimbangan Hormon Vitalitas', unit: 'Index', minNormal: 3.12, maxNormal: 5.88, precision: 2, lowNote: 'Vitalitas hormonal menurun akibat stres/kurang tidur.', highNote: 'Kadar hormon reproduksi aktif optimal.', normalNote: 'Keseimbangan hormonal terjaga.' },
      { id: 'rp-pelv', name: 'Sirkulasi Mikrovaskular Panggul', unit: 'Index', minNormal: 1.24, maxNormal: 2.65, precision: 2, lowNote: 'Aliran darah area panggul agak melambat.', highNote: 'Sirkulasi area panggul lancar.', normalNote: 'Sirkulasi reproduksi baik.' },
    ],
  },
];

// Deterministic pseudo-random generator so each preset + patient name produces stable, repeatable readings
function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seededRandom(seed: number, step: number): number {
  const x = Math.sin(seed + step * 9973) * 10000;
  return x - Math.floor(x);
}

function roundTo(val: number, precision: number): number {
  const p = Math.pow(10, precision);
  return Math.round(val * p) / p;
}

function getGenderAdjustedTemplate(tpl: OrganTemplate, gender: Gender): OrganTemplate {
  if (tpl.id === 'reproduksi') {
    if (gender === 'Laki-laki') {
      return {
        ...tpl,
        name: 'Fungsi Prostat & Vitalitas Pria',
        shortName: 'Prostat & Hormon',
        parameters: [
          {
            id: 'rp-prost',
            name: 'Indeks Hiperplasia Prostat',
            unit: 'Index',
            minNormal: 1.02,
            maxNormal: 2.71,
            precision: 2,
            lowNote: 'Volume kelenjar prostat normal dan tenang.',
            highNote: 'Pembesaran ringan jaringan prostat, hindari menahan buang air kecil & perbanyak tomat (likopen).',
            normalNote: 'Kelenjar prostat sehat.',
          },
          {
            id: 'rp-testo',
            name: 'Keseimbangan Testosteron & Zinc',
            unit: 'Index',
            minNormal: 3.34,
            maxNormal: 6.21,
            precision: 2,
            lowNote: 'Kadar vitalitas hormon pria menurun, perbaiki tidur, latihan beban, dan asupan Zinc.',
            highNote: 'Vitalitas testosteron sangat baik.',
            normalNote: 'Hormon reproduksi pria seimbang.',
          },
        ],
      };
    } else {
      return {
        ...tpl,
        name: 'Fungsi Ginekologi & Keseimbangan Estrogen',
        shortName: 'Ginekologi & Hormon',
        parameters: [
          {
            id: 'rp-est',
            name: 'Keseimbangan Estrogen & Progesteron',
            unit: 'Index',
            minNormal: 3.29,
            maxNormal: 5.94,
            precision: 2,
            lowNote: 'Fluktuasi hormon kewanitaan terdeteksi, perhatikan asupan lemak sehat & istirahat cukup.',
            highNote: 'Dominasi estrogen ringan, perbanyak sayuran silangan seperti brokoli.',
            normalNote: 'Siklus & keseimbangan hormon kewanitaan stabil.',
          },
          {
            id: 'rp-pelv',
            name: 'Indeks Kesehatan Rahim & Adneksa',
            unit: 'Index',
            minNormal: 1.18,
            maxNormal: 2.54,
            precision: 2,
            lowNote: 'Sirkulasi organ reproduksi tenang.',
            highNote: 'Sensitivitas sirkulasi area panggul meningkat, jaga kehangatan & kebersihan.',
            normalNote: 'Kondisi ginekologi baik.',
          },
        ],
      };
    }
  }
  return tpl;
}

function getDeviationFactor(
  organId: string,
  paramId: string,
  preset: ScanPresetProfile,
  randVal: number
): { targetZone: 'normal' | 'perhatian_high' | 'perhatian_low' | 'peringatan_high' | 'peringatan_low' } {
  if (preset === 'sehat') {
    if (randVal > 0.90) return { targetZone: 'perhatian_high' };
    if (randVal < 0.08) return { targetZone: 'perhatian_low' };
    return { targetZone: 'normal' };
  }

  if (preset === 'metabolik') {
    if (['gula_darah', 'kolesterol_total', 'asam_urat', 'hati', 'pankreas', 'obesitas'].includes(organId)) {
      if (paramId === 'kl-hdl') return { targetZone: randVal > 0.35 ? 'peringatan_low' : 'perhatian_low' };
      return { targetZone: randVal > 0.45 ? 'peringatan_high' : 'perhatian_high' };
    }
    if (organId === 'kardiovaskular') {
      return { targetZone: randVal > 0.5 ? 'perhatian_high' : 'normal' };
    }
    if (randVal > 0.85) return { targetZone: 'perhatian_high' };
    return { targetZone: 'normal' };
  }

  if (preset === 'mineral_tulang') {
    if (['kepadatan_tulang', 'penyakit_tulang', 'pertumbuhan_tulang', 'rematik_tulang'].includes(organId)) {
      if (paramId === 'bmd-bmd' || paramId === 'pt-bap' || paramId === 'pt-ost') {
        return { targetZone: randVal > 0.4 ? 'peringatan_low' : 'perhatian_low' };
      }
      return { targetZone: randVal > 0.45 ? 'peringatan_high' : 'perhatian_high' };
    }
    if (['kalsium_magnesium', 'zinc_trace', 'vitamin'].includes(organId)) {
      return { targetZone: randVal > 0.35 ? 'peringatan_low' : 'perhatian_low' };
    }
    if (randVal > 0.85) return { targetZone: 'perhatian_low' };
    return { targetZone: 'normal' };
  }

  if (preset === 'stres_kelelahan') {
    if (['saraf_otak', 'endokrin', 'imunitas', 'gastrointestinal', 'koenzim', 'mata', 'kualitas_fisik'].includes(organId)) {
      if (['br-mem', 'kz-coq10', 'kz-gsh', 'im-ig', 'kf-hyd'].includes(paramId)) {
        return { targetZone: randVal > 0.4 ? 'peringatan_low' : 'perhatian_low' };
      }
      return { targetZone: randVal > 0.4 ? 'peringatan_high' : 'perhatian_high' };
    }
    if (randVal > 0.82) return { targetZone: 'perhatian_high' };
    return { targetZone: 'normal' };
  }

  // 'acak'
  if (randVal < 0.09) return { targetZone: 'peringatan_low' };
  if (randVal < 0.22) return { targetZone: 'perhatian_low' };
  if (randVal > 0.91) return { targetZone: 'peringatan_high' };
  if (randVal > 0.78) return { targetZone: 'perhatian_high' };
  return { targetZone: 'normal' };
}

export function generateQuantumScan(patient: PatientProfile, seedSalt = ''): ScanRecord {
  const seedBase = hashSeed(
    `${patient.name}-${patient.age}-${patient.gender}-${patient.preset}-${seedSalt}`
  );

  const organs: OrganReport[] = ORGAN_TEMPLATES.map((rawTpl, idx) => {
    const tpl = getGenderAdjustedTemplate(rawTpl, patient.gender);
    const parameters: BiomarkerParam[] = tpl.parameters.map((p, pIdx) => {
      const r1 = seededRandom(seedBase, idx * 31 + pIdx * 7 + 1);
      const r2 = seededRandom(seedBase, idx * 31 + pIdx * 7 + 2);
      const span = p.maxNormal - p.minNormal;
      const { targetZone } = getDeviationFactor(tpl.id, p.id, patient.preset, r1);

      let measured: number;
      let status: StatusLevel = 'normal';
      let direction: BiomarkerParam['direction'] = 'normal';
      let clinicalNote = p.normalNote;

      if (targetZone === 'normal') {
        measured = p.minNormal + span * (0.15 + r2 * 0.7);
      } else if (targetZone === 'perhatian_high') {
        measured = p.maxNormal + span * (0.08 + r2 * 0.22);
        status = 'perhatian';
        direction = 'tinggi';
        clinicalNote = p.highNote;
      } else if (targetZone === 'perhatian_low') {
        measured = Math.max(0.01, p.minNormal - span * (0.08 + r2 * 0.22));
        status = 'perhatian';
        direction = 'rendah';
        clinicalNote = p.lowNote;
      } else if (targetZone === 'peringatan_high') {
        measured = p.maxNormal + span * (0.34 + r2 * 0.35);
        status = 'peringatan';
        direction = 'tinggi';
        clinicalNote = p.highNote;
      } else {
        measured = Math.max(0.01, p.minNormal - span * (0.34 + r2 * 0.28));
        status = 'peringatan';
        direction = 'rendah';
        clinicalNote = p.lowNote;
      }

      return {
        id: p.id,
        name: p.name,
        unit: p.unit,
        minNormal: p.minNormal,
        maxNormal: p.maxNormal,
        measured: roundTo(measured, p.precision),
        status,
        direction,
        precision: p.precision,
        clinicalNote,
      };
    });

    const hasWarning = parameters.some((p) => p.status === 'peringatan');
    const hasAttention = parameters.some((p) => p.status === 'perhatian');
    const status: StatusLevel = hasWarning ? 'peringatan' : hasAttention ? 'perhatian' : 'normal';

    const warningCnt = parameters.filter((p) => p.status === 'peringatan').length;
    const attentionCnt = parameters.filter((p) => p.status === 'perhatian').length;
    const rawScore = 94 - warningCnt * 18 - attentionCnt * 8 - Math.floor(seededRandom(seedBase, idx * 17) * 6);
    const overallScore = Math.max(42, Math.min(99, rawScore));

    return {
      index: tpl.index,
      id: tpl.id,
      name: tpl.name,
      shortName: tpl.shortName,
      category: tpl.category,
      region3D: tpl.region3D,
      anchor3D: tpl.anchor3D,
      resonanceFreqHz: tpl.resonanceFreqHz,
      overallScore,
      status,
      summary: status === 'normal' ? tpl.summaryNormal : tpl.summaryDeviation,
      recommendations: tpl.recommendations,
      nutritionTips: tpl.nutritionTips,
      parameters,
    };
  });

  const normalCount = organs.filter((o) => o.status === 'normal').length;
  const attentionCount = organs.filter((o) => o.status === 'perhatian').length;
  const warningCount = organs.filter((o) => o.status === 'peringatan').length;
  const overallIndex = Math.round(
    organs.reduce((acc, o) => acc + o.overallScore, 0) / organs.length
  );

  // Build integrated advice dynamically from deviated organs
  const deviatedOrgans = organs.filter((o) => o.status !== 'normal');
  const dietaryPlan: string[] = [];
  const lifestylePlan: string[] = [];
  const micronutrientFocus: string[] = [];
  const medicalFollowUp: string[] = [];

  if (organs.find((o) => o.id === 'gula_darah' && o.status !== 'normal')) {
    dietaryPlan.push('Batasi karbohidrat sederhana (nasi putih berlebih, minuman manis, kue) dan ganti dengan karbohidrat berserat tinggi.');
    medicalFollowUp.push('Pertimbangkan pemeriksaan laboratorium darah vena untuk Glukosa Puasa dan HbA1c.');
  }
  if (organs.find((o) => o.id === 'kolesterol_total' && o.status !== 'normal')) {
    dietaryPlan.push('Kurangi lemak jenuh & gorengan; tingkatkan serat larut (oatmeal, alpukat, kacang-kacangan) dan asam lemak omega-3.');
    medicalFollowUp.push('Lakukan pemeriksaan Profil Lipid darah (Kolesterol Total, LDL, HDL, Trigliserida) secara berkala.');
  }
  if (organs.find((o) => o.id === 'asam_urat' && o.status !== 'normal')) {
    dietaryPlan.push('Batasi bahan pangan tinggi purin (jeroan, emping, kaldu daging pekat) serta penuhi hidrasi 2,5 L air putih/hari.');
    medicalFollowUp.push('Cek kadar Asam Urat serum darah bila muncul rasa nyeri atau hangat pada sendi jempol kaki atau lutut.');
  }
  if (
    organs.some(
      (o) =>
        ['kepadatan_tulang', 'kalsium_magnesium', 'penyakit_tulang'].includes(o.id) &&
        o.status !== 'normal'
    )
  ) {
    micronutrientFocus.push('Prioritaskan pemenuhan Kalsium, Magnesium, dan Vitamin D3 melalui paparan sinar matahari pagi serta pangan kaya mineral.');
    lifestylePlan.push('Tambahkan latihan beban tubuh (weight-bearing exercise) seperti jalan cepat atau latihan resistensi ringan 3x seminggu.');
  }
  if (
    organs.some((o) => ['zinc_trace', 'vitamin', 'imunitas'].includes(o.id) && o.status !== 'normal')
  ) {
    micronutrientFocus.push('Tingkatkan asupan Zinc (biji labu, telur, daging tanpa lemak), Vitamin C, dan Vitamin B kompleks untuk menjaga imun & metabolisme.');
  }
  if (organs.find((o) => o.id === 'saraf_otak' && o.status !== 'normal')) {
    lifestylePlan.push('Terapkan pola tidur teratur 7–8 jam per malam dan jeda relaksasi pernapasan untuk menekan beban stres saraf.');
  }

  // Fallback general healthy guidance if all or most are optimal
  if (dietaryPlan.length === 0) {
    dietaryPlan.push('Pertahankan pola gizi seimbang isi piringku: 50% sayur & buah, 25% protein berkualitas, 25% karbohidrat kompleks.');
    dietaryPlan.push('Pertahankan konsumsi air putih 2 liter per hari dan batasi gula garam lemak tambahan.');
  }
  if (lifestylePlan.length === 0) {
    lifestylePlan.push('Lanjutkan aktivitas fisik aerobik minimal 150 menit per minggu serta peregangan otot leher & punggung di sela aktivitas.');
  }
  if (micronutrientFocus.length === 0) {
    micronutrientFocus.push('Ketersediaan Vitamin, Kalsium, dan Zinc saat ini terpantau seimbang; pertahankan variasi lauk dan sayuran warna-warni.');
  }
  if (medicalFollowUp.length === 0) {
    medicalFollowUp.push('Lakukan pemeriksaan kesehatan menyeluruh (medical check-up) tahunan sebagai langkah preventif rutin.');
  }

  const priorityTitle =
    deviatedOrgans.length === 0
      ? 'Kondisi Resonansi 30 Organ Sangat Seimbang'
      : `Prioritas Perhatian pada ${deviatedOrgans
          .slice(0, 3)
          .map((o) => o.shortName)
          .join(', ')}`;

  return {
    id: `SCN-${Date.now().toString(36).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    patient,
    overallIndex,
    normalCount,
    attentionCount,
    warningCount,
    organs,
    integratedAdvice: {
      priorityTitle,
      dietaryPlan,
      lifestylePlan,
      micronutrientFocus,
      medicalFollowUp,
    },
  };
}

export const DEFAULT_PATIENT: PatientProfile = {
  id: 'P-001',
  name: 'Budi Santoso',
  age: 38,
  gender: 'Laki-laki',
  heightCm: 170,
  weightKg: 74,
  complaint: 'Pemeriksaan rutin kebugaran, metabolisme gula & kolesterol',
  preset: 'metabolik',
};

export const PRESET_OPTIONS: { id: ScanPresetProfile; label: string; desc: string }[] = [
  { id: 'metabolik', label: 'Risiko Metabolik', desc: 'Simulasi deviasi gula darah, kolesterol total & asam urat' },
  { id: 'mineral_tulang', label: 'Defisiensi Mineral & Tulang', desc: 'Simulasi kekurangan kalsium, zinc, vitamin D & kepadatan tulang' },
  { id: 'stres_kelelahan', label: 'Kelelahan & Stres', desc: 'Simulasi kelelahan saraf otak, tiroid, koenzim & lambung' },
  { id: 'sehat', label: 'Profil Optimal Sehat', desc: 'Mayoritas 30 organ berada pada rentang normal optimal' },
  { id: 'acak', label: 'Acak Klinis', desc: 'Variasi acak seluruh 30 organ untuk eksplorasi diagnostik' },
];

export const KEY_HIGHLIGHT_IDS = [
  'gula_darah',
  'kolesterol_total',
  'asam_urat',
  'kepadatan_tulang',
  'kalsium_magnesium',
  'zinc_trace',
  'vitamin',
] as const;

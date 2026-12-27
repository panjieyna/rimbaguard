<!-- page: cover -->
# PROPOSAL WEB DEVELOPMENT

# RimbaGuard

**Asisten Pelaporan dan Prioritas Pemeriksaan Ancaman Hutan**

Tema: ***Empowering Innovation Through Technology***

Subtema: **Lingkungan dan Keberlanjutan**

![Logo RimbaGuard](../public/favicon.svg)

Disusun oleh tim **semogabisamagang**

**Institut Teknologi Del**

| Nama penyusun | NIM | Kedudukan |
|---|---|---|
| Panji Ananda Lumbantoruan | 11S24044 | Ketua |
| Daniel Simanjuntak | 11S24021 | Anggota |
| Kifran Hutasoit | 11S24028 | Anggota |

| Akses karya | Tautan |
|---|---|
| Website | [rimbaguard.vercel.app](https://rimbaguard.vercel.app) |
| Repositori publik | [github.com/panjieyna/rimbaguard](https://github.com/panjieyna/rimbaguard) |
| Video demo | [youtu.be/fzMS7MFxTsk](https://youtu.be/fzMS7MFxTsk) |

**IT COMPETITION 2026**

**HIMPUNAN MAHASISWA TEKNIK INFORMATIKA (HIMATIF)**

**POLITEKNIK NEGERI INDRAMAYU**

<!-- page: contents -->
## DAFTAR ISI

<!-- generated-toc -->

<!-- page: introduction -->
## 1. PENDAHULUAN

### 1.1 Latar Belakang

Tekanan terhadap hutan Indonesia masih tinggi. Kementerian Kehutanan mencatat deforestasi netto **175.400 hektare** sepanjang 2024, hasil dari deforestasi bruto 216.200 hektare dikurangi reforestasi 40.800 hektare. [2] Kebakaran hutan dan lahan menghanguskan sekitar **359.000 hektare** pada 2025, dengan Nusa Tenggara Timur sebagai provinsi paling terdampak. [3] Pada Januari-Juli 2026, SiPongi mencatat **202.004,30 hektare** areal terbakar, naik **69 persen** dibandingkan periode yang sama tahun 2025. [4]

Angka nasional tersebut diperoleh terutama dari pemantauan citra satelit. [2] Citra menunjukkan di mana tutupan hutan berubah, tetapi tidak menjelaskan apa yang dilihat orang di lokasi: tumpukan kayu, asap pertama, atau alat berat yang baru masuk. Masyarakat di sekitar hutan dapat menangkap tanda awal seperti itu, tetapi pengamatan mereka sering berhenti sebagai foto tanpa keterangan.

### 1.2 Identifikasi Masalah

Masalah yang diangkat adalah **kesenjangan antara pengamatan awal warga dan laporan yang dapat diperiksa petugas**.

| Masalah | Akibatnya |
|---|---|
| Foto warga sering tidak disertai waktu, lokasi, dan keterangan yang cukup | Petugas tidak dapat menilai atau mendatangi kejadian |
| Fakta yang dilihat bercampur dengan dugaan pelapor | Laporan mudah salah ditafsirkan |
| Formulir panjang membebani pelapor | Pengamatan tidak jadi dilaporkan |
| Laporan masuk tanpa urutan pemeriksaan yang jelas | Kejadian penting dapat terlambat ditangani |
| Bukti dan lokasi rinci bersifat sensitif | Pelapor berisiko bila data dibuka tanpa pembatasan |
| Tindak lanjut tidak tercatat | Pelapor tidak mengetahui perkembangan laporannya |

<!-- page: solution -->
## 2. SOLUSI DAN NILAI INOVASI

### 2.1 Solusi yang Ditawarkan

RimbaGuard adalah aplikasi web berbahasa Indonesia untuk melaporkan dugaan ancaman hutan. Pelapor memulai dari foto dan cerita singkat. Asisten AI membaca keduanya, memisahkan apa yang terlihat di foto dari cerita pelapor, lalu menanyakan paling banyak tiga hal yang belum jelas. Pelapor dapat menjawab atau memilih **Saya tidak tahu**.

Draf baru menjadi laporan setelah pelapor memeriksa isinya, melengkapi waktu dan lokasi, serta mencentang konfirmasi. Laporan yang tersimpan menerima analisis awal dan skor prioritas. Petugas meninjau bukti, memutuskan, dan mencatat tindak lanjutnya. Formulir manual tetap tersedia ketika layanan AI tidak dapat digunakan.

### 2.2 Kesesuaian dengan Tema dan Subtema

Karya ini memilih subtema **Lingkungan dan Keberlanjutan** dari tema *Empowering Innovation Through Technology*. [1]

| Unsur | Wujud dalam RimbaGuard |
|---|---|
| Lingkungan | Warga dapat melaporkan dugaan penebangan liar, kebakaran hutan, pembukaan lahan, aktivitas mencurigakan, dan ancaman lingkungan lain. |
| Keberlanjutan | Setiap laporan tersimpan bersama keputusan, tindak lanjut, dan riwayatnya, sehingga dapat dipantau sampai selesai. |
| Pemberdayaan melalui teknologi | AI membantu warga menyusun laporan yang layak diperiksa, dan skor yang dapat dijelaskan membantu petugas bekerja lebih terarah. |

### 2.3 Nilai Inovasi

**Pelengkap konteks, bukan sekadar label foto.** AI menanyakan informasi yang belum jelas dan tidak mendorong pelapor menebak hal yang tidak diketahuinya.

**Asal informasi tetap terbaca.** Cerita pelapor dan pengamatan visual AI disimpan serta ditampilkan terpisah, sehingga tafsiran model tidak berubah menjadi kesaksian pelapor.

**Prioritas yang dapat dijelaskan.** Urutan pemeriksaan memakai empat komponen dengan bobot yang terlihat. Petugas dapat membaca alasan dan riwayat perhitungannya.

**Proses berlanjut sampai tindak lanjut.** Laporan terhubung dengan permintaan perbaikan, keputusan, status penanganan, dan audit dalam satu aplikasi.

| Pendekatan yang ada | Kekuatan | Celah yang diisi RimbaGuard |
|---|---|---|
| Kanal pengaduan umum, misalnya SP4N-LAPOR! [5] | Resmi dan mencakup seluruh layanan publik | Formulir umum tidak menanyakan detail khas kejadian hutan dan tidak menyusun prioritas pemeriksaan |
| Pemantauan citra satelit [2] | Cakupan luas dan konsisten | Menunjukkan perubahan tutupan, bukan keterangan saksi di lapangan |
| Foto melalui media sosial atau grup percakapan | Cepat dan akrab bagi warga | Waktu dan lokasi sering tidak lengkap, dan tidak ada jejak tindak lanjut |

<!-- page: users -->
## 3. TARGET PENGGUNA DAN FITUR UTAMA

### 3.1 Target Pengguna

| Pengguna | Kebutuhan | Manfaat yang diperoleh |
|---|---|---|
| Warga di sekitar hutan | Melapor dengan mudah tanpa harus menebak penyebab kejadian | Dipandu pertanyaan yang jelas dan dapat memantau laporannya sendiri |
| Petugas pemeriksa | Bukti, konteks, dan urutan kerja dalam satu tempat | Antrean prioritas, keputusan, dan catatan penanganan yang terpusat |
| Pengunjung publik | Informasi yang sudah diperiksa | Peta ringkasan tanpa foto maupun koordinat rinci pelapor |
| Pengelola kawasan | Gambaran tren dan jenis ancaman | Analitik periode, kategori, dan tahap penanganan |

Sasaran adopsi pertama adalah Kesatuan Pengelolaan Hutan (KPH), balai taman nasional, komunitas konservasi, serta instansi yang menerima pengaduan lingkungan.

<!-- page: features flow -->
### 3.2 Fitur Utama

| Fitur | Fungsi yang sudah berjalan |
|---|---|
| Akun | Pendaftaran, masuk, lupa kata sandi melalui tautan email sekali pakai, foto profil, ubah nama dan kata sandi, serta keluar dari semua perangkat. |
| Asisten Pelaporan AI | Membaca foto dan cerita, mengajukan pertanyaan pelengkap, menyusun draf privat, dan memulihkan draf setelah halaman dimuat ulang. |
| Formulir manual | Judul, kategori, deskripsi, foto, waktu, dan lokasi; tetap berfungsi saat AI gagal. |
| Bukti dan lokasi | Foto JPEG/PNG/WebP sampai 5 MB yang disimpan privat; lokasi dari perangkat, titik di peta, atau koordinat. |
| Analisis awal AI | Kategori indikasi, pengamatan visual, alasan, saran pemeriksaan, dan riwayat percobaan. |
| Pemantauan laporan | Pelapor melihat status, pesan petugas, dan riwayat perkembangan, lalu dapat memperbaiki laporan bila petugas meminta informasi tambahan. |
| Ruang petugas | Antrean prioritas, verifikasi, permintaan informasi, penolakan, koreksi kategori, catatan internal, dan tindak lanjut. |
| Peta dan analitik | Pengelompokan titik, filter, tren, kategori, dan tahap penanganan; tersedia juga dalam bentuk tabel. |
| Publikasi terbatas | Peta publik hanya memuat ringkasan yang disetujui petugas dengan lokasi yang digeneralisasi. |

### 3.3 Peran AI dan Kendali Manusia

AI dipakai di dua titik: menyusun pertanyaan dan draf sebelum pengiriman, serta membuat analisis awal setelahnya. Permintaan ke Gemini dilakukan dari server, dan keluarannya diperiksa terhadap skema sebelum disimpan. [8] AI tidak menetapkan waktu, lokasi, identitas, penyebab, atau legalitas kejadian. Pelapor mengonfirmasi laporan, dan petugas memutuskan hasil akhirnya.

### 3.4 Skor Prioritas yang Transparan

> Skor = (keparahan × 0,35) + (kelengkapan × 0,25) + (kebaruan × 0,20) + (laporan serupa × 0,20)

| Komponen | Bobot | Dasar penilaian |
|---|---|---|
| Keparahan kategori | 35% | Koreksi petugas, lalu kategori AI yang tervalidasi, lalu pilihan pelapor |
| Kelengkapan | 25% | Foto, deskripsi, koordinat, waktu, dan nama lokasi |
| Kebaruan kejadian | 20% | Usia kejadian dengan batas 6, 24, 72, dan 168 jam |
| Laporan serupa | 20% | Kategori sama, radius 2 km, dan selisih waktu paling lama 7 hari |

Skor 75 ke atas termasuk prioritas tinggi, 45 sampai di bawah 75 sedang, dan di bawah 45 rendah. Skor mengurutkan pemeriksaan, bukan memastikan kejadian.

<!-- page: architecture -->
## 4. ARSITEKTUR SISTEM DAN SPESIFIKASI TEKNOLOGI

### 4.1 Arsitektur Sistem

Browser hanya berkomunikasi dengan server Nuxt. Server memeriksa sesi, peran, asal permintaan, dan masukan sebelum mengakses Supabase atau Gemini. Seluruh kunci layanan tetap berada di server.

![Gambar 1. Arsitektur RimbaGuard dan batas akses layanan](assets/proposal-2026/architecture.svg)

### 4.2 Alur Sistem

![Gambar 2. Alur penyusunan, pemeriksaan, dan tindak lanjut laporan](assets/proposal-2026/user-flow.svg)

Laporan disimpan lebih dahulu sebelum analisis berjalan, sehingga gangguan layanan AI tidak menghilangkan laporan yang sudah dikirim. Gangguan sesaat dari server Gemini dicoba ulang otomatis satu kali; bila tetap gagal, pelapor atau petugas dapat meminta analisis ulang. Laporan yang diperbaiki pelapor dinilai ulang, dan hasil dari versi lama tidak dapat menimpa isi yang lebih baru.

### 4.3 Spesifikasi Teknologi

| Lapisan | Teknologi dan perannya |
|---|---|
| Aplikasi | Nuxt 4, Vue 3, dan TypeScript untuk halaman serta API server dalam satu proyek [6] |
| Antarmuka | Tailwind CSS 4 dan Inter |
| Data | Supabase Auth, PostgreSQL dengan Row Level Security, dan Storage privat [7] |
| AI | Google Gemini (`gemini-3.5-flash-lite`) dengan keluaran terstruktur yang divalidasi Zod [8] |
| Peta dan grafik | Leaflet, OpenStreetMap, dan Chart.js [9] |
| Gambar | Sharp untuk memeriksa, menormalisasi, dan menghapus metadata foto |
| Pengujian | Vitest, Playwright, dan axe |
| Hosting | Vercel dengan server di Singapura; setiap deploy menjalankan unit test lebih dulu dan dibatalkan bila ada yang gagal |

### 4.4 Struktur Kode, Database, dan Keamanan

| Bagian repositori | Isi |
|---|---|
| `app/` | Halaman, komponen, dan tata letak |
| `server/` | API, layanan alur kerja, dan utilitas keamanan |
| `shared/` | Aturan domain, skema, dan tipe yang dipakai bersama browser dan server |
| `supabase/` | Delapan migrasi database, kebijakan akses, dan bundel SQL siap jalan |
| `tests/` | Unit test, tes browser, dan tes database |

Laporan, draf, analisis, skor, dan audit tersimpan di PostgreSQL. Perubahan status dilakukan melalui fungsi transaksi yang memeriksa revisi dan peran pelaku. Foto hanya dapat dibuka pemilik atau petugas melalui tautan sementara. Publik hanya menerima ringkasan yang ditulis petugas dan koordinat yang dibulatkan sekitar 1 km; foto, deskripsi asli, identitas pelapor, dan hasil AI tetap privat agar pelapor tidak dapat dilacak, pelaku tidak mengetahui titik pasti yang dilaporkan, dan tuduhan yang belum terbukti tidak tersebar. Pengiriman ganda dicegah dengan kunci idempotensi, dan percobaan masuk dibatasi per alamat pengunjung.

<!-- page: guide -->
## 5. PETUNJUK PENGGUNAAN DAN HASIL IMPLEMENTASI

### 5.1 Akses Karya

| Kanal | Tautan |
|---|---|
| Website | [rimbaguard.vercel.app](https://rimbaguard.vercel.app) |
| Repositori publik | [github.com/panjieyna/rimbaguard](https://github.com/panjieyna/rimbaguard) |
| Video demo | [youtu.be/fzMS7MFxTsk](https://youtu.be/fzMS7MFxTsk) |

| Akun demo | Email | Kata sandi |
|---|---|---|
| Pelapor | `pelapor@rimbaguard.test` | {{JURI_PELAPOR_PASSWORD}} |
| Petugas | `admin@rimbaguard.test` | {{JURI_PETUGAS_PASSWORD}} |

### 5.2 Petunjuk Penggunaan

**Sebagai pelapor**

1. Masuk dengan akun demo pelapor, atau daftar akun baru, lalu pilih **Laporkan ancaman**.
2. Unggah foto dan ceritakan apa yang dilihat, lalu jawab pertanyaan asisten atau pilih **Saya tidak tahu**.
3. Periksa draf, isi waktu dan lokasi, centang konfirmasi, lalu kirim.
4. Buka **Laporan saya** untuk melihat status, hasil analisis, dan riwayat perkembangan.

**Sebagai petugas**

1. Masuk dengan akun demo petugas. Halaman **Ringkasan** menampilkan kondisi laporan dan antrean prioritas.
2. Buka **Laporan** dan pilih laporan, termasuk yang baru dikirim dari akun pelapor.
3. Periksa bukti, lokasi, analisis AI, dan komponen skor, kemudian pilih **Verifikasi laporan**, **Minta informasi tambahan**, atau **Tolak laporan**.
4. Untuk laporan terverifikasi, buka **Publikasi peta publik**, tulis ringkasan tanpa identitas pelapor, lalu pilih **Publikasikan ke peta publik**.
5. Di **Analitik**, pilih **Data simulasi** dan **Semua waktu** untuk melihat contoh data.

**Sebagai pengunjung**

Buka **Peta laporan** tanpa masuk, lalu pilih titik untuk membaca ringkasannya.

<!-- page: ui-citizen -->
### 5.3 Instalasi Lokal

Prasyaratnya adalah Node.js 24 dan npm 11. Jalankan `npm ci`, salin `.env.example` menjadi `.env`, lalu jalankan `npm run dev`. Langkah lengkap untuk Supabase, Gemini, dan pengujian tersedia pada README.md di repositori.

### 5.4 Hasil Implementasi

Gambar berikut diambil dari aplikasi yang berjalan pada 22-23 Desember 2026. Angka dan laporan pada gambar ruang petugas berasal dari data simulasi yang tersimpan di database dan diberi label, sedangkan gambar peta publik diambil dari website live.

![Gambar 3. Beranda](assets/proposal-2026/home-desktop.png)

![Gambar 4. Asisten Pelaporan AI dengan foto dan cerita pelapor](assets/proposal-2026/assistant-desktop.png)

<!-- page: ui-officer -->
![Gambar 5. Ringkasan petugas dengan antrean prioritas dan tren laporan](assets/proposal-2026/officer-dashboard.png)

![Gambar 6. Peninjauan laporan dengan tindakan verifikasi di bagian atas](assets/proposal-2026/officer-review.png)

<!-- page: ui-insight -->
![Gambar 7. Lokasi kejadian, analisis awal AI, dan prioritas pemeriksaan](assets/proposal-2026/analysis-persisted.png)

Pada Gambar 7, foto uji tidak menunjukkan tanda kerusakan. AI menyatakan kategori dan risikonya belum dapat ditentukan, bukan mengarang ancaman yang tidak terlihat.

![Gambar 8. Analitik laporan dengan ringkasan berbahasa sederhana](assets/proposal-2026/officer-analytics.png)

<!-- page: ui-map -->
![Gambar 9. Peta prioritas petugas dengan pengelompokan titik](assets/proposal-2026/officer-map.png)

![Gambar 10. Peta publik dengan ringkasan dari petugas dan koordinat yang dibulatkan](assets/proposal-2026/map-public.png)

Peta dasar: © OpenStreetMap contributors, ODbL. [9]

![Gambar 11. Beranda dan pelaporan pada layar ponsel](assets/proposal-2026/mobile-pair.svg)

<!-- page: testing flow -->
### 5.5 Hasil Pengujian

| Pemeriksaan | Waktu dan hasil |
|---|---|
| Website live | 22 Desember 2026: halaman, login, lupa kata sandi, batas percobaan per pengunjung, dan analisis AI berhasil diuji di rimbaguard.vercel.app. 23 Desember 2026: versi dengan coba ulang otomatis ke Gemini aktif, dan peta publik menampilkan lima laporan yang dipublikasikan petugas. |
| Unit test, pemeriksaan tipe, dan build | 23 Desember 2026: 407 tes dalam 25 berkas lulus, begitu pula pemeriksaan tipe dan build. Tes dan build dijalankan ulang otomatis sebelum setiap deploy. |
| Aksesibilitas | 22 Desember 2026: pemindaian axe WCAG 2.2 AA lulus untuk halaman publik, pelapor, dan petugas. |
| Peta dan privasi | 22 Desember 2026: tiga skenario lulus, termasuk penolakan akses warga ke data petugas. |
| Lupa kata sandi | 21 Desember 2026: alur lengkap berhasil diuji dengan email sungguhan. |
| Alur menyeluruh | 20 November 2026: 34 skenario browser lulus, dari pelaporan sampai penanganan. |
| Integrasi AI | 18-20 November 2026: Gemini menghasilkan draf dan analisis tervalidasi yang tersimpan. |

<!-- page: development -->
## 6. POTENSI PENGEMBANGAN

### 6.1 Rencana Pengembangan

1. Melakukan uji coba bersama satu KPH atau balai taman nasional.
2. Menambahkan pemberitahuan perkembangan laporan dan penugasan petugas.
3. Menyediakan mode luring untuk wilayah dengan sinyal lemah.
4. Mengevaluasi akurasi AI pada foto lapangan yang diberi label oleh petugas.
5. Mengkaji integrasi dengan sistem pengaduan dan patroli lembaga setelah tata kelola data disepakati.

Keberhasilan uji coba akan diukur dengan tiga indikator: persentase laporan yang memuat foto, waktu, dan lokasi lengkap; waktu dari laporan masuk hingga keputusan petugas; serta proporsi laporan yang memerlukan informasi tambahan.

### 6.2 Keberlanjutan

Pelaporan oleh masyarakat selalu gratis, dan data pelapor tidak dijual. Pembiayaan dapat berasal dari pihak yang memakai ruang kerja petugas.

| Sumber pendanaan | Bentuk |
|---|---|
| Langganan lembaga | Ruang kerja petugas per KPH, taman nasional, atau organisasi |
| Kemitraan CSR dan hibah lingkungan | Pembiayaan hosting dan layanan AI untuk wilayah dampingan |
| Jasa implementasi | Penyesuaian kategori dan bobot, integrasi sistem, serta pelatihan petugas |

### 6.3 Batasan Saat Ini

RimbaGuard adalah alat bantu pelaporan dan pemeriksaan, bukan pemantauan satelit atau sistem penetapan pelanggaran hukum. Bobot prioritas merupakan aturan awal, dan keyakinan AI belum terkalibrasi secara statistik. Akurasi pada foto lapangan serta dampaknya terhadap kecepatan penanganan belum diukur dan menjadi agenda uji coba. Versi lomba memakai kuota gratis Gemini API; penerapan nyata memerlukan tier berbayar agar kuota dan ketentuan penggunaan data sesuai kebutuhan lembaga.

<!-- page: references -->
## DAFTAR PUSTAKA

[1] Himpunan Mahasiswa Teknik Informatika (HIMATIF), Politeknik Negeri Indramayu. (2026). *Guidebook IT Competition 2026*. Tema dan subtema: hlm. 2; pengumpulan: hlm. 8; cabang Web Development: hlm. 22-26.

[2] Kompas.com. (21 Maret 2025). *Kemenhut: Deforestasi Indonesia Capai 175.000 Hektare Sepanjang 2024*. [Artikel Kompas Lestari](https://lestari.kompas.com/read/2025/03/21/180000186/kemenhut--deforestasi-indonesia-capai-175.000-hektare-sepanjang-2024-?page=all). Diakses 23 November 2026.

[3] Kompas.com. (26 Maret 2026). *Karhutla Indonesia 2025 Capai 359.000 Hektar, Ini 7 Provinsi yang Rawan*. [Artikel Kompas Lestari](https://lestari.kompas.com/read/2026/03/26/100600886/karhutla-indonesia-2025-capai-359.000-hektar-ini-7-provinsi-yang-rawan). Diakses 23 November 2026.

[4] Kompas.com. (3 Oktober 2026). *Luas Karhutla 2026 Melonjak, Perbaikan Tata Kelola Lahan dan Gambut Jadi Sorotan*. Mengutip data SiPongi Kementerian Kehutanan. [Artikel Kompas Lestari](https://lestari.kompas.com/read/2026/10/03/093745086/luas-karhutla-2026-melonjak-perbaikan-tata-kelola-lahan-dan-gambut-jadi). Diakses 23 November 2026.

[5] SP4N-LAPOR!. (tanpa tahun). *Apa Itu LAPOR!?* [Halaman resmi LAPOR!](https://www.lapor.go.id/about). Diakses 23 November 2026.

[6] Nuxt. (tanpa tahun). *Introduction: Nuxt 4 documentation*. [Dokumentasi resmi Nuxt](https://nuxt.com/docs/4.x/getting-started/introduction). Diakses 22 November 2026.

[7] Supabase. (tanpa tahun). *Row Level Security*. [Dokumentasi resmi Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security). Diakses 22 November 2026.

[8] Google. (tanpa tahun). *Structured outputs: Gemini API*. [Dokumentasi resmi Gemini](https://ai.google.dev/gemini-api/docs/structured-output). Diakses 22 November 2026.

[9] Leaflet. (tanpa tahun). *API reference, versi 1.9.4*. [Dokumentasi Leaflet 1.9.4](https://leafletjs.com/reference-1.9.4.html). OpenStreetMap Foundation. (tanpa tahun). *Copyright and License*. [Atribusi OpenStreetMap](https://www.openstreetmap.org/copyright). Diakses 22 November 2026.

[10] Pexels. (tanpa tahun). *Pexels License*. [Ketentuan aset Pexels](https://www.pexels.com/license/). Nilov, M. (tanpa tahun). *Drone Footage of Trees and Forest*, video 6989121. [Sumber video beranda](https://www.pexels.com/video/drone-footage-of-trees-and-forest-6989121/).

<!-- page: rubric -->
## LAMPIRAN A - PEMETAAN KRITERIA PENILAIAN

Pemetaan ini mengikuti matriks penilaian babak penyisihan cabang Web Development. [1]

| Kriteria | Bobot | Bukti dalam karya |
|---|---|---|
| Kesesuaian Tema dan Problem Solving | 20% | Bagian 1 dan 2: masalah, kaitan fitur dengan kebutuhan pengguna, serta kesesuaian dengan subtema. |
| Fungsionalitas Website | 30% | Website yang dapat dicoba, bagian 3.2, 5.2, dan 5.5: fitur utama, navigasi, serta hasil pengujian. |
| UI dan User Experience | 20% | Bagian 5.4: tampilan yang konsisten, bahasa sederhana, dan penyesuaian pada ponsel. |
| Kualitas Kode dan Implementasi Teknis | 20% | Bagian 4 dan 5.3, serta repositori publik dengan migrasi database dan petunjuk instalasi. |
| Kreativitas dan Orisinalitas | 10% | Bagian 2.3 dan Lampiran B: pembeda solusi, serta sumber aset dan library. |

<!-- page: attribution -->
## LAMPIRAN B - PENGGUNAAN AI, ASET, DAN LIBRARY

**AI sebagai fitur produk.** Gemini API dipakai untuk asisten penyusunan laporan dan analisis awal. Tim tidak melatih model sendiri. Keluaran diperiksa terhadap skema, disimpan bersama riwayatnya, dan tetap ditinjau petugas.

**AI coding assistant.** OpenAI Codex/ChatGPT dan Claude Code (Anthropic) membantu perencanaan, pengembangan dan peninjauan kode, pengujian, antarmuka, serta dokumentasi. Tim meninjau setiap hasil dan bertanggung jawab atas karya ini.

**Video dan gambar.** Video beranda berasal dari *Drone Footage of Trees and Forest* karya Mikhail Nilov di Pexels, sesuai Pexels License. [10] Foto hutan pada halaman Tentang berasal dari Wikimedia Commons berlisensi CC BY-SA 4.0 dan mencantumkan nama fotografernya. Ilustrasi hutan pada halaman Tentang serta halaman masuk dan daftar dibuat dengan OpenAI image generation. Semuanya bersifat dekoratif, bukan dokumentasi kejadian. Rinciannya tercatat di public/images/ATTRIBUTION.md.

**Data contoh di website.** Tiga laporan contoh pada peta publik memakai foto dokumentasi publik dari Wikimedia Commons karya ButetSinaga dan DenY Krisbiyantoro (CC BY-SA 4.0) serta IndoMet in the Heart of Borneo (CC BY 2.0). Ringkasan publiknya menyebut laporan tersebut sebagai laporan contoh, dan deskripsinya mencantumkan sumber, lisensi, dan tanggal foto serta menegaskan bahwa laporan itu bukan pengamatan langsung pelapor.

**Referensi desain.** Susunan navigasi dan video beranda terinspirasi dari tata letak Gojek.io. Logo dan media Gojek tidak digunakan.

**Library dan layanan.** Nuxt/Vue, TypeScript, Tailwind CSS, Inter, Supabase, Gemini API, Zod, Sharp, Leaflet, leaflet.markercluster, OpenStreetMap, Chart.js, Vitest, Playwright, axe, dan Vercel digunakan sesuai lisensinya. Versi dependensi tersedia pada package.json dan package-lock.json.

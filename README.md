# RimbaGuard

**Asisten pelaporan dan prioritas pemeriksaan ancaman hutan.** Warga melapor dengan bantuan AI, skor prioritas yang transparan mengurutkan pemeriksaan, dan petugas memverifikasi serta menindaklanjuti. Aplikasi berbahasa Indonesia.

| | |
|---|---|
| **Website live** | [rimbaguard.vercel.app](https://rimbaguard.vercel.app) |
| **Video demo** | [youtu.be/fzMS7MFxTsk](https://youtu.be/fzMS7MFxTsk) |
| **Proposal** | [WEBDEVELOPMENT_semogabisamagang_INSTITUTTEKNOLOGIDEL.pdf](docs/WEBDEVELOPMENT_semogabisamagang_INSTITUTTEKNOLOGIDEL.pdf) |
| **Akun demo** | Akun pelapor dan petugas ada pada bagian 5.1 proposal; kata sandinya hanya tercantum di salinan yang dikumpulkan ke panitia |
| **Kompetisi** | Web Development · IT Competition 2026, HIMATIF Politeknik Negeri Indramayu |
| **Tema** | *Empowering Innovation Through Technology* · Subtema Lingkungan dan Keberlanjutan |
| **Tim** | semogabisamagang · Institut Teknologi Del |

![Beranda RimbaGuard](docs/assets/proposal-2026/home-desktop.png)

## Masalah dan solusi

Kementerian Kehutanan mencatat deforestasi netto 175.400 hektare sepanjang 2024, dan kebakaran hutan dan lahan menghanguskan sekitar 359.000 hektare pada 2025 ([sumber](https://lestari.kompas.com/read/2025/03/21/180000186/kemenhut--deforestasi-indonesia-capai-175.000-hektare-sepanjang-2024-?page=all), [sumber](https://lestari.kompas.com/read/2026/03/26/100600886/karhutla-indonesia-2025-capai-359.000-hektar-ini-7-provinsi-yang-rawan)). Masyarakat di sekitar hutan dapat melihat tanda awalnya, tetapi pengamatan mereka sering berhenti sebagai foto tanpa waktu, lokasi, atau keterangan yang cukup untuk diperiksa.

RimbaGuard menutup celah itu:

1. **Pelapor** mengunggah foto dan menceritakan apa yang dilihat.
2. **Asisten Pelaporan AI (Gemini)** memisahkan apa yang terlihat di foto dari cerita pelapor, lalu menanyakan paling banyak tiga hal yang belum jelas. Jawaban **Saya tidak tahu** diperbolehkan.
3. Pelapor memeriksa draf, menandai waktu dan lokasi, lalu mencentang konfirmasi sebelum mengirim.
4. Laporan langsung dianalisis AI dan diberi **skor prioritas** dengan komponen yang terlihat.
5. **Petugas** meninjau bukti, analisis, dan skor, lalu memverifikasi, meminta informasi, atau menolak. Setiap tindakan tercatat di riwayat audit.
6. Ringkasan yang disetujui petugas tampil di **peta publik** dengan lokasi yang digeneralisasi.

AI membantu, petugas memutuskan.

## Kesesuaian dengan tema

RimbaGuard menjawab subtema **Lingkungan dan Keberlanjutan** dengan teknologi yang membantu warga dan petugas bekerja bersama:

- **Lingkungan:** warga dapat melaporkan dugaan penebangan liar, kebakaran hutan, pembukaan lahan, aktivitas manusia mencurigakan, dan ancaman lingkungan lainnya, lengkap dengan foto, waktu, dan lokasi yang dapat diperiksa.
- **Keberlanjutan:** setiap laporan tersimpan bersama keputusan petugas, tindak lanjut, dan riwayat auditnya. Pengamatan warga menjadi catatan yang dapat dipantau sampai selesai, dan peta publik hanya menampilkan ringkasan yang sudah diverifikasi.
- **Inovasi teknologi:** asisten Gemini membantu warga melengkapi laporan, sedangkan skor prioritas yang dapat dijelaskan membantu petugas menentukan laporan yang perlu diperiksa lebih dulu.

## Fitur utama

| Area | Fitur |
|---|---|
| Pelaporan | Asisten AI dengan pertanyaan pelengkap, draf privat yang bertahan setelah reload, formulir manual saat AI tidak tersedia, foto bukti JPEG/PNG/WebP sampai 5 MB, lokasi dari perangkat/peta/koordinat |
| Pemantauan | Pelapor melihat status, pesan petugas, dan riwayat perkembangan laporannya, lalu dapat memperbaiki laporan bila petugas meminta informasi tambahan |
| Analisis AI | Kategori indikasi, pengamatan visual, indikator, alasan, saran pemeriksaan, dan riwayat percobaan; keluaran divalidasi skema sebelum disimpan |
| Prioritas | Skor `rimbaguard-priority-v1` dari keparahan, kelengkapan, kebaruan, dan laporan serupa, lengkap dengan alasan dan versinya |
| Ruang petugas | Ringkasan, antrean prioritas, detail laporan, verifikasi/penolakan/permintaan informasi, tindak lanjut, publikasi, catatan internal, peta prioritas, dan analitik berbahasa sederhana |
| Akun | Registrasi yang langsung masuk tanpa menunggu email (konfirmasi email dapat diaktifkan di Supabase), lupa kata sandi melalui tautan email sekali pakai, foto profil, ubah nama dan kata sandi, keluar dari perangkat ini atau semua perangkat |
| Publik | Beranda, halaman Tentang, dan peta laporan yang hanya memuat ringkasan terverifikasi |
| Data uji | Data simulasi ditandai jelas, dipisahkan dari laporan nyata, dan tidak pernah masuk statistik maupun peta publik |

![Ruang petugas](docs/assets/proposal-2026/officer-dashboard.png)

### Skor prioritas

```
Skor = keparahan × 0,35 + kelengkapan × 0,25 + kebaruan × 0,20 + laporan serupa × 0,20
```

Tinggi ≥ 75, sedang ≥ 45, rendah < 45. Kategori yang dinilai berurutan: koreksi petugas, kategori AI tervalidasi, lalu pilihan pelapor. Laporan serupa adalah laporan berkategori sama dalam radius 2 km dan selisih waktu paling lama 7 hari, pada jenis data yang sama. Skor dihitung di database dan aturannya disalin di [`shared/constants/scoring.ts`](shared/constants/scoring.ts), yang dijaga tetap sama oleh unit test kontrak. Skor mengurutkan pemeriksaan, bukan memastikan kejadian, dan hanya terlihat oleh petugas.

## Teknologi

| Lapisan | Teknologi |
|---|---|
| Aplikasi | Nuxt 4, Vue 3, TypeScript, Tailwind CSS 4, Inter (Fontsource) |
| Backend | Server API Nuxt (Nitro), validasi Zod bersama browser dan server |
| Data | Supabase Auth, PostgreSQL dengan Row Level Security dan RPC transaksi, Storage privat |
| AI | Google Gemini (`gemini-3.5-flash-lite`) melalui server dengan structured output |
| Peta dan grafik | Leaflet, OpenStreetMap, leaflet.markercluster, Chart.js dengan tabel alternatif |
| Gambar | Sharp untuk validasi, normalisasi, dan penghapusan metadata |
| Pengujian | Vitest, Playwright, axe-core |
| Hosting | Vercel, fungsi server di wilayah Singapura |

## Arsitektur dan keamanan

```
Browser (Nuxt/Vue)
   │  JSON, same-origin, maks. 64 KB
   ▼
Server Nuxt ── sesi & peran · origin/CSRF · validasi Zod · rate limit
   ├── Supabase Auth / PostgreSQL (RLS, RPC transaksi, audit)
   ├── Supabase Storage privat (bukti tersegel, tautan sementara)
   └── Gemini API (foto + teks → JSON tervalidasi)
```

- Seluruh kunci layanan, termasuk anon key Supabase, hanya dipakai di server. Hanya URL aplikasi yang ada di konfigurasi publik.
- Semua mutasi melewati API server yang memeriksa identitas dan izin; RLS dan grant menolak penulisan tabel sensitif dari client. Fungsi database petugas memeriksa ulang peran pelaku.
- Bukti diunggah ke namespace `incoming` dengan token bertanda tangan, diperiksa dari byte sebenarnya, dinormalisasi tanpa metadata, lalu disegel di namespace terpisah.
- Publik hanya menerima field yang diizinkan dengan koordinat dibulatkan 0,01° (sekitar 1 km). Laporan yang belum dipublikasikan tidak dapat dibedakan dari laporan yang tidak ada.
- Pengiriman berulang memakai kunci idempotensi; perubahan status memeriksa revisi agar keputusan yang usang tidak menimpa yang baru.
- Saat Gemini atau database gagal, laporan dan riwayat percobaan tetap tersimpan, jalur manual tersedia, dan tidak ada hasil atau angka buatan.

Struktur kode:

- `app/`: halaman, layout, komponen, composable, dan middleware navigasi.
- `server/api/`: autentikasi, akun, unggahan, laporan, analisis, statistik, peta publik, dan API petugas (`/api/admin/*`).
- `server/services/`: alur laporan, asisten, analisis AI (`ai/threat-analysis.ts`), prioritas (`threat-priority.ts`), petugas (`admin-service.ts`), dan akun.
- `server/utils/`: konfigurasi privat, sesi/peran, origin/CSRF, validasi gambar, error aman, dan rate limit berbasis database.
- `shared/`: enum, kontrak Zod, dan tipe bersama.
- `supabase/`: migrasi, RLS, Storage privat, audit, dan pengujian database ([panduan](supabase/README.md)).
- `tests/`: unit test, uji browser/API Playwright, dan uji SQL.

Dokumen lengkap: [PRD](PRD.md), [rencana implementasi](IMPLEMENTATION_PLAN.md), [arsitektur](docs/ARCHITECTURE.md), [kontrak API](docs/API.md), [skrip demo](docs/DEMO.md).

## Deployment

Website berjalan di [Vercel](https://rimbaguard.vercel.app) dan di-deploy dari branch `main`:

1. Setiap push ke `main` memicu deploy otomatis.
2. Build command `npm run test && npm run build` menjalankan 407 unit test lebih dulu. Deploy dibatalkan bila ada tes yang gagal, dan versi sebelumnya tetap online.
3. Fungsi server berjalan di wilayah Singapura (`sin1`), dekat dengan database Supabase. Wilayah ini diatur di **Settings → Functions** proyek Vercel.

Variabel lingkungan production (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `RIMBAGUARD_SETUP_MODE=false`, dan `NUXT_PUBLIC_APP_URL` berbentuk HTTPS) diisi di **Settings → Environment Variables** proyek Vercel, khusus environment Production, dan tidak pernah masuk ke repository. Server production menolak berjalan dengan setup mode, konfigurasi Supabase yang tidak lengkap, atau URL aplikasi non-HTTPS.

Proyek Supabase paket gratis dijeda setelah sekitar seminggu tanpa aktivitas. Workflow GitHub Actions [Ping harian Supabase](.github/workflows/ping-supabase.yml) memanggil `/api/public/statistics` di website live setiap hari pukul 08.00 WIB, sehingga database tetap aktif, dan gagal dengan pesan jelas bila website tidak menjawab. Workflow ini juga dapat dijalankan manual dari tab Actions.

## Menjalankan secara lokal

Prasyarat: Node.js 24.x dan npm 11 atau lebih baru. Pada PowerShell, gunakan `npm.cmd` jika `npm.ps1` diblokir execution policy.

```powershell
npm.cmd ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd run dev
```

Buka `http://localhost:3000`. `RIMBAGUARD_SETUP_MODE=true` memungkinkan development tanpa Supabase dan menampilkan keadaan layanan belum tersedia; mode ini ditolak server production. Restart server development setelah mengubah `.env`.

Untuk menjalankan hasil build production secara lokal: `npm.cmd run build`, lalu `node --env-file=.env .output/server/index.mjs` (atau `npm start` dengan environment yang sudah disediakan host).

### Supabase

1. Buat proyek di [Supabase Dashboard](https://supabase.com/dashboard), lalu isi `SUPABASE_URL`, `SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY` di `.env`. Lihat [panduan API key](https://supabase.com/docs/guides/getting-started/api-keys). Jangan membagikan atau mencatat key ke log.
2. Siapkan database.
   - **Proyek baru:** buka **SQL Editor → New query**, salin seluruh isi satu file dari `supabase/migrations/`, lalu jalankan. Ulangi untuk kedelapan file sesuai urutan nama, dari `20261114000100_foundation.sql` sampai `20261118000800_report_assistant.sql`, masing-masing pada query baru dan masing-masing sekali saja. Migrasi ini membuat seluruh tabel, kebijakan RLS, fungsi transaksi, dan bucket penyimpanan privat. Database baru tidak berisi akun atau laporan apa pun.
   - **Proyek yang sudah berjalan:** setiap fase menyediakan bundel SQL yang menerapkan migrasi beserta pengujiannya:

   | Bundel | Isi | Hasil `finish` |
   |---|---|---|
   | [JALANKAN_FASE_2.sql](supabase/JALANKAN_FASE_2.sql) | Pelaporan, unggahan, statistik | lihat [panduan database](supabase/README.md) |
   | [JALANKAN_PERBAIKAN_KONFLIK.sql](supabase/JALANKAN_PERBAIKAN_KONFLIK.sql) | Kode konflik `PT409` (migrasi 003) | `1..10` |
   | [JALANKAN_FASE_3.sql](supabase/JALANKAN_FASE_3.sql) | Penyimpanan analisis AI | `1..44` |
   | [JALANKAN_FASE_4.sql](supabase/JALANKAN_FASE_4.sql) | Skor prioritas dan proyeksi peta | `1..66` |
   | [JALANKAN_FASE_5.sql](supabase/JALANKAN_FASE_5.sql) | Alur kerja petugas | `1..64` |
   | [JALANKAN_FASE_6_PROFIL.sql](supabase/JALANKAN_FASE_6_PROFIL.sql) | Bucket foto profil | tanpa error |
   | [JALANKAN_ASISTEN_PELAPORAN.sql](supabase/JALANKAN_ASISTEN_PELAPORAN.sql) | Draf dan asisten pelaporan | `1..26` |

   Jalankan seluruh isi file pada query baru di SQL Editor. Fixture pengujian dibatalkan sebelum commit.
3. Pada **Auth → URL Configuration**, isi Site URL dengan URL aplikasi dan tambahkan `<URL aplikasi>/auth/callback` ke Redirect URLs. Untuk development, tambahkan juga `http://localhost:3000/auth/callback`. Konfirmasi email memakai PKCE di server dan cookie HttpOnly.
4. Pada **Authentication → Sign In / Providers**, bagian **User Signups**, matikan **Confirm email** agar pendaftar langsung masuk. Biarkan **Enable email provider** tetap aktif karena sakelar itu mengatur seluruh login email. Layanan email bawaan Supabase hanya mengirim ke anggota tim proyek, sehingga pendaftar umum tidak akan menerima email konfirmasi. Konsekuensinya, alamat email pendaftar tidak diverifikasi. Bila konfirmasi ingin diaktifkan kembali, pasang SMTP sendiri terlebih dahulu; aplikasi menangani kedua mode tanpa perubahan kode.
5. Fitur lupa kata sandi memerlukan SMTP sendiri agar email sampai ke semua pengguna. Pada **Authentication → Emails → SMTP Settings**, aktifkan custom SMTP. Contoh untuk Gmail: host `smtp.gmail.com`, port `465` atau `587`, username dan sender email berupa alamat Gmail pengirim, dan password berupa [App Password](https://myaccount.google.com/apppasswords), bukan kata sandi akun. Setelah itu, pada **Authentication → Emails → Templates → Reset password**, ganti isinya dengan [reset-password.html](supabase/email-templates/reset-password.html). Template bawaan Supabase tidak didukung karena tautannya hanya berlaku di browser yang memintanya. App Password hanya disimpan di Supabase, tidak di `.env` atau repository.
6. Jalankan `npm.cmd run check:services` untuk memeriksa koneksi dan skema dasar.
7. Peran admin hanya dapat diberikan operator melalui SQL Editor sesuai [prosedur admin](supabase/README.md#restricted-first-admin-provisioning). Tidak ada password admin bawaan.

### Gemini

Buat key di [Google AI Studio](https://aistudio.google.com/apikey) dan isi `GEMINI_API_KEY` di `.env`. Model default adalah `gemini-3.5-flash-lite`; `GEMINI_MODEL` dapat menimpanya secara eksplisit tanpa fallback diam-diam. Permintaan dibatasi 10 per pengguna dan 3 per laporan dalam 10 menit, respons provider dibatasi 64 KB/45 detik, dan model tidak menerima identitas maupun koordinat pelapor. Gangguan sesaat dari server Gemini (HTTP 500/502/503 atau koneksi terputus) dicoba ulang otomatis satu kali di dalam batas 45 detik yang sama. Kuota habis, timeout, dan keluaran tidak valid langsung dicatat sebagai kegagalan yang dapat dicoba ulang oleh pelapor atau petugas.

## Pengujian

```powershell
npm.cmd run typecheck
npm.cmd run test              # 407 unit test (juga dijalankan Vercel sebelum setiap deploy)
npm.cmd run build
npm.cmd run check:services    # koneksi dan skema Supabase
npm.cmd run check:reporting   # ledger unggahan dan RPC statistik
npm.cmd run check:degraded    # build production dengan konfigurasi sengaja dirusak
npm.cmd run test:e2e          # uji browser/API Playwright
npm.cmd run test:e2e:ui       # regresi desain dan aksesibilitas
```

- `check:degraded` memastikan API menjawab 503 dengan cepat saat database tidak terjangkau, halaman menampilkan "belum dapat dimuat" alih-alih angka nol, tidak ada kunci yang bocor, dan production menolak konfigurasi yang tidak aman.
- `accessibility.spec.ts` memindai 16 halaman dengan axe (WCAG 2.0/2.1/2.2 A dan AA) dan memastikan tidak ada scroll horizontal pada 375–1440 px.
- `security.spec.ts` menguji akses anonim, origin/CSRF, tipe konten, ukuran body, header keamanan, bukti privat, penyalahgunaan unggahan, kepemilikan laporan, rate limit, cache halaman bersesi, dan sesi setelah "keluar dari semua perangkat".
- `journey.spec.ts` menjalankan perjalanan lengkap pelapor → AI → petugas → pelapor. Uji yang memanggil Gemini nyata hanya aktif dengan `E2E_GEMINI_LIVE=true`.

Akun QA untuk uji browser disiapkan dengan `npm.cmd run test:e2e:prepare` (pelapor) dan `npm.cmd run test:e2e:prepare-officer` (petugas). Credential hanya disimpan di `.env.e2e` yang diabaikan Git, dan laporan uji ditandai sebagai data simulasi. Hentikan server development biasa sebelum menjalankan `test:e2e`, karena runner memulai server khusus. Tes yang dilewati tidak dihitung sebagai lulus.

## Proposal

Sumber proposal adalah [docs/COMPETITION_PROPOSAL.md](docs/COMPETITION_PROPOSAL.md), yang memuat enam bagian wajib cabang Web Development pada guidebook IT Competition 2026. Hasilnya berupa PDF A4 dengan nama file sesuai format `CABANGLOMBA_NAMAKELOMPOK_ASALKAMPUS`:

```powershell
node scripts/build-competition-proposal.mjs            # salinan publik di docs/
node scripts/build-competition-proposal.mjs --private  # salinan juri berisi akun demo, di submission/ (diabaikan Git)
```

Renderer memakai Playwright/Chromium dan Sharp yang sudah menjadi dependensi proyek, tanpa server aplikasi atau permintaan jaringan.

## Atribusi dan penggunaan AI

- **AI dalam produk:** Google Gemini API untuk asisten pelaporan dan analisis awal. Tim tidak melatih model sendiri; keluaran divalidasi skema, disimpan bersama riwayatnya, dan tetap ditinjau petugas.
- **AI coding assistant:** OpenAI Codex/ChatGPT dan Claude Code (Anthropic) membantu perencanaan, implementasi, peninjauan kode, pengujian, antarmuka, dan dokumentasi. Tim meninjau setiap hasil dan bertanggung jawab atas karya ini.
- **Video beranda:** *Drone Footage of Trees and Forest* karya Mikhail Nilov dari [Pexels](https://www.pexels.com/video/drone-footage-of-trees-and-forest-6989121/), sesuai [Pexels License](https://www.pexels.com/license/), dikompresi menjadi MP4 tanpa suara 1080p/720p beserta poster.
- **Foto halaman Tentang:** carousel memuat satu ilustrasi hutan buatan OpenAI image generation dan empat foto Wikimedia Commons berlisensi [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) yang dipotong untuk kartu: akar pohon mengkundor (Chamberlain of Nilai), Hutan Mangrove Langsa (M. Wildan Faris), orangutan sumatra di Bukit Lawang (HaidirAndiNovianto), dan Air Terjun Lorong Watu, Bengkulu Utara (RahmadHimawan Photography). Nama fotografer, tautan sumber, dan lisensi tampil di setiap kartu.
- **Gambar dekoratif lain:** panorama hutan pada halaman masuk dan daftar dibuat dengan OpenAI image generation. Sumber, lisensi, dan prompt seluruh aset, termasuk aset yang pernah dipakai seperti foto Gunung Lempuyang (CC BY 4.0, Vyacheslav Argenberg), tercatat di [catatan aset](public/images/ATTRIBUTION.md).
- **Laporan contoh di website:** tiga laporan pada peta publik (Taman Nasional Sebangau, Kabupaten Murung Raya, dan Hutan Lindung Sitahoan) memakai foto dokumentasi publik dari Wikimedia Commons karya ButetSinaga dan DenY Krisbiyantoro ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) serta IndoMet in the Heart of Borneo ([CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)). Ringkasan publiknya menyebut laporan tersebut sebagai laporan contoh. Deskripsinya mencantumkan sumber, lisensi, dan tanggal foto, serta menegaskan bahwa laporan itu bukan pengamatan langsung pelapor dan titik lokasinya merupakan perkiraan.
- **Referensi desain:** susunan navigasi dan video beranda terinspirasi dari tata letak [Gojek.io](https://www.gojek.io/); logo dan media Gojek tidak digunakan.
- **Library:** Nuxt/Vue, Tailwind CSS, Supabase SDK, Zod, Leaflet/OpenStreetMap, leaflet.markercluster, Chart.js, Sharp, Vitest, Playwright, axe-core, dan Inter (Fontsource), sesuai lisensi masing-masing. Peta dasar © OpenStreetMap contributors.

Video beranda, foto halaman Tentang, dan gambar dekoratif bukan dokumentasi kejadian atau bukti suatu laporan.


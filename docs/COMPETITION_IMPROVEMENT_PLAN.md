# Penguatan produk dan kesiapan IT Competition 2026

Bagian 1–3 mencatat penguatan produk pada 18–20 November 2026. Bagian 4 dan matriks di bawahnya mencatat kesiapan untuk cabang Web Development, IT Competition 2026, HIMATIF Politeknik Negeri Indramayu. PRD tetap menjadi dasar produk.

## 1. Asisten Pelaporan AI

- [x] Kontrak bertipe: foto sealed milik pengguna dan cerita sebagai input; pengamatan visual terpisah, maksimal tiga pertanyaan, draf, serta batasan AI sebagai output.
- [x] Draf privat tersimpan di PostgreSQL; otorisasi pemilik, RLS, batas ukuran, rate limit, masa berlaku bukti, idempotensi dan pengamanan permintaan bersamaan.
- [x] Transport Gemini melalui server, validasi keluaran, batas waktu dan kegagalan tersimpan tanpa respons buatan.
- [x] Penerimaan alur sukses asisten dengan Gemini nyata sampai laporan terkirim. `gemini-3.5-flash-lite` lulus; model/default lokal diganti secara eksplisit setelah pengujian.
- [x] Jawaban pelapor dan konfirmasi eksplisit sebelum transaksi pengiriman lulus pada kontrak antarmuka, transaksi SQL dan alur browser dengan provider nyata.
- [x] Regresi formulir manual, laporan lama, koreksi dan penanganan petugas lulus. Analisis setelah pengiriman juga tersimpan `succeeded` dengan Flash-Lite pada 18 November.
- [x] Migrasi dan pengujian SQL lokal, kemudian hosted: pengguna mengonfirmasi `1..26` tanpa error.

## 2. Kemudahan penggunaan

- [x] Alur foto dan cerita → pertanyaan → pemeriksaan draf → lokasi/waktu → kirim terlihat jelas pada desktop dan ponsel.
- [x] Pengamatan AI, keterangan pelapor dan hal yang belum diketahui dipisahkan. Prompt membatasi koordinat, waktu, identitas dan klaim legalitas; keluaran tetap perlu ditinjau manusia.
- [x] Pemulihan draf, mulai baru, kembali/manual, loading, retry, error, akses keyboard dan privasi diterapkan serta diuji.
- [x] Beranda, alur pelaporan, halaman laporan dan tentang menjelaskan asisten serta pemeriksaan petugas.

## 3. Pengujian akhir

- [x] Uji provider, validasi, ownership, transisi, konfirmasi, idempotensi, error layanan, perlakuan input sebagai data dan keluaran tidak valid. Ini tidak membuktikan ketahanan model terhadap semua injeksi prompt.
- [x] Type check, 353 unit test dan production build lulus; tes lama disesuaikan dengan alur baru.
- [x] Perjalanan browser dengan persistensi dan Gemini nyata pada data simulasi berlabel lulus; pemulihan setelah reload, sesi Auth nyata, penolakan tanpa sesi dan replay idempoten diuji.
- [x] Responsif, keyboard, aksesibilitas otomatis, regresi manual, status petugas dan privasi peta diperiksa. Batas layanan dicatat di bawah.

## 4. Dokumentasi lomba

- [x] README, API, arsitektur, migrasi, pengujian dan batas kemampuan AI diperbarui.
- [x] Proposal disusun ulang ke enam bagian wajib guidebook halaman 23, dengan gambar aplikasi terbaru per 22 Desember 2026.
- [x] Panduan demo mencakup video YouTube dan demo langsung babak final.
- [x] Penggunaan AI/aset/library dan kendala verifikasi diungkapkan; tidak ada klaim dampak lapangan atau credential dalam dokumen.
- [x] Sampul proposal memuat ketua dan dua anggota, sesuai batas 1–3 orang.
- [ ] Kumpulkan karya paling lambat 28 Desember 2026.

## Hasil verifikasi

Verifikasi 18 November 2026. Browser memakai server QA terisolasi pada `localhost:3001`, `.env.e2e` lokal dan akun simulasi yang ditetapkan server. Data pengujian tidak dipublikasikan. Build dan typecheck memakai direktori terisolasi dan tidak mengubah tipe server development utama.

| Pemeriksaan | Hasil |
|---|---|
| `npm.cmd test` | 353 lulus, 22 file. Mencakup 17 tes kontrak/provider asisten dan sembilan tes service baru. |
| Typecheck terisolasi | Lulus; tipe development utama tidak berubah. |
| Build produksi terisolasi | Lulus. Pemindaian final 241 artefak browser menemukan nol nilai credential privat. |
| SQL asisten lokal | 26 asersi, bundle dijalankan dua kali, fixture rollback. Engine PGlite dengan helper lokal, bukan pengganti pgTAP hosted. |
| SQL hosted | Pengguna mengonfirmasi hasil `1..26` tanpa error. |
| `public.spec.ts` | 13 skenario lulus, lebar 320/375/768/1280/1440, navigasi/validasi/reduced motion. |
| `accessibility.spec.ts` | Tiga skenario publik/pelapor/petugas lulus. Audit WCAG otomatis dan overflow 375/768/1280/1440; sebagian pemeriksaan WCAG, bukan sertifikasi penuh. |
| `priority-map.spec.ts` | Tiga skenario lulus: allowlist/privasi, izin warga, skor/filter/cluster/keyboard petugas. |
| `assistant-ui.spec.ts` | Dua skenario lulus dengan fixture browser yang diintersep; tidak menyimpan keluaran AI buatan di database. Pertanyaan, konfirmasi, pemisahan sumber dan jalur manual diuji. |
| `reporting.spec.ts` | Lulus dengan unggahan nyata 5 MB, kegagalan upload sekali, retry, persistensi dan koreksi. Analisis diintersep sebagai unavailable, bukan hasil sukses palsu. |
| `admin-workflow.spec.ts` | Lulus: verifikasi, penanganan, audit, pembatasan publikasi simulasi, catatan internal dan perbaikan pelapor. |
| `security.spec.ts` | Dua skenario lulus: anonim/origin/body, foto asing, validasi, rate limit dan pencabutan sesi. Draf asing diuji HTTP bila fixture masih ada; saat fixture kedaluwarsa, HTTP memeriksa ID tak ada dan foto asing. Ownership/RLS draf tetap diuji dalam SQL rollback. |
| Smoke HTTP | Sembilan pemeriksaan lulus pada server QA. |
| `check-degraded.mjs` | 21 pemeriksaan build produksi dengan konfigurasi rusak lulus; tidak menulis ke proyek hosted. |
| Gemini nyata | Flash 3.5 timeout/503; Flash-Lite lulus. `assistant.spec.ts` lulus dua kali (18,1 dan 19,8 detik), termasuk konfigurasi final LOW. Foto, draf, jawaban, reload, konfirmasi, laporan simulasi tersimpan, idempotensi dan penolakan tanpa sesi terbukti. Analisis setelah pengiriman tersimpan `succeeded`, model `gemini-3.5-flash-lite`. Default, `.env.example` dan `GEMINI_MODEL` lokal diganti secara eksplisit; tidak ada fallback model otomatis atau hasil buatan. |

Total 26 skenario browser relevan lulus pada eksekusi/pengulangan masing-masing, bukan klaim satu suite penuh semuanya hijau. Pengulangan login awal sempat menyentuh rate limit; tes fitur asisten kini memakai sesi Auth nyata dalam memori agar tidak terus menguji endpoint login. Skenario login, origin dan pencabutan sesi tetap terpisah. Kegagalan alat uji sempat mencetak header sesi akun QA; sesi tersebut dicabut dan file hasil disamarkan, lalu request sesi disalin diberi error aman. Tidak ada key layanan tercetak.

Perbaikan temuan QA: struktur `dl` kartu pelapor, nama aksesibel foto saat loading, target sentuh marker 44 px, jarak cluster, kontras marker belum dihitung (rasio 5,39:1), serta penantian geometri Leaflet stabil sebelum audit target-size. Regresi alur manual dan peta lulus setelah perbaikan.

Tim: **semogabisamagang**, **Institut Teknologi Del**. Proposal ada di [COMPETITION_PROPOSAL.md](COMPETITION_PROPOSAL.md) dan panduan demo di [DEMO.md](DEMO.md).

## Kesiapan terhadap matriks penilaian — 22 Desember 2026

Kriteria dan bobot berikut mengikuti babak penyisihan cabang Web Development pada guidebook halaman 24. Kolom kanan adalah penilaian mandiri berdasarkan bukti, bukan nilai lomba.

| Kriteria dan bobot | Bukti yang tersedia | Batas atau pekerjaan tersisa |
|---|---|---|
| Kesesuaian Tema dan Problem Solving — 20% | Subtema Lingkungan dan Keberlanjutan; masalah, solusi, dan kaitan fitur dengan kebutuhan pengguna dijelaskan pada proposal bagian 1–3. | Belum ada evaluasi pengguna lapangan; angka dampak tidak dibuat. |
| Fungsionalitas Website — 30% | Alur pelapor dan petugas berjalan; 407 unit test, build, tes peta, dan tes aksesibilitas lulus pada 22–23 Desember. | Tes alur lengkap yang membuat laporan terakhir dijalankan pada 20 November. |
| UI dan User Experience — 20% | Gaya judul, panel, tombol, dan istilah ruang petugas sudah seragam; tampilan diuji dari 320 sampai 1920 px. | Audit otomatis bukan sertifikasi aksesibilitas penuh. |
| Kualitas Kode dan Implementasi Teknis — 20% | TypeScript, validasi Zod, RLS, migrasi, CI/CD, dan petunjuk instalasi pada README. | Kode tidak boleh diubah setelah batas pengumpulan. |
| Kreativitas dan Orisinalitas — 10% | Pertanyaan pelengkap, pemisahan keterangan, dan skor yang dapat dijelaskan; sumber aset, library, serta penggunaan AI diungkapkan. | Tim harus dapat menjelaskan kode di hadapan juri. |

### Hasil pengujian 20 November 2026

- `npm.cmd test`: **353 lulus, 22 file**.
- Typecheck dan build produksi terisolasi: **lulus**, tipe development utama tidak berubah.
- Suite browser publik, autentikasi, aksesibilitas, kontrak asisten, keamanan dan peta: **31 lulus** dalam satu eksekusi.
- Suite alur petugas, asisten live dan pelaporan: **3 lulus** dalam satu eksekusi ulang. Total **34 skenario browser berbeda lulus**; percobaan live awal yang gagal tetap dicatat sebagai kegagalan sementara provider.
- Uji live asisten: **34,6 detik** untuk seluruh skenario browser, termasuk penyimpanan/reload/konfirmasi. Ini bukan pengukuran latensi model saja. Analisis laporan setelah pengiriman diperiksa melalui database: `succeeded`, `pending_verification`, model `gemini-3.5-flash-lite`.
- SQL asisten lokal: **26 asersi**, bundle dua kali, fixture rollback. Hosted SQL tidak dijalankan ulang; hasil hosted terakhir tetap konfirmasi pengguna `1..26` pada 18 November.
- Pemeriksaan koneksi/skema/bucket Supabase: **lulus**. Smoke HTTP: **9 lulus**. Kegagalan konfigurasi pada build produksi: **21 lulus**.
- Pemindaian **247 artefak browser**: **nol** nilai credential privat ditemukan. Tidak ada pengiriman email atau publikasi laporan pada audit ini; laporan uji memakai akun simulasi yang ditetapkan server.

Pengujian lokal belum membuktikan perilaku reverse proxy, HTTPS, origin/callback dan koneksi pada hosting, maupun performa jaringan perangkat pengguna. Tidak ada skor Lighthouse atau nilai juri yang dikarang.

### Syarat pengumpulan

1. Tim terdiri atas 1–3 mahasiswa aktif dari perguruan tinggi yang sama (guidebook hlm. 22). Susunan yang didaftarkan tidak dapat diubah tanpa persetujuan panitia.
2. Proposal singkat PDF, tautan website aktif atau video YouTube, dan tautan repositori publik (hlm. 23).
3. Nama file mengikuti `CABANGLOMBA_NAMAKELOMPOK_ASALKAMPUS` (hlm. 8).
4. Pendaftaran batch 2 dan pengumpulan karya ditutup **28 Desember 2026** (hlm. 5). Penilaian tahap I berlangsung 29 Desember 2026–4 Januari 2027, sehingga website dan akun demo harus tetap dapat dibuka.

# Skrip demo RimbaGuard

Panduan untuk dua keperluan pada IT Competition 2026: video demo YouTube, yang boleh dipakai sebagai pengganti tautan website aktif (guidebook hlm. 23), dan demo langsung pada babak final (hlm. 26). Demo dijalankan di website live [rimbaguard.vercel.app](https://rimbaguard.vercel.app).

Data yang terlihat selama demo:

- **Data simulasi berlabel** di ruang petugas, untuk antrean, grafik, dan analitik yang lebih ramai. Data ini tidak masuk statistik maupun peta publik.
- **Lima laporan di peta publik** yang sudah diverifikasi dan dipublikasikan petugas. Tiga di antaranya (Taman Nasional Sebangau, Kabupaten Murung Raya, dan Hutan Lindung Sitahoan) adalah laporan contoh dari foto dokumentasi publik Wikimedia Commons, dengan titik lokasi perkiraan.
- **Laporan uji** yang dikirim saat demo. Laporan ini tercatat sebagai laporan nyata (lihat Persiapan).

Jangan mengarang laporan, statistik, atau publikasi hanya untuk meramaikan demo.

## Persiapan

- Siapkan dua akun:
  - **Akun pelapor demo** dan **akun petugas demo** yang tercantum di bagian 5.1 proposal. Akun petugas diberi peran admin oleh operator melalui SQL Editor (lihat `supabase/README.md`).
  - Di production, `RIMBAGUARD_TEST_USER_ID` sengaja tidak dipasang. Laporan dari akun pelapor demo tercatat sebagai **laporan nyata**, supaya juri dapat mencoba alur lengkap sampai publikasi. Konsekuensinya, laporan uji menambah angka total laporan di Beranda dan tidak dapat dihapus karena riwayatnya dilindungi.
- Simpan credential hanya di pengelola rahasia tim atau di formulir pengumpulan lomba. Jangan menampilkannya di layar, video, repo, atau dokumen ini.
- Sehari sebelum demo, jalankan satu analisis uji di website live untuk memastikan model `gemini-3.5-flash-lite` dan kuotanya siap. `npm.cmd run check:services` hanya memeriksa konfigurasi, bukan keberhasilan generasi. Kuota harian dapat dilihat di Google AI Studio, menu **Rate limit**.
- Siapkan satu foto uji yang jelas bertuliskan "SIMULASI", berukuran di bawah 1 MB supaya unggahan cepat.
- Grafik di Ringkasan petugas menghitung laporan nyata 30 hari terakhir. Tiga laporan contoh bertanggal 23 Desember 2026 masih terhitung sampai 22 Januari 2027. Untuk grafik yang lebih ramai, buka Analitik dengan **Data simulasi** dan **Semua waktu**.
- Jika peta dasar tampil abu-abu di laptop demo, jaringan Wi-Fi mungkin mengarahkan server peta ke alamat lokal yang diblokir Chrome. Aktifkan **Use secure DNS** di Chrome (Settings → Privacy and security → Security) atau pindah ke jaringan lain, lalu coba lagi.
- Coba seluruh alur pada hari yang sama sebelum tampil.

## Alur (sekitar 4,5 menit)

| Waktu | Layar | Yang ditunjukkan |
|---|---|---|
| 0:00–0:30 | Beranda | Masalah yang diselesaikan, statistik dari laporan nyata di database (data simulasi tidak ikut dihitung), dan ajakan melapor. |
| 0:30–1:20 | `/report` (pelapor demo) | Unggah foto uji dan cerita singkat, lalu jalankan Asisten Pelaporan AI. Tunjukkan pemisahan pengamatan visual dari cerita, pertanyaan pelengkap, dan pilihan **Saya tidak tahu**. Buka draf, lengkapi waktu dan lokasi, centang konfirmasi, lalu kirim. Draf belum menjadi laporan sebelum dikonfirmasi. |
| 1:20–1:45 | Detail laporan | Analisis AI berjalan otomatis: kategori indikasi, pengamatan visual, alasan, saran, dan keyakinan model yang belum terkalibrasi. Tekankan bahwa hasil tetap perlu diverifikasi manusia. |
| 1:45–2:05 | `/admin/dashboard` (petugas demo) | Laporan uji tadi langsung masuk antrean prioritas. Tunjukkan angka utama, grafik, dan tabel datanya. |
| 2:05–2:40 | Detail laporan uji | Foto bukti dan lokasi, ringkasan AI, serta komponen skor dan alasannya. Pilih **Minta informasi tambahan** dengan pesan singkat untuk pelapor. |
| 2:40–3:05 | Laporan simulasi berlabel | Verifikasi, lalu **Tandai sedang ditindaklanjuti**. Tambahkan catatan internal dan tunjukkan audit dengan nama petugas. Sebutkan bahwa data simulasi tidak dapat dipublikasikan. |
| 3:05–3:20 | `/admin/map` | Pengelompokan laporan yang berdekatan, warna dan huruf prioritas, filter, dan panel detail. |
| 3:20–3:45 | Laporan contoh, lalu `/map` | Buka salah satu laporan contoh yang sudah terbit dan tunjukkan panel **Publikasi peta publik** tanpa mengubahnya. Lalu buka Peta laporan tanpa login dan klik titiknya. Publik hanya melihat ringkasan dari petugas, waktu, status, dan koordinat yang dibulatkan sekitar 1 km. Foto, deskripsi asli, identitas pelapor, dan hasil AI tidak tampil. |
| 3:45–4:10 | Akun pelapor | Pesan petugas, **Perbaiki informasi**, dan riwayat perkembangan. Catatan internal petugas tidak terlihat oleh pelapor. |
| 4:10–4:30 | Penutup | AI dan skor membantu urutan pemeriksaan, keputusan tetap di tangan petugas, dan privasi pelapor terjaga di peta publik. |

## Demo langsung pada babak final

Finalis tampil melalui Zoom pada 10 Januari 2027: **10 menit presentasi dan demo website, lalu 5 menit tanya jawab** (guidebook hlm. 5 dan 26). Alur di atas memakan sekitar 4,5 menit, sehingga tersedia waktu untuk menjelaskan masalah, solusi, dan arsitektur.

| Kriteria final | Bobot | Yang perlu disiapkan |
|---|---|---|
| Fungsionalitas Website | 30% | Jalankan alur di website live, bukan rekaman, dan coba dahulu pada hari yang sama. |
| UI dan User Experience | 20% | Tunjukkan juga tampilan ponsel. |
| Kualitas Kode dan Implementasi Teknis | 10% | Buka struktur repositori, migrasi, dan hasil tes. |
| Presentasi dan Demo Website | 20% | Bagi peran dan latih durasinya. |
| Tanya Jawab dan Pemahaman Teknis | 20% | Setiap anggota memahami alur data, skor prioritas, pembatasan akses, dan alasan data yang tidak ditampilkan ke publik. |

Karya yang dipresentasikan harus sama dengan karya yang dikumpulkan. Kode tidak boleh diubah setelah batas pengumpulan 28 Desember 2026 (guidebook hlm. 5, 8, dan 23).

## Jika Gemini gagal

Gangguan sesaat dari server Gemini dicoba ulang otomatis satu kali. Bila tetap gagal, tunjukkan keadaan itu apa adanya:

- Tunjukkan pesan aman yang muncul.
- Muat ulang halaman untuk membuka draf yang tersimpan, atau pilih **Isi formulir sendiri** untuk melanjutkan dengan foto dan cerita yang sama.
- Analisis laporan dapat diminta ulang oleh pelapor atau petugas.

Jangan mengisi database dengan hasil AI palsu atau menyunting video sehingga kegagalan tampak berhasil. Untuk alur petugas, laporan simulasi berlabel di antrean dapat dipakai; jelaskan bahwa itu data uji yang sudah tersimpan.

## Kalimat yang perlu dihindari

- Jangan menyebut AI "mendeteksi penebangan liar" atau "memastikan" kejadian. Gunakan "indikasi" dan "perlu verifikasi petugas".
- Jangan menyebut skor sebagai tingkat bahaya ilmiah. Skor adalah aturan urutan pemeriksaan yang transparan.
- Jangan menyebut data simulasi sebagai laporan nyata atau angka nyata.
- Jangan menyebut tiga laporan contoh sebagai pengamatan langsung warga. Sebut sebagai laporan contoh dari dokumentasi publik, dengan lokasi perkiraan.

## Setelah demo

Laporan uji tetap tersimpan sebagai laporan nyata. Jangan mempublikasikannya. Setelah demo, buka laporan itu sebagai petugas dan pilih **Tolak laporan** dengan alasan "laporan uji demo" agar keluar dari antrean aktif. Laporan yang masih berstatus **Memerlukan informasi tambahan** tidak dapat ditolak petugas, jadi lengkapi dulu dari akun pelapor melalui **Perbaiki informasi**, tunggu analisisnya selesai, lalu tolak. Laporan yang ditolak tetap terhitung dalam total laporan di Beranda.

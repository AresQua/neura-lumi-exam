# HANDOFF: Neura Lumi-Exam

> Diperbarui agent di AWAL dan AKHIR setiap tugas. Sesi baru (alat, akun, atau model lain) mulai dari file ini. Jangan dihapus.

## Status
- Tugas aktif: Publikasi GitHub Pages (menunggu sumber Pages diaktifkan)
- Terakhir selesai: T12 - Uji akhir
- Tugas berikutnya: Aktifkan GitHub Actions sebagai sumber Pages, jalankan ulang workflow, verifikasi URL situs

## Sedang dikerjakan (diisi di awal tugas)
- Tugas: Publikasi GitHub Pages
- Rencana singkat: Push sudah berhasil ke origin/master; workflow pertama gagal sebelum deploy karena GitHub Pages belum terkonfigurasi. Tunggu pemilik memilih GitHub Actions sebagai sumber Pages lalu jalankan ulang workflow.
- File yang disentuh: .github/workflows/deploy-pages.yml, HANDOFF.md.

## Keputusan yang sudah diambil
- Data BMP dan tautan Pustaka UT diisi persis dari daftar yang diberikan pemilik pada 2026-11-29. Kode MK dan kode BMP tetap menjadi kolom terpisah.
- Penyimpanan menggunakan satu kunci localStorage berversi (`neura_lumi_exam_v1`) dan menyertakan penanda data contoh untuk pemeriksaan T2.
- Workflow GitHub Pages hanya mengunggah index.html, css/, js/, dan data/; riwayat belajar tetap tersimpan lokal pada browser dan tidak tersinkron antarperangkat.

## Masalah terbuka dan bug yang diketahui
- Topik dan rujukan soal T3 bersifat perkiraan dan perlu ditinjau pemilik sebelum dianggap rujukan BMP terverifikasi.
- Timer simulasi 5 menit diuji dengan browser headless dengan memajukan waktu browser; sesi dikumpulkan otomatis dan hitungan laporan sesuai.
- T11 diterima pemilik setelah pemeriksaan browser pada 2026-11-30.
- Branch master sudah di-push ke https://github.com/AresQua/neura-lumi-exam.git. Workflow terpicu tetapi job berhenti sebelum langkah-langkah deploy; endpoint Pages masih 404, sehingga sumber Pages perlu diaktifkan dari Settings > Pages > Build and deployment > Source: GitHub Actions. GitHub CLI tidak tersedia di lingkungan ini.

## Cara menjalankan dan mengetes
Buka index.html di browser. Kalau modul JavaScript diblokir browser, jalankan server lokal sederhana di folder proyek (misalnya python3 -m http.server) lalu buka alamat yang ditampilkan.

## Riwayat sesi (terbaru di atas)
- 2026-11-30, Codex: Branch master berhasil di-push ke repository AresQua/neura-lumi-exam. Workflow berjalan tetapi Pages belum diaktifkan (API 404); menunggu pemilik memilih GitHub Actions sebagai sumber, kemudian workflow akan dijalankan ulang.
- 2026-11-30, Codex: Pemilik mengonfirmasi alur T12 telah diperiksa di laptop dan HP dan memuaskan; T12 ditandai selesai.
- 2026-11-30, Codex: T12 sebagian diverifikasi di Chrome headless: latihan campuran 50/0/0 nilai 100, simulasi 5 menit timeout 0/0/50 nilai 0, riwayat dua sesi, ekspor/impor UI memulihkan dua sesi, viewport 390 px tanpa overflow horizontal, tidak ada error JS atau permintaan jaringan eksternal. Kontrol uji T2 dihapus. T12 masih menunggu alur penuh pada ponsel fisik.
- 2026-11-30, Codex: Pemilik menyatakan T11 selesai dan pemeriksaan browser telah dilakukan. Seluruh perubahan T11 yang belum di-commit akan disimpan; pemeriksaan sintaks JS dan diff lolos. T12 berikutnya.
- 2026-11-29, Codex: Tema referensi Liquid_Glass_Nav diadaptasi ke lensa nav berbasis pegas dengan huruf terdeformasi, kursor kaca desktop (SVG displacement bila didukung), serta permukaan kaca untuk kontrol/panel. Tanpa dependensi; sintaks JS dan diff lolos; menunggu evaluasi pemilik.
- 2026-11-29, Codex: Slider T11 kini lensa DOM yang bergerak dari koordinat nyata tab sumber ke tujuan, menjadi bulat di pusat lintasan, lalu melebar kembali. Mendukung resize, navigasi cepat, dan reduce motion. Sintaks JS dan diff lolos; menunggu evaluasi visual pemilik.
- 2026-11-29, Codex: Revisi T11 lanjutan diterapkan di CSS/JS: halaman fade, lensa tab menyempit bulat tepat di tengah lintasan, efek tekan satu kali tanpa handler berulang, dan bayangan bertransisi opacity. Pemeriksaan sintaks dan diff lolos; tinjauan visual pemilik masih diperlukan.
- 2026-11-29, Codex: Revisi T11: pantulan tombol disederhanakan menjadi satu squash/recover pendek; lensa tab menyempit hampir bulat di tengah lalu mengembang dan menempel ke target. Pilihan Beranda dan opsi jawaban memakai respons yang sama. Sintaks dan diff lolos; menunggu penilaian pemilik.
- 2026-11-29, Codex: Revisi T11 berikutnya: semua layar kini menjalani transisi keluar/masuk dengan efek lentur, lensa tab meregang saat pindah, dan seluruh tombol mendapat animasi tekan elastis; tombol peta soal juga mendapat gaya kaca. Sintaks JS dan diff lolos; menunggu penilaian pemilik.
- 2026-11-29, Codex: Revisi T11: lensa kaca kini meluncur elastis antara Beranda/Riwayat, efek partikel klik dihapus dan diganti gerakan spring pada layar/pilihan, scrollbar disembunyikan tanpa mematikan scroll. Menunggu persetujuan pemilik.
- 2026-11-29, Codex: T11 disempurnakan mengikuti referensi kapsul liquid glass dengan tepi/pantulan bertingkat, latar ambient lembut, dan partikel gelembung pada interaksi. Sintaks JS dan diff lolos; menunggu tinjauan pemilik sebelum T12.
- 2026-11-29, Codex: T11 selesai; efek kaca netral, blur terbatas dengan fallback solid, animasi layar/kartu/opsi berbasis transform-opacity, dan dukungan kurangi gerakan ditambahkan. Pemeriksaan kode statis lolos.
- 2026-11-29, Codex: T10 selesai; ekspor JSON, validasi/impor gabung, skip sesi duplikat atau sesi aktif impor, peringatan cache, dan hapus riwayat berkonfirmasi tersedia. Pemeriksaan modul cadangan lolos.
- 2026-11-29, Codex: T9 selesai; Riwayat mendukung pencarian, filter mode/MK, urutan tanggal/nilai, membuka Laporan untuk sesi selesai, dan melanjutkan sesi berjalan. Sintaks dan diff lolos.
- 2026-11-29, Codex: T8 selesai; skor dan hitungan benar/salah/kosong dihitung saat sesi selesai. Laporan menampilkan kunci, pembahasan, topik ulang, tautan Pustaka UT, pencarian/filter/urut; sintaks dan contoh rumus skor lolos.
- 2026-11-29, Codex: T7 selesai; simulasi memakai countdown dari batas_akhir dan otomatis dikumpulkan saat habis, termasuk saat sesi dibuka ulang. Rute #uji-cepat menyiapkan 5 soal/20 detik; sintaks lolos.
- 2026-11-29, Codex: T6 selesai; layar latihan mendukung navigasi soal, peta, autosimpan pilihan/posisi, pemeriksaan terkunci beserta pembahasan dan tautan, serta konfirmasi kumpul yang menghitung soal kosong. Sintaks dan pemeriksaan simpan progres lolos.
- 2026-11-29, Codex: T5 selesai; dashboard kini memilih mata kuliah/paket, mode, dan durasi 5–90 menit, serta membuat sesi acak dan jawaban kosong lewat penyimpanan terpusat. Sintaks dan pemeriksaan data sesi 50 soal lolos.
- 2026-11-29, Codex: T4 selesai; tiga bank soal tambahan dibuat dan pemeriksa kini mencakup enam mata kuliah. Validasi lokal menghasilkan 600 soal, 100 per MK, tanpa kesalahan atau peringatan, dan sebaran kunci 25 per indeks.
- 2026-11-29, Codex: T3 selesai; pemeriksa otomatis dan 300 soal untuk tiga mata kuliah dibuat. Pemeriksaan lokal menghasilkan 100 soal per MK, tanpa duplikasi/kesalahan, dan sebaran kunci 25 per indeks.
- 2026-11-29, Codex: T2 selesai; modul penyimpanan terpusat, enam data mata kuliah, tabel 17 SKS, dan tombol uji simpan/hapus contoh dibuat. Sintaks dan simulasi operasi penyimpanan lolos.
- 2026-11-29, Codex: Dibuat kerangka responsif dengan navigasi hash Beranda/Riwayat serta halaman sesi dan Laporan. Sintaks JavaScript dan `git diff --check` lolos.

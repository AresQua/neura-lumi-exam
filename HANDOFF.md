# HANDOFF: Neura Lumi-Exam

> Diperbarui agent di AWAL dan AKHIR setiap tugas. Sesi baru (alat, akun, atau model lain) mulai dari file ini. Jangan dihapus.

## Status
- Tugas aktif: (belum ada)
- Terakhir selesai: T2 — Modul data terpusat dan data mata kuliah
- Tugas berikutnya: T3

## Sedang dikerjakan (diisi di awal tugas)
- Tugas: T2 — Modul data terpusat dan data mata kuliah
- Rencana singkat: Membangun penyimpanan localStorage berversi dengan operasi sesi/jawaban dan menampilkan enam mata kuliah beserta data BMP yang diberikan pemilik.
- File yang akan disentuh: HANDOFF.md, TASKS.md, index.html, css/gaya.css, js/app.js, js/penyimpanan.js, data/mata_kuliah.js.

## Keputusan yang sudah diambil
- Data BMP dan tautan Pustaka UT diisi persis dari daftar yang diberikan pemilik pada 2026-11-29. Kode MK dan kode BMP tetap menjadi kolom terpisah.
- Penyimpanan menggunakan satu kunci localStorage berversi (`neura_lumi_exam_v1`) dan menyertakan penanda data contoh untuk pemeriksaan T2.

## Masalah terbuka dan bug yang diketahui
- Tampilan belum diklik langsung di browser pada sesi ini; pemeriksaan yang dilakukan mencakup sintaks JavaScript dan kebersihan diff.

## Cara menjalankan dan mengetes
Buka index.html di browser. Kalau modul JavaScript diblokir browser, jalankan server lokal sederhana di folder proyek (misalnya python3 -m http.server) lalu buka alamat yang ditampilkan.

## Riwayat sesi (terbaru di atas)
- 2026-11-29, Codex: T2 selesai; modul penyimpanan terpusat, enam data mata kuliah, tabel 17 SKS, dan tombol uji simpan/hapus contoh dibuat. Sintaks dan simulasi operasi penyimpanan lolos.
- 2026-11-29, Codex: Dibuat kerangka responsif dengan navigasi hash Beranda/Riwayat serta halaman sesi dan Laporan. Sintaks JavaScript dan `git diff --check` lolos.

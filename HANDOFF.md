# HANDOFF: Neura Lumi-Exam

> Diperbarui agent di AWAL dan AKHIR setiap tugas. Sesi baru (alat, akun, atau model lain) mulai dari file ini. Jangan dihapus.

## Status
- Tugas aktif: Tidak ada
- Terakhir selesai: T17 - Optimasi performa mobile dan grafis rendah
- Tugas berikutnya: Menunggu arahan pemilik

## Sedang dikerjakan (diisi di awal tugas)
- Tugas: Tidak ada
- Rencana singkat: T17 selesai.
- File yang disentuh: index.html, css/gaya.css, js/app.js, js/penyimpanan.js, TASKS.md, HANDOFF.md.

## Keputusan yang sudah diambil
- Data BMP dan tautan Pustaka UT diisi persis dari daftar yang diberikan pemilik pada 2026-11-29. Kode MK dan kode BMP tetap menjadi kolom terpisah.
- Penyimpanan menggunakan satu kunci localStorage berversi (`neura_lumi_exam_v1`) dan menyertakan penanda data contoh untuk pemeriksaan T2.
- Workflow GitHub Pages hanya mengunggah index.html, css/, js/, dan data/; riwayat belajar tetap tersimpan lokal pada browser dan tidak tersinkron antarperangkat.
- Repository: https://github.com/AresQua/neura-lumi-exam. Situs live: https://aresqua.github.io/neura-lumi-exam/.
- `logo.png` adalah sumber asli; `logo-icon.png` adalah crop 512 × 512 untuk tab, header, dan ikon layar utama. Huruf N tetap menjadi fallback bila gambar tak dapat dimuat.
- `logo.png` dan crop `logo-icon.png` memakai alpha transparan untuk latar luar; sorotan putih di dalam lambang tetap opaque.
- Arsip `E:\Rasyid\Latihan Soal\update\Tes - Copy.rar`: hanya index.html, css/gaya.css, dan js/app.js berbeda dari project; penyimpanan serta seluruh data identik. AGENTS.md dan .agents/skills dalam arsip tidak diimpor sebagai instruksi proyek.
- Revisi T15 menggunakan tiga file UI dari arsip dan skrip `uji/geometri.cjs`; logo transparan dan data/penyimpanan tetap utuh.
- Pada 2026-12-04, pemilik memilih memakai bank ZIP apa adanya: 691 soal (135/135/67/54/150/150). Bank sebelumnya 600 soal disimpan sebagai `data/bank_lama.js`; sesi baru memakai bank ZIP dan sesi tanpa versi tetap menunjuk bank lama agar riwayat stabil.
- PDF dalam ZIP dipakai sebagai sumber saat penyusunan berkas bank, tetapi tidak ikut disalin ke situs/repository. `SPEC.md` tidak diubah.
- Mode ringan otomatis aktif untuk layar sentuh/viewport sempit, sinyal RAM/CPU rendah, penghemat data, atau preferensi aksesibilitas; pemilik juga bisa mengaktifkan/menonaktifkan lewat tombol Ringan. Preferensi disimpan oleh `js/penyimpanan.js`, terpisah dari cadangan riwayat. Browser tidak menyediakan cara yang andal untuk membaca kapasitas VRAM.

## Masalah terbuka dan bug yang diketahui
- Topik dan rujukan soal T3 bersifat perkiraan dan perlu ditinjau pemilik sebelum dianggap rujukan BMP terverifikasi.
- Timer simulasi 5 menit diuji dengan browser headless dengan memajukan waktu browser; sesi dikumpulkan otomatis dan hitungan laporan sesuai.
- T11 diterima pemilik setelah pemeriksaan browser pada 2026-11-30.
- Deploy pertama ditolak karena environment github-pages hanya mengizinkan main; branch master ditambahkan sambil mempertahankan izin main. Run berikutnya menemukan race artifact pada workflow satu-job; upload dan deploy dipisah, dan run terbaru sukses dengan situs merespons HTTP 200.
- Uji T15: pemeriksaan sintaks JS, `git diff --check`, geometri 60/120 Hz lulus; Chrome membuka Beranda dan pemilih durasi tanpa error JS/jaringan eksternal. Uji otomasi mulai sesi belum selesai diverifikasi.
- SPEC.md masih menyebut 600 soal orisinal (100 per mata kuliah); untuk rilis T16 pemilik secara eksplisit memilih bank ZIP apa adanya (691 soal). SPEC.md tidak diubah.
- T16: bank ZIP lolos pemeriksa (691 soal, 0 error/peringatan); semua berkas JS lolos sintaks, `git diff --check`, dan geometri lulus. Uji browser otomatis gagal dijalankan karena Edge headless berhenti dengan galat proses GPU. GitHub Actions sukses untuk commit `75b037a`; halaman dan aset JS/CSS/soal merespons HTTP 200, sedangkan PDF sumber merespons 404.
- T17: sintaks semua JS, pemeriksa 691 soal, tes penyimpanan preferensi, geometri, dan `git diff --check` lulus. Uji browser/perangkat 128 MB VRAM tidak tersedia pada lingkungan ini; kelancaran perlu dikonfirmasi di perangkat sasaran.

## Cara menjalankan dan mengetes
Buka index.html di browser. Kalau modul JavaScript diblokir browser, jalankan server lokal sederhana di folder proyek (misalnya python3 -m http.server) lalu buka alamat yang ditampilkan.

## Riwayat sesi (terbaru di atas)
- 2026-12-04, Codex: T17 selesai. Mode ringan otomatis/manual ditambahkan; mematikan blur, bayangan, filter, kursor lensa, dan animasi ketika aktif. Pemeriksaan JS, bank, preferensi penyimpanan, geometri lulus; benchmark di GPU 128 MB masih perlu dilakukan pada perangkat pemilik.
- 2026-12-04, Codex: Memulai T17 untuk mengurangi beban grafis di HP dan PC lawas tanpa dependensi baru.
- 2026-12-04, Codex: T16 selesai dan terbit di GitHub Pages (workflow sukses). UI kristal dan 691 soal ZIP aktif; bank lama disimpan untuk laporan/sesi terdahulu, PDF tidak dipublikasikan. Pemeriksa soal, sintaks, geometri lulus; uji browser otomatis terkendala Edge/GPU.
- 2026-12-04, Codex: Bank ZIP dan gaya kristal diterapkan; bank lama dipertahankan untuk riwayat. Validasi data dan sintaks lulus. Deployment GitHub Pages masih menunggu.
- 2026-12-04, Codex: Memulai T16. ZIP memuat pembaruan CSS/app dan bank soal; PDF materi akan dipakai hanya sebagai sumber lokal, bukan dipublikasikan.
- 2026-12-01, Codex: T15 selesai. Revisi UI arsip dan uji geometri diintegrasikan; sintaks, diff, tes geometri, serta pemuatan Beranda/pemilih durasi di Chrome lulus. Pemeriksaan otomasi penuh mulai sesi belum terverifikasi.
- 2026-12-01, Codex: Memulai T15 untuk mengintegrasikan revisi UI dari arsip. Geometri test arsip lulus; penyimpanan dan bank data identik dengan project.
- 2026-11-30, Codex: T14 selesai. PNG transparan diperiksa pada latar terang/gelap; Chrome lokal/live memuat ikon tanpa error dan computed background header transparan. Workflow 46332970716 sukses, halaman dan aset merespons HTTP 200.
- 2026-11-30, Codex: Memulai T14 setelah pemilik meminta latar putih logo diganti transparan. Uji crop awal menunjukkan halo putih tipis, sehingga ambang pembuangan latar luar diperketat sambil mempertahankan highlight internal.
- 2026-11-30, Codex: T13 selesai. Logo tampil di header dan favicon pada Chrome lokal dan Pages; workflow 46332012815 sukses; halaman dan aset logo merespons HTTP 200.
- 2026-11-30, Codex: Pemilik menaruh `logo.png` di root. Dibuat crop persegi `logo-icon.png` agar simbol tidak mengecil karena margin putih; referensi tab/header dan workflow Pages diarahkan ke aset tersebut.
- 2026-11-30, Codex: Referensi `logo.png` disiapkan sebagai favicon dan ikon header dengan fallback N; workflow Pages akan menyalin file bila tersedia. Sintaks JS dan diff lolos; menunggu gambar logo di folder utama untuk uji visual dan deploy.
- 2026-11-30, Codex: Pemilik ingin menambahkan ikon logo yang dilampirkan dengan nama `logo.png`; memulai T13. Belum ada berkas `logo.png` di root proyek.
- 2026-11-30, Codex: Pemilik menunjukkan pengaturan Pages sudah benar. Anotasi kegagalan kedua menunjukkan race saat artifact dicari segera setelah upload; workflow diperbarui ke action Pages terbaru dan job build/deploy dipisah. Run 46329367860 sukses, URL live merespons HTTP 200.
- 2026-11-30, Codex: Anotasi workflow menunjukkan branch master ditolak oleh proteksi environment github-pages (bukan pengaturan Pages). Izin master ditambahkan; workflow berhasil dan situs https://aresqua.github.io/neura-lumi-exam/ beserta js/app.js merespons HTTP 200.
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

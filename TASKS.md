# TASKS: Neura Lumi-Exam

> Kerjakan berurutan, satu per satu. Tandai [x] setelah "Cara cek" lolos. Jangan menghapus tugas yang sudah selesai.

- [x] **T1: Kerangka aplikasi**
  - Hasil: Berkas index.html, css/gaya.css, js/app.js, js/penyimpanan.js, dan folder data/ dimuat lewat tag script biasa (bukan ES module dan bukan fetch). Ada navigasi hash untuk Beranda dan Riwayat, kerangka kosong untuk layar sesi dan Laporan, serta tata letak responsif.
  - Cara cek: Klik dua kali index.html, halaman terbuka tanpa pesan error. Klik menu Beranda dan Riwayat bergantian, tampilan berganti. Kecilkan lebar jendela atau buka di HP, tata letak menyesuaikan.

- [x] **T2: Modul data terpusat dan data mata kuliah**
  - Hasil: js/penyimpanan.js (simpan, baca, hapus sesi dan jawaban, kunci berversi skema, pesan ramah bila penyimpanan penuh atau diblokir) dan data/mata_kuliah.js berisi enam mata kuliah dengan kode_mk, sks, kode_bmp, judul_bmp, dan tautan_pustaka terpisah.
  - Cara cek: Di Beranda tekan tombol uji "Simpan contoh", tutup tab lalu buka lagi, teks "Data contoh tersimpan" masih tampil. Tekan "Hapus contoh", teks hilang. Panel "Mata Kuliah" menampilkan enam baris dengan total 17 SKS, dan kode MK serta kode BMP berada di kolom berbeda. Tombol uji ini dihapus di T12.

- [x] **T3: Pemeriksa bank soal dan bank soal batch 1**
  - Hasil: Pemeriksa otomatis (empat opsi, kunci 0 sampai 3, id unik, pertanyaan tidak kembar, topik dan rujukan terisi, sebaran kunci) serta berkas data/soal_stsi4101.js, data/soal_stsi4102.js, dan data/soal_stsi4103.js masing-masing 100 soal orisinal.
  - Cara cek: Buka Beranda, panel "Bank Soal" menampilkan 100 soal untuk Pengantar Sistem Informasi, Algoritma dan Pemrograman, dan Sistem Operasi, disertai tulisan "Bank soal valid" tanpa peringatan merah.

- [x] **T4: Bank soal batch 2**
  - Hasil: Berkas data/soal_stma4112.js, data/soal_mkwn4109.js, dan data/soal_mkwn4101.js masing-masing 100 soal orisinal, dengan format dan aturan yang sama seperti batch 1.
  - Cara cek: Buka Beranda, panel "Bank Soal" menampilkan 100 soal untuk keenam mata kuliah, total 600 soal, dan tulisan "Bank soal valid" tanpa peringatan merah.

- [x] **T5: Beranda dan pembuat sesi**
  - Hasil: Kartu enam mata kuliah dan Paket Campuran, pilihan mode, pemilih durasi simulasi (5 sampai 90 menit, kelipatan 5, bawaan 75), info jumlah soal dan durasi, serta fungsi yang mengambil 50 soal acak tanpa duplikat (kuota merata untuk paket campuran) lalu menyimpan sesi dan jawaban kosong lewat modul data. Tombol Mulai aktif hanya bila pilihan lengkap.
  - Cara cek: Klik kartu "Sistem Operasi" dan pilih Simulasi, pemilih durasi muncul dan tertulis "50 soal, 75 menit". Buka pemilih durasi, pilihannya 5, 10, 15, sampai 90 menit dan tidak ada angka di luar kelipatan 5. Pilih 30 menit, tertulis "50 soal, 30 menit". Pilih Latihan, pemilih durasi hilang dan tertulis "50 soal, tanpa batas waktu". Tombol Mulai nonaktif sebelum mata kuliah atau mode dipilih. Tekan Mulai, muncul banner "Sesi berjalan" dengan tombol Lanjutkan dan tombol Mulai berhenti aktif. Tutup tab lalu buka lagi, banner masih ada.

- [x] **T6: Layar sesi mode latihan**
  - Hasil: Satu soal dengan empat opsi, peta nomor soal, tombol Sebelumnya dan Berikutnya, "Periksa Jawaban" (benar atau salah, kunci, pembahasan, topik, tautan Pustaka UT), penyimpanan otomatis progres, dan tombol "Kumpulkan" dengan konfirmasi yang menyebut jumlah soal kosong.
  - Cara cek: Mulai latihan, pilih jawaban, klik "Periksa Jawaban", pembahasan dan tautan tampil. Tutup tab lalu buka lagi, klik Lanjutkan, soal dan jawaban yang sama masih ada. Klik Kumpulkan, muncul konfirmasi lalu sesi selesai dan banner hilang. Mulai latihan baru dengan mata kuliah sama, soal pertamanya berbeda dan tidak ada soal muncul dua kali.

- [x] **T7: Mode simulasi berbatas waktu**
  - Hasil: Penghitung mundur sesuai durasi_menit yang dipilih untuk seluruh sesi, jawaban bisa diubah sampai kumpul, tanpa pembahasan saat mengerjakan, dan selesai otomatis saat waktu habis termasuk setelah halaman dimuat ulang. Tautan khusus index.html#uji-cepat membuat sesi hanya 5 soal dengan durasi total 20 detik untuk pengujian.
  - Cara cek: Mulai simulasi 5 menit, penghitung mundur dimulai dari 05:00. Buka index.html#uji-cepat, mulai simulasi dan jangan klik apa pun sampai waktu habis, sesi otomatis selesai. Ulangi, jawab satu soal lalu muat ulang halaman, waktu tetap berjalan dari posisi yang benar. Ulangi lagi, tutup tab dan buka setelah waktu lewat, sesi langsung berstatus selesai.

- [x] **T8: Penilaian dan Laporan hasil**
  - Hasil: Perhitungan skor, benar, salah, kosong, serta layar Laporan berisi skor, kunci dan pembahasan per soal, daftar topik yang perlu diulang dengan tautan Pustaka UT, cari, filter (benar, salah, kosong), dan urut (nomor, topik).
  - Cara cek: Buka index.html#uji-cepat, mulai latihan, jawab 4 soal dan biarkan 1 kosong, lalu kumpulkan. Hitungan benar, salah, kosong berjumlah 5 dan skor sama dengan 20 kali jumlah benar (contoh 3 benar, 1 salah, 1 kosong menghasilkan 60). Klik filter "Salah", hanya soal salah tampil. Ketik sebagian nama topik di kolom cari, daftar menyempit. Klik tautan Pustaka UT, tab baru terbuka.

- [x] **T9: Riwayat sesi**
  - Hasil: Daftar semua sesi dengan tanggal, mata kuliah atau paket, mode, durasi (simulasi), skor, dan status, dilengkapi cari, filter mode dan mata kuliah, urut tanggal atau skor, buka Laporan dari baris sesi, dan Lanjutkan untuk sesi berjalan.
  - Cara cek: Selesaikan minimal tiga sesi berbeda lewat #uji-cepat. Di Riwayat, klik filter "Simulasi", hanya simulasi tampil. Klik urut "Skor tertinggi", urutan berubah. Ketik "Sistem" di kolom cari, daftar menyempit. Klik satu baris, Laporan sesi itu terbuka.

- [x] **T10: Ekspor dan impor cadangan**
  - Hasil: Tombol Ekspor mengunduh JSON cadangan. Tombol Impor memilih berkas, memvalidasinya, lalu menggabungkan sesi (id yang sudah ada dilewati). Ada pesan jelas untuk berkas salah dan peringatan cache di panel.
  - Cara cek: Klik Ekspor, berkas JSON terunduh. Hapus riwayat lewat tombol di panel (dengan konfirmasi), Riwayat kosong. Klik Impor lalu pilih berkas tadi, riwayat kembali lengkap. Klik Impor sekali lagi dengan berkas yang sama, jumlah sesi tidak bertambah. Impor berkas teks biasa, muncul pesan "Berkas cadangan tidak valid" dan riwayat tidak berubah.

- [x] **T11: Gaya liquid glass dan animasi**
  - Hasil: Gaya kaca ala iOS 26 (blur, transparansi, pantulan tipis) berpalet netral di semua layar, animasi transisi layar, kartu, dan opsi jawaban yang halus, fallback tanpa blur, dan dukungan prefers-reduced-motion.
  - Cara cek: Buka Beranda, sesi, Laporan, dan Riwayat, semuanya bergaya kaca dan transisinya mulus. Buka di HP, tetap lancar tanpa patah-patah. Aktifkan "kurangi gerakan" di pengaturan perangkat, animasi hilang tetapi semua fungsi tetap jalan.

- [x] **T12: Uji akhir**
  - Hasil: Seluruh alur dijalankan dari awal sampai akhir di HP dan laptop, tombol uji dari T2 dihapus, dan dipastikan tidak ada error maupun permintaan jaringan selain tautan rujukan.
  - Cara cek: Ikuti alur utama di laptop lalu di HP: pilih Paket Campuran, mulai latihan dan selesaikan, mulai simulasi 5 menit dan biarkan waktu habis, buka Laporan keduanya, cek Riwayat, lalu ekspor dan impor. Semuanya berjalan tanpa error, jumlah benar, salah, dan kosong selalu berjumlah 50, dan skor sama dengan 2 kali jumlah benar.

- [x] **T13: Ikon logo aplikasi**
  - Hasil: `logo.png` menjadi sumber logo; versi kotak `logo-icon.png` dipakai sebagai favicon, ikon merek di header, dan ikon layar utama serta diterbitkan GitHub Pages.
  - Cara cek: Buka halaman lokal dan situs GitHub Pages; logo tampil di tab browser dan header tanpa ikon gambar rusak.

- [x] **T14: Transparansi latar logo**
  - Hasil: Latar putih di luar lambang menjadi transparan, kilau putih di dalam logo tetap terjaga, dan header tidak menambahkan kotak putih.
  - Cara cek: Periksa PNG pada latar gelap dan terang, lalu buka halaman lokal dan GitHub Pages untuk memastikan tepi logo bersih.

- [x] **T15: Integrasi revisi antarmuka arsip**
  - Hasil: Revisi `index.html`, `css/gaya.css`, dan `js/app.js` dari arsip dipakai untuk menyempurnakan animasi geometri liquid, pemilih durasi, serta perpindahan soal; logo transparan yang sudah terpasang tetap dipertahankan. Skrip uji geometri arsip disertakan.
  - Cara cek: Jalankan `node --check` pada JavaScript, `node uji/geometri.cjs`, lalu buka halaman dan cek Beranda, pemilih durasi, perpindahan soal, serta mode reduced-motion. Periksa juga layout desktop dan HP.

- [x] **T16: Integrasi revisi NeuraExam.zip dan deploy**
  - Hasil: Terapkan UI dan 691 soal dari ZIP sesuai pilihan pemilik; simpan bank sebelumnya untuk menjaga laporan/sesi lama; pertahankan logo serta penyimpanan, lalu terbitkan situs GitHub Pages. PDF sumber tidak ikut dipublikasikan.
  - Cara cek: Jalankan pemeriksa bank soal, pemeriksaan sintaks JS, `node uji/geometri.cjs`, pastikan sesi baru memakai bank ZIP dan sesi lama memakai bank arsip, cek tampilan mobile, lalu verifikasi deployment GitHub Pages.

- [x] **T17: Optimasi performa mobile dan grafis rendah**
  - Hasil: Mode ringan otomatis untuk HP/perangkat hemat daya, dengan sakelar manual untuk PC lawas; kurangi blur refraktif, efek kursor, dan animasi dekoratif tanpa mengubah fungsi belajar.
  - Cara cek: Periksa mode otomatis dan sakelar manual, pastikan seluruh kontrol dan navigasi tetap bekerja, cek layout lebar 390 px dan desktop, lalu bandingkan mode ringan dengan tampilan penuh.

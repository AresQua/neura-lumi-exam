# SPEK: Neura Lumi-Exam

> Sumber kebenaran untuk apa yang dibangun. Agent tidak boleh mengubah file ini tanpa persetujuan pemilik. Bagian 7 (tugas pengembangan) ada di TASKS.md dan batasan teknis ada di AGENTS.md.

## 1. RINGKASAN

Neura Lumi-Exam adalah alat latihan soal pribadi untuk mahasiswa S1 Sistem Informasi UT semester 1 TA 2026/2027. Aplikasi berjalan langsung dari berkas di satu perangkat, tanpa login dan tanpa server. Mahasiswa memilih satu dari enam mata kuliah (17 SKS) atau paket campuran, lalu memilih latihan mandiri atau simulasi berbatas waktu dengan durasi yang bisa dipilih sendiri, kelipatan 5 menit dari 5 sampai 90 menit. Bank soal orisinal berisi 100 soal per mata kuliah (total 600), dan setiap sesi memuat 50 soal acak. Setelah selesai, mahasiswa membaca skor, kunci, dan pembahasan, lalu membuka tautan Pustaka UT untuk topik yang perlu diulang, dengan riwayat dan cadangan JSON disimpan di browser.

## 2. PENGGUNA DAN PERAN

Hanya ada satu peran, yaitu mahasiswa pemilik perangkat. Tidak ada login, nama, atau NIM.
Yang boleh dilakukan mahasiswa:
- Memilih mata kuliah atau paket campuran, memilih mode latihan atau simulasi, dan memilih durasi simulasi.
- Menjawab soal, memeriksa jawaban (hanya latihan), dan mengumpulkan sesi.
- Membaca skor, kunci, pembahasan, dan membuka tautan rujukan Pustaka UT.
- Mencari, memfilter, dan mengurutkan riwayat, serta melanjutkan sesi yang belum selesai.
- Mengekspor dan mengimpor cadangan data.
Yang tidak bisa dilakukan lewat aplikasi: menambah, mengubah, atau menghapus soal. Bank soal dikurasi langsung di berkas data oleh pemilik.

## 3. DATA

Semua akses data lewat satu modul terpusat (js/penyimpanan.js). Mata kuliah dan soal dibaca dari berkas .js statis. Sesi dan jawaban disimpan di localStorage dengan satu kunci berversi skema.

mata_kuliah (statis, dari berkas aplikasi)
- kode_mk (teks): kode mata kuliah, unik, contoh STSI4101
- nama (teks): contoh "Pengantar Sistem Informasi"
- sks (angka): contoh 3
- kelompok (teks): wajib_bersama atau pilihan_agama (MKWN4101 diberi label pilihan_agama, tetapi diperlakukan seperti mata kuliah biasa)
- kode_bmp (teks): kode buku materi pokok, dicocokkan terpisah dari kode_mk, contoh EMBS4321
- judul_bmp (teks): contoh "Sistem Informasi Manajemen"
- tautan_pustaka (teks): URL Pustaka UT untuk BMP tersebut
Relasi: satu mata_kuliah punya banyak soal.

soal (statis, dari berkas aplikasi)
- id (teks): unik, contoh STSI4101-001
- kode_mk (teks): mengacu ke mata_kuliah.kode_mk
- topik (teks): topik modul atau kegiatan belajar (perkiraan sampai diverifikasi pemilik)
- pertanyaan (teks)
- opsi (larik 4 teks): tepat empat
- indeks_kunci (angka): 0 sampai 3
- pembahasan (teks)
- rujukan (teks): perkiraan modul dan kegiatan belajar di BMP, tautannya diambil dari mata_kuliah.tautan_pustaka
Relasi: satu soal milik satu mata_kuliah dan bisa muncul di banyak sesi.

sesi (disimpan di browser)
- id (teks): unik
- mode (teks): latihan atau simulasi
- cakupan (teks): satu_mk atau campuran
- kode_mk (teks atau kosong): terisi bila cakupan satu_mk
- urutan_soal (larik id soal): hasil acak tanpa duplikat
- durasi_menit (angka atau kosong): hanya simulasi, kelipatan 5 dari 5 sampai 90
- waktu_mulai (angka): cap waktu milidetik
- batas_akhir (angka atau kosong): hanya simulasi, yaitu waktu_mulai + durasi_menit x 60 x 1000
- posisi_aktif (angka): indeks soal yang sedang dibuka
- waktu_selesai (angka atau kosong): kosong berarti sesi masih berjalan
- skor (angka atau kosong): terisi saat selesai
Relasi: satu sesi berisi banyak soal lewat urutan_soal dan punya banyak jawaban.

jawaban (disimpan di browser)
- id_sesi (teks): mengacu ke sesi.id
- id_soal (teks): mengacu ke soal.id
- pilihan (angka atau kosong): 0 sampai 3, kosong berarti belum dijawab
- sudah_diperiksa (boolean): dipakai di mode latihan
Relasi: pasangan (id_sesi, id_soal) unik, paling banyak satu jawaban.

## 4. LAYAR

Semua layar berada di satu halaman (index.html) dengan navigasi berbasis hash.

Dashboard (Beranda)
- Tujuan: titik awal memulai sesi dan melihat ringkasan.
- Isi: enam kartu mata kuliah dan satu kartu "Paket Campuran", pilihan mode, pemilih durasi (muncul bila mode simulasi, berisi 5, 10, 15, sampai 90 menit), info jumlah soal dan durasi, banner "Sesi berjalan" bila ada, ringkasan jumlah sesi dan rata-rata skor, panel "Bank Soal" (jumlah soal dan status valid), serta panel cadangan (ekspor, impor, peringatan cache).
- Aksi utama: Mulai sesi, Lanjutkan sesi, Ekspor, Impor.

Daftar data (Riwayat Sesi)
- Tujuan: melihat kembali sesi lama.
- Isi: daftar sesi (tanggal, mata kuliah atau paket, mode, durasi bila simulasi, skor, status), kolom cari, filter mode dan mata kuliah, urut tanggal atau skor.
- Aksi utama: buka Laporan, lanjutkan sesi berjalan.

Halaman detail (Sesi Mengerjakan Soal)
- Tujuan: menjawab soal.
- Isi: nomor dan teks soal, empat opsi, peta nomor soal (terjawab atau kosong), penunjuk sisa waktu (simulasi), tombol Sebelumnya dan Berikutnya.
- Latihan: tombol "Periksa Jawaban" menampilkan benar atau salah, kunci, pembahasan, topik, dan tautan Pustaka UT.
- Simulasi: jawaban bisa diubah sampai dikumpulkan, tanpa pembahasan.
- Aksi utama: pilih jawaban, periksa (latihan), kumpulkan.

Laporan (Hasil Sesi)
- Tujuan: membaca hasil dan menemukan rujukan.
- Isi: skor, hitungan benar, salah, dan kosong, daftar topik yang perlu diulang dengan tautan Pustaka UT, daftar semua soal dengan jawaban pemilik, kunci, dan pembahasan, serta cari, filter (benar, salah, kosong), dan urut (nomor atau topik).
- Aksi utama: buka rujukan UT, mulai sesi baru, kembali ke Riwayat.

## 5. ALUR UTAMA

1. Buka index.html. Beranda menampilkan enam mata kuliah dan paket campuran.
2. Pilih satu mata kuliah atau paket campuran.
3. Pilih mode latihan mandiri atau simulasi ujian. Untuk simulasi, pilih durasi (5 sampai 90 menit, kelipatan 5). Aplikasi menampilkan jumlah soal dan durasi.
4. Tekan Mulai. Aplikasi mengacak 50 soal, membuat sesi, dan membuka soal pertama.
5. Jawab soal. Pada latihan, tekan "Periksa Jawaban" untuk membaca pembahasan. Pada simulasi, jawaban boleh diubah sementara waktu berjalan.
6. Tekan "Kumpulkan" lalu konfirmasi. Simulasi juga selesai otomatis saat waktu habis.
7. Baca skor, rincian benar, salah, kosong, kunci, dan pembahasan di Laporan.
8. Buka tautan Pustaka UT pada topik yang perlu diulang.
9. Buka Riwayat untuk melihat kembali hasil lama atau mulai sesi baru.

## 6. ATURAN BISNIS

Isi bank soal
- Enam mata kuliah sesuai paket semester 1 (Katalog UT hlm. 247, total 17 SKS): STSI4101 Pengantar Sistem Informasi (3 SKS), STSI4103 Sistem Operasi (3 SKS), STSI4102 Algoritma dan Pemrograman (3 SKS), STMA4112 Matematika Dasar (3 SKS), MKWN4109 Pendidikan Kewarganegaraan (2 SKS), dan MKWN4101 Pendidikan Agama Islam (3 SKS).
- Setiap mata kuliah berisi tepat 100 soal orisinal, total 600 soal.
- Setiap soal punya tepat 4 opsi dan 1 kunci (indeks 0 sampai 3). Id berformat KODEMK-001 sampai KODEMK-100.
- Setiap pembahasan wajib memuat topik dan rujukan beserta tautan Pustaka UT. Soal yang tidak lengkap ditandai rusak dan tidak dipakai.
- Topik dan rujukan (nomor modul dan kegiatan belajar) boleh berupa perkiraan. Awali teks rujukan dengan kata "Perkiraan:" sampai pemilik memverifikasinya.
- Pertanyaan tidak boleh kembar dalam satu mata kuliah. Sebaran indeks_kunci per mata kuliah dibuat merata (sekitar 25 soal per indeks), dan pemeriksa memberi peringatan bila satu indeks melebihi 40 soal.
- kode_mk dan kode_bmp dicocokkan secara terpisah dan tidak boleh digabung atau dianggap sama.
- Kode BMP, judul BMP, dan tautan Pustaka UT selain dua contoh (STSI4101 dengan EMBS4321, STSI4103 dengan MSIM4201) masih [ISI DI SINI].

Pembentukan sesi
- Jumlah soal sesi = min(50, jumlah soal tersedia di cakupan). Dengan bank penuh, setiap sesi selalu 50 soal.
- Soal diambil acak tanpa pengembalian, sehingga tidak ada duplikasi dalam satu sesi. Sesi baru selalu menghasilkan urutan baru.
- Paket campuran memakai keenam mata kuliah. Kuota dibagi merata (8 soal per mata kuliah) dan 2 soal sisanya dibagi acak. Bila ada mata kuliah kekurangan soal, kuotanya dialihkan ke yang lain. Urutan akhir diacak lagi.
- Hanya satu sesi berjalan pada satu waktu. Selama ada sesi berjalan, tombol Mulai di Beranda diganti Lanjutkan.

Mode dan waktu
- Latihan: tanpa batas waktu. Jawaban yang sudah diperiksa terkunci dan menampilkan pembahasan.
- Simulasi: durasi dipilih pemilik sebelum mulai, hanya dari nilai 5, 10, 15, dan seterusnya kelipatan 5 sampai 90 menit (18 pilihan). Nilai bawaan 75 menit. Durasi berlaku untuk seluruh sesi, bukan per soal.
- batas_akhir = waktu_mulai + durasi_menit x 60 x 1000, disimpan saat sesi mulai dan dihitung dari jam perangkat. Durasi tidak bisa diubah setelah sesi dimulai.
- Setiap detik dan setiap halaman dimuat, aplikasi memeriksa apakah waktu sekarang melewati batas_akhir. Bila ya, sesi dikumpulkan otomatis dengan waktu_selesai = batas_akhir, termasuk setelah halaman dimuat ulang atau ditutup lama.
- Pada simulasi, jawaban boleh diubah sampai dikumpulkan. Kunci dan pembahasan baru tampil setelah pengumpulan.

Penilaian
- skor = pembulatan(100 x benar / semua soal dalam sesi). Soal tanpa jawaban dihitung kosong dan bernilai nol.
- Contoh: 3 benar, 1 salah, 1 kosong dari 5 soal menghasilkan nilai 60.
- Laporan menampilkan jumlah benar, salah, dan kosong. Kosong dihitung dari soal tanpa pilihan, termasuk saat waktu habis.

Penyimpanan dan cadangan
- Semua baca dan tulis melewati modul penyimpanan tunggal. Tidak ada layar yang menyentuh localStorage langsung.
- Ekspor menghasilkan satu berkas JSON berisi versi_skema, tanggal_ekspor, daftar sesi, dan daftar jawaban.
- Impor bersifat menggabung. Berkas divalidasi (versi_skema dan struktur) sebelum disimpan. Sesi dengan id yang sudah ada dilewati bersama jawabannya. Sesi belum selesai dari berkas impor dilewati bila sudah ada sesi berjalan di perangkat. Berkas tidak valid ditolak dengan pesan jelas dan data lama tidak berubah.
- Peringatan wajib di layar: data bisa hilang bila cache dibersihkan atau berkas dipindah, jadi ekspor secara berkala.

Tampilan
- Antarmuka Bahasa Indonesia, setara untuk HP dan laptop.
- Gaya liquid glass ala iOS 26 dalam palet netral atau monokrom, dengan animasi lengkap tetapi ringan.
- Animasi hanya memakai transform dan opacity, jumlah lapisan blur dibatasi, dan prefers-reduced-motion dihormati.
- Fallback ke latar buram solid bila backdrop-filter tidak didukung.

## 8. ASUMSI DAN PERTANYAAN TERBUKA

Asumsi
- Keputusan pemilik: daftar enam mata kuliah sesuai Katalog hlm. 247, Pendidikan Agama hanya Islam (MKWN4101), bank soal langsung 100 per mata kuliah, impor bersifat menggabung, serta topik dan rujukan boleh berupa perkiraan.
- Durasi simulasi dipilih pemilik sebelum mulai dari 18 pilihan (5 sampai 90 menit, kelipatan 5). Durasi bawaan 75 menit (1,5 menit per soal) dan tidak berubah setelah sesi dimulai. Aturan lama "90 detik per soal" digantikan.
- Tanda bintang pada kode MKWN4101 di katalog dianggap penanda mata kuliah pilihan agama. Karena hanya Islam, ia diperlakukan seperti mata kuliah biasa tanpa pemilih agama.
- Setiap sesi selalu 50 soal. Pemilihan satu mata kuliah mengambil 50 dari 100 soal, paket campuran mengambil 8 soal per mata kuliah ditambah 2 acak.
- Soal, topik, dan rujukan ditulis AI tanpa membuka isi BMP secara langsung, sehingga nomor modul dan kegiatan belajar bersifat perkiraan dan diberi awalan "Perkiraan:" sampai diverifikasi pemilik.
- Kode BMP, judul BMP, dan tautan Pustaka UT di luar dua contoh yang diberikan (STSI4101 dengan EMBS4321, STSI4103 dengan MSIM4201) masih [ISI DI SINI].
- Bank soal berbentuk berkas .js, bukan .json, karena browser memblokir fetch dan ES module saat dibuka dari file. Semua data dimuat lewat tag script biasa. Enam ratus soal tetap ringan dan dimuat sekaligus.
- Hanya satu sesi berjalan pada satu waktu. Jam perangkat dipercaya untuk batas simulasi, dan risikonya (jam diubah manual) diterima untuk pemakaian pribadi.
- Pada latihan, jawaban yang sudah diperiksa terkunci. Skor dihitung dari pilihan akhir tiap soal.
- Panel cadangan dan pemilih durasi adalah bagian Beranda, bukan layar tersendiri. Tautan #uji-cepat adalah alat uji pengembangan yang tidak ditampilkan di menu.
- localStorage pada file:// bisa terpisah per lokasi berkas di sebagian browser. Memindahkan folder aplikasi bisa membuat riwayat tidak terbaca, sehingga ekspor cadangan berkala penting.
- Gaya "minimalis ala Apple, netral atau monokrom" dan "liquid glass iOS 26" digabung menjadi kaca tembus pandang berpalet netral.

Usulan (di luar v1)
- Pengacakan urutan opsi jawaban.
- Mode "ulangi hanya soal yang salah" dari sebuah Laporan.
- Grafik tren skor di Beranda.
- Ekspor Laporan ke PDF.
- Pilihan impor mode menimpa selain menggabung.
- Menyimpan durasi simulasi terakhir sebagai pilihan bawaan berikutnya.

Perlu diputuskan pemilik
1. Isi kode_bmp, judul_bmp, dan tautan Pustaka UT semua mata kuliah dari Katalog hlm. 247 dan situs Pustaka UT.
2. Setelah bank soal jadi, berapa soal sampel per mata kuliah yang akan diperiksa pemilik, dan kapan "Perkiraan:" pada rujukan diganti dengan nomor modul asli.
3. Apakah durasi bawaan 75 menit sudah pas, atau mau bawaan lain (misalnya 60 atau 90 menit).

## Riwayat perubahan spek

- (belum ada)
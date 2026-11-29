/* Konsep dasar sistem operasi; rujukan modul masih perkiraan. */
window.SOAL_BANK = window.SOAL_BANK || [];
window.SOAL_BANK.push(...window.buatBankSoal("STSI4103", "sistem operasi", [
  { istilah: "sistem operasi", topik: "Peran sistem operasi", definisi: "Perangkat lunak sistem yang mengelola sumber daya komputer dan menyediakan layanan bagi program.", modul: 1, kb: 1 },
  { istilah: "kernel", topik: "Peran sistem operasi", definisi: "Bagian inti sistem operasi yang mengatur fungsi penting seperti proses, memori, dan perangkat.", modul: 1, kb: 1 },
  { istilah: "panggilan sistem", topik: "Peran sistem operasi", definisi: "Antarmuka yang digunakan program untuk meminta layanan terkelola dari kernel.", modul: 1, kb: 2 },
  { istilah: "interupsi", topik: "Perangkat dan interupsi", definisi: "Sinyal yang meminta prosesor menangguhkan alur saat ini untuk menangani kejadian tertentu.", modul: 1, kb: 2 },
  { istilah: "proses", topik: "Proses dan thread", definisi: "Program yang sedang dieksekusi beserta keadaan dan sumber daya yang terkait dengannya.", modul: 2, kb: 1 },
  { istilah: "thread", topik: "Proses dan thread", definisi: "Alur eksekusi ringan di dalam proses yang berbagi ruang alamat dan sumber daya proses.", modul: 2, kb: 1 },
  { istilah: "penjadwalan CPU", topik: "Penjadwalan proses", definisi: "Pemilihan proses siap yang memperoleh giliran menggunakan prosesor.", modul: 2, kb: 2 },
  { istilah: "round robin", topik: "Penjadwalan proses", definisi: "Algoritma penjadwalan yang memberi proses siap jatah waktu bergiliran secara melingkar.", modul: 2, kb: 2 },
  { istilah: "bagian kritis", topik: "Sinkronisasi proses", definisi: "Bagian program yang mengakses sumber daya bersama dan perlu dilindungi dari akses bersamaan yang tidak aman.", modul: 3, kb: 1 },
  { istilah: "semaphore", topik: "Sinkronisasi proses", definisi: "Variabel sinkronisasi yang diubah melalui operasi atomik untuk mengatur akses ke sumber daya bersama.", modul: 3, kb: 1 },
  { istilah: "mutex", topik: "Sinkronisasi proses", definisi: "Kunci eksklusif yang memastikan hanya satu thread pemegang kunci memasuki bagian tertentu pada satu waktu.", modul: 3, kb: 2 },
  { istilah: "deadlock", topik: "Sinkronisasi proses", definisi: "Keadaan ketika beberapa proses saling menunggu sumber daya sehingga tidak ada yang dapat melanjutkan.", modul: 3, kb: 2 },
  { istilah: "paging", topik: "Manajemen memori", definisi: "Teknik manajemen memori yang membagi ruang alamat logis dan memori fisik menjadi blok berukuran tetap.", modul: 4, kb: 1 },
  { istilah: "segmentasi", topik: "Manajemen memori", definisi: "Teknik pengelolaan memori yang membagi ruang alamat berdasarkan unit logis dengan ukuran yang dapat berbeda.", modul: 4, kb: 1 },
  { istilah: "memori virtual", topik: "Manajemen memori", definisi: "Teknik yang memberi proses ruang alamat seolah lebih besar daripada memori utama yang tersedia.", modul: 4, kb: 2 },
  { istilah: "sistem berkas", topik: "Berkas dan penyimpanan", definisi: "Metode sistem operasi untuk menata, menamai, menyimpan, dan mengambil berkas pada media penyimpanan.", modul: 4, kb: 2 },
  { istilah: "driver perangkat", topik: "Perangkat dan interupsi", definisi: "Perangkat lunak yang menjadi penghubung khusus antara sistem operasi dan perangkat keras tertentu.", modul: 5, kb: 1 },
  { istilah: "mode pengguna", topik: "Perlindungan sistem", definisi: "Mode eksekusi dengan hak terbatas untuk menjalankan aplikasi tanpa akses langsung ke operasi istimewa.", modul: 5, kb: 1 },
  { istilah: "mode kernel", topik: "Perlindungan sistem", definisi: "Mode eksekusi dengan hak istimewa yang mengizinkan sistem operasi menjalankan operasi terlindungi.", modul: 5, kb: 2 },
  { istilah: "autentikasi", topik: "Perlindungan sistem", definisi: "Proses memverifikasi identitas pihak yang meminta akses ke sistem atau sumber daya.", modul: 5, kb: 2 }
]));

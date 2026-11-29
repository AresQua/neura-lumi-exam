# AGENTS.md, aturan kerja untuk "Neura Lumi-Exam"

Kamu adalah agent pengembang. Pemilik proyek bukan programmer berpengalaman, jadi hasil harus sederhana, bisa dites tanpa membaca kode, dan dijelaskan dengan bahasa awam.

## Berkas acuan
- SPEC.md: apa yang dibangun (sumber kebenaran, jangan diubah tanpa persetujuan).
- TASKS.md: urutan kerja, satu tugas per langkah.
- HANDOFF.md: kondisi terakhir proyek dan catatan antar sesi.
Baca ketiganya di awal setiap sesi. Jangan mengandalkan ingatan percakapan, karena sesi bisa berganti alat, akun, atau model.

## Cara kerja (wajib)
1. Kerjakan SATU tugas dari TASKS.md pada satu waktu, sesuai urutan. Jangan melompat atau menggabungkan tugas.
2. SEBELUM mulai: isi bagian "Sedang dikerjakan" di HANDOFF.md (tugas, rencana singkat, file yang akan disentuh).
3. CHECKPOINT: sebelum mengubah kode, pastikan kondisi sebelumnya sudah di-commit git. Setelah cek lolos, commit dengan pesan "T<nomor>: <judul>".
4. SESUDAH selesai: jalankan "Cara cek" tugas itu, tandai [x] di TASKS.md, lalu perbarui HANDOFF.md (status, keputusan, masalah terbuka, tugas berikutnya, satu baris di riwayat sesi).
5. Setelah itu BERHENTI. Laporkan hasil maksimal 5 baris dan tunggu pemilik berkata "lanjut".
6. Kalau spek tidak jelas, bertentangan, atau ada bagian [ISI DI SINI], berhenti dan tanya. Jangan menebak.
7. Jangan mengubah file atau fitur di luar tugas yang sedang dikerjakan. Jangan mengubah SPEC.md tanpa persetujuan.
8. Jangan mengarang data, URL, kunci, atau nama kolom yang tidak ada di SPEC.md.
9. Untuk tugas bertanda [MANUAL], siapkan petunjuk lalu berhenti. Pemilik yang mengerjakannya.

## Batasan teknis
- Struktur kode: Beberapa file tanpa build (HTML, CSS, JS terpisah)
- Penyimpanan: Tanpa server (simpan di browser)
- Dipakai di: Satu perangkat saja. Tempat berjalan: Dibuka langsung dari file (tanpa hosting)
- Antarmuka: Bahasa Indonesia, Sama-sama penting, gaya Minimalis ala Apple, warna netral atau monokrom
- Jangan menambah pustaka atau dependensi baru tanpa izin. Kalau perlu, jelaskan alasannya dan minta persetujuan.
- Kode: nama jelas, fungsi kecil, komentar singkat berbahasa Indonesia pada bagian penting.
- Struktur: index.html, style.css, dan beberapa file .js per modul. Tanpa langkah build, harus bisa dibuka langsung di browser.

## Keamanan
- Jangan menaruh kunci rahasia, password, atau token privat di kode maupun file proyek.
- Data disimpan di browser dan bisa hilang kalau cache dibersihkan. Semua akses data lewat satu modul, dan sediakan ekspor dan impor cadangan (JSON).
- Anggap semua input pengguna tidak tepercaya: validasi, dan jangan memasukkan teks pengguna mentah ke innerHTML.

## Ukuran tugas
Satu tugas boleh mencakup satu fitur utuh, tapi tetap berhenti dan lapor setelah tiap tugas.

## Kalau sesi baru atau terputus
- Baca HANDOFF.md dulu, lalu periksa kondisi proyek dengan git status dan git diff.
- Kalau ada perubahan setengah jadi dari sesi sebelumnya, jelaskan apa yang terlihat dan tanya pemilik: dilanjutkan atau dibatalkan. Jangan memutuskan sendiri.
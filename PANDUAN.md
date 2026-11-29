# PANDUAN: Neura Lumi-Exam

Panduan untuk kamu (pemilik proyek), bukan untuk agent. Agent membaca AGENTS.md, SPEC.md, TASKS.md, dan HANDOFF.md.

## Isi paket
- AGENTS.md: aturan kerja agent.
- SPEC.md: apa yang dibangun (sumber kebenaran).
- TASKS.md: daftar tugas kecil berurutan beserta cara mengeceknya.
- HANDOFF.md: catatan kondisi terakhir, diisi agent. Ini yang membuat proyek bisa pindah sesi, alat, atau akun.
- PROMPT_MULAI.txt: pesan pertama untuk agent.
- PROMPT_LANJUT.txt: pesan untuk setiap sesi lanjutan.
- .gitignore: daftar file yang tidak boleh ikut tersimpan di git (misalnya file rahasia).

## Langkah awal
1. Ekstrak file .zip ini. Hasilnya satu folder proyek.
2. Buka terminal di folder itu lalu jalankan: git init, git add -A, git commit -m "awal". Ini titik aman pertamamu.
3. Buka folder proyek di Codex.
4. Tempel isi PROMPT_MULAI.txt sebagai pesan pertama. Kalau alatmu tampak tidak membaca AGENTS.md otomatis, tidak masalah: prompt itu sudah menyuruh agent membacanya.
5. Agent akan merangkum proyek dan rencana T1. Kalau sudah benar, balas: mulai.

## Ritme tiap tugas
1. Agent mengerjakan satu tugas lalu berhenti dan melapor.
2. Kamu menjalankan "Cara cek" tugas itu di TASKS.md sendiri. Jangan hanya percaya laporan agent.
3. Lolos: balas lanjut. Tidak lolos: laporkan gejala persisnya (apa yang kamu klik, apa yang muncul).
4. Pastikan agent sudah commit sebelum lanjut.

## Kalau limit habis atau mau pindah akun, alat, atau window
Semua ingatan proyek ada di file, bukan di chat. Jadi pindah itu aman selama kamu mengikuti urutan ini:
1. Jangan menekan ulang berkali-kali kalau agent terputus. Tunggu atau pindah.
2. Lihat keadaan folder dengan git status. Kalau ada perubahan yang belum di-commit, itu kemungkinan pekerjaan setengah jadi.
3. Buka folder yang SAMA di alat atau akun lain (atau tunggu jatahmu diperbarui).
4. Tempel isi PROMPT_LANJUT.txt. Agent baru akan membaca HANDOFF.md, melaporkan apa yang dilihatnya, dan bertanya soal pekerjaan setengah jadi. Kamu yang memutuskan: lanjutkan atau batalkan.
5. Catatan: pindah ke alat lain yang punya tier gratis sendiri biasanya lebih aman daripada membuat banyak akun untuk menembus batas. Banyak layanan melarang cara itu di syarat layanannya dan akunnya bisa diblokir. Cek aturan alat yang kamu pakai.

## Tempat aplikasi dijalankan
Aplikasi dibuka langsung dari file, jadi hanya jalan di perangkat tempat file itu berada.

## Kalau agent menyimpang
Tempel pesan ini:
```
Berhenti. Jangan lanjut menulis kode. (1) Sebutkan semua file yang kamu ubah di sesi ini. (2) Pisahkan mana yang termasuk tugas yang sedang berjalan dan mana yang tidak. (3) Usulkan cara membatalkan yang di luar tugas (git restore atau mengembalikan dari cadangan), lalu tunggu persetujuanku sebelum menjalankannya.
```

## Catatan jujur
Paket ini mengurangi kesalahan, bukan menghilangkannya. Selalu uji sendiri tiap tugas. Jatah gratis agent bisa terbatas dan berubah, jadi tugas kecil dan berhenti setelah tiap tugas juga menghemat jatah.
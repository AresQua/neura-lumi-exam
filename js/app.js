(function () {
  "use strict";

  const halaman = {
    beranda: document.getElementById("halaman-beranda"),
    riwayat: document.getElementById("halaman-riwayat"),
    sesi: document.getElementById("halaman-sesi"),
    laporan: document.getElementById("halaman-laporan")
  };
  const tautanNavigasi = document.querySelectorAll("[data-nav]");
  const penyimpanan = window.NeuraPenyimpanan;
  const pilihan = { cakupan: "", kodeMk: "", mode: "", durasi: 75, sesiBerjalan: null };

  function tampilkanMataKuliah() {
    const daftar = document.getElementById("daftar-mata-kuliah");
    const total = document.getElementById("total-sks");
    if (!daftar || !Array.isArray(window.MATA_KULIAH)) return;
    window.MATA_KULIAH.forEach((mk) => {
      const baris = document.createElement("tr");
      [mk.kode_mk, mk.nama, String(mk.sks), mk.kode_bmp, mk.judul_bmp].forEach((nilai) => {
        const sel = document.createElement("td"); sel.textContent = nilai; baris.appendChild(sel);
      });
      daftar.appendChild(baris);
    });
    total.textContent = String(window.MATA_KULIAH.reduce((jumlah, mk) => jumlah + mk.sks, 0));
  }

  function aturTombolContoh() {
    const status = document.getElementById("status-data");
    const tombolSimpan = document.getElementById("simpan-contoh");
    const tombolHapus = document.getElementById("hapus-contoh");
    if (!status || !penyimpanan) return;
    function perbaruiStatus() {
      try {
        status.textContent = penyimpanan.bacaSemua().contoh_tersimpan
          ? "Data contoh tersimpan."
          : "Belum ada data contoh tersimpan.";
      } catch (galat) { status.textContent = galat.message; }
    }
    tombolSimpan.addEventListener("click", () => {
      try { penyimpanan.simpanContoh(); perbaruiStatus(); }
      catch (galat) { status.textContent = galat.message; }
    });
    tombolHapus.addEventListener("click", () => {
      try { penyimpanan.hapusContoh(); perbaruiStatus(); }
      catch (galat) { status.textContent = galat.message; }
    });
    perbaruiStatus();
  }

  function tampilkanStatusBank() {
    const panel = document.getElementById("status-bank-soal");
    if (!panel || !window.PemeriksaSoal) return;
    const hasil = window.PemeriksaSoal.periksa(window.SOAL_BANK || []);
    panel.replaceChildren();
    hasil.ringkasan.forEach((baris) => {
      const item = document.createElement("p");
      item.textContent = `${baris.nama}: ${baris.jumlah} soal`;
      panel.appendChild(item);
    });
    const status = document.createElement("p");
    status.className = hasil.valid ? "bank-valid" : "bank-invalid";
    status.textContent = hasil.valid ? "Bank soal valid" : `Bank soal perlu diperbaiki: ${hasil.kesalahan.join("; ")}`;
    panel.appendChild(status);
    hasil.peringatan.forEach((teks) => {
      const peringatan = document.createElement("p");
      peringatan.className = "bank-warning";
      peringatan.textContent = teks;
      panel.appendChild(peringatan);
    });
  }

  function acak(daftar) {
    const hasil = daftar.slice();
    for (let indeks = hasil.length - 1; indeks > 0; indeks -= 1) {
      const tujuan = Math.floor(Math.random() * (indeks + 1));
      [hasil[indeks], hasil[tujuan]] = [hasil[tujuan], hasil[indeks]];
    }
    return hasil;
  }

  function kumpulkanSoal(cakupan, kodeMk) {
    const bank = window.SOAL_BANK || [];
    if (cakupan === "satu_mk") return bank.filter((soal) => soal.kode_mk === kodeMk);
    return bank;
  }

  function pilihUrutanSoal(cakupan, kodeMk) {
    const target = Math.min(50, kumpulkanSoal(cakupan, kodeMk).length);
    if (cakupan === "satu_mk") return acak(kumpulkanSoal(cakupan, kodeMk)).slice(0, target);

    const kelompok = window.MATA_KULIAH.map((mk) =>
      acak((window.SOAL_BANK || []).filter((soal) => soal.kode_mk === mk.kode_mk))
    );
    const terpilih = [];
    kelompok.forEach((soalMk) => terpilih.push(...soalMk.slice(0, 8)));
    const idTerpilih = new Set(terpilih.map((soal) => soal.id));
    const sisa = acak(kelompok.flat().filter((soal) => !idTerpilih.has(soal.id)));
    terpilih.push(...sisa.slice(0, Math.max(0, target - terpilih.length)));
    return acak(terpilih).slice(0, target);
  }

  function tampilkanJumlahSesi() {
    const jumlah = pilihan.cakupan ? Math.min(50, kumpulkanSoal(pilihan.cakupan, pilihan.kodeMk).length) : 0;
    const info = document.getElementById("info-sesi");
    const mulai = document.getElementById("mulai-sesi");
    if (pilihan.cakupan && pilihan.mode) {
      info.textContent = pilihan.mode === "simulasi"
        ? `${jumlah} soal, ${pilihan.durasi} menit`
        : `${jumlah} soal, tanpa batas waktu`;
    } else info.textContent = "Pilih mata kuliah dan mode untuk melihat ringkasan sesi.";
    mulai.disabled = !pilihan.cakupan || !pilihan.mode || jumlah === 0 || Boolean(pilihan.sesiBerjalan);
  }

  function perbaruiBannerSesi() {
    const banner = document.getElementById("banner-sesi-berjalan");
    const judul = document.getElementById("ringkasan-sesi-berjalan");
    const builder = document.querySelector(".session-builder");
    const info = document.getElementById("pesan-sesi");
    if (!banner || !builder) return;
    const sesi = pilihan.sesiBerjalan;
    banner.hidden = !sesi;
    if (sesi) {
      const mk = window.MATA_KULIAH.find((item) => item.kode_mk === sesi.kode_mk);
      judul.textContent = `${mk ? mk.nama : "Paket Campuran"} · ${sesi.urutan_soal.length} soal`;
      builder.classList.add("builder-disabled");
    } else builder.classList.remove("builder-disabled");
    if (info && sesi) info.textContent = "Selesaikan sesi yang berjalan sebelum membuat sesi baru.";
    tampilkanJumlahSesi();
  }

  function renderPilihanMataKuliah() {
    const wadah = document.getElementById("pilihan-mata-kuliah");
    if (!wadah) return;
    const pilihanKartu = [
      ...window.MATA_KULIAH.map((mk) => ({
        cakupan: "satu_mk", kode_mk: mk.kode_mk,
        kode: mk.kode_mk, nama: mk.nama, detail: `${mk.sks} SKS`
      })),
      { cakupan: "campuran", kode_mk: "", kode: "PAKET", nama: "Paket Campuran", detail: "Semua mata kuliah" }
    ];
    pilihanKartu.forEach((item) => {
      const kartu = document.createElement("button");
      kartu.type = "button"; kartu.className = "course-card";
      kartu.setAttribute("aria-pressed", "false");
      kartu.dataset.cakupan = item.cakupan; kartu.dataset.kodeMk = item.kode_mk;
      const kode = document.createElement("span"); kode.className = "course-code"; kode.textContent = item.kode;
      const nama = document.createElement("strong"); nama.textContent = item.nama;
      const detail = document.createElement("span"); detail.textContent = item.detail;
      kartu.append(kode, nama, detail);
      kartu.addEventListener("click", () => {
        pilihan.cakupan = item.cakupan; pilihan.kodeMk = item.kode_mk;
        wadah.querySelectorAll(".course-card").forEach((elemen) => {
          elemen.setAttribute("aria-pressed", String(elemen === kartu));
        });
        tampilkanJumlahSesi();
      });
      wadah.appendChild(kartu);
    });
  }

  function siapkanPembuatSesi() {
    const durasi = document.getElementById("pilih-durasi");
    const labelDurasi = document.getElementById("label-durasi");
    const tombolMulai = document.getElementById("mulai-sesi");
    const pesan = document.getElementById("pesan-sesi");
    const tombolLanjutkan = document.getElementById("lanjutkan-sesi");
    if (!durasi || !penyimpanan) return;
    for (let menit = 5; menit <= 90; menit += 5) {
      const opsi = document.createElement("option");
      opsi.value = String(menit); opsi.textContent = `${menit} menit`;
      if (menit === 75) opsi.selected = true;
      durasi.appendChild(opsi);
    }
    durasi.addEventListener("change", () => {
      pilihan.durasi = Number(durasi.value); tampilkanJumlahSesi();
    });
    document.querySelectorAll("[data-mode]").forEach((tombol) => {
      tombol.addEventListener("click", () => {
        pilihan.mode = tombol.dataset.mode;
        document.querySelectorAll("[data-mode]").forEach((item) => item.setAttribute("aria-pressed", String(item === tombol)));
        labelDurasi.hidden = pilihan.mode !== "simulasi";
        tampilkanJumlahSesi();
      });
    });
    tombolMulai.addEventListener("click", () => {
      if (!pilihan.cakupan || !pilihan.mode || pilihan.sesiBerjalan) return;
      const soal = pilihUrutanSoal(pilihan.cakupan, pilihan.kodeMk);
      if (soal.length === 0) { pesan.textContent = "Belum ada soal tersedia untuk pilihan ini."; return; }
      const waktuMulai = Date.now();
      const idSesi = `sesi-${waktuMulai}-${Math.random().toString(36).slice(2, 8)}`;
      const simulasi = pilihan.mode === "simulasi";
      const sesi = {
        id: idSesi,
        mode: pilihan.mode,
        cakupan: pilihan.cakupan,
        kode_mk: pilihan.cakupan === "satu_mk" ? pilihan.kodeMk : "",
        urutan_soal: soal.map((item) => item.id),
        durasi_menit: simulasi ? pilihan.durasi : null,
        waktu_mulai: waktuMulai,
        batas_akhir: simulasi ? waktuMulai + pilihan.durasi * 60 * 1000 : null,
        posisi_aktif: 0,
        waktu_selesai: null,
        skor: null
      };
      const jawaban = soal.map((item) => ({ id_sesi: idSesi, id_soal: item.id, pilihan: null, sudah_diperiksa: false }));
      try {
        penyimpanan.buatSesi(sesi, jawaban);
        pilihan.sesiBerjalan = sesi;
        pesan.textContent = "";
        perbaruiBannerSesi();
      } catch (galat) { pesan.textContent = galat.message; }
    });
    tombolLanjutkan.addEventListener("click", () => { window.location.hash = "#sesi"; });
    try {
      pilihan.sesiBerjalan = penyimpanan.bacaSesi().find((sesi) => sesi.waktu_selesai === null) || null;
    } catch (galat) { pesan.textContent = galat.message; }
    perbaruiBannerSesi();
  }

  function namaHalaman(hash) {
    const nama = (hash || "").replace(/^#\/?/, "").split("/")[0];
    return Object.hasOwn(halaman, nama) ? nama : "beranda";
  }

  function tampilkanHalaman() {
    const aktif = namaHalaman(window.location.hash);
    Object.entries(halaman).forEach(([nama, elemen]) => {
      elemen.hidden = nama !== aktif;
    });
    tautanNavigasi.forEach((tautan) => {
      if (tautan.dataset.nav === aktif) {
        tautan.setAttribute("aria-current", "page");
      } else {
        tautan.removeAttribute("aria-current");
      }
    });
  }

  window.addEventListener("hashchange", tampilkanHalaman);
  tampilkanMataKuliah();
  renderPilihanMataKuliah();
  siapkanPembuatSesi();
  aturTombolContoh();
  tampilkanStatusBank();
  tampilkanHalaman();
})();

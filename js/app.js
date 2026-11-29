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
  aturTombolContoh();
  tampilkanStatusBank();
  tampilkanHalaman();
})();

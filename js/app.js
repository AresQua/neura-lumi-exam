(function () {
  "use strict";

  const halaman = {
    beranda: document.getElementById("halaman-beranda"),
    riwayat: document.getElementById("halaman-riwayat"),
    sesi: document.getElementById("halaman-sesi"),
    laporan: document.getElementById("halaman-laporan")
  };
  const tautanNavigasi = document.querySelectorAll("[data-nav]");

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
  tampilkanHalaman();
})();

(function () {
  "use strict";

  const halaman = {
    beranda: document.getElementById("halaman-beranda"),
    riwayat: document.getElementById("halaman-riwayat"),
    sesi: document.getElementById("halaman-sesi"),
    laporan: document.getElementById("halaman-laporan")
  };
  const tautanNavigasi = document.querySelectorAll("[data-nav]");
  const navigasiUtama = document.querySelector(".main-nav");
  const lensaNavigasi = document.createElement("span");
  const salinanNavigasi = document.createElement("span");
  lensaNavigasi.className = "nav-liquid-lens";
  lensaNavigasi.setAttribute("aria-hidden", "true");
  salinanNavigasi.className = "nav-liquid-clone";
  lensaNavigasi.appendChild(salinanNavigasi);
  const tabSalinan = new Map();
  tautanNavigasi.forEach((tautan) => {
    const salinanTab = document.createElement("span");
    salinanTab.className = "nav-liquid-clone-tab";
    Array.from(tautan.textContent.trim()).forEach((karakter) => {
      const huruf = document.createElement("span");
      huruf.className = "nav-liquid-char";
      huruf.textContent = karakter === " " ? "\u00a0" : karakter;
      salinanTab.appendChild(huruf);
    });
    salinanNavigasi.appendChild(salinanTab);
    tabSalinan.set(tautan.dataset.nav, salinanTab);
  });
  navigasiUtama.prepend(lensaNavigasi);
  const penyimpanan = window.NeuraPenyimpanan;
  const pilihan = { cakupan: "", kodeMk: "", mode: "", durasi: 75, sesiBerjalan: null, ujiCepat: false };
  let timerInterval = null;
  let halamanAktif = "";
  let routeTimer = null;
  let nomorTransisi = 0;
  let tabLensaAktif = "";
  let ukuranLensa = null;
  let animasiLensaId = 0;

  function ukurLensaNavigasi() {
    const batasNavigasi = navigasiUtama.getBoundingClientRect();
    const gayaNavigasi = window.getComputedStyle(navigasiUtama);
    const asalX = batasNavigasi.left + parseFloat(gayaNavigasi.borderLeftWidth);
    const asalY = batasNavigasi.top + parseFloat(gayaNavigasi.borderTopWidth);
    const tinggiDalam = batasNavigasi.height - parseFloat(gayaNavigasi.borderTopWidth) - parseFloat(gayaNavigasi.borderBottomWidth);
    const batasTab = Array.from(tautanNavigasi, (tautan) => {
      const batas = tautan.getBoundingClientRect();
      return { nama: tautan.dataset.nav, kiri: batas.left - asalX, atas: batas.top - asalY, lebar: batas.width, tinggi: batas.height };
    });
    const diameter = Math.max(...batasTab.map((tab) => tab.tinggi)) + 2;

    lensaNavigasi.style.transform = "none";
    lensaNavigasi.style.width = `${diameter}px`;
    lensaNavigasi.style.height = `${diameter}px`;
    salinanNavigasi.style.transform = "none";
    batasTab.forEach((tab) => {
      const tautan = navigasiUtama.querySelector(`[data-nav="${tab.nama}"]`);
      const salinan = tabSalinan.get(tab.nama);
      const gaya = window.getComputedStyle(tautan);
      Object.assign(salinan.style, {
        left: `${tab.kiri}px`, top: `${tab.atas}px`, width: `${tab.lebar}px`, height: `${tab.tinggi}px`,
        fontFamily: gaya.fontFamily, fontSize: gaya.fontSize, letterSpacing: gaya.letterSpacing, lineHeight: gaya.lineHeight
      });
    });
    const huruf = hurufLensaNavigasi;
    huruf.forEach((elemen) => {
      const batas = elemen.getBoundingClientRect();
      elemen.dataset.pusat = String(batas.left - asalX + batas.width / 2);
      elemen.style.transform = "none";
    });
    ukuranLensa = { diameter, tinggiNavigasi: tinggiDalam };
    return batasTab;
  }

  function gambarLensaNavigasi(pusatX, skalaX, kecepatan = 0, fase = 0) {
    const { diameter, tinggiNavigasi } = ukuranLensa;
    const skalaY = 1;
    const pusatY = tinggiNavigasi / 2;
    const kiri = pusatX - diameter / 2;
    const atas = pusatY - diameter / 2;
    lensaNavigasi.style.transform = `translate3d(${kiri}px, ${atas}px, 0) scale(${skalaX}, ${skalaY})`;
    salinanNavigasi.style.transform = `translate3d(${diameter / 2 - pusatX / skalaX}px, ${diameter / 2 - pusatY / skalaY}px, 0) scale(${1 / skalaX}, ${1 / skalaY})`;

    const lebarCairan = diameter * skalaX;
    const setengahLebar = lebarCairan / 2;
    const amplitudo = Math.min(2.5, kecepatan * 0.3);
    hurufLensaNavigasi.forEach((huruf) => {
      const jarak = Number(huruf.dataset.pusat) - pusatX;
      const posisi = jarak / setengahLebar;
      const pengaruh = Math.max(0, 1 - posisi * posisi);
      const geserX = jarak * 0.12 * pengaruh;
      const geserY = Math.sin(Number(huruf.dataset.pusat) * 0.09 + fase) * amplitudo * pengaruh;
      const skalaHuruf = 1 + 0.1 * pengaruh;
      huruf.style.transform = `translate3d(${geserX.toFixed(2)}px, ${geserY.toFixed(2)}px, 0) scale(${skalaHuruf.toFixed(3)}) skewX(${(-kecepatan * 0.35 * pengaruh).toFixed(2)}deg)`;
    });
  }

  const hurufLensaNavigasi = Array.from(salinanNavigasi.querySelectorAll(".nav-liquid-char"));

  function pindahkanLensaNavigasi(tabTujuan) {
    if (!ukuranLensa) ukurLensaNavigasi();
    const tautanTujuan = navigasiUtama.querySelector(`[data-nav="${tabTujuan}"]`);
    if (!tautanTujuan) return;

    const batasNavigasi = navigasiUtama.getBoundingClientRect();
    const gayaNavigasi = window.getComputedStyle(navigasiUtama);
    const asalX = batasNavigasi.left + parseFloat(gayaNavigasi.borderLeftWidth);
    const batasTujuan = tautanTujuan.getBoundingClientRect();
    const pusatTujuan = batasTujuan.left - asalX + batasTujuan.width / 2;
    const batasLensa = lensaNavigasi.getBoundingClientRect();
    const pusatSaatIni = batasLensa.left - asalX + batasLensa.width / 2;
    const skalaSaatIni = batasLensa.width / ukuranLensa.diameter;
    const skalaTujuan = batasTujuan.width / ukuranLensa.diameter;
    if (animasiLensaId) cancelAnimationFrame(animasiLensaId);

    if (!tabLensaAktif || tabLensaAktif === tabTujuan || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gambarLensaNavigasi(pusatTujuan, skalaTujuan);
      tabLensaAktif = tabTujuan;
      return;
    }

    const pusatAwal = pusatSaatIni;
    const jarakLintasan = Math.max(1, Math.abs(pusatTujuan - pusatAwal));
    let pusat = pusatAwal;
    let kecepatan = 0;
    let kecepatanHalus = 0;
    let fase = 0;
    function bingkai() {
      const sebelumnya = pusat;
      pusat += (pusatTujuan - pusat) * 0.14;
      kecepatan = pusat - sebelumnya;
      kecepatanHalus = kecepatanHalus * 0.8 + Math.abs(kecepatan) * 0.2;
      fase += 0.06 + kecepatanHalus * 0.02;
      const progres = Math.max(0, Math.min(1, 1 - Math.abs(pusatTujuan - pusat) / jarakLintasan));
      const puncakCair = Math.pow(Math.sin(Math.PI * progres), 1.2);
      const tarikan = Math.min(0.07, kecepatanHalus * 0.004) * (1 - puncakCair);
      const skalaDasar = skalaSaatIni + (skalaTujuan - skalaSaatIni) * progres;
      const skalaX = skalaDasar + (1 - skalaDasar) * puncakCair + tarikan;
      gambarLensaNavigasi(pusat, skalaX, kecepatanHalus, fase);

      if (Math.abs(pusatTujuan - pusat) < 0.15 && kecepatanHalus < 0.1) {
        gambarLensaNavigasi(pusatTujuan, skalaTujuan);
        animasiLensaId = 0;
        return;
      }
      animasiLensaId = requestAnimationFrame(bingkai);
    }
    gambarLensaNavigasi(pusatAwal, skalaSaatIni);
    animasiLensaId = requestAnimationFrame(bingkai);
    tabLensaAktif = tabTujuan;
  }

  function siapkanKursorKaca() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const kursor = document.createElement("span");
    kursor.className = "liquid-cursor";
    kursor.setAttribute("aria-hidden", "true");
    document.body.appendChild(kursor);

    const ruangSvg = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ruangSvg, "svg");
    const filter = document.createElementNS(ruangSvg, "filter");
    const peta = document.createElementNS(ruangSvg, "feImage");
    const bias = document.createElementNS(ruangSvg, "feDisplacementMap");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
    svg.style.position = "absolute";
    filter.setAttribute("id", "neura-cursor-lens");
    filter.setAttribute("x", "0"); filter.setAttribute("y", "0");
    filter.setAttribute("width", "1"); filter.setAttribute("height", "1");
    filter.setAttribute("color-interpolation-filters", "sRGB");
    peta.setAttribute("preserveAspectRatio", "none");
    peta.setAttribute("result", "peta");
    bias.setAttribute("in", "SourceGraphic"); bias.setAttribute("in2", "peta");
    bias.setAttribute("scale", "20"); bias.setAttribute("xChannelSelector", "R"); bias.setAttribute("yChannelSelector", "G");
    filter.append(peta, bias); svg.appendChild(filter); document.body.appendChild(svg);

    const kanvas = document.createElement("canvas");
    kanvas.width = 128; kanvas.height = 128;
    const konteks = kanvas.getContext("2d");
    if (konteks) {
      const gambar = konteks.createImageData(128, 128);
      for (let y = 0; y < 128; y += 1) for (let x = 0; x < 128; x += 1) {
        const ux = (x + 0.5) / 128 * 2 - 1;
        const uy = (y + 0.5) / 128 * 2 - 1;
        const radius = Math.hypot(ux, uy);
        const lengkung = radius < 1 ? 0.45 * (1 - radius * radius) : 0;
        const indeks = (y * 128 + x) * 4;
        gambar.data[indeks] = Math.round(255 * (0.5 - 0.5 * ux * lengkung));
        gambar.data[indeks + 1] = Math.round(255 * (0.5 - 0.5 * uy * lengkung));
        gambar.data[indeks + 2] = 128; gambar.data[indeks + 3] = 255;
      }
      konteks.putImageData(gambar, 0, 0);
      peta.setAttribute("href", kanvas.toDataURL("image/png"));
      document.documentElement.classList.add("liquid-cursor-lens");
    }

    const akar = document.documentElement;
    const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)");
    let xTarget = 0; let yTarget = 0; let x = 0; let y = 0;
    let siap = false; let diKontrolTeks = false; let sedangHover = false; let sedangTekan = false; let skalaKursor = 1; let skalaTarget = 1; let idBingkai = 0;

    function aturKursorTarget(target) {
      diKontrolTeks = !!target.closest("input, textarea, select, [contenteditable='true']");
      sedangHover = !!target.closest("button, a, .course-card, .choice-card, .answer-option, .map-number");
      skalaTarget = sedangTekan ? 0.85 : sedangHover ? 1.55 : 1;
      if (!idBingkai) idBingkai = requestAnimationFrame(bingkaiKursor);
      if (diKontrolTeks) {
        akar.classList.remove("liquid-cursor-active");
        kursor.classList.remove("is-visible");
      } else if (siap) {
        akar.classList.add("liquid-cursor-active");
        kursor.classList.add("is-visible");
      }
    }

    function bingkaiKursor() {
      idBingkai = 0;
      if (kurangiGerak.matches) { x = xTarget; y = yTarget; }
      else { x += (xTarget - x) * 0.2; y += (yTarget - y) * 0.2; }
      skalaKursor += (skalaTarget - skalaKursor) * (kurangiGerak.matches ? 1 : 0.2);
      const kecepatanX = xTarget - x;
      const kecepatanY = yTarget - y;
      const cepat = Math.hypot(kecepatanX, kecepatanY);
      const sudut = cepat > 0.2 ? Math.atan2(kecepatanY, kecepatanX) * 180 / Math.PI : 0;
      const tarik = Math.min(0.32, cepat * 0.025);
      kursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${sudut}deg) scale(${(1 + tarik) * skalaKursor}, ${(1 - tarik * 0.45) * skalaKursor})`;
      if (cepat > 0.35 || Math.abs(skalaTarget - skalaKursor) > 0.01) idBingkai = requestAnimationFrame(bingkaiKursor);
    }

    window.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch" || diKontrolTeks) return;
      xTarget = event.clientX; yTarget = event.clientY;
      if (!siap) { siap = true; x = xTarget; y = yTarget; }
      akar.classList.add("liquid-cursor-active");
      kursor.classList.add("is-visible");
      if (!idBingkai) idBingkai = requestAnimationFrame(bingkaiKursor);
    }, { passive: true });
    document.addEventListener("pointerover", (event) => {
      if (!(event.target instanceof Element)) return;
      aturKursorTarget(event.target);
    }, { passive: true });
    document.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch") return;
      sedangTekan = true; skalaTarget = 0.85;
      if (!idBingkai) idBingkai = requestAnimationFrame(bingkaiKursor);
    }, { passive: true });
    window.addEventListener("pointerup", () => {
      sedangTekan = false;
      skalaTarget = sedangHover ? 1.55 : 1;
      if (!idBingkai) idBingkai = requestAnimationFrame(bingkaiKursor);
    });
    document.documentElement.addEventListener("pointerleave", () => kursor.classList.remove("is-visible"));
    document.documentElement.addEventListener("pointerenter", () => { if (siap && !diKontrolTeks) kursor.classList.add("is-visible"); });
  }

  ukurLensaNavigasi();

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

  function aturCadangan() {
    const status = document.getElementById("status-cadangan");
    const inputBerkas = document.getElementById("berkas-cadangan");
    document.getElementById("ekspor-cadangan").addEventListener("click", () => {
      try {
        const json = JSON.stringify(penyimpanan.buatCadangan(), null, 2);
        const berkas = new Blob([json], { type: "application/json" });
        const tautan = document.createElement("a");
        tautan.href = URL.createObjectURL(berkas);
        tautan.download = `neura-lumi-exam-cadangan-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(tautan); tautan.click(); tautan.remove();
        window.setTimeout(() => URL.revokeObjectURL(tautan.href), 1000);
        status.textContent = "Cadangan berhasil diekspor.";
      } catch (galat) { status.textContent = galat.message; }
    });
    document.getElementById("buka-impor").addEventListener("click", () => inputBerkas.click());
    inputBerkas.addEventListener("change", async () => {
      const berkas = inputBerkas.files && inputBerkas.files[0];
      if (!berkas) return;
      try {
        const cadangan = JSON.parse(await berkas.text());
        const hasil = penyimpanan.imporCadangan(cadangan);
        status.textContent = `Impor selesai: ${hasil.sesi_diimpor} sesi ditambahkan, ${hasil.sesi_dilewati} dilewati.`;
        pilihan.sesiBerjalan = penyimpanan.bacaSesi().find((sesi) => sesi.waktu_selesai == null) || null;
        perbaruiBannerSesi();
        mulaiPenghitung();
      } catch (galat) {
        status.textContent = galat && galat.message === "Berkas cadangan tidak valid."
          ? galat.message
          : galat instanceof SyntaxError ? "Berkas cadangan tidak valid." : galat.message;
      }
      inputBerkas.value = "";
    });
    document.getElementById("hapus-riwayat").addEventListener("click", () => {
      const siap = window.confirm("Hapus semua sesi dan jawaban dari perangkat ini? Tindakan ini tidak dapat dibatalkan.");
      if (!siap) return;
      try {
        penyimpanan.hapusSemuaRiwayat();
        pilihan.sesiBerjalan = null;
        if (timerInterval !== null) { window.clearInterval(timerInterval); timerInterval = null; }
        perbaruiBannerSesi();
        status.textContent = "Riwayat dan jawaban telah dihapus.";
      } catch (galat) { status.textContent = galat.message; }
    });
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

  function pilihUrutanSoal(cakupan, kodeMk, batasJumlah) {
    const target = Math.min(batasJumlah || 50, kumpulkanSoal(cakupan, kodeMk).length);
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
    const jumlah = pilihan.cakupan ? Math.min(pilihan.ujiCepat ? 5 : 50, kumpulkanSoal(pilihan.cakupan, pilihan.kodeMk).length) : 0;
    const info = document.getElementById("info-sesi");
    const mulai = document.getElementById("mulai-sesi");
    if (pilihan.cakupan && pilihan.mode) {
      info.textContent = pilihan.ujiCepat
        ? `${jumlah} soal, 20 detik (uji cepat)`
        : pilihan.mode === "simulasi"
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
        if (pilihan.ujiCepat) return;
        pilihan.mode = tombol.dataset.mode;
        document.querySelectorAll("[data-mode]").forEach((item) => item.setAttribute("aria-pressed", String(item === tombol)));
        labelDurasi.hidden = pilihan.mode !== "simulasi";
        tampilkanJumlahSesi();
      });
    });
    tombolMulai.addEventListener("click", () => {
      if (!pilihan.cakupan || !pilihan.mode || pilihan.sesiBerjalan) return;
      const soal = pilihUrutanSoal(pilihan.cakupan, pilihan.kodeMk, pilihan.ujiCepat ? 5 : 50);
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
        durasi_menit: simulasi && !pilihan.ujiCepat ? pilihan.durasi : null,
        waktu_mulai: waktuMulai,
        batas_akhir: simulasi ? waktuMulai + (pilihan.ujiCepat ? 20 * 1000 : pilihan.durasi * 60 * 1000) : null,
        posisi_aktif: 0,
        waktu_selesai: null,
        skor: null,
        uji_cepat: pilihan.ujiCepat
      };
      const jawaban = soal.map((item) => ({ id_sesi: idSesi, id_soal: item.id, pilihan: null, sudah_diperiksa: false }));
      try {
        penyimpanan.buatSesi(sesi, jawaban);
        pilihan.sesiBerjalan = sesi;
        pesan.textContent = "";
        perbaruiBannerSesi();
        mulaiPenghitung();
        window.location.hash = "#sesi";
      } catch (galat) { pesan.textContent = galat.message; }
    });
    tombolLanjutkan.addEventListener("click", () => { window.location.hash = "#sesi"; });
    try {
      pilihan.sesiBerjalan = penyimpanan.bacaSesi().find((sesi) => sesi.waktu_selesai == null) || null;
    } catch (galat) { pesan.textContent = galat.message; }
    perbaruiBannerSesi();
    mulaiPenghitung();
  }

  function simpanProgresAktif(jawaban) {
    try { penyimpanan.simpanProgres(pilihan.sesiBerjalan, jawaban); return true; }
    catch (galat) {
      document.getElementById("pesan-jawaban").textContent = galat.message;
      return false;
    }
  }

  function tampilkanPemeriksaan(soal, jawaban) {
    const panel = document.getElementById("hasil-pemeriksaan");
    panel.replaceChildren();
    if (!jawaban.sudah_diperiksa) { panel.hidden = true; return; }
    const benar = jawaban.pilihan === soal.indeks_kunci;
    panel.hidden = false;
    panel.className = `answer-feedback${benar ? "" : " is-wrong"}`;
    const judul = document.createElement("strong");
    judul.textContent = benar ? "Jawaban benar" : "Jawaban belum tepat";
    const kunci = document.createElement("p");
    kunci.textContent = `Kunci: ${String.fromCharCode(65 + soal.indeks_kunci)}. ${soal.opsi[soal.indeks_kunci]}`;
    const pembahasan = document.createElement("p"); pembahasan.textContent = soal.pembahasan;
    const topik = document.createElement("p"); topik.textContent = `Topik: ${soal.topik}`;
    const tautan = document.createElement("a");
    const mk = window.MATA_KULIAH.find((item) => item.kode_mk === soal.kode_mk);
    tautan.href = mk ? mk.tautan_pustaka : "#";
    tautan.target = "_blank"; tautan.rel = "noopener noreferrer";
    tautan.textContent = "Buka Pustaka UT";
    panel.append(judul, kunci, pembahasan, topik, tautan);
  }

  function gambarPetaSoal(sesi, jawabanSemua, posisi) {
    const peta = document.getElementById("peta-soal");
    peta.replaceChildren();
    sesi.urutan_soal.forEach((idSoal, indeks) => {
      const jawaban = jawabanSemua.find((item) => item.id_soal === idSoal);
      const tombol = document.createElement("button");
      tombol.type = "button"; tombol.className = "map-number";
      tombol.textContent = String(indeks + 1);
      tombol.setAttribute("aria-label", `Soal ${indeks + 1}${jawaban && jawaban.pilihan !== null ? ", terjawab" : ", belum dijawab"}`);
      if (jawaban && jawaban.pilihan !== null) tombol.classList.add("is-answered");
      if (indeks === posisi) tombol.classList.add("is-current");
      tombol.addEventListener("click", () => {
        sesi.posisi_aktif = indeks;
        try { penyimpanan.simpanSesi(penyimpanan.bacaSesi().map((item) => item.id === sesi.id ? sesi : item)); }
        catch (galat) { document.getElementById("pesan-jawaban").textContent = galat.message; }
        tampilkanSesi();
      });
      peta.appendChild(tombol);
    });
  }

  function tampilkanSesi() {
    const layout = document.querySelector(".question-layout");
    const pesan = document.getElementById("pesan-jawaban");
    const sesi = pilihan.sesiBerjalan;
    if (!layout) return;
    if (!sesi) {
      layout.hidden = true;
      pesan.textContent = "Tidak ada sesi yang sedang berjalan. Kembali ke Beranda untuk memulai.";
      return;
    }
    layout.hidden = false; pesan.textContent = "";
    const soal = (window.SOAL_BANK || []).find((item) => item.id === sesi.urutan_soal[sesi.posisi_aktif]);
    if (!soal) { pesan.textContent = "Soal sesi ini tidak ditemukan di bank soal."; return; }
    const semua = penyimpanan.bacaJawaban(sesi.id);
    let jawaban = semua.find((item) => item.id_soal === soal.id);
    if (!jawaban) jawaban = { id_sesi: sesi.id, id_soal: soal.id, pilihan: null, sudah_diperiksa: false };
    const mk = window.MATA_KULIAH.find((item) => item.kode_mk === soal.kode_mk);
    document.getElementById("label-sesi").textContent = sesi.mode === "latihan" ? "Latihan mandiri" : "Simulasi ujian";
    const timer = document.getElementById("waktu-tersisa");
    timer.hidden = sesi.mode !== "simulasi";
    document.getElementById("judul-sesi").textContent = mk ? mk.nama : "Paket Campuran";
    document.getElementById("progres-sesi").textContent = `Soal ${sesi.posisi_aktif + 1} dari ${sesi.urutan_soal.length}`;
    document.getElementById("nomor-soal").textContent = `Pertanyaan ${sesi.posisi_aktif + 1}`;
    document.getElementById("teks-soal").textContent = soal.pertanyaan;
    const pilihanJawaban = document.getElementById("pilihan-jawaban");
    pilihanJawaban.replaceChildren();
    soal.opsi.forEach((teks, indeks) => {
      const label = document.createElement("label"); label.className = "answer-option";
      const radio = document.createElement("input"); radio.type = "radio"; radio.name = "jawaban-soal"; radio.value = String(indeks);
      radio.checked = jawaban.pilihan === indeks;
      radio.disabled = jawaban.sudah_diperiksa;
      radio.addEventListener("change", () => {
        jawaban.pilihan = indeks;
        if (simpanProgresAktif(jawaban)) {
          document.getElementById("periksa-jawaban").disabled = jawaban.sudah_diperiksa;
          document.getElementById("pesan-jawaban").textContent = "Jawaban tersimpan.";
          gambarPetaSoal(sesi, penyimpanan.bacaJawaban(sesi.id), sesi.posisi_aktif);
        }
      });
      const teksOpsi = document.createElement("span"); teksOpsi.textContent = `${String.fromCharCode(65 + indeks)}. ${teks}`;
      label.append(radio, teksOpsi); pilihanJawaban.appendChild(label);
    });
    const tombolPeriksa = document.getElementById("periksa-jawaban");
    tombolPeriksa.hidden = sesi.mode !== "latihan";
    tombolPeriksa.disabled = jawaban.pilihan === null || jawaban.sudah_diperiksa;
    tombolPeriksa.onclick = () => {
      if (jawaban.pilihan === null) { pesan.textContent = "Pilih jawaban terlebih dahulu."; return; }
      jawaban.sudah_diperiksa = true;
      if (simpanProgresAktif(jawaban)) tampilkanSesi();
    };
    document.getElementById("soal-sebelumnya").disabled = sesi.posisi_aktif === 0;
    document.getElementById("soal-berikutnya").disabled = sesi.posisi_aktif >= sesi.urutan_soal.length - 1;
    document.getElementById("soal-sebelumnya").onclick = () => pindahSoal(-1);
    document.getElementById("soal-berikutnya").onclick = () => pindahSoal(1);
    document.getElementById("kumpulkan-sesi").onclick = kumpulkanSesi;
    if (sesi.mode === "latihan") tampilkanPemeriksaan(soal, jawaban);
    else document.getElementById("hasil-pemeriksaan").hidden = true;
    gambarPetaSoal(sesi, semua, sesi.posisi_aktif);
  }

  function pindahSoal(perubahan) {
    const sesi = pilihan.sesiBerjalan;
    const berikut = sesi.posisi_aktif + perubahan;
    if (berikut < 0 || berikut >= sesi.urutan_soal.length) return;
    sesi.posisi_aktif = berikut;
    try {
      penyimpanan.simpanSesi(penyimpanan.bacaSesi().map((item) => item.id === sesi.id ? sesi : item));
      tampilkanSesi();
    } catch (galat) { document.getElementById("pesan-jawaban").textContent = galat.message; }
  }

  function kumpulkanSesi() {
    const sesi = pilihan.sesiBerjalan;
    const jawaban = penyimpanan.bacaJawaban(sesi.id);
    const jumlahKosong = sesi.urutan_soal.filter((idSoal) => {
      const item = jawaban.find((baris) => baris.id_soal === idSoal);
      return !item || item.pilihan === null;
    }).length;
    const siap = window.confirm(`Kumpulkan sesi sekarang? ${jumlahKosong} dari ${sesi.urutan_soal.length} soal masih kosong.`);
    if (!siap) return;
    const waktuSekarang = Date.now();
    const waktuSelesai = sesi.mode === "simulasi" && waktuSekarang >= sesi.batas_akhir
      ? sesi.batas_akhir
      : waktuSekarang;
    selesaikanSesi(sesi, waktuSelesai);
  }

  function selesaikanSesi(sesi, waktuSelesai) {
    sesi.waktu_selesai = waktuSelesai;
    const jawabanSesi = penyimpanan.bacaJawaban(sesi.id);
    const hitung = sesi.urutan_soal.reduce((hasil, idSoal) => {
      const soal = (window.SOAL_BANK || []).find((item) => item.id === idSoal);
      const jawaban = jawabanSesi.find((item) => item.id_soal === idSoal);
      if (!jawaban || jawaban.pilihan === null) hasil.kosong += 1;
      else if (soal && jawaban.pilihan === soal.indeks_kunci) hasil.benar += 1;
      else hasil.salah += 1;
      return hasil;
    }, { benar: 0, salah: 0, kosong: 0 });
    sesi.skor = Math.round(100 * hitung.benar / sesi.urutan_soal.length);
    try {
      penyimpanan.simpanSesi(penyimpanan.bacaSesi().map((item) => item.id === sesi.id ? sesi : item));
      pilihan.sesiBerjalan = null;
      if (timerInterval !== null) { window.clearInterval(timerInterval); timerInterval = null; }
      perbaruiBannerSesi();
      window.location.hash = `#laporan/${encodeURIComponent(sesi.id)}`;
    } catch (galat) { document.getElementById("pesan-jawaban").textContent = galat.message; }
  }

  function perbaruiPenghitung() {
    const sesi = pilihan.sesiBerjalan;
    const timer = document.getElementById("waktu-tersisa");
    if (!sesi || sesi.mode !== "simulasi" || !sesi.batas_akhir) return;
    const sisa = sesi.batas_akhir - Date.now();
    if (sisa <= 0) { selesaikanSesi(sesi, sesi.batas_akhir); return; }
    const detik = Math.ceil(sisa / 1000);
    const menitTampil = String(Math.floor(detik / 60)).padStart(2, "0");
    const detikTampil = String(detik % 60).padStart(2, "0");
    timer.textContent = `${menitTampil}:${detikTampil}`;
    timer.classList.toggle("is-urgent", detik <= 60);
  }

  function mulaiPenghitung() {
    if (timerInterval !== null) { window.clearInterval(timerInterval); timerInterval = null; }
    if (pilihan.sesiBerjalan && pilihan.sesiBerjalan.mode === "simulasi") {
      perbaruiPenghitung();
      if (pilihan.sesiBerjalan) timerInterval = window.setInterval(perbaruiPenghitung, 1000);
    }
  }

  function aturModeUjiCepat() {
    const aktif = window.location.hash === "#uji-cepat" && !pilihan.sesiBerjalan;
    const builder = document.querySelector(".session-builder");
    const catatan = document.getElementById("pesan-uji-cepat");
    if (!builder || !catatan) return;
    pilihan.ujiCepat = aktif;
    builder.classList.toggle("quick-mode", aktif);
    catatan.hidden = !aktif;
    if (!aktif) return;
    pilihan.cakupan = "satu_mk";
    pilihan.kodeMk = "STSI4101";
    pilihan.mode = "simulasi";
    document.querySelectorAll(".course-card").forEach((kartu) => {
      kartu.setAttribute("aria-pressed", String(kartu.dataset.kodeMk === pilihan.kodeMk && kartu.dataset.cakupan === "satu_mk"));
    });
    document.querySelectorAll("[data-mode]").forEach((tombol) => {
      tombol.setAttribute("aria-pressed", String(tombol.dataset.mode === "simulasi"));
    });
    document.getElementById("label-durasi").hidden = true;
    tampilkanJumlahSesi();
  }

  function buatTautanPustaka(mk) {
    const link = document.createElement("a");
    link.href = mk.tautan_pustaka; link.target = "_blank"; link.rel = "noopener noreferrer";
    link.textContent = "Buka Pustaka UT";
    return link;
  }

  function tampilkanLaporan() {
    const hashBagian = window.location.hash.replace(/^#laporan\/?/, "").split("/")[0];
    let idSesi = hashBagian;
    try { idSesi = decodeURIComponent(hashBagian); } catch (_) { /* Pakai nilai hash apa adanya. */ }
    const sesiDaftar = penyimpanan.bacaSesi();
    const sesi = sesiDaftar.find((item) => item.id === idSesi) ||
      (idSesi ? null : sesiDaftar.filter((item) => item.waktu_selesai != null).slice(-1)[0]);
    const daftar = document.getElementById("daftar-laporan");
    const topikWadah = document.getElementById("topik-diulang");
    if (!sesi) {
      document.getElementById("judul-laporan").textContent = "Laporan belum tersedia";
      document.getElementById("deskripsi-laporan").textContent = "Selesaikan sesi untuk melihat hasil dan pembahasan.";
      daftar.replaceChildren(); topikWadah.replaceChildren();
      return;
    }
    const jawabanSesi = penyimpanan.bacaJawaban(sesi.id);
    const entri = sesi.urutan_soal.map((idSoal, indeks) => {
      const soal = (window.SOAL_BANK || []).find((item) => item.id === idSoal);
      const jawaban = jawabanSesi.find((item) => item.id_soal === idSoal);
      const kosong = !jawaban || jawaban.pilihan === null;
      const benar = !kosong && soal && jawaban.pilihan === soal.indeks_kunci;
      return { soal, jawaban, indeks, status: kosong ? "kosong" : benar ? "benar" : "salah" };
    }).filter((entri) => entri.soal);
    const hasil = entri.reduce((jumlah, item) => { jumlah[item.status] += 1; return jumlah; }, { benar: 0, salah: 0, kosong: 0 });
    const mkUtama = window.MATA_KULIAH.find((item) => item.kode_mk === sesi.kode_mk);
    document.getElementById("judul-laporan").textContent = mkUtama ? mkUtama.nama : "Paket Campuran";
    document.getElementById("deskripsi-laporan").textContent = `${sesi.mode === "latihan" ? "Latihan mandiri" : "Simulasi ujian"} · ${new Date(sesi.waktu_mulai).toLocaleString("id-ID")}`;
    document.getElementById("nilai-laporan").textContent = `${Math.round(100 * hasil.benar / entri.length)}`;
    document.getElementById("jumlah-benar").textContent = String(hasil.benar);
    document.getElementById("jumlah-salah").textContent = String(hasil.salah);
    document.getElementById("jumlah-kosong").textContent = String(hasil.kosong);

    topikWadah.replaceChildren();
    const topikPerluUlang = new Map();
    entri.filter((item) => item.status !== "benar").forEach((item) => {
      const kunciTopik = `${item.soal.kode_mk}|${item.soal.topik}`;
      if (!topikPerluUlang.has(kunciTopik)) topikPerluUlang.set(kunciTopik, { topik: item.soal.topik, kode: item.soal.kode_mk, jumlah: 0 });
      topikPerluUlang.get(kunciTopik).jumlah += 1;
    });
    if (topikPerluUlang.size === 0) {
      const baik = document.createElement("p"); baik.className = "report-empty"; baik.textContent = "Semua soal dijawab benar. Pertahankan!"; topikWadah.appendChild(baik);
    } else topikPerluUlang.forEach((item) => {
      const kartu = document.createElement("article"); kartu.className = "topic-review-item";
      const judul = document.createElement("strong"); judul.textContent = item.topik;
      const count = document.createElement("span"); count.textContent = `${item.jumlah} soal perlu ditinjau`;
      const mk = window.MATA_KULIAH.find((mata) => mata.kode_mk === item.kode);
      kartu.append(judul, count);
      if (mk) kartu.appendChild(buatTautanPustaka(mk));
      topikWadah.appendChild(kartu);
    });

    const cari = document.getElementById("cari-laporan");
    const filter = document.getElementById("filter-laporan");
    const urut = document.getElementById("urut-laporan");
    function gambarDaftar() {
      const teksCari = cari.value.trim().toLocaleLowerCase("id");
      const statusFilter = filter.value;
      const daftarTampil = entri.filter((item) => {
        const teks = `${item.soal.pertanyaan} ${item.soal.topik}`.toLocaleLowerCase("id");
        return (statusFilter === "semua" || item.status === statusFilter) && (!teksCari || teks.includes(teksCari));
      });
      if (urut.value === "topik") daftarTampil.sort((a, b) => a.soal.topik.localeCompare(b.soal.topik, "id") || a.indeks - b.indeks);
      daftar.replaceChildren();
      if (daftarTampil.length === 0) {
        const kosong = document.createElement("p"); kosong.className = "report-empty"; kosong.textContent = "Tidak ada soal yang cocok dengan pencarian dan filter."; daftar.appendChild(kosong); return;
      }
      daftarTampil.forEach((item) => {
        const soal = item.soal; const kartu = document.createElement("article"); kartu.className = "report-question";
        const header = document.createElement("div"); header.className = "report-question-header";
        const label = document.createElement("span"); label.textContent = `Soal ${item.indeks + 1} · ${soal.topik}`;
        const tag = document.createElement("span"); tag.className = `result-tag${item.status === "benar" ? "" : item.status === "salah" ? " is-wrong" : " is-empty"}`;
        tag.textContent = item.status === "benar" ? "Benar" : item.status === "salah" ? "Salah" : "Kosong";
        header.append(label, tag);
        const pertanyaan = document.createElement("h3"); pertanyaan.textContent = soal.pertanyaan;
        const jawabanPemilik = document.createElement("p");
        jawabanPemilik.textContent = item.status === "kosong" ? "Jawabanmu: Belum dijawab" : `Jawabanmu: ${String.fromCharCode(65 + item.jawaban.pilihan)}. ${soal.opsi[item.jawaban.pilihan]}`;
        const kunci = document.createElement("p"); kunci.textContent = `Kunci: ${String.fromCharCode(65 + soal.indeks_kunci)}. ${soal.opsi[soal.indeks_kunci]}`;
        const pembahasan = document.createElement("p"); pembahasan.textContent = soal.pembahasan;
        kartu.append(header, pertanyaan, jawabanPemilik, kunci, pembahasan);
        const mk = window.MATA_KULIAH.find((mata) => mata.kode_mk === soal.kode_mk);
        if (mk) kartu.appendChild(buatTautanPustaka(mk));
        daftar.appendChild(kartu);
      });
    }
    cari.oninput = gambarDaftar; filter.onchange = gambarDaftar; urut.onchange = gambarDaftar;
    gambarDaftar();
  }

  function tampilkanRiwayat() {
    const daftarWadah = document.getElementById("daftar-riwayat");
    const kosong = document.getElementById("riwayat-kosong");
    const cari = document.getElementById("cari-riwayat");
    const mode = document.getElementById("filter-mode-riwayat");
    const mk = document.getElementById("filter-mk-riwayat");
    const urut = document.getElementById("urut-riwayat");
    if (mk.options.length === 1) {
      window.MATA_KULIAH.forEach((mataKuliah) => {
        const opsi = document.createElement("option");
        opsi.value = mataKuliah.kode_mk; opsi.textContent = mataKuliah.nama;
        mk.appendChild(opsi);
      });
      const campuran = document.createElement("option"); campuran.value = "campuran"; campuran.textContent = "Paket Campuran";
      mk.appendChild(campuran);
    }
    const sesiSemua = penyimpanan.bacaSesi();
    function gambarRiwayat() {
      const teks = cari.value.trim().toLocaleLowerCase("id");
      const saringMode = mode.value;
      const saringMk = mk.value;
      const sesiTampil = sesiSemua.filter((sesi) => {
        const mataKuliah = window.MATA_KULIAH.find((item) => item.kode_mk === sesi.kode_mk);
        const nama = mataKuliah ? mataKuliah.nama : "Paket Campuran";
        const status = sesi.waktu_selesai == null ? "berjalan" : "selesai";
        const cocokTeks = `${nama} ${sesi.mode} ${status} ${sesi.durasi_menit || ""}`.toLocaleLowerCase("id");
        const cocokMk = saringMk === "semua" ||
          (saringMk === "campuran" ? sesi.cakupan === "campuran" : sesi.kode_mk === saringMk);
        return cocokMk && (saringMode === "semua" || sesi.mode === saringMode) && (!teks || cocokTeks.includes(teks));
      });
      if (urut.value === "tanggal_lama") sesiTampil.sort((a, b) => a.waktu_mulai - b.waktu_mulai);
      else if (urut.value === "skor_tinggi") sesiTampil.sort((a, b) => (b.skor ?? -1) - (a.skor ?? -1));
      else if (urut.value === "skor_rendah") sesiTampil.sort((a, b) => (a.skor ?? 101) - (b.skor ?? 101));
      else sesiTampil.sort((a, b) => b.waktu_mulai - a.waktu_mulai);
      daftarWadah.replaceChildren();
      kosong.hidden = sesiTampil.length > 0;
      sesiTampil.forEach((sesi) => {
        const mataKuliah = window.MATA_KULIAH.find((item) => item.kode_mk === sesi.kode_mk);
        const nama = mataKuliah ? mataKuliah.nama : "Paket Campuran";
        const berjalan = sesi.waktu_selesai == null;
        const kartu = document.createElement("article"); kartu.className = "history-card";
        const isi = document.createElement("div");
        const judul = document.createElement("h2"); judul.textContent = nama;
        const rincian = document.createElement("p");
        const tanggal = new Date(sesi.waktu_mulai).toLocaleString("id-ID");
        const modeLabel = sesi.mode === "latihan" ? "Latihan" : "Simulasi";
        const durasi = sesi.mode === "simulasi" ? ` · ${sesi.durasi_menit ? `${sesi.durasi_menit} menit` : "Uji cepat"}` : "";
        const skor = berjalan ? "Belum ada nilai" : `Nilai ${sesi.skor ?? 0}`;
        rincian.textContent = `${tanggal} · ${modeLabel}${durasi} · ${skor} · ${berjalan ? "Berjalan" : "Selesai"}`;
        isi.append(judul, rincian);
        const aksi = document.createElement("div"); aksi.className = "history-card-actions";
        const tombol = document.createElement("button"); tombol.type = "button"; tombol.className = berjalan ? "button button-primary" : "button";
        tombol.textContent = berjalan ? "Lanjutkan" : "Lihat Laporan";
        tombol.addEventListener("click", () => {
          if (berjalan) {
            pilihan.sesiBerjalan = sesi;
            mulaiPenghitung();
            window.location.hash = "#sesi";
          } else window.location.hash = `#laporan/${encodeURIComponent(sesi.id)}`;
        });
        aksi.appendChild(tombol); kartu.append(isi, aksi); daftarWadah.appendChild(kartu);
      });
    }
    cari.oninput = gambarRiwayat; mode.onchange = gambarRiwayat; mk.onchange = gambarRiwayat; urut.onchange = gambarRiwayat;
    gambarRiwayat();
  }

  function namaHalaman(hash) {
    const nama = (hash || "").replace(/^#\/?/, "").split("/")[0];
    return Object.hasOwn(halaman, nama) ? nama : "beranda";
  }

  function tampilkanHalaman() {
    aturModeUjiCepat();
    const aktif = namaHalaman(window.location.hash);
    const tabAktif = aktif === "riwayat" || aktif === "laporan" ? "riwayat" : "beranda";
    pindahkanLensaNavigasi(tabAktif);
    tautanNavigasi.forEach((tautan) => {
      if (tautan.dataset.nav === tabAktif) {
        tautan.setAttribute("aria-current", "page");
      } else {
        tautan.removeAttribute("aria-current");
      }
    });
    if (routeTimer !== null) { window.clearTimeout(routeTimer); routeTimer = null; }
    const nomor = ++nomorTransisi;
    const halamanLama = halaman[halamanAktif];
    function bukaHalaman() {
      if (nomor !== nomorTransisi) return;
      Object.entries(halaman).forEach(([nama, elemen]) => {
        elemen.hidden = nama !== aktif;
        elemen.classList.remove("is-leaving");
        if (nama !== aktif) elemen.classList.remove("is-active");
      });
      const tujuan = halaman[aktif];
      tujuan.classList.remove("is-active");
      window.requestAnimationFrame(() => tujuan.classList.add("is-active"));
      halamanAktif = aktif;
      routeTimer = null;
      if (aktif === "sesi") tampilkanSesi();
      if (aktif === "laporan") tampilkanLaporan();
      if (aktif === "riwayat") tampilkanRiwayat();
    }
    if (halamanLama && !halamanLama.hidden && aktif !== halamanAktif) {
      halamanLama.classList.remove("is-active");
      halamanLama.classList.add("is-leaving");
      routeTimer = window.setTimeout(bukaHalaman, 190);
    } else bukaHalaman();
  }

  window.addEventListener("hashchange", tampilkanHalaman);

  tampilkanMataKuliah();
  renderPilihanMataKuliah();
  siapkanPembuatSesi();
  aturTombolContoh();
  aturCadangan();
  tampilkanStatusBank();
  tampilkanHalaman();
  siapkanKursorKaca();
  window.addEventListener("resize", () => {
    if (animasiLensaId) cancelAnimationFrame(animasiLensaId);
    animasiLensaId = 0;
    ukurLensaNavigasi();
    pindahkanLensaNavigasi(tabLensaAktif);
  }, { passive: true });
})();

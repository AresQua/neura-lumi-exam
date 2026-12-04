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
  const pilihan = { cakupan: "", kodeMk: "", mode: "", durasi: 75, sesiBerjalan: null, ujiCepat: false };
  const VERSI_BANK_AKTIF = "neuraexam-691";
  let timerInterval = null;
  let halamanAktif = "";
  let routeTimer = null;
  let nomorTransisi = 0;
  let idPindah = null;

  // Sesi lama tetap memakai bank asal agar laporan tersimpan tidak berubah.
  function bankUntukSesi(sesi) {
    if (sesi && sesi.versi_bank === VERSI_BANK_AKTIF) return window.SOAL_BANK || [];
    return window.SOAL_BANK_LAMA || window.SOAL_BANK || [];
  }
  /* ====================================================================
     Liquid Glass: nav bola cair, kursor kaca, slider kecerahan.
     Logika sesi, riwayat, dan laporan di bawah tidak diubah.
     ==================================================================== */
  const akarDokumen = document.documentElement;
  const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)");
  const jepit = (nilai, min, maks) => Math.max(min, Math.min(maks, nilai));

  function siapkanModeRingan() {
    const tombol = document.getElementById("toggle-mode-ringan");
    const harusRingan = kurangiGerak.matches || window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
    const sinyalOtomatis = window.matchMedia("(max-width: 860px), (pointer: coarse), (prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce)").matches
      || (Number.isFinite(navigator.deviceMemory) && navigator.deviceMemory <= 4)
      || (Number.isFinite(navigator.hardwareConcurrency) && navigator.hardwareConcurrency <= 4)
      || Boolean(navigator.connection && navigator.connection.saveData);
    let pilihanManual = penyimpanan && penyimpanan.bacaModeRingan ? penyimpanan.bacaModeRingan() : null;
    function terapkan(aktif) {
      aktif = harusRingan || aktif;
      akarDokumen.classList.toggle("mode-ringan", aktif);
      const jalur = document.getElementById("nav-track");
      if (jalur) jalur.classList.toggle("nav-diam", aktif);
      if (!tombol) return;
      tombol.setAttribute("aria-pressed", String(aktif));
      tombol.disabled = harusRingan;
      tombol.title = harusRingan ? "Mode ringan aktif sesuai pengaturan aksesibilitas perangkat" : aktif ? "Mode ringan aktif; klik untuk tampilan penuh" : "Klik untuk mengaktifkan mode ringan";
    }
    terapkan(pilihanManual === null ? sinyalOtomatis : pilihanManual);
    if (tombol) tombol.addEventListener("click", () => {
      if (harusRingan) return;
      pilihanManual = !akarDokumen.classList.contains("mode-ringan");
      if (penyimpanan && penyimpanan.simpanModeRingan) penyimpanan.simpanModeRingan(pilihanManual);
      terapkan(pilihanManual);
      if (!pilihanManual) siapkanKursorKaca();
    });
  }
  siapkanModeRingan();

  /* Pakai huruf N sebagai cadangan sampai logo.png tersedia. */
  function siapkanLogo() {
    const wadah = document.querySelector(".brand-mark");
    const logo = document.getElementById("logo-header");
    const cadangan = document.getElementById("logo-fallback");
    if (!wadah || !logo || !cadangan) return;
    const tampilkanLogo = () => {
      if (!logo.naturalWidth) return;
      logo.hidden = false;
      cadangan.hidden = true;
      wadah.classList.add("has-logo");
    };
    logo.addEventListener("load", tampilkanLogo, { once: true });
    if (logo.complete) tampilkanLogo();
  }

  /* ---------- Nav bola cair ---------- */
  function buatNavCair() {
    const jalur = document.getElementById("nav-track");
    const tab = jalur ? Array.from(jalur.querySelectorAll("[data-nav]")) : [];
    if (!jalur || tab.length === 0) return { sinkron() {} };

    const bola = document.createElement("span");
    const salinan = document.createElement("span");
    bola.className = "nav-drop"; bola.setAttribute("aria-hidden", "true");
    salinan.className = "nav-clone";
    tab.forEach((tautan) => {
      const salinanTab = document.createElement("span");
      salinanTab.className = "nav-tab";
      Array.from(tautan.textContent.trim()).forEach((karakter) => {
        const huruf = document.createElement("span");
        huruf.className = "nav-char";
        huruf.textContent = karakter === " " ? "\u00a0" : karakter;
        salinanTab.appendChild(huruf);
      });
      salinan.appendChild(salinanTab);
    });
    bola.appendChild(salinan);
    jalur.appendChild(bola);
    const huruf = Array.from(salinan.querySelectorAll(".nav-char"));

    let aktif = 0; let siap = false;
    let lebarJalur = 0; let tinggiJalur = 0; let diameter = 0;
    let C = 0; let W = 0; let tC = 0; let tW = 0; let dariC = 0; let dariW = 0;
    let menyeret = false; let bergeser = false; let awalX = 0;
    let sebelumC = 0; let laju = 0; let kecepatan = 0; let fase = 0; let idBingkai = 0;

    const halamanSekarang = () => (window.location.hash || "").replace(/^#\/?/, "").split("/")[0];

    function ukur() {
      lebarJalur = jalur.offsetWidth; tinggiJalur = jalur.offsetHeight;
      diameter = tinggiJalur - 4;
      salinan.style.width = `${lebarJalur}px`; salinan.style.height = `${tinggiJalur}px`;
      huruf.forEach((h) => { h.pusat = h.parentElement.offsetLeft + h.offsetLeft + h.offsetWidth / 2; });
    }
    function aturTarget(i) { tW = tab[i].offsetWidth; tC = tab[i].offsetLeft + tW / 2; }

    function gambar() {
      let lebarTarget; let cair;
      if (menyeret) { lebarTarget = tW; cair = Math.min(1, laju * 0.08) * 0.8; }
      else {
        const D = Math.max(1, Math.abs(tC - dariC));
        const p = jepit(1 - Math.abs(tC - C) / D, 0, 1);
        const e = p * p * (3 - 2 * p);
        lebarTarget = dariW + (tW - dariW) * e;
        cair = Math.pow(Math.sin(Math.PI * p), 1.2);
      }
      const regang = Math.min(8, laju * 0.4) * cair;
      W = lebarTarget + (diameter - lebarTarget) * cair + regang;
      const H = diameter * (1 - 0.06 * cair);
      const kiri = C - W / 2; const atas = (tinggiJalur - H) / 2;
      bola.style.transform = `translate3d(${kiri}px, ${atas}px, 0)`;
      bola.style.width = `${W}px`; bola.style.height = `${H}px`;
      salinan.style.transform = `translate3d(${-kiri}px, ${-atas}px, 0)`;

      const setengah = W / 2;
      const amplitudo = Math.min(3, laju * 0.3);
      const miring = jepit(kecepatan * 0.9, -12, 12);
      const sy = 1 - 0.07 * cair;
      for (const h of huruf) {
        const rel = h.pusat - C; const u = rel / setengah; const k = Math.max(0, 1 - u * u);
        const s = 1 + 0.1 * k;
        h.style.transform = `translate3d(${(rel * 0.16 * k).toFixed(2)}px, ${(Math.sin(h.pusat * 0.09 + fase) * amplitudo * k).toFixed(2)}px, 0) scale(${s.toFixed(3)}, ${(s * sy).toFixed(3)}) skewX(${(-miring * k).toFixed(2)}deg)`;
      }
    }

    function bingkai() {
      idBingkai = 0;
      if (akarDokumen.classList.contains("mode-ringan")) { jalur.classList.add("nav-diam"); return; }
      if (kurangiGerak.matches && !menyeret) C = tC;
      else C += (tC - C) * (menyeret ? 0.2 : 0.085);
      kecepatan = C - sebelumC;
      laju = laju * 0.8 + Math.abs(kecepatan) * 0.2;
      sebelumC = C;
      fase += 0.06 + laju * 0.02;
      gambar();
      if (menyeret || Math.abs(tC - C) > 0.05 || laju > 0.01) idBingkai = requestAnimationFrame(bingkai);
      else { C = tC; sebelumC = C; laju = 0; kecepatan = 0; gambar(); jalur.classList.add("nav-diam"); }
    }
    const jalankan = () => {
      if (akarDokumen.classList.contains("mode-ringan")) { jalur.classList.add("nav-diam"); return; }
      jalur.classList.remove("nav-diam"); if (!idBingkai) idBingkai = requestAnimationFrame(bingkai);
    };

    function tandai() {
      tab.forEach((t, j) => { if (j === aktif) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current"); });
    }
    function pilih(i, navigasi) {
      dariC = C; dariW = W; aktif = i; aturTarget(i); tandai(); jalankan();
      const nama = tab[i].dataset.nav;
      if (navigasi && halamanSekarang() !== nama) window.location.hash = `#${nama}`;
    }
    function terdekat(x) {
      let terbaik = 0; let jarakTerbaik = Infinity;
      tab.forEach((t, i) => {
        const jarak = Math.abs(t.offsetLeft + t.offsetWidth / 2 - x);
        if (jarak < jarakTerbaik) { jarakTerbaik = jarak; terbaik = i; }
      });
      return terbaik;
    }
    const posisiX = (e) => e.clientX - jalur.getBoundingClientRect().left;

    jalur.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const x = posisiX(e);
      awalX = x; menyeret = true; bergeser = false;
      try { jalur.setPointerCapture(e.pointerId); } catch (_) { /* abaikan */ }
      tC = x; jalankan();
    });
    jalur.addEventListener("pointermove", (e) => {
      if (!menyeret) return;
      const x = posisiX(e);
      if (Math.abs(x - awalX) > 4) bergeser = true;
      if (bergeser) { tC = jepit(x, diameter / 2, lebarJalur - diameter / 2); jalankan(); }
    });
    function akhiri(e) {
      if (!menyeret) return;
      const x = posisiX(e);
      menyeret = false;
      const tujuan = terdekat(bergeser ? tC : x); // titik lepas, bukan posisi bola yang masih menyusul
      if (tujuan === aktif) { dariC = C; dariW = W; aturTarget(aktif); jalankan(); pilih(aktif, true); }
      else pilih(tujuan, true);
    }
    jalur.addEventListener("dragstart", (e) => e.preventDefault()); // tautan <a> tidak boleh ikut ter-drag bawaan browser
    jalur.addEventListener("pointerup", akhiri);
    jalur.addEventListener("pointercancel", akhiri);
    jalur.addEventListener("click", (e) => {
      const tautan = e.target.closest ? e.target.closest("[data-nav]") : null;
      if (!tautan) return;
      e.preventDefault();
      if (e.detail === 0) pilih(tab.indexOf(tautan), true); // Enter pada tautan yang fokus
    });
    jalur.addEventListener("keydown", (e) => {
      const arah = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!arah) return;
      const tujuan = jepit(aktif + arah, 0, tab.length - 1);
      if (tujuan !== aktif) { e.preventDefault(); pilih(tujuan, true); tab[tujuan].focus(); }
    });

    function ukurUlang() {
      ukur(); aturTarget(aktif); C = tC; W = tW; sebelumC = C; dariC = C; dariW = W; gambar();
    }
    if (typeof ResizeObserver === "function") new ResizeObserver(ukurUlang).observe(jalur);
    else window.addEventListener("resize", ukurUlang, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ukurUlang);
    ukur(); aturTarget(0); C = tC; W = tW; sebelumC = C; dariC = C; dariW = W; gambar();
    jalur.classList.add("nav-diam");
    akarDokumen.classList.add("nav-pronto");

    return {
      sinkron(nama) {
        const i = tab.findIndex((t) => t.dataset.nav === nama);
        if (i < 0) return;
        if (!siap) { siap = true; aktif = i; aturTarget(i); C = tC; W = tW; sebelumC = C; dariC = C; dariW = W; tandai(); gambar(); jalur.classList.add("nav-diam"); return; }
        if (i !== aktif) pilih(i, false);
      }
    };
  }

  /* ---------- Kursor bola cair ---------- */
  function siapkanKursorKaca() {
    if (akarDokumen.classList.contains("mode-ringan") || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || document.querySelector(".liquid-cursor")) return;
    const kursor = document.createElement("span");
    kursor.className = "liquid-cursor"; kursor.setAttribute("aria-hidden", "true");
    document.body.appendChild(kursor);

    // Peta lensa (Chromium): pusat memperbesar, tepi mulus. R = arah X, G = arah Y.
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    const filter = document.createElementNS(ns, "filter");
    const peta = document.createElementNS(ns, "feImage");
    const geser = document.createElementNS(ns, "feDisplacementMap");
    svg.setAttribute("aria-hidden", "true"); svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    filter.setAttribute("id", "neura-lensa"); filter.setAttribute("x", "0"); filter.setAttribute("y", "0");
    filter.setAttribute("width", "1"); filter.setAttribute("height", "1"); filter.setAttribute("color-interpolation-filters", "sRGB");
    peta.setAttribute("preserveAspectRatio", "none"); peta.setAttribute("result", "peta");
    geser.setAttribute("in", "SourceGraphic"); geser.setAttribute("in2", "peta"); geser.setAttribute("scale", "40");
    geser.setAttribute("xChannelSelector", "R"); geser.setAttribute("yChannelSelector", "G");
    filter.append(peta, geser); svg.appendChild(filter); document.body.appendChild(svg);

    const chromium = ((navigator.userAgentData && navigator.userAgentData.brands) || []).some((b) => b.brand === "Chromium")
      || (window.chrome && !/Firefox/.test(navigator.userAgent));
    if (chromium) {
      const N = 128; const kanvas = document.createElement("canvas");
      kanvas.width = N; kanvas.height = N;
      const konteks = kanvas.getContext("2d");
      if (konteks) {
        const gambar = konteks.createImageData(N, N);
        for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) {
          const ux = (x + 0.5) / N * 2 - 1; const uy = (y + 0.5) / N * 2 - 1;
          const r = Math.hypot(ux, uy); const c = r < 1 ? 0.45 * (1 - r * r) : 0; const i = (y * N + x) * 4;
          gambar.data[i] = Math.round(255 * (0.5 - 0.5 * ux * c));
          gambar.data[i + 1] = Math.round(255 * (0.5 - 0.5 * uy * c));
          gambar.data[i + 2] = 128; gambar.data[i + 3] = 255;
        }
        konteks.putImageData(gambar, 0, 0);
        peta.setAttribute("href", kanvas.toDataURL());
        akarDokumen.classList.add("liquid-cursor-lens");
      }
    }

    let mx = 0; let my = 0; let cx = 0; let cy = 0; let sudut = 0; let idBingkai = 0;
    let siap = false; let hover = false; let tekan = false; let diKolomTeks = false;
    const SASARAN_HOVER = "a, button, label, summary, select, .course-card, .choice-card, .answer-option, .map-number, .nav-track, .slider, .lg-opt, .lg-toast-tutup";

    function bingkai() {
      idBingkai = 0;
      const px = cx; const py = cy;
      if (kurangiGerak.matches) { cx = mx; cy = my; } else { cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18; }
      const vx = cx - px; const vy = cy - py; const laju = Math.hypot(vx, vy);
      if (laju > 0.4) sudut = Math.atan2(vy, vx) * 180 / Math.PI;
      const regang = Math.min(0.55, laju * 0.035); const gepeng = Math.min(0.22, laju * 0.014);
      kursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${sudut}deg) scale(${1 + regang}, ${1 - gepeng})`;
      if (laju > 0.05 || Math.abs(mx - cx) > 0.3 || Math.abs(my - cy) > 0.3) idBingkai = requestAnimationFrame(bingkai);
    }
    const jalankan = () => {
      if (akarDokumen.classList.contains("mode-ringan")) return;
      if (!idBingkai) idBingkai = requestAnimationFrame(bingkai);
    };

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || akarDokumen.classList.contains("mode-ringan")) return;
      mx = e.clientX; my = e.clientY;
      if (!siap) { siap = true; cx = mx; cy = my; akarDokumen.classList.add("liquid-cursor-active"); }
      if (!diKolomTeks) kursor.classList.add("is-visible");
      jalankan();
    }, { passive: true });
    document.addEventListener("pointerover", (e) => {
      if (!(e.target instanceof Element)) return;
      diKolomTeks = !!e.target.closest("input, textarea, [contenteditable='true']");
      hover = !diKolomTeks && !!e.target.closest(SASARAN_HOVER);
      akarDokumen.classList.toggle("liquid-cursor-native", diKolomTeks);
      kursor.classList.toggle("is-visible", siap && !diKolomTeks);
      kursor.classList.toggle("is-hover", hover);
      jalankan();
    }, { passive: true });
    window.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") return; tekan = true; kursor.classList.add("is-down"); jalankan(); });
    window.addEventListener("pointerup", () => { tekan = false; kursor.classList.remove("is-down"); jalankan(); });
    akarDokumen.addEventListener("mouseleave", () => kursor.classList.remove("is-visible"));
    akarDokumen.addEventListener("mouseenter", () => { if (siap && !diKolomTeks) kursor.classList.add("is-visible"); });
  }

  /* ---------- Slider kecerahan (tema terang ke gelap) ---------- */
  function siapkanTemaKecerahan() {
    const slider = document.getElementById("slider-kecerahan");
    const pil = document.getElementById("slider-pil");
    const isi = document.getElementById("slider-isi");
    if (!slider || !pil || !isi) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    const mobil = window.matchMedia("(max-width: 860px)");

    const sinar = Array.from({ length: 8 }, (_, i) => {
      const a = i * Math.PI / 4; const c = Math.cos(a); const s = Math.sin(a);
      return `<line x1="${12 + c * 7.5}" y1="${12 + s * 7.5}" x2="${12 + c * 10}" y2="${12 + s * 10}"/>`;
    }).join("");
    const matahari = `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/><g class="rays">${sinar}</g></svg>`;
    slider.querySelectorAll(".icon").forEach((el) => { el.innerHTML = matahari; });

    // [gelap, terang] — latar kaya warna untuk lensing; --glass/--glass2 mengikuti data-tone agar tidak abu-abu kusam di titik tengah
    const P = {
      bg1: [[18,14,38,1], [252,214,228,1]], bg4: [[24,15,42,1], [254,236,206,1]],
      bg2: [[8,20,44,1], [196,229,255,1]], bg3: [[22,12,48,1], [216,202,255,1]],
      blob1: [[88,60,218,1], [138,108,255,1]], blob2: [[176,74,48,1], [255,152,96,1]], blob3: [[20,124,182,1], [56,198,255,1]],
      drop: [[255,255,255,.18], [255,255,255,.36]], edge: [[255,255,255,.22], [255,255,255,.72]],
      hi: [[255,255,255,.36], [255,255,255,.92]], ring: [[255,255,255,.36], [20,24,48,.26]],
      track: [[255,255,255,.14], [24,28,56,.14]], shadow: [[4,4,14,.44], [16,22,48,.12]]
    };
    const lerp = (a, b, t) => a + (b - a) * t;
    const lin = (x) => { const n = x / 255; return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; };
    const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);

    const tersimpan = penyimpanan && typeof penyimpanan.bacaTema === "function" ? penyimpanan.bacaTema() : null;
    let vt = Number.isFinite(tersimpan) ? tersimpan : (window.matchMedia("(prefers-color-scheme: dark)").matches ? 0.15 : 0.9);
    let v = vt; let ov = 0; let ovT = 0; let seret = false; let berjalan = false;
    let awalY = 0; let awalV = 0; let tinggi = 200; let gelapTerakhir = null; let persenTerakhir = -1;
    let idSimpan = 0; let idTutup = 0;

    function render() {
      const st = akarDokumen.style;
      for (const k in P) {
        const a = P[k][0], b = P[k][1];
        const r = (a[0] + (b[0] - a[0]) * v) | 0;
        const g = (a[1] + (b[1] - a[1]) * v) | 0;
        const bl = (a[2] + (b[2] - a[2]) * v) | 0;
        st.setProperty(`--${k}`, /^(bg|blob)/.test(k) ? `rgb(${r},${g},${bl})` : `rgba(${r},${g},${bl},${(a[3] + (b[3] - a[3]) * v).toFixed(3)})`);
      }
      st.setProperty("--bo", lerp(0.5, 0.6, v).toFixed(2));
      st.setProperty("--ray", lerp(0.35, 1, v).toFixed(3));
      const bg2a = P.bg2[0], bg2b = P.bg2[1];
      const bg2r = lerp(bg2a[0], bg2b[0], v), bg2g = lerp(bg2a[1], bg2b[1], v), bg2bl = lerp(bg2a[2], bg2b[2], v);
      const gelap = (0.2126 * lin(bg2r) + 0.7152 * lin(bg2g) + 0.0722 * lin(bg2bl)) < 0.18;
      if (gelap !== gelapTerakhir) { gelapTerakhir = gelap; akarDokumen.dataset.tone = gelap ? "dark" : "light"; }
      isi.style.height = `${(v * 100).toFixed(2)}%`;
      const persen = Math.round(v * 100);
      if (persen !== persenTerakhir) {
        persenTerakhir = persen;
        slider.setAttribute("aria-valuenow", String(persen));
        slider.setAttribute("aria-valuetext", `${v > 0.7 ? "Terang" : v > 0.35 ? "Redup" : "Gelap"} ${persen}%`);
        if (meta) meta.setAttribute("content", `rgb(${bg2r | 0},${bg2g | 0},${bg2bl | 0})`);
      }
      const s = 1 + Math.min(0.1, Math.abs(ov) * 0.3);
      pil.style.transformOrigin = ov > 0 ? "50% 100%" : "50% 0%";
      pil.style.transform = `scale(${(1 - (s - 1) * 0.7).toFixed(4)}, ${s.toFixed(4)})`;
    }
    function tick() {
      v += (vt - v) * (seret ? 0.35 : 0.16);
      ov += (ovT - ov) * 0.2;
      render();
      if (seret || Math.abs(vt - v) > 0.0005 || Math.abs(ovT - ov) > 0.0005) requestAnimationFrame(tick);
      else { v = vt; ov = ovT; render(); berjalan = false; akarDokumen.classList.remove("sedang-tema"); }
    }
    const jalankan = () => { if (!berjalan) { berjalan = true; akarDokumen.classList.add("sedang-tema"); requestAnimationFrame(tick); } };
    const jadwalSimpan = () => {
      window.clearTimeout(idSimpan);
      idSimpan = window.setTimeout(() => { if (penyimpanan && typeof penyimpanan.simpanTema === "function") penyimpanan.simpanTema(vt); }, 250);
    };

    // Di layar kecil slider berupa tombol bulat yang membuka diri saat disentuh.
    const terbuka = () => !mobil.matches || slider.classList.contains("is-open");
    function atur(buka) {
      slider.classList.toggle("is-open", buka);
      window.clearTimeout(idTutup);
      if (buka && mobil.matches) idTutup = window.setTimeout(() => { if (!seret) slider.classList.remove("is-open"); }, 2800);
    }

    slider.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (!terbuka()) return;
      seret = true; slider.classList.add("active"); window.clearTimeout(idTutup);
      try { slider.setPointerCapture(e.pointerId); } catch (_) { /* abaikan */ }
      awalY = e.clientY; awalV = vt;
      tinggi = parseFloat(getComputedStyle(slider).getPropertyValue("--sh")) || 200;
      jalankan();
    });
    slider.addEventListener("pointermove", (e) => {
      if (!seret) return;
      const mentah = awalV + (awalY - e.clientY) / tinggi;   // relatif, tanpa lompat ke jari
      vt = jepit(mentah, 0, 1);
      ovT = Math.tanh(mentah - vt) * 0.6;
      jalankan();
    });
    const selesai = () => {
      if (!seret) return;
      seret = false; ovT = 0; slider.classList.remove("active"); jalankan(); jadwalSimpan();
      if (mobil.matches) atur(true);
    };
    slider.addEventListener("pointerup", selesai);
    slider.addEventListener("pointercancel", selesai);
    slider.addEventListener("click", () => { if (mobil.matches && !slider.classList.contains("is-open")) atur(true); });
    slider.addEventListener("focus", () => { if (mobil.matches) atur(true); });
    document.addEventListener("pointerdown", (e) => { if (mobil.matches && !slider.contains(e.target)) atur(false); }, { passive: true });
    slider.addEventListener("keydown", (e) => {
      const d = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key];
      if (d) vt = jepit(vt + d, 0, 1);
      else if (e.key === "Home") vt = 0;
      else if (e.key === "End") vt = 1;
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); atur(!slider.classList.contains("is-open")); return; }
      else return;
      e.preventDefault(); e.stopPropagation();
      if (mobil.matches) atur(true);
      jalankan(); jadwalSimpan();
    });
    render();
  }



  /* ====================================================================
     Liquid Glass tahap 2: pemberitahuan, tombol kaca, bola pilihan, daftar kustom.
     ==================================================================== */
  const SVG = (isi, w) => `<svg viewBox="0 0 24 24" width="${w || 14}" height="${w || 14}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${isi}</svg>`;
  const IKON = { ok: SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), galat: SVG('<path d="M12 6.5v7M12 17.4v.1"/>'), info: SVG('<path d="M12 10.6v6.4M12 7v.1"/>') };

  /* ---------- Pemberitahuan: toast + dialog konfirmasi ---------- */
  const notif = (function () {
    let wadah = null; const daftar = [];
    function siapkan() {
      if (wadah) return wadah;
      wadah = document.createElement("div"); wadah.className = "lg-toasts"; wadah.setAttribute("aria-label", "Pemberitahuan");
      document.body.appendChild(wadah); return wadah;
    }
    function tutup(el) {
      if (!el || el.dataset.keluar) return;
      el.dataset.keluar = "1"; window.clearTimeout(el._t);
      const i = daftar.indexOf(el); if (i >= 0) daftar.splice(i, 1);
      // FLIP: catat posisi toast lain, lepas toast ini dari alur tata letak, lalu geser yang lain dengan mulus.
      const sisa = daftar.map((e) => [e, e.getBoundingClientRect().top]);
      el.style.cssText += `;position:absolute;left:0;top:${el.offsetTop}px;width:${el.offsetWidth}px;pointer-events:none;margin:0`;
      el.classList.add("is-out");
      if (!kurangiGerak.matches) {
        sisa.forEach(([e, awal]) => {
          const dy = awal - e.getBoundingClientRect().top; if (Math.abs(dy) < 1) return;
          e.animate([{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }], { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" });
        });
      }
      const hapus = () => el.remove();
      el.addEventListener("animationend", hapus, { once: true }); window.setTimeout(hapus, 450);
    }
    function tampil(pesan, jenis, durasi) {
      const teks = String(pesan || "").trim(); if (!teks) return;
      const j = IKON[jenis] ? jenis : "info";
      daftar.filter((e) => e._teks === teks).forEach(tutup);
      while (daftar.length >= 3) tutup(daftar[0]);
      const el = document.createElement("div");
      el.className = `lg-toast is-${j}`; el.setAttribute("role", j === "galat" ? "alert" : "status"); el._teks = teks;
      const ikon = document.createElement("span"); ikon.className = "lg-toast-ikon"; ikon.innerHTML = IKON[j];
      const isi = document.createElement("span"); isi.className = "lg-toast-teks"; isi.textContent = teks;
      const x = document.createElement("button"); x.type = "button"; x.className = "lg-toast-tutup"; x.setAttribute("aria-label", "Tutup pemberitahuan"); x.textContent = "\u00d7";
      x.addEventListener("click", () => tutup(el));
      el.append(ikon, isi, x);
      const lama = durasi || (j === "galat" ? 6500 : j === "ok" ? 3600 : 4200);
      const jadwal = (ms) => { window.clearTimeout(el._t); el._t = window.setTimeout(() => tutup(el), ms); };
      el.addEventListener("pointerenter", () => window.clearTimeout(el._t));
      el.addEventListener("pointerleave", () => jadwal(1800));
      siapkan().appendChild(el); daftar.push(el); jadwal(lama);
    }
    function konfirmasi(o) {
      return new Promise((selesai) => {
        const pemicu = document.activeElement; const kerangka = document.querySelector(".app-shell");
        const scrim = document.createElement("div"); scrim.className = "lg-scrim";
        const dialog = document.createElement("div"); dialog.className = "lg-dialog"; dialog.setAttribute("role", "alertdialog"); dialog.setAttribute("aria-modal", "true");
        const judul = document.createElement("h3"); judul.id = "lg-dialog-judul"; judul.textContent = o.judul;
        const isi = document.createElement("p"); isi.id = "lg-dialog-isi"; isi.textContent = o.pesan || "";
        dialog.setAttribute("aria-labelledby", judul.id); dialog.setAttribute("aria-describedby", isi.id);
        const aksi = document.createElement("div"); aksi.className = "lg-dialog-aksi";
        const batal = document.createElement("button"); batal.type = "button"; batal.className = "button"; batal.textContent = o.batal || "Batal";
        const ya = document.createElement("button"); ya.type = "button"; ya.className = `button button-primary${o.bahaya ? " is-bahaya" : ""}`; ya.textContent = o.ya || "Ya";
        aksi.append(batal, ya); dialog.append(judul, isi, aksi);
        let tertutup = false;
        function tutup(hasil) {
          if (tertutup) return; tertutup = true;
          document.removeEventListener("keydown", tombolKey, true);
          scrim.classList.remove("is-open"); dialog.classList.remove("is-open");
          if (kerangka) kerangka.inert = false;
          window.setTimeout(() => { scrim.remove(); dialog.remove(); }, 360);
          if (pemicu && pemicu.focus) pemicu.focus({ preventScroll: true });
          selesai(hasil);
        }
        function tombolKey(e) {
          if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); tutup(false); }
          else if (e.key === "Tab") { e.preventDefault(); (document.activeElement === ya ? batal : ya).focus(); }
        }
        batal.addEventListener("click", () => tutup(false)); ya.addEventListener("click", () => tutup(true)); scrim.addEventListener("click", () => tutup(false));
        document.addEventListener("keydown", tombolKey, true);
        document.body.append(scrim, dialog);
        if (kerangka) kerangka.inert = true;
        window.requestAnimationFrame(() => { scrim.classList.add("is-open"); dialog.classList.add("is-open"); });
        (o.bahaya ? batal : ya).focus({ preventScroll: true });
      });
    }
    return { tampil, konfirmasi };
  })();
  function lapor(el, pesan) { if (el) el.textContent = pesan; notif.tampil(pesan, "galat"); }

  /* ---------- Tombol kaca: kilau + kemiringan lensa 3D + riak cairan + efek tekan/jelly ---------- */
  function siapkanKacaTombol() {
    const SASARAN = ".button, .course-card, .choice-card, .map-number, .answer-option, .lg-select-trigger";
    const TILT = ".course-card, .choice-card, .score-card, .answer-option";
    const cari = (e) => {
      const el = e.target instanceof Element ? e.target.closest(SASARAN) : null;
      return el && !el.disabled && !el.querySelector("input:disabled") ? el : null;
    };
    const buatRiak = (el, x, y) => {
      if (kurangiGerak.matches || akarDokumen.classList.contains("mode-ringan")) return;
      const r = el.getBoundingClientRect();
      const riak = document.createElement("span");
      riak.className = "lg-riak"; riak.setAttribute("aria-hidden", "true");
      riak.style.setProperty("--rx", `${(x - r.left).toFixed(0)}px`);
      riak.style.setProperty("--ry", `${(y - r.top).toFixed(0)}px`);
      el.appendChild(riak);
      const hapus = () => riak.remove();
      riak.addEventListener("animationend", hapus, { once: true });
      window.setTimeout(hapus, 760);
    };
    const resetTilt = (el) => {
      if (!el) return;
      el.style.removeProperty("--rx-tilt");
      el.style.removeProperty("--ry-tilt");
      el.style.removeProperty("--ty-tilt");
    };
    let tunggu = 0; let tujuan = null; let tiltAktif = null; let px = 0; let py = 0; let ditekan = null;
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || akarDokumen.classList.contains("mode-ringan")) { resetTilt(tiltAktif); tiltAktif = null; return; }
      const el = cari(e);
      const kartuTilt = e.target instanceof Element ? e.target.closest(TILT) : null;
      if (tiltAktif && tiltAktif !== kartuTilt) { resetTilt(tiltAktif); tiltAktif = null; }
      if (!el && !kartuTilt) return;
      tujuan = el; tiltAktif = kartuTilt; px = e.clientX; py = e.clientY;
      if (tunggu) return;
      tunggu = window.requestAnimationFrame(() => {
        tunggu = 0;
        if (tujuan) {
          const r = tujuan.getBoundingClientRect();
          tujuan.style.setProperty("--mx", `${(px - r.left).toFixed(0)}px`);
          tujuan.style.setProperty("--my", `${(py - r.top).toFixed(0)}px`);
        }
        if (tiltAktif && !kurangiGerak.matches && !tiltAktif.closest(".has-drop > [aria-pressed='true']")) {
          const r = tiltAktif.getBoundingClientRect();
          if (r.width && r.height) {
            const nx = jepit((px - r.left) / r.width - 0.5, -0.5, 0.5);
            const ny = jepit((py - r.top) / r.height - 0.5, -0.5, 0.5);
            tiltAktif.style.setProperty("--rx-tilt", `${(-ny * 5.5).toFixed(2)}deg`);
            tiltAktif.style.setProperty("--ry-tilt", `${(nx * 5.5).toFixed(2)}deg`);
            tiltAktif.style.setProperty("--ty-tilt", "-2px");
          }
        }
      });
    }, { passive: true });
    document.addEventListener("pointerleave", () => { resetTilt(tiltAktif); tiltAktif = null; }, true);
    document.addEventListener("pointerdown", (e) => {
      if (akarDokumen.classList.contains("mode-ringan")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const el = cari(e); if (!el) return;
      buatRiak(el, e.clientX, e.clientY);
      if (el.parentElement?.classList.contains("has-drop")) return;
      ditekan = el; el.classList.remove("is-jelly"); el.classList.add("is-pressed");
    }, { passive: true });
    const lepas = () => {
      if (!ditekan) return;
      const el = ditekan; ditekan = null; el.classList.remove("is-pressed");
      if (!kurangiGerak.matches && !(el.parentElement && el.parentElement.classList.contains("has-drop"))) { void el.offsetWidth; el.classList.add("is-jelly"); }
    };
    document.addEventListener("pointerup", lepas, { passive: true });
    document.addEventListener("pointercancel", lepas, { passive: true });
    document.addEventListener("animationend", (e) => { if (e.animationName === "jelly") e.target.classList.remove("is-jelly"); });
  }

  /* ---------- Bola pilihan: lensa kaca yang mengalir ke item terpilih (gerak seperti bola navbar) ---------- */
  const halus = (t) => { const u = jepit(t, 0, 1); return u * u * (3 - 2 * u); };
  // Solusi analitik per sub-langkah menjaga lintasan sama pada 60 dan 120 Hz.
  function majuPegas(s, tujuan, k, redam, detik) {
    const dt = Math.min(.032, Math.max(0, detik)) / 3;
    const a = redam / 2, w = Math.sqrt(k - a * a);
    const e = Math.exp(-a * dt), c = Math.cos(w * dt), b = Math.sin(w * dt) / w;
    for (let i = 0; i < 3; i++) {
      const x = s.p - tujuan, v = s.v;
      s.p = tujuan + e * (x * c + (v + a * x) * b);
      s.v = e * (v * c - (a * v + k * x) * b);
    }
  }

  function buatBolaPilihan(wadah) {
    const bola = document.createElement("span");
    bola.className = "lg-drop";
    bola.setAttribute("aria-hidden", "true");
    wadah.classList.add("has-drop");
    wadah.prepend(bola);
    const posisi = Array.from({ length: 4 }, () => ({ p: 0, v: 0 }));
    let id = 0, lalu = 0, stabil = "", elAktif = null, targetAktif = null, radiusAktif = "";
    function segarkanTarget() {
      elAktif = wadah.querySelector('[aria-pressed="true"]');
      if (!elAktif || !elAktif.offsetWidth) { targetAktif = null; return false; }
      targetAktif = [elAktif.offsetLeft, elAktif.offsetTop, elAktif.offsetWidth, elAktif.offsetHeight];
      radiusAktif = getComputedStyle(elAktif).borderRadius;
      return true;
    }
    function langkah(waktu) {
      id = 0;
      if (akarDokumen.classList.contains("mode-ringan")) { bola.classList.remove("is-moving"); return; }
      if (!elAktif || !targetAktif) {
        if (!segarkanTarget()) {
          stabil = "";
          bola.classList.remove("is-on", "is-moving");
          return;
        }
      }
      const ukur = !bola.classList.contains("is-on");
      if (ukur) {
        segarkanTarget();
        if (!targetAktif) { stabil = ""; bola.classList.remove("is-on", "is-moving"); return; }
        if (stabil !== targetAktif.join()) {
          stabil = targetAktif.join();
          id = requestAnimationFrame(langkah);
          return;
        }
      }
      const target = targetAktif;
      let jalan = false;
      posisi.forEach((s, i) => {
        majuPegas(s, target[i], 180, 26, (waktu - lalu) / 1000);
        if (ukur || kurangiGerak.matches || (Math.abs(s.p - target[i]) < .1 && Math.abs(s.v) < 1)) {
          s.p = target[i]; s.v = 0;
        } else jalan = true;
      });
      lalu = waktu;
      let [x, y, w, h] = posisi.map(s => s.p);
      const [vx, vy] = posisi.map(s => s.v);
      const regang = Math.min(14, Math.hypot(vx, vy) * .025);
      if (Math.abs(vx) >= Math.abs(vy)) {
        w += regang; if (vx < 0) x -= regang;
        h -= regang / 4; y += regang / 8;
      } else {
        h += regang; if (vy < 0) y -= regang;
        w -= regang / 4; x += regang / 8;
      }
      Object.assign(bola.style, { width: w + "px", height: h + "px", borderRadius: radiusAktif,
        transform: `translate3d(${x}px,${y}px,0)` });
      bola.classList.add("is-on");
      bola.classList.toggle("is-moving", jalan);
      if (jalan) id = requestAnimationFrame(langkah);
    }
    function mulai(segarkan) {
      if (akarDokumen.classList.contains("mode-ringan")) { bola.classList.remove("is-moving"); return; }
      if (segarkan !== false) segarkanTarget();
      if (!id) { lalu = performance.now(); id = requestAnimationFrame(langkah); }
    }
    new MutationObserver(() => mulai(true)).observe(wadah, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
    new MutationObserver(() => {
      stabil = ""; bola.classList.remove("is-on", "is-moving"); mulai(true);
    }).observe(wadah.closest(".page"), { attributes: true, attributeFilter: ["hidden"] });
    new ResizeObserver(() => mulai(true)).observe(wadah);
    mulai(true);
  }

  /* ---------- Pilihan kustom: pengganti <select> bawaan browser ---------- */
  function buatPilihanKustom(select) {
    if (!select || select._kustom) return select && select._kustom;
    const durasi = select.id === "pilih-durasi";
    const bungkus = document.createElement("div"); bungkus.className = "lg-select";
    const pemicu = document.createElement("button"); pemicu.type = "button"; pemicu.className = "lg-select-trigger";
    pemicu.setAttribute("aria-haspopup", "listbox"); pemicu.setAttribute("aria-expanded", "false");
    const nilai = document.createElement("span"); nilai.className = "lg-val";
    pemicu.append(nilai);
    if (!durasi) pemicu.insertAdjacentHTML("beforeend", `<svg class="lg-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`);
    select.parentNode.insertBefore(bungkus, select); bungkus.append(pemicu, select);
    select.classList.add("lg-native"); select.tabIndex = -1; select.setAttribute("aria-hidden", "true");

    const pop = document.createElement("div"); pop.className = durasi ? "daftar-durasi" : "lg-pop";
    const gulir = document.createElement("div"); gulir.className = "lg-gulir"; gulir.setAttribute("role", "listbox");
    const sorot = document.createElement("span"); sorot.className = "lg-hl"; sorot.setAttribute("aria-hidden", "true");
    gulir.appendChild(sorot); pop.appendChild(gulir); (durasi ? bungkus : document.body).appendChild(pop);
    const uid = `lg-${Math.random().toString(36).slice(2, 7)}`; gulir.id = `${uid}-list`; pemicu.setAttribute("aria-controls", gulir.id);
    let buka = false; let aktif = 0; let item = [];

    const perbaruiNilai = () => { const o = select.options[select.selectedIndex]; nilai.textContent = o ? o.textContent : ""; };
    const gerak = {p:0,v:0};
    let bingkai = 0, lalu = 0, tinggiDaftar = 0, lebarKapsul = 0, lebarDaftar = 0, onTutup = null;
    let asalPop = { x: 0, y: 0, w: 0, h: 44 }, tujuanPop = { x: 0, y: 0, w: 160, h: 160 };
    function resetDaftar() {
      gerak.p = 0; gerak.v = 0;
      if (durasi) {
        bungkus.style.removeProperty("--tinggi-daftar");
        bungkus.style.removeProperty("--lebar-daftar");
        bungkus.style.marginLeft = "";
        bungkus.style.borderRadius = "";
        bungkus.style.transform = "";
        bungkus.style.removeProperty("--kilau-daftar");
        bungkus.style.removeProperty("--teks-pemicu");
      } else {
        pop.style.left = ""; pop.style.top = ""; pop.style.width = ""; pop.style.height = "";
        pop.style.borderRadius = ""; pop.style.transform = ""; pop.style.opacity = "";
        pop.style.removeProperty("--kilau-daftar");
        pemicu.style.opacity = "";
      }
      pemicu.style.filter = "";
      gulir.style.filter = "";
      gulir.style.opacity = "";
      pop.hidden = true;
      cancelAnimationFrame(bingkai);
      bingkai = 0;
      const cb = onTutup; onTutup = null;
      if (cb) cb();
    }
    function gambarDaftar(waktu) {
      const target = Number(buka);
      const h = pemicu.offsetHeight;
      const k = buka ? 50 : 88;
      const redam = buka ? 9 : 14.5;
      majuPegas(gerak,target,k,redam,(waktu-lalu)/1000); lalu=waktu;
      const selesai = !h || kurangiGerak.matches || (Math.abs(gerak.p-target)<(buka ? .002 : .01) && Math.abs(gerak.v)<(buka ? .02 : .08));
      if (selesai) { gerak.p=target; gerak.v=0; }
      if (!buka && (selesai || (onTutup && gerak.p <= 0.12))) { resetDaftar(); return; }
      const g = gerak.p, u = jepit(g, 0, 1.12);
      // Fase 1 (0..0.38): kapsul -> lingkaran cair. Fase 2 (0.44..1.0): lingkaran cair -> list bar.
      const f1 = halus(u / 0.38), f2 = halus((u - 0.44) / 0.56);
      const fasePutar = jepit((u - 0.16) / 0.56, 0, 1);
      const selubung = Math.sin(Math.PI * fasePutar);
      const putar = 360 * halus(fasePutar);
      const goyang = Math.sin(u * 14) * 0.105 * selubung;
      const lebih = Math.max(0, g - 1);
      const sx = 1 + goyang + 0.04 * selubung + lebih * 0.45;
      const sy = 1 - goyang + 0.04 * selubung + lebih * 0.55;
      const transformStr = selesai ? "" : `rotate(${putar.toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      const tengah = Math.sin(Math.PI * jepit(u, 0, 1));
      const kilau = (Math.max(tengah, selubung) * 0.9).toFixed(3);
      const isi = 1 - halus(u / 0.24);

      if (durasi) {
        const lebar = u < 0.42 ? lebarKapsul + (h - lebarKapsul) * f1 : h + (lebarDaftar - h) * f2;
        const tinggi = h + (tinggiDaftar - h) * f2;
        bungkus.style.setProperty("--lebar-daftar", lebar.toFixed(2) + "px");
        bungkus.style.setProperty("--tinggi-daftar", tinggi.toFixed(2) + "px");
        bungkus.style.marginLeft = lebar > lebarKapsul ? `${((lebarKapsul - lebar) / 2).toFixed(2)}px` : "";
        bungkus.style.borderRadius = (h / 2 - 2 * f2).toFixed(2) + "px";
        bungkus.style.transform = transformStr;
        bungkus.style.setProperty("--kilau-daftar", kilau);
        bungkus.style.setProperty("--teks-pemicu", isi.toFixed(3));
      } else {
        const h0 = asalPop.h, w0 = asalPop.w, w1 = tujuanPop.w, h1 = tujuanPop.h;
        const lebar = u < 0.42 ? w0 + (h0 - w0) * f1 : h0 + (w1 - h0) * f2;
        const tinggi = h0 + (h1 - h0) * f2;
        const tGeser = halus((u - 0.15) / 0.7);
        const cx = (asalPop.x + w0 / 2) + ((tujuanPop.x + w1 / 2) - (asalPop.x + w0 / 2)) * tGeser;
        const cy = (asalPop.y + h0 / 2) + ((tujuanPop.y + h1 / 2) - (asalPop.y + h0 / 2)) * tGeser;
        pop.style.left = (cx - lebar / 2).toFixed(2) + "px";
        pop.style.top = (cy - tinggi / 2).toFixed(2) + "px";
        pop.style.width = lebar.toFixed(2) + "px";
        pop.style.height = tinggi.toFixed(2) + "px";
        pop.style.borderRadius = (14 + (h0 / 2 - 14) * f1 + (28 - h0 / 2) * f2).toFixed(2) + "px";
        pop.style.transform = transformStr;
        pop.style.opacity = selesai ? "" : halus(u / 0.16).toFixed(3);
        pop.style.setProperty("--kilau-daftar", kilau);
        pemicu.style.opacity = isi.toFixed(3);
      }

      pemicu.style.filter = isi < .98 ? `blur(${((1 - isi) * 4).toFixed(2)}px)` : "";
      gulir.style.opacity = halus((u - 0.54) / 0.36).toFixed(3);
      gulir.style.filter = f2 > 0.02 && f2 < 0.98 ? `blur(${((1 - f2) * 2.4).toFixed(2)}px)` : "";
      pop.hidden = false;
      bingkai = selesai ? 0 : requestAnimationFrame(gambarDaftar);
    }
    function gerakkanDaftar(instan) {
      if (instan) { resetDaftar(); return; }
      pop.hidden=false; pop.inert=!buka;
      if (durasi) {
        lebarKapsul = bungkus.parentNode.offsetWidth || 136;
        lebarDaftar = Math.max(lebarKapsul, window.innerWidth <= 560 ? 192 : 164);
        tinggiDaftar = gulir.offsetHeight + 2*parseFloat(getComputedStyle(pop).paddingTop);
      }
      if (!bingkai) lalu=performance.now();
      cancelAnimationFrame(bingkai); gambarDaftar(performance.now());
    }
    pop.hidden=true;
    if (durasi) {
      const isi = document.createElement("span");
      isi.className = "isi-kapsul";
      pemicu.prepend(isi);
      isi.append(document.getElementById("nama-durasi"), nilai);
      nilai.id = "nilai-durasi";
      pemicu.setAttribute("role","combobox"); pemicu.setAttribute("aria-labelledby","nama-durasi nilai-durasi");
      gulir.setAttribute("aria-label","Durasi simulasi");
    }
    function bangun() {
      item.forEach((el) => el.remove()); item = [];
      Array.from(select.options).forEach((o, i) => {
        const el = document.createElement("div"); el.className = "lg-opt"; el.id = `${uid}-${i}`; el.setAttribute("role", "option");
        el.setAttribute("aria-selected", String(i === select.selectedIndex));
        const t = document.createElement("span"); t.textContent = o.textContent; el.appendChild(t); el.insertAdjacentHTML("beforeend", SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 15));
        el.addEventListener("pointermove", () => { if (aktif !== i) setAktif(i, false); });
        el.addEventListener("click", () => pilih(i));
        gulir.appendChild(el); item.push(el);
      });
    }
    function setAktif(i, gulirKe) {
      aktif = Math.max(0, Math.min(item.length - 1, i)); const el = item[aktif]; if (!el) return;
      sorot.style.height = `${el.offsetHeight}px`; sorot.style.transform = `translateY(${el.offsetTop}px)`; sorot.classList.add("is-on");
      pemicu.setAttribute("aria-activedescendant", el.id);
      if (gulirKe) { const atas = el.offsetTop - 6; const bawah = el.offsetTop + el.offsetHeight + 6; if (atas < gulir.scrollTop) gulir.scrollTop = atas; else if (bawah > gulir.scrollTop + gulir.clientHeight) gulir.scrollTop = bawah - gulir.clientHeight; }
    }
    function letak() {
      const r = pemicu.getBoundingClientRect();
      const bawahRuang = window.innerHeight - r.bottom - 14; const atasRuang = r.top - 14;
      const naik = bawahRuang < 190 && atasRuang > bawahRuang; const ruang = Math.max(120, Math.min(280, naik ? atasRuang : bawahRuang));
      pop.hidden = false; pop.style.width = "max-content"; pop.style.height = ""; gulir.style.maxHeight = `${ruang}px`;
      const maksLebar = Math.max(160, window.innerWidth - 24);
      const lebar = Math.min(maksLebar, Math.max(r.width, 160, Math.ceil(pop.getBoundingClientRect().width)));
      pop.style.width = `${lebar}px`;
      const tinggi = Math.min(gulir.scrollHeight, ruang) + 16;
      const x1 = Math.max(12, Math.min(window.innerWidth - lebar - 12, r.left));
      const y1 = naik ? Math.max(12, r.bottom - tinggi) : Math.min(window.innerHeight - tinggi - 12, r.top);
      asalPop = { x: r.left, y: r.top, w: r.width, h: r.height };
      tujuanPop = { x: x1, y: y1, w: lebar, h: tinggi };
    }
    function bukaDaftar() {
      if (buka) return; onTutup = null; bangun(); aktif = Math.max(0, select.selectedIndex); if (!durasi) letak();
      buka = true; pemicu.setAttribute("aria-expanded", "true"); gerakkanDaftar();
      const el = item[aktif]; if (el) gulir.scrollTop = el.offsetTop - gulir.clientHeight / 2 + el.offsetHeight / 2;
      if (durasi && el) gulir.scrollTop = (aktif - Math.floor(gulir.clientHeight / el.offsetHeight / 2))*el.offsetHeight;
      const pertama = Math.max(0, item.findIndex(baris => baris.offsetTop + baris.offsetHeight > gulir.scrollTop));
      const awalJeda = 420;
      const langkahJeda = 55;
      item.forEach((baris, i) => baris.style.setProperty("--jeda", (awalJeda + langkahJeda * Math.max(0, i - pertama))+"ms"));
      void gulir.offsetHeight; pop.classList.add("is-open");
      sorot.style.transition = "none"; setAktif(aktif, false); void sorot.offsetWidth; sorot.style.transition = "";
    }
    function tutupDaftar(fokus, instan, selesaiCb) {
      if (!buka && !instan) {
        if (selesaiCb) { if (bingkai) onTutup = selesaiCb; else selesaiCb(); }
        return;
      }
      onTutup = selesaiCb || null;
      buka = false; pemicu.setAttribute("aria-expanded", "false"); pemicu.removeAttribute("aria-activedescendant");
      pop.classList.remove("is-open"); gerakkanDaftar(instan); sorot.classList.remove("is-on"); if (fokus) pemicu.focus({ preventScroll: true });
    }
    function pilih(i) {
      if (i !== select.selectedIndex) { select.selectedIndex = i; select.dispatchEvent(new Event("change", { bubbles: true })); }
      perbaruiNilai(); tutupDaftar(true);
    }
    pemicu.addEventListener("click", () => (buka ? tutupDaftar(false) : bukaDaftar()));
    pemicu.addEventListener("keydown", (e) => {
      const k = e.key;
      if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); if (!buka) bukaDaftar(); else setAktif(aktif + (k === "ArrowDown" ? 1 : -1), true); }
      else if (k === "Home" || k === "End") { if (buka) { e.preventDefault(); setAktif(k === "Home" ? 0 : item.length - 1, true); } }
      else if (k === "Enter" || k === " ") { if (buka) { e.preventDefault(); pilih(aktif); } }
      else if (k === "Escape") { if (buka) { e.preventDefault(); e.stopPropagation(); tutupDaftar(true); } }
      else if (k === "Tab") tutupDaftar(false);
    });
    document.addEventListener("pointerdown", (e) => { if (buka && !pop.contains(e.target) && !pemicu.contains(e.target)) tutupDaftar(false); }, true);
    if (!durasi) window.addEventListener("scroll", () => tutupDaftar(false), { passive: true });
    window.addEventListener("resize", () => tutupDaftar(false), { passive: true });
    window.addEventListener("hashchange", () => tutupDaftar(false));
    select.addEventListener("change", perbaruiNilai);
    perbaruiNilai();
    select._kustom = {
      terbuka: () => buka || bingkai !== 0 || gerak.p > 0.01,
      tutup: (instan, cb) => tutupDaftar(false, instan, cb),
      segarkan: () => { perbaruiNilai(); if (buka) { bangun(); setAktif(aktif, false); } }
    };
    return select._kustom;
  }

  function haluskanKontur(L) {
    const n = L.length, f = q => q[0].toFixed(2) + ',' + q[1].toFixed(2), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = 'M' + f(mid(L[n - 1], L[0]));
    for (let i = 0; i < n; i++) d += 'Q' + f(L[i]) + ' ' + f(mid(L[i], L[(i + 1) % n]));
    return d + 'Z';
  }

  function geometriCair(kartu, tujuan, datar, jarak, posisi, laju) {
    const g = jepit(posisi, 0, 1), s = halus(g);
    const ujung = datar ? kartu.x + kartu.w : kartu.y + kartu.h;
    const awal = ujung - 10, akhir = datar ? tujuan.x + tujuan.w : tujuan.y + tujuan.h;
    const lewat = Math.max(0, posisi - 1) * (akhir - awal);
    const depan = awal + (akhir - awal) * (1 - (1 - g) ** 2) + lewat + Math.min(6, Math.max(0, laju)) * 3 * Math.sin(Math.PI * g);
    const asal = awal - tujuan.h, sasaran = datar ? tujuan.x : tujuan.y;
    const belakang = asal + (sasaran - asal) * halus(g / .95) + lewat;
    const K = 32 * halus(g / .12) * (1 - halus((belakang - ujung + 10) / (jarak + 10))) * (1 - halus((g - .95) / .05));
    const tengah = (a, b) => a + (b - a) * s;
    const w = datar ? depan - belakang : tengah(tujuan.h, tujuan.w);
    const h = datar ? tujuan.h : depan - belakang;
    return { x: datar ? belakang : tengah(kartu.x + kartu.w / 2, tujuan.x + tujuan.w / 2) - w / 2,
      y: datar ? tengah(kartu.y + kartu.h / 2, tujuan.y + tujuan.h / 2) - h / 2 : belakang,
      w, h, r: tengah(tujuan.h / 2, tujuan.r), K };
  }

  function jarakKotak(x, y, b) {
    const r = Math.min(b.r, b.w / 2, b.h / 2);
    const dx = Math.abs(x - b.x - b.w / 2) - b.w / 2 + r;
    const dy = Math.abs(y - b.y - b.h / 2) - b.h / 2 + r;
    return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - r;
  }

  function kotakBulat({x,y,w,h,r}) {
    const busur = `a${r} ${r} 0 0 1 `;
    return `M${x+r} ${y}h${w-2*r}${busur}${r} ${r}v${h-2*r}${busur}${-r} ${r}h${2*r-w}${busur}${-r} ${-r}v${2*r-h}${busur}${r} ${-r}Z`;
  }

  function konturCair(a, b, datar) {
    if (b.K === 0) {
      if (b.x >= a.x && b.y >= a.y && b.x+b.w <= a.x+a.w && b.y+b.h <= a.y+a.h)
        return kotakBulat(a);
      if (b.x >= a.x+a.w || b.y >= a.y+a.h) return kotakBulat(a)+kotakBulat(b);
    }
    function medan(p, q) {
      const x = datar ? p : q, y = datar ? q : p;
      const u = jarakKotak(x, y, a), v = jarakKotak(x, y, b);
      const beda = Math.max(0, b.K - Math.abs(u - v));
      return Math.min(u, v) - (b.K > .001 ? beda * beda / (4 * b.K) : 0);
    }
    const [sumbu, panjang, silang, lebar] = datar ? ["x","w","y","h"] : ["y","h","x","w"];
    const min = Math.min(a[silang], b[silang]) - 10, max = Math.max(a[silang]+a[lebar], b[silang]+b[lebar]) + 10;
    const awal = Math.min(a[sumbu], b[sumbu]) - 10, akhir = Math.max(a[sumbu]+a[panjang], b[sumbu]+b[panjang]) + 10;
    const ca = a[silang]+a[lebar]/2, cb = b[silang]+b[lebar]/2;
    let atas = [], bawah = [], hasil = "";
    for (let p = awal; p <= akhir; p += 2.5) {
      const pusat = [ca, cb, (ca+cb)/2].filter(q => medan(p,q) <= 0);
      if (!pusat.length) {
        if (atas.length) hasil += haluskanKontur(atas.concat(bawah.reverse()));
        atas = []; bawah = []; continue;
      }
      function tepi(dalam, luar) {
        for (let i=0; i<9; i++) {
          const q = (dalam+luar)/2;
          if (medan(p,q)<=0) dalam=q; else luar=q;
        }
        return datar ? [p,dalam] : [dalam,p];
      }
      atas.push(tepi(Math.min(...pusat), min));
      bawah.push(tepi(Math.max(...pusat), max));
    }
    return hasil;
  }

  function siapkanDurasi() {
    const slot = document.querySelector(".duration-slot"), picker = slot.querySelector(".duration-picker");
    let pemicu = null;
    const wadah = slot.parentNode, kartu = wadah.querySelector('[data-mode="simulasi"]');
    const mobil = matchMedia("(max-width: 560px)");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class","cair-durasi"); svg.setAttribute("aria-hidden","true");
    svg.innerHTML = '<defs><linearGradient id="isi-cair" gradientUnits="userSpaceOnUse"><stop class="awal-kaca"/><stop offset="1" class="akhir-kaca"/></linearGradient></defs><path fill="url(#isi-cair)" stroke="var(--edge)"/>';
    wadah.prepend(svg);
    const gradien = svg.querySelector("linearGradient"), bidang = svg.querySelector("path");
    const gradienTetes = gradien.cloneNode(true);
    gradienTetes.id = "isi-tetes";
    gradien.after(gradienTetes);
    const tetes = bidang.cloneNode();
    tetes.setAttribute("fill","url(#isi-tetes)"); bidang.after(tetes);
    // Bayangan tanpa filter untuk layar sentuh: filter SVG yang berubah tiap bingkai terlalu mahal di HP.
    const bayang = [bidang.cloneNode(), tetes.cloneNode()];
    bayang.forEach((p) => { p.removeAttribute("fill"); p.removeAttribute("stroke"); p.setAttribute("class","bayang"); svg.insertBefore(p, bidang); });
    function arahGradien(el, kotak) {
      const dx=Math.sin(155*Math.PI/180), dy=-Math.cos(155*Math.PI/180);
      const l=(kotak.w*dx+kotak.h*dy)/2, x=kotak.x+kotak.w/2, y=kotak.y+kotak.h/2;
      Object.entries({x1:x-dx*l,y1:y-dy*l,x2:x+dx*l,y2:y+dy*l})
        .forEach(([k,v])=>el.setAttribute(k,v));
    }
    const s = {p:0,v:0};
    let target = 0, id = 0, lalu = 0, jarak = 0, rKartu = 0, rPemicu = 0;
    // Dibaca sekali per animasi: getComputedStyle di tiap bingkai memaksa hitung ulang tata letak.
    function bacaGaya() {
      if (!pemicu) pemicu = picker.querySelector("button");
      jarak = parseFloat(getComputedStyle(slot).getPropertyValue("--jarak-durasi"));
      rKartu = parseFloat(getComputedStyle(kartu).borderRadius);
      rPemicu = parseFloat(getComputedStyle(pemicu).borderRadius);
    }
    slot.inert = true;
    function langkah(waktu) {
      id = 0;
      majuPegas(s,target,120,target ? 16 : 20,(waktu-lalu)/1000); lalu = waktu;
      const selesai = kurangiGerak.matches || !kartu.offsetWidth || (Math.abs(s.p-target)<.002 && Math.abs(s.v)<.03);
      if (selesai) { s.p = target; s.v = 0; }
      const g = jepit(s.p,0,1), datar = !mobil.matches;
      slot.style.width = datar ? picker.offsetWidth*g+"px" : "";
      slot.style.marginLeft = datar ? jarak*g+"px" : "";
      slot.style.marginTop = datar ? "" : jarak*g+"px";
      slot.style.height = datar ? "" : picker.offsetHeight*g+"px";
      svg.style.visibility = g === 0 ? "hidden" : "";
      wadah.classList.toggle("memisah", !selesai && g > 0);
      if (selesai) {
        slot.removeAttribute("style"); akarDokumen.classList.remove("sedang-durasi");
        return;
      }
      const a = {x:kartu.offsetLeft+kartu.parentNode.offsetLeft,y:kartu.offsetTop+kartu.parentNode.offsetTop,
        w:kartu.offsetWidth,h:kartu.offsetHeight,r:rKartu};
      const tujuan = {x:datar ? wadah.clientWidth-pemicu.offsetWidth : slot.offsetLeft,
        y:(datar ? slot.offsetTop+picker.offsetTop : kartu.parentNode.offsetTop+kartu.parentNode.offsetHeight+jarak)+pemicu.parentNode.offsetTop,
        w:pemicu.offsetWidth,h:pemicu.offsetHeight,r:rPemicu};
      const b = geometriCair(a,tujuan,datar,jarak,s.p,s.v);
      const terpisah = b.K === 0 && (b.x >= a.x+a.w || b.y >= a.y+a.h);
      const dBidang = terpisah ? kotakBulat(a) : konturCair(a,b,datar), dTetes = terpisah ? kotakBulat(b) : "";
      bidang.setAttribute("d",dBidang); bayang[0].setAttribute("d",dBidang);
      tetes.setAttribute("d",dTetes); bayang[1].setAttribute("d",dTetes);
      arahGradien(gradien,a); arahGradien(gradienTetes,b);
      const xPemicu = slot.offsetLeft + picker.offsetLeft + pemicu.parentNode.offsetLeft;
      const yPemicu = slot.offsetTop + picker.offsetTop + pemicu.parentNode.offsetTop;
      pemicu.style.setProperty("--ikut-x", b.x+b.w/2-xPemicu-tujuan.w/2+"px");
      pemicu.style.setProperty("--ikut-y", b.y+b.h/2-yPemicu-tujuan.h/2+"px");
      pemicu.style.setProperty("--isi-durasi",halus((g-.6)/.3));
      svg.style.setProperty("--kilau", Math.sin(Math.PI*g)*.3);
      id=requestAnimationFrame(langkah);
    }
    function jalankanGabung(buka) {
      slot.classList.toggle("is-open", buka);
      if (!id) { s.v = buka ? 1.5 : -1; lalu = performance.now(); }
      else cancelAnimationFrame(id);
      bacaGaya(); akarDokumen.classList.add("sedang-durasi"); langkah(performance.now());
    }
    return function atur(buka) {
      const t = Number(buka);
      if (t === target && (id || slot.classList.contains("is-open") === buka)) return;
      target = t; slot.inert = !buka;
      const kustom = picker.querySelector("select")._kustom;
      if (!buka && kustom && kustom.terbuka()) {
        kustom.tutup(false, () => { if (target === 0) jalankanGabung(false); });
        return;
      }
      jalankanGabung(buka);
    };
  }
  const aturDurasi = siapkanDurasi();
  function tampilkanDurasi(buka) {
    if (!document.getElementById("slot-durasi")) return;
    aturDurasi(buka);
  }

  const navCair = buatNavCair();
  siapkanTemaKecerahan();
  siapkanKacaTombol();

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
        notif.tampil("Cadangan berhasil diekspor.", "ok");
      } catch (galat) { notif.tampil(galat.message, "galat"); }
    });
    document.getElementById("buka-impor").addEventListener("click", () => inputBerkas.click());
    inputBerkas.addEventListener("change", async () => {
      const berkas = inputBerkas.files && inputBerkas.files[0];
      if (!berkas) return;
      try {
        const cadangan = JSON.parse(await berkas.text());
        const hasil = penyimpanan.imporCadangan(cadangan);
        notif.tampil(`Impor selesai: ${hasil.sesi_diimpor} sesi ditambahkan, ${hasil.sesi_dilewati} dilewati.`, hasil.sesi_diimpor > 0 ? "ok" : "info");
        pilihan.sesiBerjalan = penyimpanan.bacaSesi().find((sesi) => sesi.waktu_selesai == null) || null;
        perbaruiBannerSesi();
        mulaiPenghitung();
      } catch (galat) {
        notif.tampil(galat instanceof SyntaxError ? "Berkas cadangan tidak valid." : galat.message, "galat");
      }
      inputBerkas.value = "";
    });
    document.getElementById("hapus-riwayat").addEventListener("click", async () => {
      const siap = await notif.konfirmasi({ judul: "Hapus semua riwayat?", pesan: "Semua sesi dan jawaban akan dihapus dari perangkat ini. Tindakan ini tidak dapat dibatalkan.", ya: "Hapus", batal: "Batal", bahaya: true });
      if (!siap) return;
      try {
        penyimpanan.hapusSemuaRiwayat();
        pilihan.sesiBerjalan = null;
        if (timerInterval !== null) { window.clearInterval(timerInterval); timerInterval = null; }
        perbaruiBannerSesi();
        notif.tampil("Riwayat dan jawaban telah dihapus.", "ok");
      } catch (galat) { notif.tampil(galat.message, "galat"); }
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
    const semua = kumpulkanSoal(cakupan, kodeMk);
    const target = batasJumlah ? Math.min(batasJumlah, semua.length) : semua.length;
    if (cakupan === "satu_mk") return acak(semua).slice(0, target);
    if (!batasJumlah) return acak(semua);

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
    const tersedia = pilihan.cakupan ? kumpulkanSoal(pilihan.cakupan, pilihan.kodeMk).length : 0;
    const jumlah = pilihan.ujiCepat ? Math.min(5, tersedia) : tersedia;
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
    buatPilihanKustom(durasi);
    durasi.addEventListener("change", () => {
      pilihan.durasi = Number(durasi.value); tampilkanJumlahSesi();
    });
    document.querySelectorAll("[data-mode]").forEach((tombol) => {
      tombol.addEventListener("click", () => {
        if (pilihan.ujiCepat) return;
        pilihan.mode = tombol.dataset.mode;
        document.querySelectorAll("[data-mode]").forEach((item) => item.setAttribute("aria-pressed", String(item === tombol)));
        tampilkanDurasi(pilihan.mode === "simulasi");
        tampilkanJumlahSesi();
      });
    });
    tombolMulai.addEventListener("click", () => {
      if (!pilihan.cakupan || !pilihan.mode || pilihan.sesiBerjalan) return;
      const soal = pilihUrutanSoal(pilihan.cakupan, pilihan.kodeMk, pilihan.ujiCepat ? 5 : null);
      if (soal.length === 0) { lapor(pesan, "Belum ada soal tersedia untuk pilihan ini."); return; }
      const waktuMulai = Date.now();
      const idSesi = `sesi-${waktuMulai}-${Math.random().toString(36).slice(2, 8)}`;
      const simulasi = pilihan.mode === "simulasi";
      const sesi = {
        id: idSesi,
        mode: pilihan.mode,
        cakupan: pilihan.cakupan,
        kode_mk: pilihan.cakupan === "satu_mk" ? pilihan.kodeMk : "",
        urutan_soal: soal.map((item) => item.id),
        versi_bank: VERSI_BANK_AKTIF,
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
      } catch (galat) { lapor(pesan, galat.message); }
    });
    tombolLanjutkan.addEventListener("click", () => { window.location.hash = "#sesi"; });
    try {
      pilihan.sesiBerjalan = penyimpanan.bacaSesi().find((sesi) => sesi.waktu_selesai == null) || null;
    } catch (galat) { lapor(pesan, galat.message); }
    perbaruiBannerSesi();
    mulaiPenghitung();
  }

  function simpanProgresAktif(jawaban) {
    try { penyimpanan.simpanProgres(pilihan.sesiBerjalan, jawaban); return true; }
    catch (galat) {
      lapor(document.getElementById("pesan-jawaban"), galat.message);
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
        catch (galat) { lapor(document.getElementById("pesan-jawaban"), galat.message); }
        tampilkanSesi();
        animasiKartuSoal();
      });
      peta.appendChild(tombol);
    });
    const meta = document.querySelector(".session-meta");
    if (meta) {
      let bar = meta.querySelector(".session-progress-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.className = "session-progress-bar"; bar.setAttribute("aria-hidden", "true");
        const isiBar = document.createElement("span"); isiBar.className = "session-progress-fill";
        bar.appendChild(isiBar);
        const progresEl = document.getElementById("progres-sesi");
        if (progresEl) progresEl.after(bar); else meta.prepend(bar);
      }
      const terjawab = sesi.urutan_soal.filter((idSoal) => {
        const j = jawabanSemua.find((item) => item.id_soal === idSoal);
        return j && j.pilihan !== null;
      }).length;
      const persen = sesi.urutan_soal.length ? (terjawab / sesi.urutan_soal.length) * 100 : 0;
      bar.style.setProperty("--progres", `${persen.toFixed(1)}%`);
    }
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
    const soal = bankUntukSesi(sesi).find((item) => item.id === sesi.urutan_soal[sesi.posisi_aktif]);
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
      if (jawaban.sudah_diperiksa) {
        if (indeks === soal.indeks_kunci) label.classList.add("is-correct");
        else if (jawaban.pilihan === indeks) label.classList.add("is-wrong");
      }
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
      if (jawaban.pilihan === null) { pesan.textContent = "Pilih jawaban terlebih dahulu."; notif.tampil("Pilih jawaban terlebih dahulu.", "info"); return; }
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

  function animasiKartuSoal() {
    if (kurangiGerak.matches) return;
    const kartu = document.querySelector(".question-card");
    if (!kartu) return;
    kartu.classList.remove("is-soal-masuk");
    void kartu.offsetWidth;
    kartu.classList.add("is-soal-masuk");
  }

  function pindahSoal(perubahan) {
    const sesi = pilihan.sesiBerjalan;
    const berikut = sesi.posisi_aktif + perubahan;
    if (berikut < 0 || berikut >= sesi.urutan_soal.length) return;
    sesi.posisi_aktif = berikut;
    try {
      penyimpanan.simpanSesi(penyimpanan.bacaSesi().map((item) => item.id === sesi.id ? sesi : item));
      tampilkanSesi();
      animasiKartuSoal();
    } catch (galat) { lapor(document.getElementById("pesan-jawaban"), galat.message); }
  }

  async function kumpulkanSesi() {
    const sesi = pilihan.sesiBerjalan;
    const jawaban = penyimpanan.bacaJawaban(sesi.id);
    const jumlahKosong = sesi.urutan_soal.filter((idSoal) => {
      const item = jawaban.find((baris) => baris.id_soal === idSoal);
      return !item || item.pilihan === null;
    }).length;
    const siap = await notif.konfirmasi({
      judul: "Kumpulkan sesi sekarang?",
      pesan: jumlahKosong > 0 ? `${jumlahKosong} dari ${sesi.urutan_soal.length} soal masih kosong.` : "Semua soal sudah terjawab.",
      ya: "Kumpulkan", batal: "Lanjut mengerjakan"
    });
    if (!siap || pilihan.sesiBerjalan !== sesi) return;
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
      const soal = bankUntukSesi(sesi).find((item) => item.id === idSoal);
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
    } catch (galat) { lapor(document.getElementById("pesan-jawaban"), galat.message); }
  }

  function perbaruiPenghitung() {
    const sesi = pilihan.sesiBerjalan;
    const timer = document.getElementById("waktu-tersisa");
    if (!sesi || sesi.mode !== "simulasi" || !sesi.batas_akhir) return;
    const sisa = sesi.batas_akhir - Date.now();
    if (sisa <= 0) { notif.tampil("Waktu habis. Sesi dikumpulkan otomatis.", "info"); selesaikanSesi(sesi, sesi.batas_akhir); return; }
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
    tampilkanDurasi(false);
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
      const soal = bankUntukSesi(sesi).find((item) => item.id === idSoal);
      const jawaban = jawabanSesi.find((item) => item.id_soal === idSoal);
      const kosong = !jawaban || jawaban.pilihan === null;
      const benar = !kosong && soal && jawaban.pilihan === soal.indeks_kunci;
      return { soal, jawaban, indeks, status: kosong ? "kosong" : benar ? "benar" : "salah" };
    }).filter((entri) => entri.soal);
    const hasil = entri.reduce((jumlah, item) => { jumlah[item.status] += 1; return jumlah; }, { benar: 0, salah: 0, kosong: 0 });
    const mkUtama = window.MATA_KULIAH.find((item) => item.kode_mk === sesi.kode_mk);
    document.getElementById("judul-laporan").textContent = mkUtama ? mkUtama.nama : "Paket Campuran";
    document.getElementById("deskripsi-laporan").textContent = `${sesi.mode === "latihan" ? "Latihan mandiri" : "Simulasi ujian"} · ${new Date(sesi.waktu_mulai).toLocaleString("id-ID")}`;
    const nilaiAkhir = entri.length ? Math.round(100 * hasil.benar / entri.length) : 0;
    const nilaiEl = document.getElementById("nilai-laporan");
    const kartuSkor = nilaiEl ? nilaiEl.closest(".score-main") : null;
    if (nilaiEl) {
      if (kurangiGerak.matches || nilaiAkhir === 0) {
        nilaiEl.textContent = String(nilaiAkhir);
      } else {
        const mulai = performance.now();
        const durasi = 820;
        if (kartuSkor) kartuSkor.classList.remove("is-skor-selesai");
        const hitung = (waktu) => {
          const t = jepit((waktu - mulai) / durasi, 0, 1);
          const e = 1 - (1 - t) ** 3;
          nilaiEl.textContent = String(Math.round(nilaiAkhir * e));
          if (t < 1) window.requestAnimationFrame(hitung);
          else if (kartuSkor) { kartuSkor.classList.remove("is-skor-selesai"); void kartuSkor.offsetWidth; kartuSkor.classList.add("is-skor-selesai"); }
        };
        window.requestAnimationFrame(hitung);
      }
    }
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
    let idRenderRiwayat = 0;
    let nomorRenderRiwayat = 0;
    function pasangRiwayat(sesiTampil, pakaiAnimasi) {
      daftarWadah.replaceChildren();
      kosong.classList.remove("is-cair-keluar", "is-cair-masuk");
      kosong.hidden = sesiTampil.length > 0;
      if (sesiTampil.length === 0) {
        if (pakaiAnimasi && !kurangiGerak.matches) {
          void kosong.offsetWidth;
          kosong.classList.add("is-cair-masuk");
        }
        return;
      }
      sesiTampil.forEach((sesi, indeks) => {
        const mataKuliah = window.MATA_KULIAH.find((item) => item.kode_mk === sesi.kode_mk);
        const nama = mataKuliah ? mataKuliah.nama : "Paket Campuran";
        const berjalan = sesi.waktu_selesai == null;
        const kartu = document.createElement("article"); kartu.className = "history-card";
        if (pakaiAnimasi && !kurangiGerak.matches) {
          kartu.style.setProperty("--urut", String(Math.min(indeks, 8)));
          kartu.classList.add("is-cair-masuk");
        }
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
        const lencana = document.createElement("span");
        lencana.className = `history-score-badge${berjalan ? " is-running" : ""}`;
        lencana.textContent = berjalan ? "Berjalan" : `Skor ${sesi.skor ?? 0}`;
        const tombol = document.createElement("button"); tombol.type = "button"; tombol.className = berjalan ? "button button-primary" : "button";
        tombol.textContent = berjalan ? "Lanjutkan" : "Lihat Laporan";
        tombol.addEventListener("click", () => {
          if (berjalan) {
            pilihan.sesiBerjalan = sesi;
            mulaiPenghitung();
            window.location.hash = "#sesi";
          } else window.location.hash = `#laporan/${encodeURIComponent(sesi.id)}`;
        });
        aksi.append(lencana, tombol); kartu.append(isi, aksi); daftarWadah.appendChild(kartu);
      });
    }
    function gambarRiwayat(pakaiAnimasi) {
      window.clearTimeout(idRenderRiwayat);
      const nomor = ++nomorRenderRiwayat;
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

      const elemenLama = [...daftarWadah.children, ...(kosong.hidden ? [] : [kosong])];
      if (pakaiAnimasi && !kurangiGerak.matches && elemenLama.length > 0) {
        elemenLama.forEach((el, i) => {
          el.classList.remove("is-cair-masuk", "is-cair-keluar");
          el.style.setProperty("--urut", String(Math.min(i, 4)));
        });
        void daftarWadah.offsetWidth;
        elemenLama.forEach((el) => el.classList.add("is-cair-keluar"));
        const tunggu = 380 + Math.min(elemenLama.length - 1, 3) * 40;
        idRenderRiwayat = window.setTimeout(() => {
          if (nomor !== nomorRenderRiwayat) return;
          pasangRiwayat(sesiTampil, true);
        }, tunggu);
      } else {
        pasangRiwayat(sesiTampil, Boolean(pakaiAnimasi));
      }
    }
    const perbaruiRiwayat = () => gambarRiwayat(true);
    cari.oninput = perbaruiRiwayat; mode.onchange = perbaruiRiwayat; mk.onchange = perbaruiRiwayat; urut.onchange = perbaruiRiwayat;
    gambarRiwayat(false);
  }

  function namaHalaman(hash) {
    const nama = (hash || "").replace(/^#\/?/, "").split("/")[0];
    return Object.hasOwn(halaman, nama) ? nama : "beranda";
  }

  function tampilkanHalaman() {
    aturModeUjiCepat();
    const aktif = namaHalaman(window.location.hash);
    const tabAktif = aktif === "riwayat" || aktif === "laporan" ? "riwayat" : "beranda";
    navCair.sinkron(tabAktif);
    tautanNavigasi.forEach((tautan) => {
      if (tautan.dataset.nav === tabAktif) tautan.setAttribute("aria-current", "page");
      else tautan.removeAttribute("aria-current");
    });
    if (routeTimer !== null) { window.clearTimeout(routeTimer); routeTimer = null; }
    const nomor = ++nomorTransisi;
    const halamanLama = halaman[halamanAktif];
    const berpindah = Boolean(halamanLama && !halamanLama.hidden && aktif !== halamanAktif);
    function bukaHalaman() {
      if (nomor !== nomorTransisi) return;
      // Isi dibangun selagi halaman masih tersembunyi supaya animasi masuk tidak berebut dengan kerja DOM.
      if (aktif === "sesi") tampilkanSesi();
      if (aktif === "laporan") tampilkanLaporan();
      if (aktif === "riwayat") tampilkanRiwayat();
      Object.entries(halaman).forEach(([nama, elemen]) => {
        elemen.hidden = nama !== aktif;
        elemen.classList.remove("is-leaving");
        if (nama !== aktif) elemen.classList.remove("is-active");
      });
      const tujuan = halaman[aktif];
      tujuan.classList.remove("is-active");
      window.requestAnimationFrame(() => tujuan.classList.add("is-active"));
      if (halamanAktif && halamanAktif !== aktif) window.scrollTo(0, 0);
      halamanAktif = aktif;
      routeTimer = null;
    }
    if (berpindah) {
      // Blur panel dimatikan selama transisi (mahal dirasterisasi ulang tiap bingkai), lalu dinyalakan lagi.
      akarDokumen.classList.add("sedang-pindah");
      window.clearTimeout(idPindah);
      idPindah = window.setTimeout(() => akarDokumen.classList.remove("sedang-pindah"), 520);
      halamanLama.classList.remove("is-active");
      halamanLama.classList.add("is-leaving");
      routeTimer = window.setTimeout(bukaHalaman, 120);
    } else bukaHalaman();
  }

  window.addEventListener("hashchange", () => {
    akarDokumen.classList.remove("nav-ciut", "header-ringkas");
    tampilkanHalaman();
  });

  let idGulir = 0; let gulirLalu = window.scrollY; let rafGulir = 0;
  window.addEventListener("scroll", () => {
    if (!idGulir) akarDokumen.classList.add("sedang-gulir");
    window.clearTimeout(idGulir);
    idGulir = window.setTimeout(() => { idGulir = 0; akarDokumen.classList.remove("sedang-gulir"); }, 160);
    if (rafGulir) return;
    rafGulir = window.requestAnimationFrame(() => {
      rafGulir = 0;
      const y = window.scrollY;
      akarDokumen.classList.toggle("header-ringkas", y > 36);
      if (y < 24 || y < gulirLalu - 8) akarDokumen.classList.remove("nav-ciut");
      else if (y > gulirLalu + 8) akarDokumen.classList.add("nav-ciut");
      gulirLalu = y;
      if (!kurangiGerak.matches) {
        akarDokumen.style.setProperty("--scroll-shift", `${(Math.sin(y * 0.008) * 14).toFixed(1)}px`);
      }
    });
  }, { passive: true });

  /* ---------- Rubber-band overscroll lembut di perangkat sentuh ---------- */
  function siapkanPegasGulir() {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    const utama = document.getElementById("konten-utama");
    if (!utama) return;
    let aktif = false; let awalY = 0; let geser = 0; let idBersih = 0;
    const diAtas = () => window.scrollY <= 1;
    const diBawah = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    window.addEventListener("touchstart", (e) => {
      if (kurangiGerak.matches || e.touches.length !== 1) return;
      if (e.target instanceof Element && e.target.closest(".slider, .lg-gulir, .question-map, .table-wrap")) return;
      if (diAtas() || diBawah()) {
        aktif = true; awalY = e.touches[0].clientY; geser = 0;
        window.clearTimeout(idBersih);
        utama.style.transition = "none";
      }
    }, { passive: true });
    window.addEventListener("touchmove", (e) => {
      if (!aktif || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - awalY;
      if ((diAtas() && dy > 0) || (diBawah() && dy < 0)) {
        geser = Math.tanh(dy / 220) * 34;
        utama.style.transform = `translate3d(0, ${geser.toFixed(1)}px, 0)`;
      } else if (geser !== 0) {
        geser = 0; utama.style.transform = "";
      }
    }, { passive: true });
    const lepasPegas = () => {
      if (!aktif) return;
      aktif = false;
      if (Math.abs(geser) < 0.5) { utama.style.transition = ""; utama.style.transform = ""; return; }
      utama.style.transition = "transform .55s var(--spring-ios)";
      utama.style.transform = "translate3d(0, 0, 0)";
      geser = 0;
      idBersih = window.setTimeout(() => { utama.style.transition = ""; utama.style.transform = ""; }, 580);
    };
    window.addEventListener("touchend", lepasPegas, { passive: true });
    window.addEventListener("touchcancel", lepasPegas, { passive: true });
  }

  tampilkanMataKuliah();
  renderPilihanMataKuliah();
  siapkanPembuatSesi();
  buatBolaPilihan(document.getElementById("pilihan-mata-kuliah"));
  // Kartu mode tidak memakai lensa. Kelas has-drop tetap dipasang agar kartu tidak ikut efek tekan dan jelly saat membelah.
  document.querySelector(".mode-picker").classList.add("has-drop");
  document.querySelectorAll("select").forEach(buatPilihanKustom);
  aturCadangan();
  tampilkanStatusBank();
  tampilkanHalaman();
  siapkanLogo();
  siapkanKursorKaca();
  siapkanPegasGulir();
})();

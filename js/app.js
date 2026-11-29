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
  let timerInterval = null;
  let halamanAktif = "";
  let routeTimer = null;
  let nomorTransisi = 0;
  let idPindah = null;
  /* ====================================================================
     Liquid Glass: nav bola cair, kursor kaca, slider kecerahan.
     Logika sesi, riwayat, dan laporan di bawah tidak diubah.
     ==================================================================== */
  const akarDokumen = document.documentElement;
  const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)");
  const jepit = (nilai, min, maks) => Math.max(min, Math.min(maks, nilai));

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
    const jalankan = () => { jalur.classList.remove("nav-diam"); if (!idBingkai) idBingkai = requestAnimationFrame(bingkai); };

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
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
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
      const N = 256; const kanvas = document.createElement("canvas");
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
    let ukuran = 40; let ditampilkan = 40;
    const SASARAN_HOVER = "a, button, label, summary, select, .course-card, .choice-card, .answer-option, .map-number, .nav-track, .slider, .lg-opt, .lg-toast-tutup";

    function bingkai() {
      idBingkai = 0;
      const px = cx; const py = cy;
      if (kurangiGerak.matches) { cx = mx; cy = my; } else { cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18; }
      const vx = cx - px; const vy = cy - py; const laju = Math.hypot(vx, vy);
      if (laju > 0.4) sudut = Math.atan2(vy, vx) * 180 / Math.PI;
      const regang = Math.min(0.55, laju * 0.035); const gepeng = Math.min(0.22, laju * 0.014);
      kursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${sudut}deg) scale(${1 + regang}, ${1 - gepeng})`;
      const sasaran = tekan ? 34 : hover ? 62 : 40;
      ukuran += (sasaran - ukuran) * 0.15;
      if (Math.abs(ukuran - ditampilkan) > 0.2) { ditampilkan = ukuran; geser.setAttribute("scale", ukuran.toFixed(1)); }
      if (laju > 0.05 || Math.abs(mx - cx) > 0.3 || Math.abs(my - cy) > 0.3 || Math.abs(sasaran - ukuran) > 0.3) idBingkai = requestAnimationFrame(bingkai);
    }
    const jalankan = () => { if (!idBingkai) idBingkai = requestAnimationFrame(bingkai); };

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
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

    // [gelap, terang]
    const P = {
      bg1: [[20,16,36,1], [255,224,232,1]], bg4: [[26,17,40,1], [253,240,220,1]],
      bg2: [[10,18,36,1], [212,236,255,1]], bg3: [[22,14,44,1], [226,216,255,1]],
      blob1: [[76,54,190,1], [155,130,255,1]], blob2: [[150,70,50,1], [255,176,122,1]], blob3: [[24,100,140,1], [95,216,255,1]],
      glass: [[255,255,255,.07], [255,255,255,.3]], glass2: [[255,255,255,.08], [255,255,255,.22]],
      drop: [[255,255,255,.16], [255,255,255,.28]], edge: [[255,255,255,.14], [255,255,255,.55]],
      hi: [[255,255,255,.12], [255,255,255,.7]], ring: [[255,255,255,.4], [20,20,40,.25]],
      track: [[255,255,255,.14], [40,40,70,.16]], shadow: [[0,0,0,.45], [20,20,40,.08]]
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
        const m = P[k][0].map((x, i) => lerp(x, P[k][1][i], v));
        st.setProperty(`--${k}`, /^(bg|blob)/.test(k) ? `rgb(${m[0] | 0},${m[1] | 0},${m[2] | 0})` : `rgba(${m[0] | 0},${m[1] | 0},${m[2] | 0},${m[3].toFixed(3)})`);
      }
      st.setProperty("--bo", lerp(0.5, 0.6, v).toFixed(2));
      st.setProperty("--ray", lerp(0.35, 1, v).toFixed(3));
      const gelap = lum(P.bg2[0].map((x, i) => lerp(x, P.bg2[1][i], v))) < 0.18;
      if (gelap !== gelapTerakhir) { gelapTerakhir = gelap; akarDokumen.dataset.tone = gelap ? "dark" : "light"; }
      isi.style.height = `${(v * 100).toFixed(2)}%`;
      const persen = Math.round(v * 100);
      if (persen !== persenTerakhir) {
        persenTerakhir = persen;
        slider.setAttribute("aria-valuenow", String(persen));
        slider.setAttribute("aria-valuetext", `${v > 0.7 ? "Terang" : v > 0.35 ? "Redup" : "Gelap"} ${persen}%`);
        if (meta) { const c = P.bg2[0].map((x, i) => lerp(x, P.bg2[1][i], v)); meta.setAttribute("content", `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`); }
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
      else { v = vt; ov = ovT; render(); berjalan = false; }
    }
    const jalankan = () => { if (!berjalan) { berjalan = true; requestAnimationFrame(tick); } };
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

  /* ---------- Tombol kaca: kilau mengikuti penunjuk + efek tekan/jelly ---------- */
  function siapkanKacaTombol() {
    const SASARAN = ".button, .course-card, .choice-card, .map-number, .answer-option, .lg-select-trigger";
    const cari = (e) => {
      const el = e.target instanceof Element ? e.target.closest(SASARAN) : null;
      return el && !el.disabled && !el.querySelector("input:disabled") ? el : null;
    };
    let tunggu = 0; let tujuan = null; let px = 0; let py = 0; let ditekan = null;
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const el = cari(e); if (!el) return;
      tujuan = el; px = e.clientX; py = e.clientY;
      if (tunggu) return;
      tunggu = window.requestAnimationFrame(() => {
        tunggu = 0; const r = tujuan.getBoundingClientRect();
        tujuan.style.setProperty("--mx", `${(px - r.left).toFixed(0)}px`); tujuan.style.setProperty("--my", `${(py - r.top).toFixed(0)}px`);
      });
    }, { passive: true });
    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const el = cari(e); if (!el) return;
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
  function buatBolaPilihan(wadah) {
    if (!wadah) return;
    const bola = document.createElement("span"); bola.className = "lg-drop"; bola.setAttribute("aria-hidden", "true");
    wadah.classList.add("has-drop"); wadah.prepend(bola);
    let cx = 0; let cy = 0; let W = 0; let H = 0; let tcx = 0; let tcy = 0; let tw = 0; let th = 0; let rt = 20;
    let fx = 0; let fy = 0; let fw = 0; let fh = 0; let ada = false; let id = 0; let akhir = 0;
    // offsetLeft/Top = posisi tata letak sebenarnya (tidak terpengaruh hover, tekan, atau animasi jelly pada tombol).
    function ukurTarget() {
      const el = wadah.querySelector('[aria-pressed="true"]'); if (!el || !el.offsetWidth) return false;
      tw = el.offsetWidth; th = el.offsetHeight; tcx = el.offsetLeft + tw / 2; tcy = el.offsetTop + th / 2;
      rt = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 20; return true;
    }
    function gambar(c) {
      const kiri = cx - W / 2; const atas = cy - H / 2;
      bola.style.width = `${W.toFixed(2)}px`; bola.style.height = `${H.toFixed(2)}px`;
      bola.style.transform = `translate3d(${kiri.toFixed(2)}px, ${atas.toFixed(2)}px, 0)`;
      bola.style.borderRadius = `${(rt + (Math.min(W, H) / 2 - rt) * c).toFixed(1)}px`;
      bola.style.setProperty("--ro", (1 - c).toFixed(3));
    }
    function snap() { cx = tcx; cy = tcy; W = tw; H = th; fx = cx; fy = cy; fw = W; fh = H; gambar(0); }
    function langkah(now) {
      id = 0; const dt = Math.min(0.05, (now - akhir) / 1000 || 0.016); akhir = now;
      const px = cx; const py = cy; const f = 1 - Math.exp(-dt * 6.5);
      cx += (tcx - cx) * f; cy += (tcy - cy) * f;
      const jarak = Math.max(1, Math.hypot(tcx - fx, tcy - fy)); const sisa = Math.hypot(tcx - cx, tcy - cy);
      const p = jepit(1 - sisa / jarak, 0, 1); const e = halus(p); const c = Math.pow(Math.sin(Math.PI * p), 1.2);
      const laju = Math.hypot(cx - px, cy - py) / (dt * 60);
      if (sisa < 0.3 && laju < 0.03) { snap(); return; }
      const lw = fw + (tw - fw) * e; const lh = fh + (th - fh) * e; const d = Math.min(lw, lh) * 0.9; const k = c * 0.72;
      const datar = Math.abs(tcx - fx) >= Math.abs(tcy - fy); const regang = Math.min(18, laju * 0.5) * c;
      W = lw + (d * 1.35 - lw) * k + (datar ? regang : 0); H = lh + (d - lh) * k + (datar ? 0 : regang);
      gambar(c * k / 0.72 * 0.85); id = window.requestAnimationFrame(langkah);
    }
    function sinkron(instan) {
      if (!ukurTarget()) { bola.classList.remove("is-on"); ada = false; return; }
      if (!ada || instan || kurangiGerak.matches) { snap(); ada = true; if (id) { window.cancelAnimationFrame(id); id = 0; } }
      else { fx = cx; fy = cy; fw = W; fh = H; if (!id) { akhir = performance.now(); id = window.requestAnimationFrame(langkah); } }
      bola.classList.add("is-on");
    }
    // Ukuran/posisi item berubah (mis. kartu menyempit saat durasi muncul): bola ikut, tanpa lompatan.
    function ikuti() {
      if (!ukurTarget()) return;
      if (id) return; // sedang mengalir: target baru terbaca di bingkai berikutnya
      if (!ada) { sinkron(true); return; }
      snap();
    }
    new MutationObserver(() => sinkron(false)).observe(wadah, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
    if (typeof ResizeObserver === "function") { const ro = new ResizeObserver(ikuti); ro.observe(wadah); Array.from(wadah.children).forEach((el) => { if (el !== bola) ro.observe(el); }); }
    else window.addEventListener("resize", ikuti, { passive: true });
    sinkron(true);
  }

  /* ---------- Pilihan kustom: pengganti <select> bawaan browser ---------- */
  function buatPilihanKustom(select) {
    if (!select || select._kustom) return select && select._kustom;
    const bungkus = document.createElement("div"); bungkus.className = "lg-select";
    const pemicu = document.createElement("button"); pemicu.type = "button"; pemicu.className = "lg-select-trigger";
    pemicu.setAttribute("aria-haspopup", "listbox"); pemicu.setAttribute("aria-expanded", "false");
    const nilai = document.createElement("span"); nilai.className = "lg-val";
    pemicu.append(nilai); pemicu.insertAdjacentHTML("beforeend", `<svg class="lg-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`);
    select.parentNode.insertBefore(bungkus, select); bungkus.append(pemicu, select);
    select.classList.add("lg-native"); select.tabIndex = -1; select.setAttribute("aria-hidden", "true");

    const pop = document.createElement("div"); pop.className = "lg-pop";
    const gulir = document.createElement("div"); gulir.className = "lg-gulir"; gulir.setAttribute("role", "listbox");
    const sorot = document.createElement("span"); sorot.className = "lg-hl"; sorot.setAttribute("aria-hidden", "true");
    gulir.appendChild(sorot); pop.appendChild(gulir); document.body.appendChild(pop);
    const uid = `lg-${Math.random().toString(36).slice(2, 7)}`; gulir.id = `${uid}-list`; pemicu.setAttribute("aria-controls", gulir.id);
    let buka = false; let aktif = 0; let item = [];

    const perbaruiNilai = () => { const o = select.options[select.selectedIndex]; nilai.textContent = o ? o.textContent : ""; };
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
      const r = pemicu.getBoundingClientRect(); const lebar = Math.max(r.width, 150);
      const bawahRuang = window.innerHeight - r.bottom - 14; const atasRuang = r.top - 14;
      const naik = bawahRuang < 190 && atasRuang > bawahRuang; const ruang = Math.max(120, Math.min(280, naik ? atasRuang : bawahRuang));
      gulir.style.maxHeight = `${ruang}px`; pop.style.width = `${lebar}px`;
      const tinggi = Math.min(gulir.scrollHeight, ruang);
      pop.style.left = `${Math.max(8, Math.min(window.innerWidth - lebar - 8, r.left))}px`;
      pop.style.top = `${naik ? r.top - tinggi - 8 : r.bottom + 8}px`; pop.style.setProperty("--oy", naik ? "100%" : "0%");
    }
    function bukaDaftar() {
      if (buka) return; bangun(); aktif = Math.max(0, select.selectedIndex); letak();
      buka = true; pemicu.setAttribute("aria-expanded", "true"); pop.classList.add("is-open");
      const el = item[aktif]; if (el) gulir.scrollTop = el.offsetTop - gulir.clientHeight / 2 + el.offsetHeight / 2;
      sorot.style.transition = "none"; setAktif(aktif, false); void sorot.offsetWidth; sorot.style.transition = "";
    }
    function tutupDaftar(fokus) {
      if (!buka) return; buka = false; pemicu.setAttribute("aria-expanded", "false"); pemicu.removeAttribute("aria-activedescendant");
      pop.classList.remove("is-open"); sorot.classList.remove("is-on"); if (fokus) pemicu.focus({ preventScroll: true });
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
    window.addEventListener("scroll", () => tutupDaftar(false), { passive: true });
    window.addEventListener("resize", () => tutupDaftar(false), { passive: true });
    window.addEventListener("hashchange", () => tutupDaftar(false));
    select.addEventListener("change", perbaruiNilai);
    perbaruiNilai();
    select._kustom = { segarkan: () => { perbaruiNilai(); if (buka) { bangun(); setAktif(aktif, false); } } };
    return select._kustom;
  }

  /* ---------- Durasi: tetesan cair memisah dari kartu Simulasi (jembatan metaball) ---------- */
  function siapkanDurasi() {
    const opts = document.querySelector(".builder-options"); const slot = document.getElementById("slot-durasi");
    const picker = document.getElementById("label-durasi"); const mode = document.querySelector(".mode-picker");
    if (!opts || !slot || !picker || !mode) return () => {};
    const NS = "http://www.w3.org/2000/svg"; const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "lg-bud"); svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<defs><clipPath id="lg-bud-klip"><path id="lg-bud-potong" clip-rule="evenodd"/></clipPath></defs><g class="badan"><g clip-path="url(#lg-bud-klip)"><path id="lg-bud-a"/><path id="lg-bud-b"/><path id="lg-bud-c"/></g></g>';
    opts.appendChild(svg);
    const pA = svg.querySelector("#lg-bud-a"); const pB = svg.querySelector("#lg-bud-b"); const pC = svg.querySelector("#lg-bud-c"); const potong = svg.querySelector("#lg-bud-potong");
    const mobil = window.matchMedia("(max-width: 560px)");
    let p = 0; let sasaran = 0; let id = 0; let akhir = 0; let tutupBlur = 0;
    slot.inert = true;
    const f2 = (n) => Math.round(n * 100) / 100;
    const lingkaran = (x, y, r) => `M${f2(x - r)} ${f2(y)}a${f2(r)} ${f2(r)} 0 1 0 ${f2(2 * r)} 0a${f2(r)} ${f2(r)} 0 1 0 ${f2(-2 * r)} 0Z`;
    function kotak(x, y, w, h, r0) {
      const r = Math.max(0, Math.min(r0, w / 2, h / 2));
      return `M${f2(x + r)} ${f2(y)}H${f2(x + w - r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + w)} ${f2(y + r)}V${f2(y + h - r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + w - r)} ${f2(y + h)}H${f2(x + r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x)} ${f2(y + h - r)}V${f2(y + r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + r)} ${f2(y)}Z`;
    }
    // Leher antara dua lingkaran: makin kecil k, makin tipis, lalu putus.
    function jembatan(x1, y1, r1, x2, y2, r2, k) {
      const dx = x2 - x1; const dy = y2 - y1; const d = Math.hypot(dx, dy) || 1; const ux = dx / d; const uy = dy / d; const nx = -uy; const ny = ux;
      const a = k * 1.25; const ca = Math.cos(a); const sa = Math.sin(a);
      const T = (cx, cy, r, s, g) => [cx + r * (s * ca * ux + g * sa * nx), cy + r * (s * ca * uy + g * sa * ny)];
      const a1 = T(x1, y1, r1, 1, 1); const b1 = T(x1, y1, r1, 1, -1); const a2 = T(x2, y2, r2, -1, 1); const b2 = T(x2, y2, r2, -1, -1);
      const wn = Math.min(r1, r2) * sa * 0.55; const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
      const mu = [mx + nx * wn, my + ny * wn]; const md = [mx - nx * wn, my - ny * wn]; const L = d * 0.3; const M = d * 0.2;
      const q = (v) => `${f2(v[0])} ${f2(v[1])}`; const o = (v, s) => [v[0] + ux * s, v[1] + uy * s];
      return `M${q(a1)}C${q(o(a1, L))} ${q(o(mu, -M))} ${q(mu)}C${q(o(mu, M))} ${q(o(a2, -L))} ${q(a2)}L${q(b2)}C${q(o(b2, -L))} ${q(o(md, M))} ${q(md)}C${q(o(md, -M))} ${q(o(b1, L))} ${q(b1)}Z`;
    }
    function gambar() {
      const kartu = mode.querySelector('[data-mode="simulasi"]'); if (!kartu) return;
      const o = opts.getBoundingClientRect(); const kr = kartu.getBoundingClientRect(); const mr = mode.getBoundingClientRect(); const tegak = mobil.matches;
      const kl = kr.left - o.left; const kt = kr.top - o.top; const kw = kr.width; const kh = kr.height;
      const pilih = picker.querySelector(".lg-select"); const offs = pilih ? pilih.offsetTop : 28;
      const Wf = tegak ? o.width : 172; const tl = tegak ? 0 : o.width - 172;
      const tt = tegak ? (mr.bottom - o.top) + 18 + offs : o.height - 44; const cyF = tt + 22; const ctAx = tl + 22;
      const rsMax = 26; const rs = rsMax * halus(p / 0.2) * (1 - halus((p - 0.42) / 0.22));
      const sx = tegak ? jepit(ctAx, kl + rsMax, kl + kw - rsMax) : kl + kw - 10; const sy = tegak ? kt + kh - 10 : kt + kh / 2;
      const ta = halus(p / 0.6); const pb = halus((p - 0.5) / 0.35);
      const rb = 7 + 15 * ta; const bx = sx + (ctAx - sx) * ta; const by = sy + (cyF - sy) * ta;
      const lebar = 2 * rb + (Wf - 44) * pb; const rr = rb + (14 - rb) * pb;
      pA.setAttribute("d", kotak(bx - rb, by - rb, lebar, 2 * rb, rr));
      const S = rs + rb; const dd = Math.hypot(bx - sx, by - sy); const k = jepit(1 - (dd - 0.2 * S) / (1.15 * S), 0, 1);
      pB.setAttribute("d", rs > 1 ? lingkaran(sx, sy, rs) : ""); pC.setAttribute("d", rs > 1 && k > 0.03 ? jembatan(sx, sy, rs, bx, by, rb, k) : "");
      potong.setAttribute("d", `M-400 -400H3600V3600H-400Z${kotak(kl + 1, kt + 1, kw - 2, kh - 2, 19)}`);
      const po = jepit((p - 0.84) / 0.15, 0, 1);
      picker.style.setProperty("--po", po.toFixed(3)); picker.style.visibility = po > 0.01 ? "visible" : "hidden";
      svg.style.setProperty("--bk", (1 - po).toFixed(3)); svg.style.visibility = p > 0.001 && po < 0.999 ? "visible" : "hidden";
    }
    function langkah(now) {
      id = 0; const dt = Math.min(0.05, (now - akhir) / 1000 || 0.016); akhir = now;
      const T = sasaran > p ? 0.95 : 0.8;
      p = sasaran > p ? Math.min(sasaran, p + dt / T) : Math.max(sasaran, p - dt / T);
      gambar(); if (p !== sasaran) id = window.requestAnimationFrame(langkah);
    }
    return function atur(buka) {
      sasaran = buka ? 1 : 0; slot.inert = !buka; slot.classList.toggle("is-open", buka);
      // Blur panel mahal bila tata letak berubah tiap bingkai: dimatikan sebentar selama animasi.
      akarDokumen.classList.add("sedang-durasi"); window.clearTimeout(tutupBlur); tutupBlur = window.setTimeout(() => akarDokumen.classList.remove("sedang-durasi"), 1050);
      if (kurangiGerak.matches) { p = sasaran; gambar(); return; }
      if (!id) { akhir = performance.now(); id = window.requestAnimationFrame(langkah); }
    };
  }
  const aturDurasi = siapkanDurasi();
  function tampilkanDurasi(buka) {
    const slot = document.getElementById("slot-durasi");
    if (!slot || slot.classList.contains("is-open") === buka) return;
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
      try { penyimpanan.simpanContoh(); perbaruiStatus(); notif.tampil("Data contoh disimpan.", "ok"); }
      catch (galat) { lapor(status, galat.message); }
    });
    tombolHapus.addEventListener("click", () => {
      try { penyimpanan.hapusContoh(); perbaruiStatus(); notif.tampil("Data contoh dihapus.", "info"); }
      catch (galat) { lapor(status, galat.message); }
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
      const soal = pilihUrutanSoal(pilihan.cakupan, pilihan.kodeMk, pilihan.ujiCepat ? 5 : 50);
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

  function pindahSoal(perubahan) {
    const sesi = pilihan.sesiBerjalan;
    const berikut = sesi.posisi_aktif + perubahan;
    if (berikut < 0 || berikut >= sesi.urutan_soal.length) return;
    sesi.posisi_aktif = berikut;
    try {
      penyimpanan.simpanSesi(penyimpanan.bacaSesi().map((item) => item.id === sesi.id ? sesi : item));
      tampilkanSesi();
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

  window.addEventListener("hashchange", tampilkanHalaman);

  tampilkanMataKuliah();
  renderPilihanMataKuliah();
  siapkanPembuatSesi();
  buatBolaPilihan(document.getElementById("pilihan-mata-kuliah"));
  buatBolaPilihan(document.querySelector(".mode-picker"));
  document.querySelectorAll("select").forEach(buatPilihanKustom);
  aturTombolContoh();
  aturCadangan();
  tampilkanStatusBank();
  tampilkanHalaman();
  siapkanKursorKaca();
})();
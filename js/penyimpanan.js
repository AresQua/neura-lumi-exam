/* Semua baca dan tulis data aplikasi melewati modul ini. */
(function (global) {
  "use strict";

  const KUNCI = "neura_lumi_exam_v1";
  const KUNCI_TEMA = "neura_lumi_exam_tema";
  const KUNCI_MODE_RINGAN = "neura_lumi_exam_mode_ringan";
  const VERSI_SKEMA = 1;

  function dataKosong() {
    return { versi_skema: VERSI_SKEMA, sesi: [], jawaban: [], contoh_tersimpan: false };
  }

  function bacaSemua() {
    try {
      const teks = global.localStorage.getItem(KUNCI);
      if (!teks) return dataKosong();
      const data = JSON.parse(teks);
      if (data.versi_skema !== VERSI_SKEMA || !Array.isArray(data.sesi) || !Array.isArray(data.jawaban)) {
        throw new Error("Format data penyimpanan tidak dikenali. Data lama tetap aman.");
      }
      return { ...data, contoh_tersimpan: data.contoh_tersimpan === true };
    } catch (galat) {
      if (galat instanceof SyntaxError) throw new Error("Data tersimpan tidak dapat dibaca. Jangan hapus cache sebelum membuat cadangan.");
      if (galat instanceof Error && galat.message.includes("tidak dikenali")) throw galat;
      throw new Error("Penyimpanan browser tidak tersedia atau diblokir.");
    }
  }

  function simpanSemua(data) {
    try {
      global.localStorage.setItem(KUNCI, JSON.stringify({ ...data, versi_skema: VERSI_SKEMA }));
    } catch (galat) {
      if (galat && (galat.name === "QuotaExceededError" || galat.name === "NS_ERROR_DOM_QUOTA_REACHED")) {
        throw new Error("Penyimpanan browser penuh. Ekspor cadangan lalu kosongkan sebagian data.");
      }
      throw new Error("Data tidak dapat disimpan. Pastikan penyimpanan browser diizinkan.");
    }
  }

  function bacaSesi() { return bacaSemua().sesi; }
  function simpanSesi(sesi) {
    if (!Array.isArray(sesi)) throw new Error("Daftar sesi tidak valid.");
    const data = bacaSemua(); data.sesi = sesi; simpanSemua(data);
  }
  function hapusSesi(id) {
    const data = bacaSemua();
    data.sesi = data.sesi.filter((sesi) => sesi.id !== id);
    data.jawaban = data.jawaban.filter((jawaban) => jawaban.id_sesi !== id);
    simpanSemua(data);
  }
  function bacaJawaban(idSesi) {
    const daftar = bacaSemua().jawaban;
    return idSesi ? daftar.filter((jawaban) => jawaban.id_sesi === idSesi) : daftar;
  }
  function simpanJawaban(jawaban) {
    if (!Array.isArray(jawaban)) throw new Error("Daftar jawaban tidak valid.");
    const data = bacaSemua(); data.jawaban = jawaban; simpanSemua(data);
  }
  function hapusJawaban(idSesi, idSoal) {
    const data = bacaSemua();
    data.jawaban = data.jawaban.filter((jawaban) =>
      !(jawaban.id_sesi === idSesi && (idSoal === undefined || jawaban.id_soal === idSoal))
    );
    simpanSemua(data);
  }
  function buatSesi(sesi, jawabanBaru) {
    if (!sesi || typeof sesi.id !== "string" || !Array.isArray(sesi.urutan_soal) || !Array.isArray(jawabanBaru)) {
      throw new Error("Data sesi tidak lengkap dan belum disimpan.");
    }
    const data = bacaSemua();
    if (data.sesi.some((item) => item.id === sesi.id)) throw new Error("ID sesi sudah digunakan. Silakan coba lagi.");
    data.sesi.push(sesi);
    data.jawaban.push(...jawabanBaru);
    simpanSemua(data);
  }
  function simpanProgres(sesi, jawaban) {
    if (!sesi || !sesi.id || !jawaban || jawaban.id_sesi !== sesi.id || !jawaban.id_soal) {
      throw new Error("Progres jawaban tidak lengkap dan belum disimpan.");
    }
    const data = bacaSemua();
    const indeks = data.sesi.findIndex((item) => item.id === sesi.id);
    if (indeks < 0) throw new Error("Sesi tidak ditemukan. Progres belum disimpan.");
    data.sesi[indeks] = sesi;
    const posisiJawaban = data.jawaban.findIndex((item) => item.id_sesi === sesi.id && item.id_soal === jawaban.id_soal);
    if (posisiJawaban < 0) data.jawaban.push(jawaban);
    else data.jawaban[posisiJawaban] = jawaban;
    simpanSemua(data);
  }
  function simpanContoh() {
    const data = bacaSemua(); data.contoh_tersimpan = true; simpanSemua(data);
  }
  function hapusContoh() {
    const data = bacaSemua(); data.contoh_tersimpan = false; simpanSemua(data);
  }
  function buatCadangan() {
    const data = bacaSemua();
    return {
      versi_skema: VERSI_SKEMA,
      tanggal_ekspor: new Date().toISOString(),
      daftar_sesi: data.sesi,
      daftar_jawaban: data.jawaban
    };
  }
  function cadanganValid(cadangan) {
    if (!cadangan || typeof cadangan !== "object" || cadangan.versi_skema !== VERSI_SKEMA ||
        typeof cadangan.tanggal_ekspor !== "string" || !Array.isArray(cadangan.daftar_sesi) ||
        !Array.isArray(cadangan.daftar_jawaban)) return false;
    const sesiById = new Map();
    for (const sesi of cadangan.daftar_sesi) {
      if (!sesi || typeof sesi.id !== "string" || !sesi.id || sesiById.has(sesi.id) ||
          !["latihan", "simulasi"].includes(sesi.mode) || !["satu_mk", "campuran"].includes(sesi.cakupan) ||
          typeof sesi.kode_mk !== "string" || !Array.isArray(sesi.urutan_soal) || sesi.urutan_soal.length === 0 ||
          new Set(sesi.urutan_soal).size !== sesi.urutan_soal.length ||
          !Number.isFinite(sesi.waktu_mulai) || !Number.isInteger(sesi.posisi_aktif) ||
          sesi.posisi_aktif < 0 || sesi.posisi_aktif >= sesi.urutan_soal.length ||
          !(sesi.waktu_selesai === null || Number.isFinite(sesi.waktu_selesai)) ||
          !(sesi.skor === null || (Number.isFinite(sesi.skor) && sesi.skor >= 0 && sesi.skor <= 100))) return false;
      if (sesi.mode === "latihan" && (sesi.durasi_menit !== null || sesi.batas_akhir !== null)) return false;
      if (sesi.mode === "simulasi") {
        const durasiNormal = Number.isInteger(sesi.durasi_menit) && sesi.durasi_menit >= 5 && sesi.durasi_menit <= 90 && sesi.durasi_menit % 5 === 0;
        const durasiUji = sesi.uji_cepat === true && sesi.durasi_menit === null;
        if ((!durasiNormal && !durasiUji) || !Number.isFinite(sesi.batas_akhir)) return false;
      }
      sesiById.set(sesi.id, sesi);
    }
    if (cadangan.daftar_sesi.filter((sesi) => sesi.waktu_selesai === null).length > 1) return false;
    const pasangan = new Set();
    for (const jawaban of cadangan.daftar_jawaban) {
      if (!jawaban || typeof jawaban.id_sesi !== "string" || typeof jawaban.id_soal !== "string" ||
          !sesiById.has(jawaban.id_sesi) || !sesiById.get(jawaban.id_sesi).urutan_soal.includes(jawaban.id_soal) ||
          !(jawaban.pilihan === null || (Number.isInteger(jawaban.pilihan) && jawaban.pilihan >= 0 && jawaban.pilihan <= 3)) ||
          typeof jawaban.sudah_diperiksa !== "boolean") return false;
      const kunci = `${jawaban.id_sesi}|${jawaban.id_soal}`;
      if (pasangan.has(kunci)) return false;
      pasangan.add(kunci);
    }
    return true;
  }
  function imporCadangan(cadangan) {
    if (!cadanganValid(cadangan)) throw new Error("Berkas cadangan tidak valid.");
    const data = bacaSemua();
    const idsLokal = new Set(data.sesi.map((sesi) => sesi.id));
    const adaSesiBerjalan = data.sesi.some((sesi) => sesi.waktu_selesai === null);
    let sesiDiimpor = 0;
    let sesiDilewati = 0;
    let sesiAktifDilewati = 0;
    const idsBaru = new Set();
    cadangan.daftar_sesi.forEach((sesi) => {
      if (idsLokal.has(sesi.id)) { sesiDilewati += 1; return; }
      if (sesi.waktu_selesai === null && adaSesiBerjalan) { sesiDilewati += 1; sesiAktifDilewati += 1; return; }
      data.sesi.push(sesi); idsBaru.add(sesi.id); sesiDiimpor += 1;
    });
    const pasanganLokal = new Set(data.jawaban.map((jawaban) => `${jawaban.id_sesi}|${jawaban.id_soal}`));
    cadangan.daftar_jawaban.forEach((jawaban) => {
      if (!idsBaru.has(jawaban.id_sesi)) return;
      const kunci = `${jawaban.id_sesi}|${jawaban.id_soal}`;
      if (!pasanganLokal.has(kunci)) data.jawaban.push(jawaban);
    });
    if (sesiDiimpor > 0) simpanSemua(data);
    return { sesi_diimpor: sesiDiimpor, sesi_dilewati: sesiDilewati, sesi_aktif_dilewati: sesiAktifDilewati };
  }
  function hapusSemuaRiwayat() {
    const data = bacaSemua(); data.sesi = []; data.jawaban = []; simpanSemua(data);
  }

  /* Preferensi kecerahan (0 gelap .. 1 terang). Kunci terpisah agar tidak ikut cadangan
     dan tidak terhapus saat riwayat dihapus. Gagal baca/tulis diabaikan: tema hanya kenyamanan. */
  function bacaTema() {
    try {
      const nilai = parseFloat(global.localStorage.getItem(KUNCI_TEMA));
      return Number.isFinite(nilai) ? Math.min(1, Math.max(0, nilai)) : null;
    } catch (_) { return null; }
  }
  function simpanTema(nilai) {
    try {
      if (Number.isFinite(nilai)) global.localStorage.setItem(KUNCI_TEMA, String(Math.min(1, Math.max(0, nilai))));
    } catch (_) { /* abaikan */ }
  }

  /* Preferensi grafis disimpan terpisah dan tidak masuk ke cadangan riwayat. */
  function bacaModeRingan() {
    try {
      const nilai = global.localStorage.getItem(KUNCI_MODE_RINGAN);
      return nilai === "ringan" ? true : nilai === "normal" ? false : null;
    } catch (_) { return null; }
  }
  function simpanModeRingan(aktif) {
    try { global.localStorage.setItem(KUNCI_MODE_RINGAN, aktif ? "ringan" : "normal"); }
    catch (_) { /* abaikan bila penyimpanan browser tidak tersedia */ }
  }

  global.NeuraPenyimpanan = Object.freeze({
    bacaSemua, bacaSesi, simpanSesi, hapusSesi,
    bacaJawaban, simpanJawaban, hapusJawaban, buatSesi, simpanProgres,
    simpanContoh, hapusContoh, buatCadangan, imporCadangan, hapusSemuaRiwayat,
    bacaTema, simpanTema, bacaModeRingan, simpanModeRingan
  });
})(window);

/* Semua baca dan tulis data aplikasi melewati modul ini. */
(function (global) {
  "use strict";

  const KUNCI = "neura_lumi_exam_v1";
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

  global.NeuraPenyimpanan = Object.freeze({
    bacaSemua, bacaSesi, simpanSesi, hapusSesi,
    bacaJawaban, simpanJawaban, hapusJawaban, buatSesi, simpanProgres,
    simpanContoh, hapusContoh
  });
})(window);

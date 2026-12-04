/* Memeriksa bentuk, keterkaitan, duplikasi, dan sebaran kunci bank soal. */
(function (global) {
  "use strict";
  global.PemeriksaSoal = {
    periksa(daftar) {
      const kesalahan = [];
      const peringatan = [];
      const semuaId = new Set();
      const ringkasan = [];
      const mataKuliah = global.MATA_KULIAH || [];
      const kodeDiharapkan = ["STSI4101", "STSI4102", "STSI4103", "STMA4112", "MKWN4109", "MKWN4101"];
      if (daftar.length === 0) kesalahan.push("Bank soal belum memuat data.");
      mataKuliah.forEach((mk) => {
        if (!kodeDiharapkan.includes(mk.kode_mk)) return;
        const milikMk = daftar.filter((soal) => soal.kode_mk === mk.kode_mk);
        const pertanyaan = new Set();
        const sebaran = [0, 0, 0, 0];
        milikMk.forEach((soal) => {
          if (!soal.id || semuaId.has(soal.id)) kesalahan.push(`${mk.kode_mk}: ID kosong atau duplikat.`);
          semuaId.add(soal.id);
          const teks = String(soal.pertanyaan || "").trim().toLocaleLowerCase("id");
          if (!teks || pertanyaan.has(teks)) kesalahan.push(`${mk.kode_mk}: pertanyaan kosong atau kembar.`);
          pertanyaan.add(teks);
          if (!Array.isArray(soal.opsi) || soal.opsi.length !== 4 || soal.opsi.some((opsi) => typeof opsi !== "string" || !opsi.trim())) {
            kesalahan.push(`${mk.kode_mk}: setiap soal harus memiliki empat opsi terisi.`);
          }
          if (!Number.isInteger(soal.indeks_kunci) || soal.indeks_kunci < 0 || soal.indeks_kunci > 3) {
            kesalahan.push(`${mk.kode_mk}: indeks kunci harus bernilai 0 sampai 3.`);
          } else sebaran[soal.indeks_kunci] += 1;
          if (!soal.topik || !soal.rujukan || !String(soal.rujukan).startsWith("Perkiraan:")) {
            kesalahan.push(`${mk.kode_mk}: topik atau rujukan perkiraan belum diisi.`);
          }
          if (!soal.pembahasan || !soal.pembahasan.includes(soal.topik) || !soal.pembahasan.includes(soal.rujukan)) {
            kesalahan.push(`${mk.kode_mk}: pembahasan harus memuat topik dan rujukan.`);
          }
        });
        if (milikMk.length < 50) kesalahan.push(`${mk.kode_mk}: ditemukan ${milikMk.length} soal (minimal 50 soal).`);
        const batasSebaran = Math.ceil(milikMk.length * 0.55);
        if (milikMk.length > 0 && sebaran.some((jumlah) => jumlah > batasSebaran)) {
          peringatan.push(`${mk.kode_mk}: sebaran indeks kunci terlalu timpang (${sebaran.join(", ")}).`);
        }
        ringkasan.push({ kode: mk.kode_mk, nama: mk.nama, jumlah: milikMk.length, sebaran });
      });
      daftar.forEach((soal) => {
        if (!mataKuliah.some((mk) => mk.kode_mk === soal.kode_mk)) kesalahan.push(`Kode MK tidak dikenal pada soal ${soal.id || "tanpa ID"}.`);
      });
      return { valid: kesalahan.length === 0 && peringatan.length === 0, kesalahan, peringatan, ringkasan };
    }
  };
})(window);

/* Membentuk lima variasi pertanyaan untuk setiap konsep yang dikurasi. */
(function (global) {
  "use strict";
  const pola = [
    (nama, bidang) => `Pernyataan manakah yang paling tepat menjelaskan ${nama} dalam ${bidang}?`,
    (nama, bidang) => `Definisi ${nama} yang sesuai dengan konsep ${bidang} adalah ...`,
    (nama, bidang) => `Ciri utama yang membedakan ${nama} pada ${bidang} ialah ...`,
    (nama, bidang) => `Jika diminta mengenali ${nama}, deskripsi yang tepat dalam ${bidang} adalah ...`,
    (nama, bidang) => `Pilih penjelasan yang benar mengenai ${nama} sebagai konsep ${bidang}.`
  ];

  global.buatBankSoal = function (kodeMk, bidang, konsep) {
    const soal = [];
    konsep.forEach((item, indeks) => {
      for (let variasi = 0; variasi < pola.length; variasi += 1) {
        const kunci = (indeks * pola.length + variasi) % 4;
        const pilihanKonsep = [item];
        let langkah = 1;
        while (pilihanKonsep.length < 4) {
          const calon = konsep[(indeks + langkah) % konsep.length];
          if (!pilihanKonsep.some((pilihan) => pilihan.istilah === calon.istilah)) pilihanKonsep.push(calon);
          langkah += 1;
        }
        const opc = Array(4);
        opc[kunci] = item.definisi;
        let berikut = 0;
        pilihanKonsep.slice(1).forEach((calon) => {
          while (berikut === kunci) berikut += 1;
          opc[berikut] = calon.definisi;
          berikut += 1;
        });
        const rujukan = `Perkiraan: Modul ${item.modul}, Kegiatan Belajar ${item.kb}.`;
        soal.push({
          id: `${kodeMk}-${String(indeks * pola.length + variasi + 1).padStart(3, "0")}`,
          kode_mk: kodeMk,
          topik: item.topik,
          pertanyaan: pola[variasi](item.istilah, bidang),
          opsi: opc,
          indeks_kunci: kunci,
          pembahasan: `Topik: ${item.topik}. ${item.definisi} ${rujukan}`,
          rujukan
        });
      }
    });
    return soal;
  };
})(window);

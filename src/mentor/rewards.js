// Gamification: poin dari jurnal mentor dan lencana yang diambil dengan bukti lapangan.
const POIN_AKSI = { lapor: 20, minggu: 30, hambatan: 20 };
// "syarat" berisi tugas dan hasil laporan yang membuat lencana bisa diambil.
const LENCANA = [
  {
    nama: "Kenal Pelanggan",
    cara: "Tanyakan atau amati kesulitan satu calon pelanggan",
    syarat: { observe: ["listen", "pivot"], listen: ["sample", "pivot"] },
  },
  {
    nama: "Contoh Teruji",
    cara: "Minta seseorang mencoba contoh produkmu",
    syarat: {
      sample: ["pitch", "compare8", "improve"],
      improve: ["pitch", "pivot"],
    },
  },
  {
    nama: "Hitungan Rapi",
    cara: "Hitung harga dan biaya satu pesanan",
    syarat: { price: ["pitch", "improve"], minggu: ["minggu"] },
  },
  {
    nama: "Tawaran Terjawab",
    cara: "Catat calon pembeli yang setuju atau menolak",
    syarat: { pitch: ["deliver", "reason"], terms: ["deliver", "reason"] },
  },
  {
    nama: "Berani Berbenah",
    cara: "Ubah satu cara, lalu catat hasilnya",
    syarat: { improve: ["pitch", "pivot"], process: ["measure"] },
  },
];
let poinAwal = 0;

function poinMentor() {
  const sudah = new Set();
  let total = 0;
  for (const a of s.desk?.log || []) {
    if (!POIN_AKSI[a.kind]) continue;
    // Satu jenis kegiatan hanya dihitung sekali per hari.
    const kunci = a.kind + new Date(a.at).toDateString();
    if (sudah.has(kunci)) continue;
    sudah.add(kunci);
    total += POIN_AKSI[a.kind];
  }
  return total;
}
function tandaiPoin(d, kind, task = kind, result = kind) {
  Object.assign(d.log.at(-1), { kind, task, result });
}
function pesanPoin() {
  const naik = points() - poinAwal;
  if (naik <= 0) return "";
  const tahapLama = 1 + Math.floor(poinAwal / 100);
  poinAwal = points();
  return (
    "+" +
    naik +
    " poin." +
    (lv() > tahapLama ? " Naik ke tahap " + lv() + "!" : "")
  );
}
const punyaLencana = (i) => !!data().badges?.[i];
const bolehAmbil = (i) =>
  !punyaLencana(i) &&
  (s.desk?.log || []).some((a) =>
    LENCANA[i].syarat[a.task]?.includes(a.result),
  );

function panelPoin() {
  const total = points(),
    sisa = 100 - (total % 100),
    tugas = current8(s.desk).k,
    siap = LENCANA.findIndex((l, n) => bolehAmbil(n));
  return (
    '<div class="one8">' +
    panel8(
      tag8("Kemajuan usaha") +
        '<div id="poin8"><h3>Tahap ' +
        lv() +
        " · " +
        title() +
        " · " +
        total +
        " poin</h3>" +
        progress(total % 100, 100) +
        "<p>Kurang " +
        sisa +
        " poin lagi ke tahap berikutnya.</p></div>" +
        '<ul class="lencana8">' +
        LENCANA.map((l, n) => {
          const [kelas, status] = punyaLencana(n)
            ? ["dapat8", "Sudah didapat"]
            : bolehAmbil(n)
              ? ["siap8", "Bisa diambil"]
              : l.syarat[tugas]
                ? ["", "Sesuai tugas saat ini"]
                : ["", "Belum didapat"];
          return (
            '<li class="' +
            kelas +
            '"><span aria-hidden="true">' +
            (punyaLencana(n) ? "✓" : n + 1) +
            "</span><div><b>" +
            l.nama +
            "</b><p>" +
            l.cara +
            "</p><em>" +
            status +
            "</em></div></li>"
          );
        }).join("") +
        "</ul>" +
        (siap < 0
          ? ""
          : "<details><summary>Ambil lencana " +
            LENCANA[siap].nama +
            '</summary><form id="claim8" data-badge="' +
            siap +
            '">' +
            input8(
              "obs",
              "Apa yang kamu amati di lapangan?",
              "Tanpa nama atau kontak",
              "",
              "area",
            ) +
            input8(
              "act",
              "Keputusan apa yang berubah setelah itu?",
              "",
              "",
              "area",
            ) +
            '<label class="tick8"><input type="checkbox" name="real">Saya benar-benar melakukan tugas ini dan menghormati izin pihak yang terlibat.</label>' +
            submit8("Periksa & ambil") +
            "</form></details>"),
    ) +
    "</div>"
  );
}

// Mengembalikan pesan kesalahan, atau "" bila lencana berhasil diambil.
function ambilLencana(i, obs, act, nyata) {
  const rapi = (t) =>
      String(t || "")
        .toLowerCase()
        .replace(/\s+/g, " ")
        .trim(),
    cukup = (t) =>
      rapi(t).length >= 20 && rapi(t).split(" ").length >= 3 && !noise7(t);
  if (!bolehAmbil(i)) return "Hasil untuk lencana ini belum dilaporkan.";
  if (!cukup(obs) || !cukup(act) || rapi(obs) === rapi(act) || !nyata)
    return "Isi dua jawaban berbeda, minimal 20 karakter dan tiga kata, lalu centang konfirmasi.";
  const d = data();
  d.badges ??= {};
  if (
    Object.values(d.badges).some(
      (a) => rapi(a.obs) === rapi(obs) || rapi(a.act) === rapi(act),
    )
  )
    return "Catatan ini sudah dipakai untuk lencana lain.";
  d.badges[i] = { at: Date.now(), obs, act };
  log8(s.desk, "Lencana · " + LENCANA[i].nama, obs, act, false);
  return "";
}

const catalog = [
  {
    id: "I01",
    judul: "Poster acara satu layar",
    akses: "kampus",
    masalah: "informasi",
    kemampuan: "visual",
    cara: "digital",
    menit: 15,
    biaya_rp: 0,
    sasaran: "Panitia acara",
    dugaan:
      "Peserta berulang kali menanyakan jam dan lokasi meski poster telah dibagikan.",
    pertanyaan:
      "Setelah poster acara terakhir dibagikan, apakah ada pertanyaan dari peserta? Kalau ada, apa yang mereka tanyakan dan bagaimana kamu menjawab?",
    uji_contoh:
      "Susun ulang satu poster contoh dengan jam, lokasi, dan tautan paling menonjol.",
    hasil_jasa: "Satu poster digital dan satu revisi",
    ajakan: "Minta panitia memilih satu acara untuk dibuatkan draf.",
  },
  {
    id: "I02",
    judul: "Rekap pesanan kelompok",
    akses: "kampus",
    masalah: "pesanan",
    kemampuan: "data",
    cara: "digital",
    menit: 20,
    biaya_rp: 0,
    sasaran: "Koordinator pesanan kelas",
    dugaan:
      "Pesanan tercampur dalam percakapan dan jumlah akhirnya sering dihitung ulang.",
    pertanyaan:
      "Ceritakan terakhir kali kamu merekap pesanan kelas. Adakah bagian yang perlu diulang?",
    uji_contoh:
      "Buat contoh rekap tiga pesanan fiktif dengan total per varian.",
    hasil_jasa: "Satu rekap untuk satu sesi pemesanan",
    ajakan:
      "Tanyakan apakah koordinator ingin mencoba formatnya pada pesanan berikutnya.",
  },
  {
    id: "I03",
    judul: "Label perlengkapan acara",
    akses: "kampus",
    masalah: "barang",
    kemampuan: "rapi",
    cara: "langsung",
    menit: 30,
    biaya_rp: 10000,
    sasaran: "Penanggung jawab perlengkapan",
    dugaan: "Barang pinjaman sulit dikembalikan ke tempat asal setelah acara.",
    pertanyaan:
      "Setelah acara terakhir, bagaimana tim mengembalikan barang pinjaman? Apakah ada kendala?",
    uji_contoh:
      "Buat tiga contoh label kertas setelah mendapat izin. Tanyakan apakah formatnya berguna.",
    hasil_jasa: "Satu set sepuluh label dan daftar pengembalian",
    ajakan: "Minta tim memilih satu kotak untuk uji coba.",
  },
  {
    id: "I04",
    judul: "Katalog menu ringkas",
    akses: "pedagang",
    masalah: "informasi",
    kemampuan: "visual",
    cara: "digital",
    menit: 15,
    biaya_rp: 0,
    sasaran: "Penjual makanan rumahan",
    dugaan: "Pembeli sulit menemukan menu dan harga terbaru.",
    pertanyaan:
      "Ceritakan interaksi terakhir dengan pembeli sebelum ia memesan. Apakah ada yang ditanyakan?",
    uji_contoh: "Buat contoh menu tiga item memakai nama dan harga fiktif.",
    hasil_jasa: "Satu gambar menu berisi maksimum sepuluh item",
    ajakan: "Minta penjual memilih tiga item untuk contoh.",
  },
  {
    id: "I05",
    judul: "Daftar pesanan harian",
    akses: "pedagang",
    masalah: "pesanan",
    kemampuan: "data",
    cara: "digital",
    menit: 20,
    biaya_rp: 0,
    sasaran: "Penjual dengan sistem prapesan",
    dugaan: "Penjual kesulitan membedakan pesanan baru dan pesanan selesai.",
    pertanyaan:
      "Waktu pesanan sedang ramai, bagaimana kamu tahu pesanan mana yang belum selesai?",
    uji_contoh:
      "Tunjukkan contoh daftar lima pesanan fiktif dengan status baru dan selesai.",
    hasil_jasa: "Satu templat rekap harian dan panduan singkat",
    ajakan: "Ajak penjual mencoba satu siklus dengan data contoh.",
  },
  {
    id: "I06",
    judul: "Foto produk dengan ponsel",
    akses: "pedagang",
    masalah: "foto",
    kemampuan: "visual",
    cara: "langsung",
    menit: 30,
    biaya_rp: 0,
    sasaran: "Pedagang di sekitar rumah",
    dugaan:
      "Pembeli meminta foto tambahan karena ukuran produk belum terlihat.",
    pertanyaan:
      "Terakhir kali menunjukkan produk kepada pembeli, bagaimana tanggapannya? Apakah foto yang tersedia sudah cukup?",
    uji_contoh:
      "Gunakan barang milik sendiri untuk membuat contoh dua sudut foto dengan acuan ukuran.",
    hasil_jasa: "Tiga foto untuk satu jenis produk",
    ajakan:
      "Tanyakan produk mana yang ingin dicoba dan minta izin sebelum memotret.",
  },
  {
    id: "I07",
    judul: "Kartu pengingat kegiatan",
    akses: "warga",
    masalah: "informasi",
    kemampuan: "tulis",
    cara: "digital",
    menit: 10,
    biaya_rp: 0,
    sasaran: "Koordinator kegiatan warga",
    dugaan: "Jadwal kegiatan tenggelam dalam percakapan grup.",
    pertanyaan:
      "Bagaimana warga mengetahui jadwal kegiatan terakhir? Apakah ada perubahan atau kendala?",
    uji_contoh:
      "Susun satu pesan contoh berisi kegiatan, waktu, tempat, dan satu tindakan.",
    hasil_jasa: "Dua versi pesan pengingat untuk satu kegiatan",
    ajakan: "Minta koordinator menilai satu pesan untuk kegiatan terdekat.",
  },
  {
    id: "I08",
    judul: "Daftar barang pinjaman",
    akses: "warga",
    masalah: "barang",
    kemampuan: "rapi",
    cara: "langsung",
    menit: 15,
    biaya_rp: 0,
    sasaran: "Pengelola perlengkapan warga",
    dugaan: "Pengelola tidak tahu barang apa yang masih dipinjam.",
    pertanyaan:
      "Ceritakan proses peminjaman dan pengembalian barang terakhir. Bagian mana yang berjalan lancar atau menyulitkan?",
    uji_contoh:
      "Gambar contoh daftar tiga barang dengan status menggunakan kertas yang tersedia.",
    hasil_jasa: "Satu daftar inventaris awal hingga sepuluh barang",
    ajakan:
      "Tanyakan apakah pengelola ingin mencoba pada satu kategori barang.",
  },
];
const $ = (id) => document.getElementById(id),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const money = (n) => "Rp" + Number(n).toLocaleString("id-ID"),
  role = (id) => catalog.find((i) => i.id === id);
const btn = (label, act, cls = "") =>
    '<button type="button" class="' +
    cls +
    '" data-go="' +
    act +
    '">' +
    label +
    "</button>",
  primary = (l, a) => btn(l, a, "main"),
  link = (l, a) => btn(l, a, "link"),
  actions = (...a) => '<div class="actions">' + a.join("") + "</div>";
const steps = [
    "Langkah awal",
    "Pilih peluang",
    "Dengarkan",
    "Buat contoh",
    "Uji tawaran",
  ],
  sub = [
    "Mulai dari sekitarmu",
    "Pastikan siapa yang bisa ditanya",
    "Catat satu kejadian nyata",
    "Tentukan hasil dan harga",
    "Pelajari tanggapannya",
  ];
const level = ["E", "E", "D", "C", "B", "A"],
  xp = [0, 10, 25, 50, 70, 100];
const logo =
  '<div class="logo"><svg viewBox="0 0 32 36" aria-hidden="true"><path fill="none" stroke="#78f0d5" stroke-width="3" d="M3 29V10L16 3L29 10V29M10 32V14L16 11L22 14V32M16 19V35"/></svg>RINTIS</div>';
function gate() {
  let skyline = "",
    horizon = "";
  for (let i = 0; i < 31; i++) {
    let h = 25 + ((i * 47) % 95) + Math.abs(i - 15) * 5,
      x = i * 17;
    skyline +=
      '<rect x="' +
      x +
      '" y="' +
      (315 - h) +
      '" width="15" height="' +
      h +
      '" fill="#142640" stroke="#233f5d"/>';
    for (let j = 0; j < 6; j++)
      if ((i * 3 + j) % 4 !== 0)
        skyline +=
          '<path d="M' +
          (x + 4) +
          " " +
          (325 - h + j * 9) +
          'h5" stroke="' +
          ((i + j) % 4 ? "#34506d" : "#70dccd") +
          '" opacity=".7"/>';
  }
  for (let i = -6; i <= 6; i++)
    horizon += '<path d="M260 277L' + (260 + i * 88) + ' 425"/>';
  return (
    '<svg viewBox="0 0 520 432" aria-hidden="true"><defs><radialGradient id="sky"><stop stop-color="#1e918d" stop-opacity=".42"/><stop offset="1" stop-color="#163957" stop-opacity="0"/></radialGradient><linearGradient id="door" x2="0" y2="1"><stop stop-color="#103753"/><stop offset=".65" stop-color="#237b8c"/><stop offset="1" stop-color="#8fffe0"/></linearGradient><linearGradient id="path" x2="0" y2="1"><stop stop-color="#9bfce8" stop-opacity=".55"/><stop offset="1" stop-color="#4483ae" stop-opacity="0"/></linearGradient></defs><circle cx="260" cy="210" r="210" fill="url(#sky)"/><g fill="none" stroke="#37617a"><circle cx="260" cy="206" r="176" stroke-dasharray="2 6"/><circle cx="260" cy="206" r="148"/><path d="M60 206H460M260 13V350" stroke-dasharray="4 6"/></g>' +
    skyline +
    '<path d="M0 311H520L520 432H0Z" fill="#0b1424"/><g stroke="#284560" fill="none">' +
    horizon +
    '<path d="M0 329H520M0 350H520M0 380H520M0 419H520"/></g><path d="M160 312V136L260 76L360 136V312Z" fill="#101f35" stroke="#66bcb7" stroke-width="2"/><path d="M177 310V147L260 98L343 147V310Z" fill="#184258" stroke="#527fa1"/><path d="M195 312V159L260 122L325 159V312Z" fill="url(#door)" stroke="#adffeb" stroke-width="3"/><path d="M195 312L60 430H460L325 312Z" fill="url(#path)"/><g fill="#a3ffeb"><path d="M260 164L273 191L260 218L247 191Z"/><circle cx="85" cy="118" r="3"/><circle cx="418" cy="118" r="2"/><circle cx="388" cy="75" r="3"/></g><path d="M199 317H321M180 326H340M159 339H361M136 355H384" stroke="#c9fff5" stroke-width="3"/><g stroke="#b1f5ee" stroke-width="2" fill="none"><path d="M32 87V63H56M464 63H488V87M32 348V372H56M464 372H488V348"/></g></svg>'
  );
}
const dina = {
  akses: "kampus",
  masalah: "belum",
  kemampuan: "visual",
  cara: "digital",
  menit: 20,
  biaya_rp: 0,
};
const opts = {
  akses: {
    belum: "Belum tahu",
    kampus: "Teman kelas atau panitia",
    pedagang: "Pedagang di sekitar",
    warga: "Pengurus kegiatan warga",
  },
  masalah: {
    belum: "Belum mengamati",
    informasi: "Informasi sulit ditemukan",
    pesanan: "Pesanan sulit direkap",
    barang: "Barang sulit dilacak",
    foto: "Foto kurang jelas",
  },
  kemampuan: {
    belum: "Belum tahu",
    visual: "Menata gambar",
    data: "Merapikan angka",
    rapi: "Menata barang",
    tulis: "Menulis pesan",
  },
  cara: { belum: "Bebas", digital: "Digital", langsung: "Secara langsung" },
};
function rank(p, excluded = []) {
  const feasible = catalog.filter(
    (i) => i.menit <= p.menit && i.biaya_rp <= p.biaya_rp,
  );
  const local = feasible.filter((i) => i.akses === p.akses);
  const sorted = feasible
    .filter((i) => !excluded.includes(i.id))
    .map((i) => {
      const points = Object.keys(opts).map((k, j) =>
        i[k] === p[k] ? [40, 30, 20, 10][j] : 0,
      );
      return {
        ...i,
        points,
        score: points.reduce((a, b) => a + b),
        same: i.akses === p.akses,
      };
    })
    .filter((i) => i.score)
    .sort(
      (a, b) =>
        b.same - a.same ||
        b.score - a.score ||
        a.biaya_rp - b.biaya_rp ||
        a.menit - b.menit ||
        a.id.localeCompare(b.id),
    )
    .slice(0, 3);
  return {
    local,
    choices: sorted.filter((i) => i.same),
    extra: sorted.filter((i) => !i.same),
  };
}
function order(o) {
  return !!(
    validOffer(o) &&
    o.sent &&
    o.response === "yes" &&
    o.ver === o.accepted &&
    o.checks?.length === 3 &&
    o.checks.every((v) => v === true) &&
    Number.isSafeInteger(o.price) &&
    o.price > 0
  );
}
const blank = () => ({
  schema: 32,
  screen: "home",
  g: 0,
  p: null,
  skip: [],
  a: null,
  past: [],
  draft: {},
  first: null,
});
let s = blank(),
  mode = "pribadi",
  notice = "",
  blocked = false;

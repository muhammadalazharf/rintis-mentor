const h = $("qh"),
  box = $("qd"),
  I = {
    home: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    route: "M5 5h11a4 4 0 1 1 0 8H8a3 3 0 1 0 0 6h11 M5 2v6 M17 16l3 3-3 3",
    log: "M5 4h14v16H5z M3 8h4 M3 12h4 M3 16h4 M10 9h5 M10 13h5",
    settings: "M4 7h8m4 0h4M4 17h3m4 0h9M12 4v6h4V4z M7 14v6h4v-6z",
    user: "M4 21v-2a8 6 0 0 1 16 0v2 M12 3a4 4 0 1 1-.01 0",
    sound: "M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14",
    mute: "M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5",
    edit: "M5 16 17 4l3 3L8 19l-5 2z M14 7l3 3",
    arrow: "M4 12h16m-6-6 6 6-6 6",
    xp: "M12 2l8 9-8 11-8-11z M12 2v20M4 11h16",
    time: "M12 2a10 10 0 1 1-.01 0 M12 6v6l4 2",
    alert: "M12 3 2 21h20z M12 9v5m0 3v.5",
    target: "M12 3a9 9 0 1 0 9 9 M12 7a5 5 0 1 0 5 5 M12 12 22 2m-5 1v4h4",
    chat: "M3 5h18v12H9l-5 4V5 M8 10h8M8 13h4",
    chart: "M4 3v17h17 M8 15v-4m5 4V6m5 9V9",
    bolt: "M14 2 4 14h7l-1 8 10-13h-7z",
    close: "M5 5l14 14M5 19 19 5",
    check: "M4 12l5 5 11-11",
    lock: "M6 10h12v11H6z M8 10V7a4 4 0 0 1 8 0v3",
    star: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
    shield: "M12 2 3 6v6q1 6 9 10 8-4 9-10V6z M8 12l3 3 5-6",
  };
const ic = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  I[k] +
  '"/></svg>';
const gem = (risk = false, cl = "qgem") =>
  '<svg class="' +
  cl +
  '" viewBox="0 0 120 120" fill="none" aria-hidden="true"><g stroke="currentColor" transform="translate(60 60) rotate(12)"><circle r="43" stroke-dasharray="2 6"/><circle r="34" opacity=".4"/><path d="M0-49 34 0 0 49-34 0zM0-34 25 0 0 34-25 0z" stroke-width="1.3"/><path d="M0-30 21 0 0 30-21 0z" fill="currentColor" opacity=".19"/><path d="' +
  (risk
    ? "M-2-16H4L2 4H-1ZM-2 10H3V15H-2Z"
    : "M0-21 5-5 15 0 5 5 0 21-5 5-15 0-5-5Z") +
  '" fill="currentColor"/></g></svg>';
const bt = (a, label, c = "", title = "") =>
  '<button type="button" data-q="' +
  a +
  '" class="' +
  c +
  '" ' +
  (title ? 'aria-label="' + title + '" title="' + title + '"' : "") +
  ">" +
  label +
  "</button>";
const attr = ["Observasi", "Komunikasi", "Analisis", "Eksekusi"],
  icons = ["target", "chat", "chart", "bolt"],
  colors = ["#58dafa", "#c59cff", "#ffcf76", "#70e6b8"];
const main = [
  [
    "Petakan potensimu",
    "Temukan peluang usaha dari kemampuan, waktu, dan orang yang bisa kamu jangkau.",
    3,
    0,
  ],
  [
    "Pilih peluangmu",
    "Pilih satu ide, tentukan kelompok sasaran, lalu pastikan peran dan izin calon narasumber.",
    5,
    1,
  ],
  [
    "Temukan masalah nyata",
    "Catat kejadian dan cara lama mengatasinya, atau alasan mengapa dugaanmu tidak sesuai.",
    10,
    0,
  ],
  [
    "Bangun contoh pertama",
    "Siapkan contoh kecil, uji hasilnya, lalu tentukan harga dan tenggat yang sanggup kamu penuhi.",
    15,
    3,
  ],
  [
    "Hadapi pasar",
    "Sampaikan tawaran setelah mendapat izin. Catat tanggapannya, termasuk jika ditolak.",
    10,
    1,
  ],
];
const trials = [
  [
    "Baca sinyal pasar",
    0,
    "Temukan bukti paling kuat dari tiga komentar calon pelanggan.",
    "Manakah petunjuk masalah yang paling konkret?",
    [
      "Kemarin tiga pembeli salah masuk karena petanya terpotong.",
      "Menurutku aplikasi ini akan populer.",
      "Kayaknya semua orang butuh poster.",
    ],
    "Kejadian dengan waktu, pelaku, dan dampak memberi dasar untuk pertanyaan berikutnya.",
  ],
  [
    "Pertanyaan pembuka",
    1,
    "Buka percakapan tanpa mengarahkan jawaban.",
    "Kamu ingin tahu cara panitia menjelaskan lokasi. Apa pertanyaan pertamamu?",
    [
      "Terakhir ada yang bertanya soal lokasi, apa yang kamu lakukan?",
      "Setuju kalau desainku lebih jelas?",
      "Kamu pasti butuh poster yang baru, kan?",
    ],
    "Tanya pengalaman terakhir agar calon pelanggan bebas menyangkal dugaanmu.",
  ],
  [
    "Hitung ruang untung",
    2,
    "Cari sisa pendapatan per pesanan setelah biaya variabel.",
    "Harga satu desain Rp75.000. Biaya cetak Rp25.000 dan kirim Rp10.000. Berapa kontribusi per pesanan sebelum biaya tetap?",
    ["Rp40.000", "Rp50.000", "Rp75.000"],
    "Rp75.000 dikurangi Rp25.000 dan Rp10.000 menyisakan Rp40.000.",
  ],
  [
    "Uji paling kecil",
    3,
    "Uji manfaat desain dengan waktu dan sumber daya terbatas.",
    "Dalam 15 menit, bagaimana kamu mengecek apakah peta poster mudah dibaca?",
    [
      "Tunjukkan satu sketsa kepada orang yang bersedia dan minta ia menunjuk pintu masuk.",
      "Buat sepuluh variasi warna dahulu.",
      "Hitung jumlah suka pada desain acara lain.",
    ],
    "Tugas sederhana yang bisa diamati lebih informatif daripada sekadar kesan visual.",
  ],
];
let tab = 0,
  active = null,
  timer = 0,
  pending = 0,
  snd = false,
  audioCtx;
const data = () =>
  (s.hunt ??= {
    name: playerName(),
    tint: 0,
    log: [],
    active: null,
    seen: [],
    fast: false,
  });
function done(id) {
  return data().log.some((x) => x.id === id);
}
function points() {
  return xp[s.g] + poinMentor() + data().log.reduce((v, r) => v + r.gain, 0);
}
function lv() {
  return 1 + Math.floor(points() / 100);
}
function title() {
  return [
    "Perintis",
    "Penjelajah",
    "Pembaca Pasar",
    "Perunding",
    "Ahli Strategi",
    "Penggerak",
    "Pemimpin",
    "Ahli Taktik",
    "Pendobrak",
    "Pionir",
    "Visioner",
    "Arsitek Usaha",
  ][Math.min(11, lv() - 1)];
}
const reward = [10, 15, 25, 20, 30],
  tints = [0, 48, 147, -56],
  aura = ["Monarch Ungu", "Es Biru", "Blood Moon", "Zamrud"];

function nextTrial() {
  let v = attributesAt(s.g, data().log);
  return [0, 1, 2, 3]
    .filter((i) => !done("t" + i))
    .sort((i, j) => v[i] - v[j])[0];
}
function chime(up = 1) {
  if (!snd) return;
  try {
    audioCtx ??= new AudioContext();
    audioCtx.resume();
    (up ? [440, 659, 880] : [262, 196]).forEach((n, i) => {
      let a = audioCtx.createOscillator(),
        g = audioCtx.createGain(),
        t = audioCtx.currentTime + i * 0.11;
      a.type = "sine";
      a.frequency.value = n;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.065, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      a.connect(g);
      g.connect(audioCtx.destination);
      a.start(t);
      a.stop(t + 0.43);
    });
  } catch {}
}
function safe() {
  if (blocked || isStale()) {
    close();
    hide();
    freezeTab();
    return false;
  }
  return true;
}
function storeQ() {
  save();
  if (notice && !blocked) {
    let x = $("qmsg");
    if (x) x.textContent = notice;
  }
  return !blocked;
}
const progress = (v, m) =>
  '<div class="qbar"><i style="width:' +
  Math.min(100, (100 * v) / m) +
  '%"></i></div>';
const art =
  '<svg viewBox="0 0 40 44" fill="none" aria-hidden="true"><path d="M20 1 36 10 32 26 25 31 30 12 20 6 10 12 15 31 8 26 4 10Z" fill="#a283fb"/><path d="m20 11 5 4-5 27-5-27z" fill="#b8e6ff"/><path d="M1 15 6 28 16 36 12 37 3 29zM39 15 34 28 24 36 28 37 37 29z" fill="#5e1fc8"/></svg>';
const txt = [
  ["home", "Dashboard"],
  ["route", "Jalur usaha"],
  ["log", "Riwayat"],
  ["chart", "Statistik"],
];
const sysPhases = ["Wawancara", "Profil awal", "Avatar 3D", "Pilih usaha"];
const sysTag = (label, tone = "") =>
  '<div class="sysTag' + (tone ? " " + tone : "") + '">' + esc(label) + "</div>";
function sysTop(phaseIdx, extraHtml = "") {
  return (
    '<header class="sysTop"><div class="sysTopIn"><div class="sysBrand">' +
    art +
    "<span>RINTIS<small>MENTOR USAHA</small></span></div>" +
    '<nav class="phase5" aria-label="Tahap awal">' +
    sysPhases
      .map(
        (n, i) =>
          '<span class="' +
          (i < phaseIdx ? "done5" : i === phaseIdx ? "here5" : "") +
          '"' +
          (i === phaseIdx ? ' aria-current="step"' : "") +
          "><i>" +
          (i < phaseIdx ? "✓" : "0" + (i + 1)) +
          '</i><b class="phaseLabel">' +
          n +
          "</b></span>",
      )
      .join("") +
    "</nav>" +
    (extraHtml ? '<div class="sysTopRight">' + extraHtml + "</div>" : "") +
    "</div></header>"
  );
}


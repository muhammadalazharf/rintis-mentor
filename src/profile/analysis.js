const labels5 = [
  "Observasi",
  "Komunikasi",
  "Analisis",
  "Eksekusi",
  "Perencanaan",
  "Negosiasi",
  "Kreativitas",
  "Ketangguhan",
];
const actions5 = [
  "Mencatat masalah yang berulang di sekitarmu",
  "Menggali cerita seseorang dengan pertanyaan terbuka",
  "Membandingkan dua pilihan memakai data atau biaya",
  "Membuat contoh yang bisa dicoba orang lain",
  "Menyusun urutan kerja dan tenggat",
  "Menyepakati tugas, harga, atau batas waktu dengan orang lain",
  "Membuat cara baru untuk masalah sehari-hari",
  "Memperbaiki pekerjaan setelah mendapat kritik",
];
const ranks5 = [
  "Belum pernah",
  "Dengan bantuan",
  "Mandiri sekali",
  "Mandiri berulang",
];
const barriers5 = {
  lain: "Hambatan lain",
  izin: "Akses perlu izin pengurus",
  jadwal: "Orang yang dituju sulit ditemui",
  gratis: "Ada pilihan gratis yang biasa dipakai",
  none: "Belum tahu hambatannya",
};
const barriersText5 = {
  izin: "Minta izin pengurus dahulu. Siapkan contoh tanpa data pribadi.",
  jadwal: "Siapkan satu pertanyaan singkat yang bisa dijawab saat senggang.",
  gratis: "Cari satu kekurangan cara lama sebelum menawarkan pengganti.",
  none: "Tanyakan kendala yang bisa membuat mereka enggan mencoba.",
};
const taskSet5 = [
  "Catat satu kejadian yang pernah kamu lihat. Apa yang membuat orang kesulitan?",
  "Tulis satu pertanyaan tentang pengalaman terakhir seseorang. Hindari pertanyaan yang menggiring.",
  "Bandingkan dua cara menangani masalah. Apa perbedaan waktu atau biayanya?",
  "Buat sketsa sederhana, lalu catat satu fungsi yang bisa diperagakan.",
  "Tentukan satu kegiatan kecil dan kapan kamu akan mengerjakannya.",
  "Tulis batas pekerjaan yang bisa kamu tawarkan dan satu hal yang perlu disepakati.",
  "Susun dua alternatif sederhana untuk satu masalah yang sama.",
  "Catat satu percobaan yang kurang berhasil dan perubahan yang akan kamu coba.",
];
const tasks5 = [
  "Amati satu kejadian",
  "Susun pertanyaan pertama",
  "Bandingkan dua cara",
  "Buat satu sketsa",
  "Susun rencana singkat",
  "Tetapkan batas kerja",
  "Cari dua alternatif",
  "Tinjau percobaanmu",
];
const types5 = [
  "Pengamat",
  "Penghubung",
  "Analis",
  "Pembuat",
  "Perencana",
  "Perunding",
  "Perancang",
  "Pembelajar",
];

const prefs6 = [
  [
    "EI",
    "Saat ide belum jelas, apa yang membuatmu kembali berenergi?",
    "Bertukar pikiran dengan orang lain",
    "Merenung atau menulis sendiri",
    "diskusi|berdiskusi|mengobrol|bertukar pikiran|bersama tim|ngobrol",
    "sendiri|merenung|menyendiri|refleksi|menulis dulu",
  ],
  [
    "SN",
    "Saat mempelajari hal baru, kamu biasanya mulai dari mana?",
    "Contoh konkret dan urutan langkah",
    "Pola, kemungkinan, dan gambaran besar",
    "fakta|contoh nyata|langkah konkret|rincian|detail",
    "gambaran besar|kemungkinan|pola|ide baru|berimajinasi",
  ],
  [
    "TF",
    "Kalau dua pilihan sama baik, apa yang lebih dulu kamu pertimbangkan?",
    "Kriteria dan konsekuensi logis",
    "Nilai pribadi dan dampak pada orang",
    "logika|efisiensi|perhitungan|kriteria|biaya|angka",
    "perasaan|empati|kenyamanan|dampak pada orang|nilai pribadi",
  ],
  [
    "JP",
    "Saat tenggat masih jauh, apa yang membuatmu paling nyaman?",
    "Menentukan rencana dan jadwal lebih awal",
    "Membiarkan pilihan terbuka sambil mencoba",
    "jadwal|rencana|terjadwal|to do list|tenggat",
    "spontan|fleksibel|improvisasi|mengalir|sambil mencoba",
  ],
];
const traits6 = [
  "mengamati memperhatikan melihat mencatat mengobservasi kejadian kebiasaan perilaku survei observasi menemukan mengidentifikasi meneliti",
  "menjelaskan bertanya wawancara mengajar presentasi bercerita menulis berbicara diskusi ngobrol mendengar mendengarkan komunikasi cerita menyampaikan",
  "menghitung menganalisis membandingkan analisa analisis angka data excel mengolah biaya hitung keuangan anggaran statistik spreadsheet",
  "membuat membangun merakit mencoba mengerjakan memperbaiki menyelesaikan menguji mengimplementasikan eksekusi produk prototipe praktik menjahit memasak coding",
  "menjadwalkan merencanakan rencana menyusun merancang membagi jadwal mengatur waktu mengelola target menyortir perencanaan",
  "negosiasi bernegosiasi berunding menyepakati kesepakatan sepakat meyakinkan menawar menawarkan membujuk kompromi",
  "inovasi ide kreativitas mendesain menggambar desain membuat sketsa alternatif konsep seni kreatif mengedit ilustrasi foto solusi memodifikasi",
  "mengulang revisi kritik gagal memperbaiki bangkit mencoba lagi bertahan masukan mengevaluasi beradaptasi pantang menyerah belajar ulang",
];
const topic6 = {
  informasi:
    "informasi pengumuman jadwal poster denah lokasi bingung kabar acara terlambat pengingat terlambat komunikasi materi",
  pesanan:
    "pesanan rekap penjualan order pelanggan antrean transaksi stok pembayaran pembelian catatan pembukuan pemesanan dagangan",
  barang:
    "barang peminjaman inventaris peralatan perlengkapan pinjam alat gudang penyimpanan dipinjam",
  foto: "foto produk buram katalog gambar pencahayaan visual memotret kamera fotografi",
};
const abilities6 = {
  visual:
    "desain poster visual gambar foto video fotografi canva menggambar mendesain ilustrasi sketsa grafis memotret mengedit editing figma",
  data: "data angka rumus tabel excel menghitung perhitungan menganalisis kode program coding grafik spreadsheet analisis rekap",
  rapi: "menata mengatur merapikan menyusun mengorganisir barang mengelola menyortir mengelompokkan inventaris alat",
  tulis:
    "menulis pesan konten teks artikel naskah komunikasi cerita menjelaskan bercerita membaca caption",
};
const terms6 = (t) =>
  String(t || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
function hits6(t, bank) {
  let words = terms6(t),
    set = new Set(bank.split(" "));
  return [
    ...new Set(
      words.filter(
        (s, i) =>
          set.has(s) &&
          !words
            .slice(Math.max(0, i - 3), i)
            .some((w) =>
              [
                "enggan",
                "malas",
                "tidak",
                "bukan",
                "belum",
                "tak",
                "nggak",
                "gak",
                "tanpa",
              ].includes(w),
            ),
      ),
    ),
  ];
}

const examples6 = {
  informasi: [
    "peserta tidak tahu kapan dan di mana lokasi acara",
    "susah mencari petunjuk arah denah kampus",
    "perubahan jadwal rapat diumumkan mendadak",
    "sering lupa tenggat tugas pengumpulan",
    "pengumuman penting tenggelam di grup kelas",
  ],
  pesanan: [
    "penjual kewalahan merekap pesanan pelanggan",
    "order pembeli tertukar saat warung ramai",
    "pesanan hilang di warung",
    "pesanan terlambat penjual kewalahan",
    "struk belanja transaksi penjualan tidak tercatat",
    "pencatatan dagangan masih manual",
    "antrian kantin terlalu panjang",
  ],
  barang: [
    "peminjaman alat dan pengembalian barang berantakan",
    "sulit menemukan kunci di gudang",
    "stok inventaris tidak rapi",
    "perlengkapan kelas sering hilang",
    "lupa meminjamkan peralatan kepada siapa",
  ],
  foto: [
    "foto dagangan buram saat promosi",
    "gambar makanan gelap kurang menarik",
    "hasil jepretan ponsel kurang jelas",
    "pencahayaan katalog produk buruk",
    "butuh pemotretan menu warung",
  ],
  visual: [
    "mendesain poster acara memakai canva",
    "menggambar ilustrasi digital dengan figma",
    "mengedit video atau memotret pemandangan",
    "membuat logo dan desain grafis",
    "memilih warna dan membuat sketsa",
  ],
  data: [
    "mencatat pengeluaran di excel dan menghitung uang",
    "menganalisis data menggunakan rumus spreadsheet",
    "memprogram komputer menulis kode python",
    "menyusun grafik hasil pengukuran",
    "mengolah laporan keuangan",
  ],
  rapi: [
    "menyortir alat dan mengatur lemari",
    "merapikan meja mengelompokkan berkas",
    "menata perlengkapan kegiatan",
    "menyusun rak penyimpanan barang",
    "mendata inventaris ruang kelas",
  ],
  tulis: [
    "menulis cerita pendek atau artikel",
    "menyusun caption media sosial",
    "mengarang puisi menulis novel",
    "menjelaskan materi kepada teman",
    "membuat naskah konten dan pesan promosi",
  ],
};
function class6(t, bank) {
  const bad =
    /^(saya|aku|atau|dan|di|pada|ada|yang|ke|untuk|sering|dengan|tidak|belum|dari|bisa|ketika|membuat|kurang|masih|sangat|saat|ingin|tapi|suka|mencari|terlalu|susah|sulit|ini|itu|kelas|kampus|teman|bagaimana|kapan|mana|atau)$/;
  const tokenize = (s) =>
    terms6(s).filter((w) => w.length >= 3 && !bad.test(w));
  const docs = Object.keys(bank).flatMap((k) =>
    examples6[k].map((s) => ({ k, set: new Set(tokenize(s)) })),
  );
  const freq = {};
  for (let d of docs) for (let w of d.set) freq[w] = (freq[w] || 0) + 1;
  let idf = (w) => 1 + Math.log((1 + docs.length) / (1 + (freq[w] || 0)));
  let from = tokenize(t).filter((w) => Object.hasOwn(freq, w)),
    query = hits6(t, from.join(" ")),
    norm = (keys) => Math.sqrt([...keys].reduce((n, w) => n + idf(w) ** 2, 0));
  for (let d of docs) {
    let overlap = query.filter((w) => d.set.has(w));
    d.words = overlap;
    d.sim =
      overlap.reduce((s, w) => s + idf(w) ** 2, 0) /
      (norm(query) * norm(d.set) || 1);
  }
  let ranks = Object.keys(bank)
    .map((k) => {
      const doc = docs
          .filter((d) => d.k === k)
          .sort((a, b) => b.sim - a.sim)[0],
        direct = hits6(t, bank[k]);
      return {
        key: k,
        score: doc.sim + 0.3 * Math.min(3, direct.length),
        clues: [...new Set([...direct, ...doc.words])],
      };
    })
    .sort((a, b) => b.score - a.score);
  return ranks[0].score >= 0.295 && ranks[0].score - ranks[1].score > 0.095
    ? ranks[0]
    : { key: "belum", clues: [] };
}
function clean6(t) {
  return String(t || "")
    .normalize("NFKC")
    .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, "[surel]")
    .replace(/(?:\+?\d[ .-]*){9,}/g, "[nomor]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 600);
}
const engineering6 = {
  run(form) {
    let issue = clean6(form.issue),
      activity = clean6(form.activity),
      stories = ["story", "setback", "drive"].map((k) => clean6(form[k]));
    let problem = class6(issue, topic6),
      skill = class6(activity, abilities6),
      risk = clean6(form.custom);
    return {
      issue,
      activity,
      stories,
      risk,
      problem,
      skill,
      context: {
        akses: form.akses,
        cara: form.cara,
        menit: Number(form.menit),
        biaya_rp: Number(form.biaya_rp),
        barrier: form.barrier,
        masalah: form.mOverride || problem.key,
        kemampuan: form.kOverride || skill.key,
      },
    };
  },
};
const psychologist6 = {
  suggest(row) {
    const t = (row.activity + " " + row.stories.join(" "))
      .toLowerCase()
      .replace(/(?:tidak|tak|belum|bukan|nggak|gak)\s+(?:\w+\s+)?\w+/g, " ");
    return prefs6.map(([pair, q, a, b, x, y]) => {
      let vote = [x, y].map((s) =>
        s
          .split("|")
          .filter((w) =>
            (" " + terms6(t).join(" ") + " ").includes(" " + w + " "),
          ),
      );
      return vote[0].length === vote[1].length
        ? "?"
        : pair[+(vote[1].length > vote[0].length)];
    });
  },
  run(row, form) {
    const guess = this.suggest(row),
      chosen = guess.map((g, i) => form["mb" + i] || "?");
    const lines = [row.activity, ...row.stories].map(
      (t, j) =>
        ["Kegiatan", "Tindakan", "Respons atas kendala", "Motivasi"][j] +
        " — " +
        t,
    );
    const narrative = lines.join("\n");
    const clues = traits6.map((bank) => hits6(narrative, bank));
    const evidence = clues
      .map((words, i) =>
        words.length
          ? labels5[i] + " (" + words.slice(0, 3).join(", ") + ")"
          : "",
      )
      .filter(Boolean);
    const summary = evidence.length
      ? "Contoh yang bisa digali lebih lanjut berkaitan dengan " +
        evidence.slice(0, 3).join(", ") +
        "."
      : "Belum ada pola perilaku yang cukup jelas dari cerita ini. Gunakan pengalaman yang kamu nilai sendiri.";
    const repeated = clues
      .map((hits, i) => ({ i, hits }))
      .filter((t) => t.hits.length > 0)
      .sort((a, b) => b.hits.length - a.hits.length);
    const talent = repeated.length ? labels5[repeated[0].i] : null;
    const swotText = [
      talent
        ? "Kecenderungan dalam cerita · " + talent.toLowerCase() + "."
        : "",
      form.skills.every((n) => n === 0)
        ? "Belum ada pengalaman mandiri yang dikonfirmasi."
        : "",
      row.context.masalah !== "belum"
        ? "Dugaan masalah · " +
          opts.masalah[row.context.masalah].toLowerCase() +
          "."
        : "",
      row.context.barrier === "lain"
        ? row.risk
        : barriers5[row.context.barrier],
    ];
    const reviewText = JSON.stringify({ narrative, summary, swotText, talent });
    return {
      summary,
      reviewText,
      guess,
      chosen: chosen.join(""),
      context: chosen
        .map((l, i) =>
          l === "?" ? "" : prefs6[i][2 + prefs6[i][0].indexOf(l)],
        )
        .filter(Boolean),
    };
  },
};
const scientist6 = {
  run(row, psy, form) {
    const report = JSON.parse(psy.reviewText);
    const evidence = traits6.map((bank) => hits6(report.narrative, bank));
    const signal = evidence.map((a) => Math.min(3, a.length));
    const strengths = form.skills.map(
      (n, i) => n * 10 + signal[i] + (form.interests[i] || 0) * 0.2,
    );
    const focusScores = form.skills.map(
      (n, i) => (3 - n) * 10 + form.interests[i] * 2 + signal[i] * 0.2,
    );
    const reasons = evidence
      .map((a, i) =>
        a.length ? labels5[i] + " · " + a.slice(0, 4).join(", ") : "",
      )
      .filter(Boolean);
    const base = derive6({
      ...row.context,
      skills: form.skills,
      strengths,
      focusScores,
      risk: row.risk,
    });
    let idx = base.top;
    if (
      report.talent &&
      Math.max(...form.skills) > 0 &&
      report.talent !== labels5[idx]
    )
      base.swot[0] += " " + report.swotText[0];
    if (report.swotText[1])
      base.swot[1] = report.swotText[1] + " " + taskSet5[base.focus];
    if (report.swotText[2] && row.context.akses === "belum")
      base.swot[2] += " " + report.swotText[2];
    if (row.context.barrier === "lain") base.swot[3] = report.swotText[3];
    let style = psy.context.length
      ? psy.context.join(" · ")
      : "Belum cukup informasi untuk merangkum preferensi.";
    let clue =
      signal[idx] > 0
        ? "Cerita dan penilaianmu sama-sama menyoroti " +
          labels5[idx].toLowerCase() +
          "."
        : "Gunakan ini sebagai hipotesis untuk diuji lewat tugas nyata.";
    if (!Math.max(...form.skills))
      clue =
        "Belum ada pengalaman yang kamu konfirmasi. Mulai dengan latihan kecil.";
    const a = {
      ...base,
      interests: form.interests.slice(),
      signals: signal,
      details: {
        issue9: row.issue,
        activity9: row.activity,
        style,
        clue,
        guesses: psy.guess.join(""),
        type: psy.chosen,
        summary: report.summary,
        reasons,
        problem: row.problem,
        skill: row.skill,
        manual: !!(form.kOverride || form.mOverride),
        risk: row.context.barrier === "lain" ? row.risk : "",
      },
    };
    return a;
  },
};
function analyze5(form) {
  const data = engineering6.run(form),
    story = psychologist6.run(data, form);
  return scientist6.run(data, story, form);
}
function defend6(k, risk) {
  return k === "lain"
    ? "Hambatan yang kamu tulis “" +
        risk +
        "”. Coba skala terkecil yang aman. Tunda jika hambatannya belum teratasi."
    : barriersText5[k];
}

function derive6(form) {
  let p = Object.fromEntries(Object.keys(opts).map((k) => [k, form[k]]));
  p.menit = +form.menit;
  p.biaya_rp = +form.biaya_rp;
  const v = form.skills.slice(),
    pref = { visual: 6, data: 2, rapi: 4, tulis: 1, belum: 0 }[p.kemampuan],
    order = [...new Set([pref, 0, 1, 2, 3, 4, 5, 6, 7])];
  const high = Math.max(...v),
    low = Math.min(...v),
    top = order
      .slice()
      .sort((a, b) => form.strengths[b] - form.strengths[a])[0],
    gap = order
      .slice()
      .sort((a, b) => form.focusScores[b] - form.focusScores[a])[0];
  let equal = low === high,
    unknown = p.akses === "belum",
    focus = unknown ? 0 : gap;
  let role =
    high === 0
      ? "Penjelajah awal"
      : equal
        ? "Penjelajah serba bisa"
        : types5[top];
  let why =
    high === 0
      ? "Kamu bisa mulai dari pengalaman sehari-hari."
      : equal
        ? "Kamu memberi nilai yang sama pada delapan aktivitas."
        : labels5[top] + " termasuk nilai tertinggimu (" + high + "/3).";
  let who = unknown
      ? "lingkungan yang bisa kamu amati"
      : opts.akses[p.akses].toLowerCase(),
    skill = opts.kemampuan[p.kemampuan].toLowerCase();
  let s = high
    ? labels5[top] +
      " · " +
      ranks5[high].toLowerCase() +
      ". " +
      (p.kemampuan === "belum"
        ? "Mulai dengan kebiasaan ini."
        : "Kamu juga memilih kegiatan " + skill + ".")
    : p.kemampuan !== "belum"
      ? "Kamu merasa nyaman dengan kegiatan " +
        skill +
        ". Uji sebagai bekal awal."
      : "Kekuatan praktis belum terpetakan. Cari satu tugas kecil yang terasa ringan.";
  let w = equal
    ? "Pengalaman merata. Mulai dengan melatih " +
      labels5[focus].toLowerCase() +
      "."
    : labels5[gap] +
      " (" +
      low +
      "/3) menjadi prioritas latihan. Coba " +
      actions5[gap].toLowerCase() +
      ".";
  let o = unknown
    ? "Belum ada kelompok sasaran. Amati satu kebutuhan di lingkungan terdekat."
    : opts.akses[p.akses] +
      " bisa menjadi titik awal. " +
      (p.masalah === "belum"
        ? "Cari kesulitan yang berulang."
        : "Periksa dugaan “" + opts.masalah[p.masalah].toLowerCase() + "”.");
  let t = {
    lain: form.risk,
    izin: "Akses perlu izin pengurus. Tanpa persetujuan, rencana wawancara bisa tertunda.",
    jadwal:
      "Waktu calon pengguna terbatas. Sesi yang panjang bisa sulit dijadwalkan.",
    gratis:
      "Calon pengguna sudah memakai pilihan gratis. Alasan untuk beralih perlu diuji.",
    none: "Belum ada ancaman yang kamu kenali. Catat kendala ketika mulai mengamati.",
  }[form.barrier];
  const prompt = unknown
    ? "Catat satu kelompok yang mungkin kamu jangkau dan satu kebutuhan yang ingin kamu periksa."
    : taskSet5[focus];
  const mission = unknown ? "Petakan lingkunganmu" : tasks5[focus];
  const tools = [
    "catat satu kejadian yang berulang",
    "siapkan pertanyaan tentang pengalaman terakhir",
    "bandingkan dua cara menyelesaikan satu tugas",
    "buat satu contoh yang bisa diperagakan",
    "jadwalkan satu sesi pengamatan singkat",
    "siapkan usulan batas kerja yang jelas",
    "gambar dua alternatif sederhana",
    "perbaiki satu bagian dari cara lama",
  ];
  const direction = unknown
    ? "Cari satu kelompok yang bisa dijangkau. Amati kegiatannya tanpa mengumpulkan identitas orang."
    : "Untuk memahami kebutuhan " +
      who +
      ", " +
      (high ? tools[top] : "mulai dari satu masalah sehari-hari") +
      ".";
  const remedy = {
    lain: "Catat satu cara mengurangi dampak hambatan ini sebelum mengeluarkan biaya.",
    izin: "Lakukan simulasi sendiri sampai izin diperoleh.",
    jadwal:
      "Pecah latihan menjadi beberapa sesi singkat tanpa mengganggu orang lain.",
    gratis:
      "Gunakan contoh tanpa biaya sampai ada alasan yang jelas untuk beralih.",
    none: "Catat satu asumsi yang mungkin keliru sebelum mengeluarkan biaya.",
  }[form.barrier];
  const strategy = [
    direction,
    unknown
      ? "Gunakan latihan sederhana untuk mencari lingkungan yang bisa kamu amati."
      : "Latih " +
        labels5[focus].toLowerCase() +
        " lewat tugas “" +
        mission +
        "” untuk " +
        who +
        ".",
    (high
      ? "Andalkan " + labels5[top].toLowerCase() + ". "
      : "Mulai dengan pengamatan singkat. ") + defend6(form.barrier, form.risk),
    "Saat berlatih " +
      labels5[focus].toLowerCase() +
      ", batasi percobaan pada satu tugas. " +
      remedy,
  ];
  return {
    version: 1,
    p,
    barrier: form.barrier,
    v,
    role,
    why,
    focus,
    top,
    strategy,
    swot: [s, w, o, t],
    mission,
    prompt,
    direction,
  };
}
function records5() {
  return members().find((m) => m.id === pid)?.origin;
}
function initial5() {
  return mode === "pribadi" && records5()?.v?.length === 8
    ? records5().v.slice()
    : Array(8).fill(0);
}
function startTask5() {
  let a = records5();
  return (
    title(
      1,
      esc(a.mission),
      "Langkah pertama dari wawancaramu. Catat hasil yang sudah kamu buat.",
    ) +
    '<div class="panel feature"><div class="over">Fokus · ' +
    labels5[a.focus] +
    "</div><h2>" +
    esc(a.prompt) +
    "</h2><p>" +
    esc(a.direction) +
    "</p><small>" +
    esc(defend6(a.barrier, a.details.risk)) +
    "</small></div>" +
    (a.p.akses === "belum"
      ? '<label>Kelompok yang baru kamu temukan<select id="access5">' +
        Object.entries(opts.akses)
          .map(
            ([k, v]) =>
              '<option value="' +
              k +
              '" ' +
              (s.draft.access5 === k ? "selected" : "") +
              ">" +
              v +
              "</option>",
          )
          .join("") +
        "</select></label>"
      : "") +
    '<label>Hasil langkah pertamaku<textarea id="firstNote5" rows="4" maxlength="360" placeholder="Tulis hasilnya tanpa nama atau nomor kontak.">' +
    esc(s.draft.firstNote5 || "") +
    "</textarea></label><small>Minimal 15 karakter dan 3 kata. Catatan ini hanya untuk latihan awal.</small>" +
    actions(
      primary("Simpan & buka peluang →", "commit5"),
      link("Kembali ke dashboard", "return5"),
    )
  );
}

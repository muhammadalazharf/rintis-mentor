const enter = $("arrival5"),
  chapter5 = [
    "Lingkungan",
    "Kebiasaan",
    "Batas uji",
    "Pengalaman",
    "Cara kerja",
  ];
let entry5 = null,
  origin5 = null,
  at5 = 0;
const draftKey5 = () => "rintis:entry:v8:" + (pid || "first");
function keep5() {
  try {
    sessionStorage.setItem(
      draftKey5(),
      JSON.stringify({ form: entry5, index: at5 }),
    );
  } catch {}
}
function story6(k, label, help, min = 8) {
  return (
    '<label class="story6">' +
    label +
    '<textarea maxlength="600" name="' +
    k +
    '" placeholder="' +
    esc(help) +
    '" rows="3">' +
    esc(entry5[k] || "") +
    "</textarea><small>Minimal " +
    min +
    " karakter" +
    (min === 8 ? " dan dua kata berbeda" : "") +
    " · jangan cantumkan identitas pribadi</small></label>"
  );
}
function suggest6() {
  let d = engineering6.run(entry5);
  return [
    ["mOverride", "Masalah", opts.masalah, d.problem],
    ["kOverride", "Kegiatan", opts.kemampuan, d.skill],
  ]
    .map(
      ([k, n, source, item]) =>
        "<label>" +
        n +
        '<select name="' +
        k +
        '"><option value="">Otomatis · ' +
        esc(source[item.key]) +
        "</option>" +
        Object.entries(source)
          .map(
            ([v, l]) =>
              '<option value="' +
              v +
              '" ' +
              (entry5[k] === v ? "selected" : "") +
              ">" +
              l +
              "</option>",
          )
          .join("") +
        "</select></label>",
    )
    .join("");
}
function habits6() {
  return (
    story6(
      "issue",
      "Kapan terakhir kali kamu melihat seseorang kesulitan?",
      "Ceritakan kejadian, siapa yang terdampak, dan akibatnya.",
    ) +
    story6(
      "activity",
      "Kegiatan apa yang sering kamu lakukan tanpa diminta?",
      "Contoh kegiatan, cara kamu mengerjakannya, dan bagian yang kamu sukai.",
    ) +
    '<div class="classifyBox6">' +
    sysTag("Klasifikasi otomatis") +
    '<p>Sistem membaca masalah dan kegiatan dari tulisanmu. Koreksi bila perlu sebelum melanjutkan.</p><div class="sug6" id="suggest6">' +
    suggest6() +
    "</div></div>"
  );
}
function talent6() {
  let row = engineering6.run(entry5),
    k = row.context.kemampuan;
  const prompt = {
    visual:
      "Saat membuat sesuatu yang visual, bagaimana kamu tahu hasilnya membantu orang lain?",
    data: "Ketika mengolah data, bagaimana kamu menemukan sesuatu yang terlewat orang lain?",
    rapi: "Saat merapikan sesuatu, bagaimana kamu menentukan urutannya?",
    tulis:
      "Saat menyampaikan pesan, bagaimana kamu membuat orang lain memahaminya?",
    belum: "Kapan orang lain pernah meminta bantuanmu, sekecil apa pun?",
  };
  return (
    '<div class="hint6">Wawancara reflektif · Ceritakan satu kejadian nyata. Pengalaman dari rumah atau kampus juga boleh.</div>' +
    story6(
      "story",
      prompt[k],
      "Apa situasinya? Apa peranmu, tindakan yang kamu pilih, dan hasilnya?",
    ) +
    story6(
      "setback",
      "Saat caramu tidak berhasil atau mendapat kritik, apa yang kamu lakukan?",
      "Apa yang kamu ubah? Bagaimana kamu menilai hasil berikutnya?",
    ) +
    story6(
      "drive",
      "Bagian mana yang membuatmu betah belajar meski tidak diminta?",
      "Ceritakan alasan, cara memilih langkah, dan apakah kamu lebih nyaman sendiri atau bersama orang lain.",
    ) +
    '<p class="minor5">Jika belum mengalaminya, tulis “Belum ada pengalaman”.</p>'
  );
}
const behavior6 = [
  "Menyadari kebutuhan yang terlewat lalu mencatat kejadiannya",
  "Membuat orang lain nyaman menceritakan kesulitannya",
  "Memakai data untuk memilih di antara dua alternatif",
  "Mengubah ide menjadi contoh yang bisa dicoba",
  "Memecah tugas besar menjadi langkah dan tenggat",
  "Mencari kesepakatan ketika kebutuhan dua pihak berbeda",
  "Menemukan cara baru saat cara biasa tidak cocok",
  "Memperbaiki hasil kerja setelah menerima kritik",
];
function confirm6() {
  const row = engineering6.run(entry5),
    psy = psychologist6.run(row, entry5);
  return (
    '<div class="hint6">' +
    esc(psy.summary) +
    '</div><h3>Preferensi kerjamu</h3><p class="minor5">Empat pasangan MBTI sebagai bahan refleksi. Pilih yang paling sesuai atau biarkan belum pasti.</p>' +
    prefs6
      .map(
        ([pair, q, a, b], i) =>
          '<label class="mb6">' +
          q +
          '<select name="mb' +
          i +
          '">' +
          [
            ["?", "Belum pasti"],
            [pair[0], a],
            [pair[1], b],
          ]
            .map(
              ([k, v]) =>
                '<option value="' +
                k +
                '" ' +
                (entry5["mb" + i] === k ? "selected" : "") +
                ">" +
                v +
                "</option>",
            )
            .join("") +
          "</select><small>" +
          (psy.guess[i] === "?"
            ? "Cerita belum membedakan kedua pilihan."
            : "Petunjuk dari cerita · " + (psy.guess[i] === pair[0] ? a : b)) +
          "</small></label>",
      )
      .join("") +
    '<h3>Pengalaman dan minat</h3><p class="minor5">Dalam 30 hari terakhir, seberapa mandiri kamu melakukan hal ini dan seberapa tertarik kamu mengulanginya?</p>' +
    behavior6
      .map(
        (q, i) =>
          '<div class="rate6"><b>' +
          q +
          "</b><div>" +
          [
            ranks5,
            [
              "Belum tertarik",
              "Sedikit tertarik",
              "Tertarik",
              "Sangat tertarik",
            ],
          ]
            .map(
              (opts, j) =>
                "<label>" +
                (j ? "Minat" : "Pengalaman") +
                '<select name="' +
                (j ? "int" : "sk") +
                i +
                '"><option value="">Pilih</option>' +
                opts
                  .map(
                    (v, n) =>
                      '<option value="' +
                      n +
                      '" ' +
                      ((j ? entry5.interests : entry5.skills)[i] === n
                        ? "selected"
                        : "") +
                      ">" +
                      n +
                      " · " +
                      v +
                      "</option>",
                  )
                  .join("") +
                '</select><div class="statBar6' +
                (j ? " int" : "") +
                '"><i data-bar6="' +
                (j ? "int" : "sk") +
                i +
                '" style="width:' +
                (((j ? entry5.interests : entry5.skills)[i] ?? 0) * 100) / 3 +
                '%"></i></div></label>',
            )
            .join("") +
          "</div></div>",
      )
      .join("")
  );
}

function radar6(series, names, cap, id) {
  const cx = 294,
    cy = 190,
    rad = 128,
    steps = cap === 100 || cap % 4 === 0 ? 4 : 5;
  const point = (i, r) => [
    cx + Math.sin((i * Math.PI) / 4) * r,
    cy - Math.cos((i * Math.PI) / 4) * r,
  ];
  const vertices = (v) =>
    v.map((n, i) => point(i, (rad * n) / cap).join(",")).join(" ");
  let svg =
    '<svg viewBox="0 0 520 380" class="spider6" role="img" aria-label="Grafik radar delapan atribut. Angka tersedia di tabel.">';
  for (let i = 1; i <= steps; i++) {
    let r = (rad * i) / steps;
    svg +=
      '<circle cx="' +
      cx +
      '" cy="' +
      cy +
      '" r="' +
      r +
      '" fill="none" stroke="' +
      (i === steps ? "rgba(195,218,244,0.46)" : "rgba(195,218,244,0.34)") +
      '" stroke-width="1.25"/>';
  }
  for (let i = 0; i < 8; i++) {
    let [x, y] = point(i, rad + 10);
    svg +=
      '<path d="M' +
      cx +
      " " +
      cy +
      "L" +
      x +
      " " +
      y +
      '" stroke="rgba(195,218,244,0.26)" stroke-width="1.15"/>';
  }
  for (let i = 0; i <= steps; i++) {
    let y = cy - (rad * i) / steps,
      val = Math.round((cap * i) / steps);
    svg +=
      '<line x1="41" y1="' +
      y +
      '" x2="47" y2="' +
      y +
      '" stroke="rgba(195,218,244,0.55)" stroke-width="1.4"/><text x="37" y="' +
      (y + 5) +
      '" text-anchor="end" font-size="14" font-weight="600" fill="#c7dcf2" font-family="var(--font-mono), monospace">' +
      val +
      "</text>";
  }
  names.forEach((n, i) => {
    let [x, y] = point(i, rad + 20);
    let anchor =
      i === 0 || i === 4 ? "middle" : i > 0 && i < 4 ? "start" : "end";
    if (i === 0) y -= 5;
    else if (i === 4) y += 11;
    else y += 5;
    svg +=
      '<text x="' +
      x +
      '" y="' +
      y +
      '" text-anchor="' +
      anchor +
      '" fill="#edf6ff" font-size="15" font-weight="700">' +
      n +
      "</text>";
  });
  series
    .slice()
    .reverse()
    .forEach(({ color, name, v }, ix) => {
      let rDot = Math.max(4.6, 7.0 - ix * 1.1);
      svg +=
        '<g><polygon points="' +
        vertices(v) +
        '" fill="' +
        color +
        '" fill-opacity="0.13" stroke="' +
        color +
        '" stroke-width="2.8" stroke-linejoin="round"/>' +
        v
          .map((n, i) => {
            let [x, y] = point(i, (n * rad) / cap);
            return (
              '<circle cx="' +
              x +
              '" cy="' +
              y +
              '" r="' +
              rDot +
              '" fill="' +
              color +
              '" stroke="#061122" stroke-width="1.3"><title>' +
              names[i] +
              " · " +
              name +
              " " +
              n +
              "</title></circle>"
            );
          })
          .join("") +
        "</g>";
    });
  return (
    '<div class="paper6"><div class="radarWrap6">' +
    svg +
    '</svg><div class="keys6">' +
    series
      .map((s) => '<span style="--c:' + s.color + '">' + s.name + "</span>")
      .join("") +
    "</div></div></div>"
  );
}
function profileChart6(a) {
  let v = a.v.map((x) => Math.round((x * 100) / 3)),
    b = a.interests.map((x) => Math.round((x * 100) / 3)),
    c = b.map((x, i) => Math.max(0, x - v[i]));
  return (
    radar6(
      [
        { name: "Pengalaman", color: "#38a3f1", v },
        { name: "Minat", color: "#62d256", v: b },
        { name: "Selisih positif", color: "#e8637a", v: c },
      ],
      labels5,
      100,
    ) +
    '<p>Skala 0–100. Selisih positif menunjukkan minat yang melampaui pengalaman. Nilai ini membantu memilih latihan.</p><details class="extra6"><summary>Lihat angka per atribut</summary><table><thead><tr><th>Atribut</th><th>Pengalaman</th><th>Minat</th><th>Selisih +</th></tr></thead><tbody>' +
    v
      .map(
        (n, i) =>
          "<tr><td>" +
          labels5[i] +
          "</td><td>" +
          n +
          "</td><td>" +
          b[i] +
          "</td><td>" +
          c[i] +
          "</td></tr>",
      )
      .join("") +
    "</tbody></table><p>Nilai 0, 1, 2, 3 ditampilkan sebagai 0, 33, 67, 100. Selisih dihitung setelah pembulatan. Poin permainan tetap memakai skala awal 0–3.</p></details>"
  );
}
function insights6(a) {
  let d = a.details,
    chosenCount = d.type.includes("?")
      ? 4 - d.type.split("?").length + 1
      : 4,
    typeText = d.type.includes("?")
      ? chosenCount === 0
        ? "belum ada yang dipilih"
        : d.type.replace(/\?/g, "–") + " (" + chosenCount + " dari 4 dipilih)"
      : d.type;
  return (
    '<section class="rpanel5 ai6"><h2>Gaya kerja · ' +
    esc(
      d.type.includes("?")
        ? chosenCount + " dari 4 preferensi dipilih"
        : d.type,
    ) +
    "</h2><p>" +
    esc(d.style) +
    '</p><div class="read6">' +
    [
      [
        "Pemetaan Masalah & Kegiatan",
        "Masalah · " +
          opts.masalah[a.p.masalah] +
          " / Kegiatan · " +
          opts.kemampuan[a.p.kemampuan] +
          ". " +
          (d.manual
            ? "Ada koreksi pengguna."
            : "Kategori dicocokkan dari tulisanmu."),
      ],
      ["Pola Perilaku dalam Cerita", d.summary + " Preferensi · " + typeText + "."],
      [
        "Fokus Pengembangan Awal",
        d.clue + " Fokus latihan · " + labels5[a.focus].toLowerCase() + ".",
      ],
    ]
      .map(([t, x]) => "<div><b>" + t + "</b><p>" + esc(x) + "</p></div>")
      .join("") +
    '</div><details class="extra6"><summary>Periksa alasan rekomendasi</summary><p>' +
    esc(
      "Petunjuk masalah · " +
        (d.problem.clues.join(", ") || "belum cukup jelas") +
        ". Petunjuk kegiatan · " +
        (d.skill.clues.join(", ") || "belum cukup jelas") +
        ".",
    ) +
    "</p>" +
    d.reasons.map((r) => "<p>" + esc(r) + "</p>").join("") +
    '<p>Minat tidak menambah poin. Jika pengalaman sama rendah, minat lebih tinggi menentukan prioritas latihan. Tinjau jawaban sebelum mengunci akun jika ada kategori yang perlu dikoreksi.</p></details><p class="minor5">Tiga modul lokal (penyiapan data, analisis narasi, dan pemeringkatan awal) memakai aturan, kosakata, dan kemiripan teks TF-IDF. Tanda – berarti belum pasti. Preferensi terinspirasi MBTI untuk refleksi pribadi, bukan diagnosis resmi.</p></section>'
  );
}

function valid5(i, f = entry5) {
  if (!f || !Array.isArray(f.skills) || f.skills.length !== 8) return false;
  let match = (k) => Object.hasOwn(opts[k], f[k]);
  if (i === 0) return match("akses");
  if (problem7(i, f)) return false;
  const ok = (k) => clean6(f[k]).length >= 8;
  if (i === 1) return ok("issue") && ok("activity");
  if (i === 2)
    return (
      match("cara") &&
      Object.hasOwn(barriers5, f.barrier) &&
      (f.barrier !== "lain" || clean6(f.custom).length >= 3) &&
      /^\d+$/.test(f.menit) &&
      +f.menit >= 1 &&
      +f.menit <= 1440 &&
      /^\d+$/.test(f.biaya_rp) &&
      Number.isSafeInteger(+f.biaya_rp)
    );
  if (i === 3) return ["story", "setback", "drive"].every(ok);
  return [...f.skills, ...f.interests].every(
    (n) => Number.isInteger(n) && n >= 0 && n <= 3,
  );
}
function fresh5() {
  if (starting4) return;
  clearTimeout(pending);
  close();
  hide();
  starting4 = true;
  origin5 = null;
  at5 = 0;
  entry5 = {
    interests: Array(8).fill(null),
    skills: Array(8).fill(null),
    menit: "20",
    biaya_rp: "0",
  };
  try {
    let z = JSON.parse(sessionStorage.getItem(draftKey5()));
    if (
      z &&
      z.form?.skills?.length === 8 &&
      Array.isArray(z.form.skills) &&
      Number.isInteger(z.index) &&
      z.index >= 0 &&
      z.index <= 5
    ) {
      entry5 = z.form;
      at5 = z.index;
      for (let i = 0; i < at5; i++)
        if (!valid5(i)) {
          at5 = i;
          break;
        }
    }
  } catch {}
  document.body.classList.add("enroll");
  enter.hidden = false;
  screen5();
  resume9();
}
function constellation5() {
  const ticks = Array.from(
    { length: 64 },
    (_, i) =>
      '<path d="M150 16v' +
      (i % 4 ? 4 : 11) +
      '" transform="rotate(' +
      i * 5.625 +
      ' 150 150)" stroke="' +
      (i % 4 ? "#6e4fb8" : "#c4a7ff") +
      '"/>',
  ).join("");
  return (
    '<svg class="orb5" viewBox="0 0 300 300" aria-hidden="true"><defs><radialGradient id="glow5"><stop stop-color="#c4a7ff" stop-opacity=".82"/><stop offset=".4" stop-color="#7c3aed" stop-opacity=".38"/><stop offset="1" stop-color="#5e1fc8" stop-opacity="0"/></radialGradient><linearGradient id="ice5" x1="0" y1="0" x2=".86" y2="1"><stop stop-color="#f2ecff"/><stop offset=".45" stop-color="#a283fb"/><stop offset="1" stop-color="#72c8ff"/></linearGradient></defs><circle cx="150" cy="150" r="149" fill="url(#glow5)"/><g stroke="#6e4fb8" stroke-width=".85" fill="none"><circle cx="150" cy="150" r="138"/><circle cx="150" cy="150" r="115"/><circle cx="150" cy="150" r="88" stroke-dasharray="3 4"/><path d="M150 1v298M1 150h298M43 43l214 214M43 257L257 43"/><path d="M150 27 273 150 150 273 27 150Z"/><path d="M67 67h166v166H67z"/>' +
    ticks +
    '</g><g fill="url(#ice5)"><path d="M150 4l5 27-5 11-5-11zM150 296l-5-27 5-11 5 11zM5 150l26-5 12 5-12 5zM295 150l-26 5-12-5 12-5z"/><path d="M150 44 216 150 150 256 84 150Z" fill="#1b0f38" stroke="#c4a7ff" stroke-width="1.8"/><path d="M150 60 201 150 150 241 99 150Z"/><path d="M150 60V150L99 150Z" fill="#e6dcff"/><path d="M150 150H201L150 241Z" fill="#5e1fc8"/><path d="M150 87L179 150 150 214 121 150Z" fill="#22114a"/><path d="M150 100 159 141 190 150 159 159 150 200 141 159 110 150 141 141Z" fill="#b8e6ff"/></g></svg>'
  );
}

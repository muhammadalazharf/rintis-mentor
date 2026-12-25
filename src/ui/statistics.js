const attributes = attr.concat([
  "Perencanaan",
  "Negosiasi",
  "Kreativitas",
  "Ketangguhan",
]);
const drives = [
  "Makna",
  "Pemberdayaan",
  "Relasi sosial",
  "Kejutan",
  "Menghindari rugi",
  "Kelangkaan",
  "Kepemilikan",
  "Pencapaian",
];
const qs = [
  "Misinya terasa berarti untuk tujuan usahaku.",
  "Aku bebas memilih strategi dan mencoba ide baru.",
  "Dukungan atau masukan orang lain membuatku bersemangat.",
  "Aku penasaran tantangan apa yang datang berikutnya.",
  "Aku terdorong karena khawatir kehilangan kesempatan.",
  "Aku tertarik karena waktu tantangan terbatas.",
  "Aku senang membangun profil dan hasil karyaku sendiri.",
  "Melihat kemajuan membuatku ingin terus belajar.",
];
let which = 0,
  compare = -1;
function attributesAt(g, list) {
  let v = initial5();
  for (let r of Object.values(data().awards || {})) v[prizes[r.i].sk]++;
  for (let j = 0; j < g; j++) {
    if (j === 0 && mode === "pribadi") {
      let f = records5().focus;
      v[f] += 2;
      v[f === 4 ? 0 : 4] += 2;
    } else {
      v[main[j][3]] += 2;
      v[[4, 6, 7, 4, 5][j]] += 2;
    }
  }
  for (let l of list) {
    let n = +l.id[1],
      b = l.id[0] === "r";
    v[l.sk] += b ? 3 : 1;
    v[(b ? [5, 4, 7, 6] : [4, 5, 4, 6])[n]] += b ? 2 : 1;
  }
  return v;
}
function snapshot(name) {
  let d = data();
  d.history ??= [];
  d.history.push({
    name,
    at: Date.now(),
    g: s.g,
    val: attributesAt(s.g, d.log),
    xp: points(),
  });
}
function polygon(v, names, prev, cap) {
  return radar6(
    [
      { name: "Sekarang", color: "#38a3f1", v },
      { name: "Pembanding", color: "#62d256", v: prev },
    ],
    names,
    cap,
  );
}
function chron(hist) {
  if (!hist.length) return "";
  let a = [{ xp: 0, name: "Awal" }, ...hist],
    max = Math.max(100, ...a.map((r) => r.xp));
  let pos = (j) => [12 + (j * 396) / (a.length - 1), 79 - (a[j].xp * 65) / max];
  let path = a.map((r, j) => pos(j).join(",")).join(" ");
  return (
    '<div class="qchron"><div class="qrow"><b>Jejak poin</b><span class="qmono">' +
    points() +
    " poin · " +
    hist.length +
    ' bab</span></div><svg viewBox="0 0 420 95" aria-label="Grafik akumulasi poin per bab" role="img"><path d="M12 14H408M12 46H408M12 79H408" stroke="#36577c" stroke-dasharray="3 4"/><polygon points="12,79 ' +
    path +
    ' 408,79" fill="#1477c333"/><polyline points="' +
    path +
    '" stroke="#65dcff" stroke-width="2.2" fill="none"/>' +
    a
      .map(
        (r, j) =>
          '<circle cx="' +
          pos(j)[0] +
          '" cy="' +
          pos(j)[1] +
          '" r="' +
          (j === compare + 1 ? 5 : 3.5) +
          '" fill="' +
          (j === compare + 1 ? "#c89bff" : "#71e8ff") +
          '"><title>' +
          esc(r.name) +
          " · " +
          r.xp +
          " poin</title></circle>",
      )
      .join("") +
    '</svg><div class="qrow"><span class="qmono">Awal · 0 poin</span><span class="qmono">Sekarang · ' +
    points() +
    " poin</span></div></div>"
  );
}
function preview5() {
  return mode === "pribadi"
    ? '<div class="startRow5"><div><b>' +
        esc(records5().role) +
        "</b> · Fokus awal " +
        labels5[records5().focus].toLowerCase() +
        "</div>" +
        bt("origin", "Profil & SWOT") +
        "</div>"
    : "";
}
function statusView() {
  let d = data(),
    m = which === 1,
    labels = m ? drives : attributes,
    hist = m ? d.mood || [] : d.history || [],
    blank = m ? Array(8).fill(0) : initial5(),
    current = m ? hist.at(-1)?.val || blank : attributesAt(s.g, d.log),
    prior = hist[compare]?.val || blank,
    cap = m ? 5 : Math.max(10, 5 * Math.ceil(Math.max(...current) / 5));
  let list = hist
    .slice(0, -1)
    .map(
      (r, i) =>
        '<option value="' +
        i +
        '" ' +
        (i === compare ? "selected" : "") +
        ">" +
        esc(r.name) +
        " · " +
        new Date(r.at).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
        }) +
        "</option>",
    )
    .join("");
  let desc = m
    ? "Delapan pendorong motivasi berdasarkan Octalysis dari Yu-kai Chou. Nilai berasal dari refleksimu sendiri, bukan diagnosis atau skor kemampuan."
    : "Nilai sekarang adalah titik awal ditambah poin misi dan lencana. Selisih menunjukkan progres bermain. Skala grafik menyesuaikan nilai tertinggi.";
  let base =
    m && !hist.length
      ? '<div class="qnote2">Belum ada refleksi. Isi delapan penilaian singkat untuk melihat pola motivasimu.</div>'
      : "";
  return (
    (m ? "" : preview5()) +
    '<div class="qpanel qplainpad"><div class="qrow qwrap"><div><div class="qey">Status pemain</div><h2 style="margin:7px 0 12px">' +
    (m ? "Profil motivasi" : "Perkembangan atribut") +
    '</h2></div><div class="qflex">' +
    bt("view:0", "Atribut", m ? "" : "cta") +
    bt("view:1", "Octalysis", m ? "cta" : "") +
    '</div></div><p style="margin:9px 0">' +
    desc +
    "</p>" +
    base +
    '<div class="qradar"><div>' +
    polygon(current, labels, prior, cap) +
    '</div><div><label>Bandingkan dengan<select id="qcompare"><option value="-1">' +
    (m
      ? "Tanpa pembanding"
      : mode === "pribadi"
        ? "Wawancara awal"
        : "Awal latihan") +
    "</option>" +
    list +
    "</select></label>" +
    labels
      .map(
        (l, i) =>
          '<div class="qrow qmetric"><span>' +
          l +
          "</span><b>" +
          current[i] +
          (m ? " / " + cap : " poin") +
          ' &nbsp; <span class="qmono">' +
          (m && compare === -1
            ? ""
            : (current[i] >= prior[i] ? "+" : "") + (current[i] - prior[i])) +
          "</span></b></div>",
      )
      .join("") +
    "</div></div>" +
    (m
      ? '<div class="qnote2">' +
        (hist.length
          ? current[4] >= 4 || current[5] >= 4
            ? "Tekanan waktu atau takut kehilangan kesempatan cukup kuat. Coba mode tanpa timer dan nonaktifkan kejutan kapan saja."
            : "Pendorong terkuat saat ini · " +
              labels
                .filter((l, i) => current[i] === Math.max(...current))
                .join(", ") +
              "."
          : "Isi sesuai pengalamanmu, dari 1 (tidak terasa) sampai 5 (sangat terasa).") +
        '</div><div class="qmot"><b>White Hat · dorongan positif</b><p>Makna, pencapaian, dan pemberdayaan. Pilih target yang ingin kamu kuasai.</p><b>Black Hat · tekanan situasional</b><p>Kelangkaan, kejutan, dan menghindari kerugian. Gunakan timer hanya saat membantu fokus.</p><b>Faktor sosial dan pribadi</b><p>Relasi sosial dan kepemilikan dapat mendukung keduanya.</p></div><div class="qflex qwrap">' +
        bt("survey", "Isi refleksi", "cta") +
        bt("edit", "Atur kejutan") +
        "</div>"
      : '<div class="qnote2">' +
        points() +
        " poin terkumpul · Level " +
        lv() +
        " · " +
        (100 - (points() % 100)) +
        " poin ke level berikutnya. " +
        (nextTrial() !== undefined
          ? "Saran latihan · " + trials[nextTrial()][0] + "."
          : "Seluruh latihan dasar selesai.") +
        "</div>" +
        bt("back", "Kembali ke quest", "cta")) +
    "</div>" +
    '<div class="qpanel"><div class="qplainpad"><h3>' +
    (m ? "Riwayat refleksi" : "Kronik perjalanan") +
    "</h3></div>" +
    (!m ? chron(hist) : "") +
    hist
      .slice()
      .reverse()
      .map(
        (r, i) =>
          '<div class="qline"><div class="qindex">' +
          String(hist.length - i).padStart(2, "0") +
          '</div><div class="qgrow"><h3>' +
          esc(r.name) +
          "</h3><p>" +
          new Date(r.at).toLocaleString("id-ID") +
          (m ? "" : " · " + r.xp + " poin · Rank " + level[r.g]) +
          "</p></div>" +
          (i
            ? bt("versus:" + (hist.length - 1 - i), "Bandingkan", "plain")
            : '<span class="qmono">Terbaru</span>') +
          "</div>",
      )
      .join("") +
    (!hist.length ? '<div class="qplainpad">Belum ada catatan.</div>' : "") +
    "</div>"
  );
}
function survey() {
  pop(
    "Refleksi · Octalysis",
    "Apa yang memotivasimu?",
    "<p>1 = tidak terasa · 5 = sangat terasa. Tidak ada jawaban benar atau salah, dan refleksi tidak memberi poin.</p>" +
      qs
        .map(
          (q, i) =>
            "<label>" +
            q +
            '<select id="survey' +
            i +
            '"><option value="">Pilih nilai</option>' +
            [1, 2, 3, 4, 5].map((n) => "<option>" + n + "</option>").join("") +
            "</select></label>",
        )
        .join("") +
      act(bt("submitsurvey", "Simpan refleksi", "cta")),
  );
}

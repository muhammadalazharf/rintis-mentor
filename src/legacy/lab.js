const Lab32 = (() => {
  const trainPairs = [
    [
      [1, 1, 0.8],
      [0, 1, 0.8],
    ],
    [
      [1, 0, 0.8],
      [0, 1, 1],
    ],
    [
      [1, 1, 0.3],
      [1, 0, 0.3],
    ],
    [
      [1, 1, 0.8],
      [1, 1, 0.4],
    ],
    [
      [1, 1, 0],
      [0, 0, 1],
    ],
    [
      [1, 1, 0.4],
      [1, 0, 0.9],
    ],
    [
      [0, 1, 1],
      [0, 1, 0.1],
    ],
    [
      [1, 0, 0.5],
      [0, 0, 0.9],
    ],
  ];
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  function fit(pairs) {
    let w = [0, 0, 0];
    for (let k = 0; k < 200; k++) {
      let g = w.map((x) => -0.03 * x);
      for (const [hi, lo] of pairs) {
        let z = hi.map((x, i) => x - lo[i]);
        let f = 1 / (1 + Math.exp(dot(w, z)));
        g = g.map((v, i) => v + (z[i] * f) / pairs.length);
      }
      w = w.map((v, i) => v + 0.25 * g[i]);
    }
    return w;
  }
  const weights = fit(trainPairs);
  const tasks = [
    ["Q1", "Susun pertanyaan netral", 4, "COLLECT", "field"],
    ["Q2", "Rangkum bukti yang sudah ada", 2, "COLLECT", "desk"],
    ["Q3", "Tentukan kriteria keberhasilan contoh", 5, "TEST", "desk"],
    ["Q4", "Susun langkah observasi untuk uji contoh", 3, "TEST", "field"],
    ["Q5", "Periksa kembali definisi segmen", 4, "REVIEW", "desk"],
    ["Q6", "Susun pertanyaan tentang cara lama", 3, "REVIEW", "field"],
    ["Q7", "Tandai satu asumsi yang belum diuji", 1, "ANY", "desk"],
  ];
  function rankTasks(status, time, goal, w = weights) {
    if (
      !["COLLECT", "REVIEW", "TEST"].includes(status) ||
      !Number.isInteger(time) ||
      time < 1 ||
      time > 30 ||
      !["desk", "field"].includes(goal)
    )
      return [];
    let rows = tasks
      .filter((t) => t[2] <= time && (t[3] === status || t[3] === "ANY"))
      .map(([id, title, min, stage, pref]) => ({
        id,
        title,
        min,
        x: [+(stage === status), +(goal === pref), 1 - min / time],
      }));
    if (
      !Array.isArray(w) ||
      w.length !== 3 ||
      w.some((x) => !Number.isFinite(x) || Math.abs(x) > 10)
    )
      return rows.map((t) => ({ ...t, fallback: true }));
    return rows
      .map((t) => ({ ...t, score: dot(w, t.x) }))
      .sort(
        (a, b) =>
          b.score - a.score || a.min - b.min || a.id.localeCompare(b.id),
      );
  }
  const docs = [
    [
      "B01",
      "COLLECT",
      "wawancara pengalaman bukti pertanyaan",
      "Tanyakan kejadian terakhir dan cara orang tersebut menanganinya.",
    ],
    [
      "B02",
      "COLLECT",
      "sampel kode peserta pengulangan duplikat",
      "Gunakan kode yang sama untuk satu orang. Pengulangan tidak menambah jumlah peserta.",
    ],
    [
      "B03",
      "TEST",
      "contoh solusi uji observasi",
      "Tentukan tugas yang bisa diamati dan kriteria berhasil sebelum menunjukkan contoh.",
    ],
    [
      "B04",
      "REVIEW",
      "segmen asumsi tinjau dugaan",
      "Periksa apakah narasumber berada dalam segmen yang ditentukan.",
    ],
    [
      "B05",
      "CHECK",
      "konflik catatan koreksi",
      "Periksa sumber dua jawaban yang bertentangan sebelum menyimpulkan.",
    ],
    [
      "B06",
      "PAUSE",
      "jeda batas putaran",
      "Dokumentasikan hasil yang belum tegas sebelum merancang putaran baru.",
    ],
  ].map(([id, status, tags, quote]) =>
    Object.freeze({ id, status, tags, quote, version: 1 }),
  );
  const terms = (t) => [
    ...new Set(
      String(t)
        .toLowerCase()
        .match(/[a-z0-9]+/g) || [],
    ),
  ];
  function retrieve(status, q) {
    let tokens = terms(q);
    if (!tokens.length) return null;
    let hits = docs
      .filter((d) => d.status === status)
      .map((d) => ({
        d,
        n: terms(d.tags).filter((x) => tokens.includes(x)).length,
      }))
      .sort((a, b) => b.n - a.n);
    return hits[0]?.n &&
      hits[0].n / tokens.length >= 0.5 &&
      hits[0].n !== hits[1]?.n
      ? hits[0].d
      : null;
  }
  function draft(d, q, time, goal) {
    let task = rankTasks(d.act, time, goal)[0],
      doc = retrieve(d.act, q);
    if (!doc || !task) return null;
    return {
      ref: doc.id,
      v: doc.version,
      quote: doc.quote,
      task: task.id,
      y: d.y,
      z: d.n,
      u: d.u,
      q: d.base.q,
      status: d.act,
      time,
      goal,
    };
  }
  function verify(v, d, q, time, goal) {
    let ref = draft(d, q, time, goal);
    return (
      !!v &&
      !!ref &&
      Object.keys(v).length === Object.keys(ref).length &&
      Object.keys(ref).every((k) => Object.hasOwn(v, k) && v[k] === ref[k])
    );
  }
  return { rankTasks, weights, trainPairs, fit, docs, retrieve, draft, verify };
})();
function labCard(d) {
  if (!lab) return "";
  const defaults = {
    TEST: "uji contoh",
    COLLECT: "wawancara",
    REVIEW: "tinjau segmen",
    CHECK: "konflik",
    PAUSE: "jeda",
  };
  return (
    '<div class="scopeBox"><div class="over">Eksperimen Level 4 · data sintetis</div><h3>Latihan mana yang cocok?</h3><div class="fields"><label>Waktu (1–30 menit)<input id="lrTime" type="number" min="1" max="30" value="5"></label><label>Fokus<select id="lrGoal"><option value="desk">Menelaah bukti</option><option value="field">Menyiapkan pertanyaan</option></select></label></div><div id="rankOut"></div><label>Cari panduan internal<input id="ragQuery" maxlength="100" value="' +
    defaults[d.act] +
    '"></label><div id="ragOut" aria-live="polite"></div><details><summary>Asal saran</summary><small>Urutan dipelajari dari delapan pasangan sintetis. Skor hanya untuk membandingkan latihan. Pencarian memakai kata kunci dan templat lokal, tanpa model bahasa. Coba kata “duplikat” saat mengumpulkan bukti.</small></details></div>'
  );
}
function wireLab(d) {
  if (!$("rankOut")) return;
  function show() {
    const tasks = Lab32.rankTasks(
        d.act,
        Number($("lrTime").value),
        $("lrGoal").value,
      ),
      q = $("ragQuery").value;
    $("rankOut").innerHTML = tasks.length
      ? tasks
          .map(
            (t, i) =>
              '<div class="scopeRow"><b>' +
              (i + 1) +
              ". " +
              t.title +
              "</b><small>" +
              t.min +
              " menit · " +
              (t.fallback ? "aturan lokal" : "skor " + t.score.toFixed(2)) +
              "</small></div>",
          )
          .join("")
      : "<small>Periksa waktu atau selesaikan konflik dan jeda dahulu.</small>";
    const args = [d, q, Number($("lrTime").value), $("lrGoal").value],
      v = Lab32.draft(...args);
    $("ragOut").innerHTML = Lab32.verify(v, ...args)
      ? "<p>" +
        v.y +
        " mendukung dan " +
        v.z +
        " menyangkal. Latihan teratas — " +
        tasks[0].title.toLowerCase() +
        ".</p><small>Panduan internal " +
        v.ref +
        " · v" +
        v.v +
        "</small><p>“" +
        esc(v.quote) +
        "”</p>"
      : "<small>Tidak ada rujukan tunggal yang cocok dengan misi dan kata kunci. Ikuti panduan utama atau persempit kata kunci.</small>";
  }
  for (let id of ["lrTime", "lrGoal", "ragQuery"]) $(id).oninput = show;
  show();
}

function freshCode(rs) {
  return (
    Array.from({ length: 60 }, (_, i) => cod(i + 1)).find(
      (k) => !rs.some((r) => r.person === k),
    ) || ""
  );
}
function codeChoices(id, rows = evidenceRows(id)) {
  const pending = !lab && s.a?.id === id && s.a.confirmed ? s.a.code : null;
  if (!lab) rows = pool(id);
  let ids = [
    ...new Set(rows.map((r) => r.person).concat(pending ? [pending] : [])),
  ].sort();
  let fresh = freshCode(ids.map((person) => ({ person }))),
    existing = ids;
  return (
    (fresh
      ? '<option value="' + fresh + '">' + fresh + " · Orang baru</option>"
      : "") +
    existing
      .filter((p) => !rows.some((r) => r.person === p && r.answer === "stop"))
      .map(
        (p) =>
          '<option value="' +
          esc(p) +
          '">' +
          esc(p) +
          (p === pending ? " · Peserta aktif" : " · Pernah dicatat") +
          "</option>",
      )
      .join("")
  );
}
let permit = null;
function stopped(id, code) {
  return (
    !!code && pool(id).some((r) => r.person === code && r.answer === "stop")
  );
}
function eligibleCodes(id) {
  const rows = evidenceRows(id);
  return [
    ...new Set(
      rows
        .filter(
          (r) =>
            r.answer === "yes" &&
            !stopped(id, r.person) &&
            !rows.some((x) => x.person === r.person && x.answer === "no"),
        )
        .map((r) => r.person),
    ),
  ];
}
function advise(d, id) {
  const a = s.a?.id === id ? s.a : null;
  if (
    !a?.offer &&
    !stopped(id, a?.code) &&
    d.act === "COLLECT" &&
    !codeChoices(id).length
  )
    return { id: "PAUSE", reason: "Tidak ada kode yang tersedia", minutes: 0 };
  return Bayes.adapt(d, {
    time: s.p?.menit ?? 20,
    budget: s.p?.biaya_rp ?? 0,
    cost: role(id).biaya_rp,
    duration: role(id).menit,
    access:
      d.act === "TEST"
        ? !!s.p &&
          permit?.id === id &&
          permit.scope === ix(id) &&
          eligibleCodes(id).includes(permit.code)
        : !!a?.confirmed && !a?.evaluation,
    stop: stopped(id, a?.code),
    blocked: !!a?.offer && (!a.outcome || a.open),
  });
}
function mini(i) {
  const d = Bayes.aggregate(evidenceRows(i.id)),
    m = advise(d, i.id);
  return (
    '<div class="mini"><span class="over">Misi riset · Level 3</span><br><b>' +
    bm[m.id] +
    "</b><small>" +
    d.total +
    " jawaban terarah · " +
    d.u +
    " belum pasti. " +
    (d.total
      ? "Rentang 90%: " + pct(d.base.lo) + " – " + pct(d.base.hi)
      : "Belum ada estimasi berbasis jawaban.") +
    "</small>" +
    btn("Buka analisis", "bayes") +
    "</div>"
  );
}
let lab = false,
  focusId = "I01",
  synthetic = [];
const fake = (yes, no) =>
  Array.from({ length: yes + no }, (_, i) => ({
    person: cod(i + 1),
    answer: i < yes ? "yes" : "no",
    from: "Contoh",
  }));
function chart(d) {
  const z = d.base,
    a = z.a,
    b = z.b,
    pts = Array.from(
      { length: 201 },
      (_, i) => Math.pow(i / 200, a - 1) * Math.pow(1 - i / 200, b - 1),
    ),
    max = Math.max(...pts);
  const X = (x) => 25 + 410 * x,
    Y = (y) => 159 - (y / max) * 125;
  let line = pts.map((p, i) => X(i / 200) + "," + Y(p)).join(" ");
  return (
    '<svg viewBox="0 0 460 204" role="img" aria-label="Kurva distribusi Beta dengan batas 50 persen dan selang kredibel 90 persen"><path d="M25 159H435" stroke="#627a93"/><rect x="' +
    X(z.lo) +
    '" y="24" width="' +
    410 * (z.hi - z.lo) +
    '" height="135" fill="#477491" opacity=".22"/><polygon points="25,159 ' +
    line +
    ' 435,159" fill="#35bfab" opacity=".23"/><polyline points="' +
    line +
    '" stroke="#75efd6" stroke-width="3" fill="none"/><path d="M230 20V159" stroke="#ffd491" stroke-width="2" stroke-dasharray="4 5"/><path d="M' +
    X(z.mu) +
    ' 30V159" stroke="#b3f9ee" stroke-width="1.5"/><g fill="#bdcde1" font-size="14" text-anchor="middle">' +
    [0, 0.25, 0.5, 0.75, 1]
      .map((v) => '<text x="' + X(v) + '" y="182">' + v * 100 + "%</text>")
      .join("") +
    "</g></svg>"
  );
}
function openB(demo) {
  permit = null;
  lab = demo;
  focusId = lab ? "I01" : s.a?.id || s.past.at(-1)?.id || "I01";
  if (lab) synthetic = fake(2, 1);
  bRender();
  $("bayes").showModal();
  $("bayes").scrollTop = 0;
}
function bRender(msg = "") {
  const rows = lab ? synthetic : evidenceRows(focusId),
    d = Bayes.aggregate(rows),
    z = d.base,
    idea = role(focusId),
    m = lab ? Bayes.adapt(d, { access: true }) : advise(d, focusId);
  const yes = d.total < 60 ? Bayes.decide(d.y + 1, d.n) : d,
    no = d.total < 60 ? Bayes.decide(d.y, d.n + 1) : d;
  $("bMode").textContent = lab
    ? "Eksperimen sementara · tanpa poin"
    : "Level 3 · " + mode;
  const sel = lab
    ? '<div class="row">' +
      btn("2 dari 3", "sim23") +
      btn("3 dari 3", "sim33") +
      btn("1 dari 4", "sim14") +
      btn("5 dari 6", "sim56") +
      btn("Kosongkan", "sim0") +
      btn("Coba pemeringkat dan panduan ↓", "simLab") +
      "</div>"
    : '<label>Pilih dugaan<select id="bIdea">' +
      catalog
        .map(
          (i) =>
            '<option value="' +
            i.id +
            '" ' +
            (i.id === focusId ? "selected" : "") +
            ">" +
            i.judul +
            "</option>",
        )
        .join("") +
      "</select></label>";
  const bar = (t, x) =>
    '<div class="gline"><span>' +
    t +
    '</span><i><b style="width:' +
    100 * x +
    '%"></b></i><strong>' +
    pct(x) +
    "</strong></div>";
  const opts = codeChoices(focusId, rows);
  const permission =
    m.id === "VERIFY"
      ? s.p
        ? '<label>Peserta yang memberi izin uji<select id="testCode">' +
          eligibleCodes(focusId)
            .map((k) => "<option>" + k + "</option>")
            .join("") +
          "</select></label>" +
          btn("Konfirmasi izin untuk sesi panel ini", "bPermit")
        : "<small>Lengkapi profil untuk memeriksa waktu dan anggaran.</small>"
      : "";
  $("bContent").innerHTML =
    '<div class="bgrid"><div class="panel">' +
    sel +
    (lab ? "" : groupUI(focusId)) +
    '<h2 style="margin-top:14px">' +
    idea.judul +
    "</h2><p>" +
    idea.dugaan +
    '</p><div class="stats"><div><strong>' +
    d.y +
    "</strong><small>Mendukung</small></div><div><strong>" +
    d.n +
    "</strong><small>Menyangkal</small></div><div><strong>" +
    d.u +
    '</strong><small>Belum pasti</small></div></div><div class="over">Proporsi laporan masalah · Beta(' +
    z.a +
    ", " +
    z.b +
    ')</div><div class="metric">' +
    pct(z.mu) +
    "</div><small>" +
    (d.total
      ? "Rerata posterior · rentang kredibel 90%"
      : "Asumsi awal tanpa jawaban terarah · rentang 90%") +
    "<br>" +
    pct(z.lo) +
    " – " +
    pct(z.hi) +
    "</small>" +
    chart(d) +
    "<small>Area tegak biru menunjukkan rentang 90%. Garis kuning menandai ambang separuh responden. Garis terang menunjukkan rerata.</small><hr><h3>Seberapa kuat dukungan bahwa proporsi melebihi 50%?</h3>" +
    bar("Beta(1,1)", d.models[0].q) +
    bar("Beta(1,2)", d.models[1].q) +
    bar("Beta(2,1)", d.models[2].q) +
    '<p class="sm">Ini keyakinan model terhadap frekuensi laporan pada kelompok sebanding. Angka ini tidak mengukur peluang orang membeli atau keberhasilan bisnis.</p></div>' +
    '<div class="panel"><div class="over">Misi riset · ' +
    d.act +
    "</div><h2>" +
    bm[m.id] +
    "</h2><p>" +
    bd[m.id] +
    (!lab && m.id === "TEST"
      ? " Izin sesi ini untuk " + esc(permit.code) + " saja."
      : "") +
    "</p>" +
    permission +
    (m.id !== d.act ? "<small>" + m.reason + ".</small>" : "") +
    '<div class="note"><b>Aturan keputusan</b><small>Mulai setelah tiga jawaban terarah. Uji contoh bila ketiga nilai mencapai 80%. Tinjau dugaan bila semuanya paling tinggi 20%. Di antaranya, tambah bukti atau jeda mulai 12 jawaban. Konflik diperiksa lebih dulu.</small></div>' +
    "<h3>Tambah satu catatan</h3><small>" +
    idea.pertanyaan +
    "</small>" +
    (opts
      ? '<div class="fields"><label>Kode peserta<select id="bPerson">' +
        opts +
        '</select></label><label>Temuan<select id="bAnswer"><option value="" selected disabled>Pilih hasil wawancara</option>' +
        Object.entries(bLabels)
          .map(([k, v]) => '<option value="' + k + '">' + v + "</option>")
          .join("") +
        "</select></label></div><small>Gunakan kode sama untuk orang yang sama. Pilih “Mendukung” hanya bila ada kejadian sesuai dugaan, “Menyangkal” bila ada alasan. Kategori ditentukan olehmu.</small>" +
        actions(
          primary("Tambah catatan", "bAdd"),
          btn("Urungkan tambahan", "bUndo"),
        )
      : btn("Urungkan tambahan", "bUndo")) +
    '<small role="status" class="accent">' +
    esc(msg) +
    "</small><details><summary>Lihat " +
    rows.length +
    " catatan · " +
    d.conflicts +
    " konflik</summary>" +
    rows
      .map(
        (r) =>
          "<small>" +
          esc(r.person) +
          " · " +
          bLabels[r.answer] +
          " · " +
          esc(r.from) +
          "</small>",
      )
      .join("") +
    (lab
      ? ""
      : "<small>Koreksi panel · " +
        panelRows(focusId)
          .filter((r) => r.voided)
          .map((r) => esc(r.person) + " " + bLabels[r.answer])
          .join(", ") +
        "</small>") +
    "<small>Pengulangan dihitung sekali. Jawaban berlawanan dikeluarkan dari hitungan. Penolakan kontak tidak dapat diurungkan di panel pribadi atau latihan. Status tidak bersedia mengakhiri kontak. Urungkan hanya untuk memperbaiki salah input panel.</small></details>" +
    (d.total + d.u < 60 &&
    !d.conflicts &&
    d.act === "COLLECT" &&
    m.id === "COLLECT"
      ? '<hr><h3>Simulasi statistik saja · tanpa izin tindakan</h3><p class="sm">Dengan prior Beta(1,1), peluang proporsi melebihi separuh menjadi:</p>' +
        bar("Mendukung", d.nextYes) +
        bar("Menyangkal", d.nextNo) +
        "<small>Jika mendukung → " +
        bm[yes.act] +
        ".<br>Jika menyangkal → " +
        bm[no.act] +
        ".<br>Penurunan varians harapan dari satu jawaban terarah: " +
        pct(d.impact / z.variance) +
        ".</small>"
      : "") +
    (lab ? "" : summary(focusId)) +
    nextStep(d) +
    "<hr><small>" +
    (lab
      ? "Data eksperimen dihapus saat dibuka ulang."
      : notice ||
        "Hitungan terpisah per mode, ide, segmen dan putaran. Tidak mengubah poin, izin menawarkan, atau transaksi.") +
    "</small></div>" +
    labCard(d) +
    "</div>";
  if (lab) wireLab(d);
  if ($("scopeSel"))
    $("scopeSel").onchange = (e) => {
      let ok = moveScope(focusId, Number(e.target.value));
      bRender(ok ? "Kelompok aktif berubah." : "Tidak dapat berpindah.");
    };
  if ($("bIdea"))
    $("bIdea").onchange = (e) => {
      permit = null;
      focusId = e.target.value;
      bRender();
    };
}
function bAction(a) {
  if (a === "scopeCreate" && !lab) {
    let seg = $("segName").value;
    if (!moveScope(focusId, 0, seg)) {
      bRender("Lengkapi segmen atau akhiri percobaan aktif.");
      return;
    }
    bRender("Kelompok baru siap dipakai.");
    $("bayes").scrollTop = 0;
    return;
  }
  if (a === "bayes" || a === "bayesDemo") {
    openB(a === "bayesDemo");
    return;
  }
  if (lab && a === "simLab") {
    $("lrTime").focus();
    $("lrTime").scrollIntoView({ block: "center" });
    return;
  }
  if (lab && a.startsWith("sim")) {
    let cases = {
      sim23: [2, 1],
      sim33: [3, 0],
      sim14: [1, 3],
      sim56: [5, 1],
      sim0: [0, 0],
    };
    synthetic = fake(...cases[a]);
    bRender();
    return;
  }
  if (
    a === "bPermit" &&
    !lab &&
    $("testCode") &&
    eligibleCodes(focusId).includes($("testCode").value)
  ) {
    permit = { id: focusId, scope: ix(focusId), code: $("testCode").value };
    bRender();
    return;
  }
  permit = null;
  let list = lab ? synthetic : ((s.research ??= {})[bucket(focusId)] ??= []);
  if (a === "bUndo") {
    let last = list.findLast((r) => r.from === "Panel" && !r.voided);
    if (!last) {
      bRender("Tidak ada tambahan dari panel yang dapat diurungkan.");
      return;
    }
    if (!lab && last.answer === "stop") {
      bRender("Penolakan kontak tetap berlaku untuk kode ini.");
      return;
    }
    if (
      !lab &&
      !confirm("Urungkan catatan panel terakhir untuk memperbaiki salah input?")
    )
      return;
    if (lab) list.pop();
    else last.voided = true;
  } else if (a === "bAdd") {
    if (!lab && stopped(focusId, $("bPerson")?.value)) {
      bRender("Kontak sudah dihentikan.");
      return;
    }
    if (!$("bAnswer")?.value) {
      bRender("Pilih hasil wawancara sebelum menyimpan.");
      return;
    }
    list.push({
      person: $("bPerson").value,
      answer: $("bAnswer").value,
      from: "Panel",
    });
  }
  if (!lab) {
    if (
      s.a?.id === focusId &&
      stopped(focusId, s.a.code) &&
      !s.a.contactClosed
    ) {
      s.a.contactClosed = true;
      s.a.open = false;
      if (!s.a.outcome) s.a.outcome = "Kontak dihentikan";
      s.a.next = "Jangan hubungi lagi. Riwayat yang sudah ada tetap tercatat.";
      s.screen = "result";
      s.draft = {};
      draw();
    }
    save();
  }
  bRender(notice || "Perhitungan diperbarui.");
}
$("bClose").onclick = () => $("bayes").close();
$("bayes").onclose = () => {
  permit = null;
  lab = false;
  if (blocked) return;
  if (["access", "radar"].includes(s.screen)) draw();
  if ($("mBayes") && current()) $("mBayes").innerHTML = mini(current());
};

function player() {
  let d = data(),
    v = attributesAt(s.g, d.log);
  return (
    '<div class="qpanel qplayer"><div class="qavatar"><canvas id="avpreview" aria-label="Avatar 3D yang bisa diputar"></canvas><div class="qrank"><div class="qey">Rank</div><b>' +
    level[s.g] +
    "</b></div>" +
    bt("ward", ic("shield"), "", "Perlengkapan") +
    '<div class="qname"><div class="qey">LV. ' +
    String(lv()).padStart(2, "0") +
    "</div><h2>" +
    esc(d.name) +
    "</h2><span>" +
    title() +
    '</span></div></div><div class="playerbuttons">' +
    bt("ward", "Perlengkapan") +
    bt("members", "Pemain") +
    '</div><div class="qstats"><div class="qrow"><b>Level ' +
    lv() +
    '</b><span class="qmono">' +
    (points() % 100) +
    " / 100 poin</span></div>" +
    progress(points() % 100, 100) +
    '<hr><div class="qrow qattrhead"><span class="qey">Atribut pemain</span>' +
    bt("skill", "ⓘ", "plain", "Arti atribut") +
    "</div>" +
    attr
      .map(
        (a, i) =>
          '<div class="qattr" style="color:' +
          colors[i] +
          '">' +
          ic(icons[i]) +
          "<span>" +
          a +
          "</span>" +
          progress(v[i], Math.max(10, 5 * Math.ceil(Math.max(...v) / 5))) +
          "<b>" +
          v[i] +
          "</b></div>",
      )
      .join("") +
    '<div class="qrow qstatend"><span class="qflex">' +
    ic("shield") +
    "Quest selesai</span><b>" +
    (s.g + d.log.length) +
    "</b></div></div></div>"
  );
}
function trail() {
  return (
    '<div class="qpanel qroad"><div class="qrow qroadtop"><h3>Perjalanan usaha</h3><span class="qmono">' +
    s.g +
    ' / 5 gerbang</span></div><div class="qtrack">' +
    ["Awal", "Peluang", "Wawancara", "Contoh", "Tawaran"]
      .map(
        (n, i) =>
          '<div class="qstep ' +
          (i < s.g ? "done" : i === s.g ? "now" : "") +
          '"><i>' +
          (i < s.g ? "✓" : i + 1) +
          "</i>" +
          n +
          "</div>",
      )
      .join("") +
    "</div></div>"
  );
}
function mission() {
  let g = s.g,
    d = data(),
    i = nextTrial(),
    tn = i === undefined ? 0 : i;
  return (
    main3() +
    banner7() +
    preview5() +
    lootBar(impact()) +
    (d.plan
      ? '<div class="qpanel qrow qwrap" style="padding:10px 17px"><span class="qflex">' +
        ic("time") +
        esc(d.plan.name) +
        " · " +
        new Date(d.plan.at).toLocaleString("id-ID", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }) +
        (Date.now() >= d.plan.at ? " · Waktunya mulai" : "") +
        "</span>" +
        bt("plan", "Ubah", "plain") +
        "</div>"
      : "") +
    '<div class="qtiers" style="grid-template-columns:1fr"><div class="qpanel qextra">' +
    gem() +
    '<div><div class="qflex qey">' +
    ic("target") +
    "Side quest</div><h3>" +
    trials[tn][0] +
    "</h3><p>" +
    esc(context7(tn)[2]) +
    '</p></div><div class="qrow"><span class="qreward">' +
    ic("xp") +
    (i === undefined ? "Latihan ulang" : "+25 poin") +
    "</span>" +
    bt("trial:" + tn, i === undefined ? "Ulangi" : "Latih diri") +
    "</div></div>" +
    "</div>" +
    trail()
  );
}
function logview() {
  let rows = data()
    .log.slice()
    .reverse()
    .map((r) => [
      r.name,
      attr[r.sk] + " · " + new Date(r.at).toLocaleString("id-ID"),
      r.gain,
    ]);
  return (
    timeline7() +
    (s.firstExercise
      ? '<div class="qpanel qplainpad"><h3>' +
        esc(records5().mission) +
        "</h3><p>" +
        esc(s.firstExercise) +
        "</p></div>"
      : "") +
    impactLog() +
    '<div class="qpanel"><div class="qrow qplainpad"><h3>Catatan pemain</h3><span class="qreward">' +
    points() +
    " poin</span></div>" +
    (s.g
      ? '<div class="qline"><div class="qgrow"><h3>' +
        s.g +
        " gerbang usaha</h3><p>Rank " +
        level[s.g] +
        " · " +
        orders() +
        ' pesanan disepakati</p></div><span class="qreward">+' +
        xp[s.g] +
        " poin</span></div>"
      : "") +
    rows
      .map(
        (r) =>
          '<div class="qline"><div class="qindex">' +
          ic("check") +
          '</div><div class="qgrow"><h3>' +
          esc(r[0]) +
          "</h3><p>" +
          esc(r[1]) +
          '</p></div><b class="qreward">+' +
          r[2] +
          " poin</b></div>",
      )
      .join("") +
    (!rows.length && !s.g
      ? '<div class="qplainpad"><p>Mulai quest pertamamu untuk mengisi catatan ini.</p></div>'
      : "") +
    '<div class="qplainpad qflex qwrap">' +
    (s.p ? bt("journal", "Jurnal usaha") : "") +
    bt("skill", "Aturan poin") +
    bt("back", "Kembali") +
    "</div></div>"
  );
}
function route() {
  let path = main.slice();
  if (mode === "pribadi") {
    let a = records5();
    path[0] = [a.mission, a.prompt, 3, a.focus];
  }
  return (
    trail() +
    '<div class="qpanel">' +
    path
      .map(
        ([name, desc, time, sk], i) =>
          '<div class="qline ' +
          (s.g === i ? "qfocus" : "") +
          '"><div class="qindex">' +
          (i < s.g ? ic("check") : i === s.g ? i + 1 : ic("lock")) +
          '</div><div class="qgrow"><h3>' +
          name +
          "</h3><p>" +
          desc +
          '</p><span class="qmono">+' +
          reward[i] +
          " poin · " +
          attributes[sk] +
          " +2</span></div>" +
          bt("brief:" + i, "Panduan", "plain") +
          (guide7().at === i ? bt("main", "Lanjut", "cta") : "") +
          "</div>",
      )
      .join("") +
    '</div><div class="qflex qwrap">' +
    bt("plan", "Jadwalkan quest") +
    bt("main", "Buka perjalanan") +
    bt("demo", "Cerita Dina · latihan", "plain") +
    "</div>"
  );
}

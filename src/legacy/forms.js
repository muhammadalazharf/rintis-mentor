function go(page, msg = "", keep = false) {
  s.screen = page;
  if (!keep) s.draft = {};
  save();
  draw(msg);
  if (!blocked && ["pitch", "result"].includes(page)) QH.pulse7();
}
function credit(n) {
  if (n > s.g) {
    s.g = n;
    QH.milestone(n);
  }
}
function archive() {
  if (s.a?.confirmed) s.past.push(s.a);
  s.a = null;
}
function title(n, t, desc) {
  return (
    '<div class="over">Gerbang 0' +
    n +
    " / 05 &nbsp; · &nbsp; " +
    steps[n - 1] +
    '</div><h1 tabindex="-1">' +
    t +
    "</h1><p>" +
    desc +
    "</p>"
  );
}
function rail(n) {
  return (
    '<aside class="rail"><div class="bar"><span class="over">Peringkat ' +
    level[s.g] +
    "</span><b>" +
    xp[s.g] +
    ' poin usaha</b></div><div class="meter"><i style="width:' +
    xp[s.g] +
    '%"></i></div><small>Pengalaman seluruh perjalanan</small><hr><div class="over">Misi saat ini</div>' +
    steps
      .map(
        (v, j) =>
          '<div class="stage ' +
          (j + 1 === n ? "here" : j < n - 1 ? "done" : "") +
          '" ' +
          (j + 1 === n ? 'aria-current="step"' : "") +
          "><b>" +
          (j < n - 1 ? "✓" : j + 1) +
          "</b>" +
          v +
          "</div>",
      )
      .join("") +
    "<hr><b>" +
    orders() +
    " pesanan disepakati</b><small>Poin mencatat latihan keterampilan. Pembayaran tidak diverifikasi.</small></aside>"
  );
}
function home() {
  return (
    '<div class="hero"><section><div class="over">Gerbang pertama &nbsp; / &nbsp; 01 — 05</div><h1 tabindex="-1">Belum punya ide?<br><span class="accent">Mulai dari orang<br>di sekitarmu.</span></h1><p class="intro">Temukan satu masalah yang bisa kamu tanyakan hari ini. Dari jawaban mereka, susun tawaran pertamamu.</p>' +
    actions(
      primary("Mulai tanpa ide →", "start"),
      btn("Coba cerita Dina", "demo"),
      link("Simulasikan bukti →", "bayesDemo"),
    ) +
    "<small>Tanpa akun · Enam jawaban singkat · Bisa pilih “belum tahu”</small></section>" +
    gate() +
    '</div><div class="road">' +
    steps
      .map(
        (t, i) =>
          '<div><span class="num">0' +
          (i + 1) +
          "</span><b>" +
          t +
          "</b><small>" +
          sub[i] +
          "</small></div>",
      )
      .join("") +
    "</div>"
  );
}
function money6(t) {
  return t === "" ? "" : Number(t).toLocaleString("id-ID");
}
function field(k, lab, value = "", type = "text", help = "") {
  const val = esc(
    k === "biaya_rp"
      ? money6(String(s.draft[k] ?? value).replaceAll(".", ""))
      : (s.draft[k] ?? value),
  );
  return (
    '<label class="' +
    (type === "area" ? "span" : "") +
    '">' +
    lab +
    (type === "area"
      ? '<textarea id="' + k + '" maxlength="600">' + val + "</textarea>"
      : '<input id="' +
        k +
        '" value="' +
        val +
        '" maxlength="120" ' +
        (type === "num" ? 'inputmode="numeric"' : "") +
        ">") +
    (help ? "<small>" + help + "</small>" : "") +
    "</label>"
  );
}
function profile() {
  const p = s.p || { menit: 20, biaya_rp: 0 };
  return (
    title(
      1,
      "Siapa yang bisa kamu temui?",
      "Pilih yang paling dekat dengan keseharianmu. Waktu dan biaya hanya untuk membuat satu contoh.",
    ) +
    '<div class="fields">' +
    Object.entries(opts)
      .map(
        ([k, obj], j) =>
          "<label>" +
          [
            "Lingkungan terdekat",
            "Yang pernah kamu lihat",
            "Kegiatan yang terasa ringan",
            "Cara membuat contoh",
          ][j] +
          '<select id="' +
          k +
          '">' +
          Object.entries(obj)
            .map(
              ([v, l]) =>
                '<option value="' +
                v +
                '" ' +
                ((s.draft[k] ?? p[k]) === v ? "selected" : "") +
                ">" +
                l +
                "</option>",
            )
            .join("") +
          "</select></label>",
      )
      .join("") +
    field(
      "menit",
      "Waktu tersedia (menit)",
      p.menit,
      "num",
      "1 sampai 1.440 menit",
    ) +
    field(
      "biaya_rp",
      "Biaya tambahan maksimum (Rp)",
      p.biaya_rp,
      "num",
      'Boleh Rp0. Pemisah ribuan otomatis. <span id="rp"></span>',
    ) +
    "</div>" +
    actions(
      primary("Temukan peluang →", "rank"),
      link("Kembali", "cancelProfile"),
    )
  );
}
function radar() {
  const { choices: c, local, extra } = rank(s.p, s.skip),
    p = s.p;
  let out =
    title(
      2,
      c.length ? "Mana yang ingin kamu coba?" : "Cari jalan lain dulu",
      esc(opts.akses[p.akses]) +
        " · " +
        p.menit +
        " menit · " +
        money(p.biaya_rp),
    ) + link("Ubah bekal", "edit");
  if (!c.length) {
    let noAccess = p.akses === "belum",
      reset = local.length > 0,
      min = Math.min(
        ...catalog.filter((x) => x.akses === p.akses).map((x) => x.menit),
      );
    out +=
      '<div class="panel"><h2>' +
      (reset
        ? "Semua pilihan sedang disisihkan"
        : noAccess
          ? "Belum tahu siapa yang bisa ditanya?"
          : p.menit < min
            ? "Contoh tercepat perlu " + min + " menit"
            : "Belum ada contoh sesuai biaya") +
      "</h2><p>" +
      (reset
        ? "Tampilkan kembali ide tanpa menghapus temuanmu."
        : "Amati satu kegiatan selama " +
          Math.min(5, p.menit) +
          " menit. Perhatikan apa yang orang tanyakan berulang kali. Kamu boleh kembali nanti.") +
      "</p>" +
      (reset
        ? primary("Pulihkan pilihan", "restore")
        : primary("Perbarui bekal", "edit")) +
      "</div>";
  }
  if (!c.length && !local.length)
    out += btn("Bantu aku mengamati sekitar", "observe", "pick");
  out += c
    .map(
      (i, j) =>
        '<article class="choice"><div class="bar"><span class="over">' +
        (j ? "Alternatif " + j : "Sesuai lingkunganmu") +
        "</span><small>" +
        i.menit +
        " menit · " +
        money(i.biaya_rp) +
        '</small></div><h2 style="margin-top:13px">' +
        i.judul +
        "</h2><p><b>Dugaan untuk diuji</b> · " +
        i.dugaan +
        "</p><small>Calon narasumber · " +
        i.sasaran +
        "</small><details><summary>Mengapa ini muncul?</summary>Lingkungan " +
        i.points[0] +
        " + masalah " +
        i.points[1] +
        " + kemampuan " +
        i.points[2] +
        " + cara " +
        i.points[3] +
        " = <b>" +
        i.score +
        " poin kecocokan.</b><small>Angka ini tidak menunjukkan peluang berhasil." +
        (c.some((z) => z.id !== i.id && z.score === i.score)
          ? " Skor setara. Urutan mengikuti biaya, waktu, lalu nomor katalog."
          : "") +
        "</small></details>" +
        actions(
          btn("Cek siapa yang bisa ditanya", "choose:" + i.id, j ? "" : "main"),
          link("Sisihkan", "skip:" + i.id),
        ) +
        "</article>",
    )
    .join("");
  if (s.skip.length && c.length)
    out += link("Tampilkan kembali yang disisihkan", "restore");
  if (extra.length)
    out +=
      '<details class="note"><summary>Inspirasi dari lingkungan lain</summary>' +
      extra
        .map(
          (i) =>
            "<b>" + i.judul + "</b><p>" + i.sasaran + " · " + i.dugaan + "</p>",
        )
        .join("") +
      "<small>Ubah lingkungan bila kamu memang bisa menjangkau mereka.</small></details>";
  return out;
}
function access() {
  let i = current();
  return (
    title(
      2,
      "Bisa menghubungi " + i.sasaran.toLowerCase() + "?",
      i.judul +
        " · Pilih seseorang yang bersedia diajak bicara. Tidak perlu memasukkan nama atau kontak.",
    ) +
    '<div class="note">Kelompok aktif · ' +
    esc(labelOf(i.id)) +
    '<small>Atur melalui Bukti usaha sebelum memulai wawancara.</small></div><label>Kode anonim peserta<select id="code">' +
    codeChoices(i.id) +
    "</select><small>Gunakan kembali kode orang yang sama agar bukti tidak dihitung dua kali.</small></label>" +
    btn("Bisa, lihat pertanyaannya", "confirmRole", "pick main") +
    btn("Belum yakin", "unsure", "pick") +
    btn("Tidak, cari pilihan lain", "declineRole", "pick") +
    (s.a.unsure
      ? '<div class="note">Cari tahu apakah ada kenalan yang bersedia memperkenalkanmu. Kamu bisa menunda atau memilih ide lain.</div>'
      : "") +
    actions(link("Kembali ke pilihan", "backRadar"))
  );
}
function talk() {
  const i = current();
  return (
    title(3, "Dengarkan pengalaman terakhir", i.sasaran + " · " + i.judul) +
    '<div class="panel feature"><span class="over">Pertanyaan pembuka</span><p class="quote">“' +
    i.pertanyaan +
    "”</p><small>Mintalah izin sebelum bertanya. Cukup catat inti jawabannya tanpa identitas.</small></div>" +
    (s.a.wait
      ? '<div class="note">Sedang menunggu. Tidak perlu mengirim pertanyaan berulang kali.</div>'
      : "") +
    '<h2 style="margin-top:25px">Apa tanggapannya?</h2>' +
    btn("Ada kejadian yang bisa diceritakan", "branch:event", "pick") +
    btn("Masalah itu tidak terjadi", "branch:no", "pick") +
    btn("Jawabannya masih umum", "branch:general", "pick") +
    btn("Tidak bersedia menjawab", "stop", "pick") +
    actions(
      !s.a.wait ? btn("Simpan sebagai menunggu", "wait") : "",
      link("Coba orang atau ide lain", "retry"),
    )
  );
}
function evidence() {
  const no = s.a.branch === "no",
    general = s.a.branch === "general";
  return (
    title(
      3,
      no
        ? "Temuan negatif juga berguna"
        : general
          ? "Cari satu kejadian spesifik"
          : "Catat apa yang terjadi",
      no
        ? "Hormati jawabannya. Boleh selesai tanpa meminta alasan."
        : general
          ? "Bila ia bersedia, tanyakan kapan terakhir kali hal itu terjadi dan bagaimana ia menanganinya."
          : "Gunakan kalimatmu sendiri. Hindari nama dan nomor telepon.",
    ) +
    '<div class="fields">' +
    (no
      ? field("reason", "Alasan jika diberikan", "", "area")
      : field("event", "Kejadian terakhir", "", "area") +
        field(
          "old",
          "Bagaimana ia mengatasinya?",
          "",
          "area",
          "Boleh menulis “belum melakukan apa pun” jika memang demikian.",
        )) +
    "</div>" +
    (no
      ? ""
      : '<label>Apakah kejadian ini sesuai dugaan utama?<select id="match"><option value="unclear">Belum jelas atau berbeda</option><option value="yes" ' +
        (s.draft.match === "yes" ? "selected" : "") +
        ">Ya, mendukung</option></select><small>" +
        current().dugaan +
        "</small></label>") +
    actions(
      primary(no ? "Simpan dan akhiri" : "Simpan temuan →", "evidence"),
      btn("Simpan draf", "draft"),
      link("Kembali", "returnTalk"),
    ) +
    (general ? link("Akhiri tanpa temuan", "stop") : "")
  );
}
function offer() {
  const i = current(),
    a = s.a,
    o = a.offer || {};
  return (
    title(
      4,
      "Buat satu contoh kecil",
      "Kejadian yang dicatat · " + esc(a.event),
    ) +
    '<div class="note"><b>Ide untuk contoh pertama</b><p>' +
    i.uji_contoh +
    "</p></div>" +
    '<div class="fields">' +
    field("sample", "Contoh yang sudah kamu buat", o.sample, "area") +
    field(
      "scope",
      "Hasil yang akan diterima",
      o.scope ?? i.hasil_jasa,
      "area",
    ) +
    field(
      "price",
      "Harga uji (Rp)",
      o.price ?? "",
      "num",
      '0 untuk uji gratis. <span id="rp"></span>',
    ) +
    field(
      "due",
      "Waktu penyerahan",
      o.due,
      "text",
      "Contoh “dua hari setelah sepakat”",
    ) +
    field(
      "costVar",
      "Biaya variabel satu pesanan (opsional)",
      o.costVar ?? "",
      "num",
    ) +
    '<label>Hasil uji contoh<select id="trial">' +
    Object.entries({
      none: "Belum diamati",
      pass: "Tugas berhasil",
      fail: "Tugas gagal",
    })
      .map(
        ([k, v]) =>
          '<option value="' +
          k +
          '" ' +
          ((s.draft.trial ?? o.trial) === k ? "selected" : "") +
          ">" +
          v +
          "</option>",
      )
      .join("") +
    "</select></label>" +
    field(
      "observation",
      "Tugas yang dicoba dan hasil yang terlihat",
      o.observation || "",
      "area",
    ) +
    '</div><div id="outCost" class="note" aria-live="polite"></div>' +
    tick(
      "invite7",
      "Opsional · Peserta bersedia membandingkan dua versi sebelum melihat tawaran.",
      false,
    ) +
    tick("built", "Contoh sudah dibuat dan bisa ditunjukkan.", false) +
    actions(
      primary("Tinjau tawaran →", "make"),
      btn("Simpan draf", "draft"),
      o.ver ? link("Batalkan perubahan", "cancelOffer") : "",
    )
  );
}
function tick(k, l, on) {
  return (
    '<label class="tick"><input type="checkbox" id="' +
    k +
    '" ' +
    ((s.draft[k] ?? on) ? "checked" : "") +
    ">" +
    l +
    "</label>"
  );
}
function message(o) {
  return (
    "Aku sudah membuat " +
    o.sample +
    ". Aku bisa menyiapkan " +
    o.scope +
    " dalam " +
    o.due +
    (o.price ? " dengan harga " + money(o.price) : " sebagai uji coba gratis") +
    ". " +
    current().ajakan.replace(
      /^Minta .+|^Tanyakan .+|^Ajak .+/,
      "Apakah kamu tertarik membahas contohnya?",
    )
  );
}
function pitch() {
  const o = s.a.offer;
  return (
    title(5, "Coba tawaranmu", current().judul + " · Versi " + o.ver) +
    '<div class="panel feature"><div class="over">Draf pesan</div><p class="quote text">' +
    esc(message(o)) +
    "</p><small>Kamu yang menentukan kapan dan kepada siapa pesan ini disampaikan. Rintis tidak mengirim pesan.</small></div>" +
    (!o.sent
      ? actions(
          primary(
            mode === "latihan"
              ? "Simulasikan penyampaian"
              : "Sudah kusampaikan",
            "sent",
          ),
          link("Ubah tawaran", "editOffer"),
        )
      : '<h2 style="margin-top:25px">Bagaimana tanggapannya?</h2>' +
        (o.response === "interest"
          ? '<div class="note">Minat tercatat. Perjelas hasil dan tenggat sebelum meminta kesepakatan.</div>'
          : "") +
        btn("Meminta rincian tawaran", "interest", "pick") +
        btn("Berminat tanpa meminta rincian", "passive7", "pick") +
        btn("Menolak", "reject", "pick") +
        btn("Ingin menyepakati tawaran", "agree", "pick") +
        actions(
          btn("Simpan dan tunggu", "pause"),
          link("Revisi tawaran", "editOffer"),
        ))
  );
}
function agree() {
  const o = s.a.offer,
    c = o.checks || [];
  return (
    title(
      5,
      "Apa yang sudah disepakati?",
      "Tandai hanya yang sudah disetujui kedua pihak. Perubahan syarat memerlukan persetujuan kembali.",
    ) +
    '<div class="panel">' +
    tick("scopeOk", "Hasil · " + esc(o.scope), c[0]) +
    tick("priceOk", "Harga · " + (o.price ? money(o.price) : "Gratis"), c[1]) +
    tick("dueOk", "Tenggat · " + esc(o.due), c[2]) +
    "</div>" +
    actions(primary("Simpan hasil", "finish"), link("Kembali", "backPitch"))
  );
}
function reject() {
  return (
    title(
      5,
      "Apa yang kamu pelajari?",
      "Penolakan adalah hasil pengujian. Jangan menghubungi ulang orang yang menolak.",
    ) +
    '<label>Alasan jika diketahui<select id="why"><option>Tidak diketahui</option><option>Harga</option><option>Kebutuhan berbeda</option><option>Sudah ada solusi</option></select></label>' +
    actions(
      primary("Catat penolakan", "rejected"),
      link("Kembali", "backPitch"),
    )
  );
}
function result() {
  const a = s.a;
  return (
    title(a.offer ? 5 : 3, esc(a.outcome), esc(a.next)) +
    '<div class="panel"><div class="over">Ringkasan percobaan</div>' +
    item(a) +
    '<div class="stats"><div><strong>' +
    xp[s.g] +
    " poin</strong><small>Seluruh perjalanan</small></div><div><strong>" +
    (order(a.offer) ? 1 : 0) +
    "</strong><small>Pesanan di percobaan ini</small></div></div><small>Kesepakatan dicatat sendiri. Pembayaran tidak diverifikasi.</small></div>" +
    actions(
      a.open
        ? primary("Perbarui respons", "backPitch")
        : primary("Coba peluang lain", "retry"),
      btn("Lihat jurnal", "journal"),
    )
  );
}
function item(a) {
  const o = a.offer;
  return (
    "<h3>" +
    role(a.id).judul +
    "</h3><small>" +
    esc(labelOf(a.id, a.group)) +
    " · " +
    verdict(o) +
    "</small>" +
    (o
      ? "<small>Uji contoh · " +
        ({ pass: "berhasil", fail: "gagal", none: "belum diamati" }[o.trial] ||
          "belum diamati") +
        " " +
        esc(o.observation || "") +
        "</small>" +
        (o.costVar != null
          ? "<small>Kontribusi per pesanan · " +
            money(o.price - o.costVar) +
            "</small>"
          : "")
      : "") +
    '<p class="text">' +
    esc(a.event || a.reason || a.outcome || "Belum ada temuan") +
    (a.old ? "\nCara sebelumnya · " + esc(a.old) : "") +
    "</p>" +
    (o
      ? '<p class="text">' +
        esc(o.scope) +
        " · " +
        money(o.price) +
        " · " +
        esc(o.due) +
        " · v" +
        o.ver +
        "</p>"
      : "") +
    "<b>" +
    esc(
      a.outcome ||
        (o?.sent
          ? "Menunggu respons tawaran"
          : a.wait && !a.event
            ? "Menunggu jawaban"
            : "Dalam proses"),
    ) +
    "</b>" +
    (a.next ? "<small>" + esc(a.next) + "</small>" : "")
  );
}
function journal() {
  return (
    '<div class="over">' +
    mode +
    ' / Jurnal</div><h1 tabindex="-1">Apa yang sudah dipelajari?</h1><p>' +
    xp[s.g] +
    " poin · " +
    orders() +
    " pesanan disepakati · Pembayaran belum diverifikasi</p>" +
    actions(
      primary("Kembali ke misi", "resume"),
      link("Salin ringkasan", "copy"),
    ) +
    '<div id="copyArea"></div>' +
    (all().length
      ? [...all()]
          .reverse()
          .map((a) => '<article class="panel entry">' + item(a) + "</article>")
          .join("")
      : '<div class="note">Belum ada percobaan. Mulai dari lingkunganmu.</div>')
  );
}
function observe() {
  return (
    title(
      2,
      "Ingat satu kejadian kecil",
      "Pilih contoh yang memang pernah kamu lihat. Kamu bisa memeriksa pilihannya sebelum menyimpan. Waktu dan biaya tetap sama.",
    ) +
    btn(
      "Di kelas, seseorang merekap pesanan berulang kali.<small>Kampus · Pesanan</small>",
      "noticed:kampus",
      "pick",
    ) +
    btn(
      "Di warung, pembeli sering bertanya harga menu.<small>Pedagang · Informasi</small>",
      "noticed:pedagang",
      "pick",
    ) +
    btn(
      "Di lingkungan rumah, pengurus mencari barang pinjaman.<small>Warga · Barang</small>",
      "noticed:warga",
      "pick",
    ) +
    '<div class="note">Belum pernah melihat contohnya? Tidak perlu menebak. Amati satu kegiatan dan kembali saat kamu punya petunjuk.</div>' +
    actions(
      btn("Kembali ke pilihan", "backRadar"),
      mode === "pribadi" ? link("Latihan dengan Dina", "demo") : "",
    )
  );
}
const pages = {
  home,
  startTask5,
  profile,
  radar,
  observe,
  access,
  talk,
  evidence,
  offer,
  pitch,
  agree,
  reject,
  result,
  journal,
};
function draw(msg = "") {
  const brandMark =
    '<div class="logo"><svg viewBox="0 0 40 44" fill="none" aria-hidden="true"><path d="M20 1 36 10 32 26 25 31 30 12 20 6 10 12 15 31 8 26 4 10Z" fill="#5cd9ff"/><path d="m20 11 5 4-5 27-5-27z" fill="#a7f5ff"/><path d="M1 15 6 28 16 36 12 37 3 29zM39 15 34 28 24 36 28 37 37 29z" fill="#508efe"/></svg>RINTIS</div>';
  $("top").innerHTML =
    (blocked
      ? brandMark
      : '<button id="backQuest" data-q="back">← Dashboard</button><button data-q="assess" style="min-height:40px;padding:7px 13px;color:#ffda8c;font-size:14px">Relik AI</button>') +
    '<div class="row"><span class="tag ' +
    (mode === "latihan" ? "demo" : "") +
    '">' +
    mode +
    "</span>" +
    (blocked
      ? link("Muat ulang", "refresh")
      : link("Lab Bayes", "bayesDemo") +
        link("Bukti usaha", "bayes") +
        (s.p && s.screen !== "journal" ? link("Jurnal", "journal") : "") +
        link(mode === "latihan" ? "Ke pribadi" : "Ke latihan", "switch")) +
    "</div>";
  $("alert").textContent = notice;
  const pg = s.screen;
  let n =
    {
      profile: 1,
      radar: 2,
      observe: 2,
      access: 2,
      talk: 3,
      evidence: 3,
      offer: 4,
      pitch: 5,
      agree: 5,
      reject: 5,
      result: s.a?.offer ? 5 : 3,
    }[pg] ||
    s.returnN ||
    1;
  const body = blocked
    ? '<h1 tabindex="-1">Sesi terlindungi</h1>'
    : (pg === "home" || pg === "journal"
        ? ""
        : QH.banner7() +
          card7(guide7(), "compact") +
          (s.a?.confirmed &&
          !s.a.contactClosed &&
          !order(s.a.offer) &&
          !stopped(s.a.id, s.a.code) &&
          ["offer", "pitch", "agree", "reject", "result"].includes(pg) &&
          s.a.offer?.response !== "no" &&
          s.a.evaluation === "yes"
            ? link("Peserta mencabut izin kontak", "stop7")
            : "")) + pages[pg]();
  $("app").innerHTML =
    pg === "home" || blocked
      ? body
      : '<div class="grid"><section>' +
        (current() && ["offer", "result", "pitch", "talk"].includes(pg)
          ? '<div id="mBayes">' + mini(current()) + "</div>"
          : "") +
        body +
        '<div id="err" class="error" role="alert"></div></section>' +
        rail(n) +
        "</div>";
  calcPreview();
  $("foot").innerHTML =
    "<span>RINTIS &nbsp; / &nbsp; Quest System · " +
    (mode === "latihan" ? "Simulasi terpisah" : "Data di peramban ini") +
    '</span><div class="row">' +
    (s.p && !["profile", "journal", "radar"].includes(pg)
      ? link("Ubah bekal", "edit")
      : "") +
    btn("Hapus sesi " + mode, "clear", "link danger") +
    "</div>";
  $("live").textContent = msg;
  document.querySelector("h1")?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  preview();
}
function preview() {
  if ($("rp")) {
    let item = $("price") || $("biaya_rp"),
      v = item.value.trim();
    if (item.id === "biaya_rp" && /^[0-9.]+$/.test(v)) {
      v = v.replaceAll(".", "");
      item.value = money6(v);
    }
    $("rp").textContent =
      /^[0-9]+$/.test(v) && Number.isSafeInteger(+v) ? money(+v) : "";
  }
}
function capture() {
  document
    .querySelectorAll("main input,main textarea,main select")
    .forEach((el) => {
      if (el.id)
        s.draft[el.id] = el.type === "checkbox" ? el.checked : el.value;
    });
}
function bad(id, msg) {
  $("err").textContent = msg;
  let el = $(id);
  el.setAttribute("aria-invalid", "true");
  el.setAttribute("aria-describedby", "err");
  el.focus();
  throw "invalid";
}
function str(id, required = true) {
  let v = $(id).value.trim();
  if (!v && required) bad(id, "Lengkapi bagian ini atau simpan sebagai draf.");
  return v;
}
function number(id) {
  let v = str(id, false);
  if (id === "biaya_rp") v = v.replaceAll(".", "");
  if (!/^[0-9]+$/.test(v) || !Number.isSafeInteger(+v))
    bad(id, "Masukkan angka utuh tanpa titik, tanda, atau spasi.");
  return +v;
}
function finalise(title, tip, open = false) {
  s.a.outcome = title;
  s.a.next = tip;
  s.a.open = open;
  go("result", title);
}

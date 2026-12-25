const specials7 = [
  {
    name: "Duel dua rancangan",
    gift: "Dua Versi Diuji",
    gain: 30,
    sk: 3,
    side: 5,
    signal:
      "Contoh berhasil diuji dan peserta bersedia membandingkan dua versi sebelum menerima tawaran.",
    stake:
      "Kamu mengorbankan waktu untuk mencari calon lain. Versi baru bisa kalah dan pekerjaan tambahan bisa terbuang.",
    upside:
      "Ketahui perubahan mana yang memudahkan tugas sebelum kamu menjanjikan hasil.",
    results: [
      [
        "Versi awal lebih mudah",
        "Pertahankan versi awal. Singkirkan perubahan yang membuat tugas lebih sulit.",
      ],
      [
        "Versi baru lebih mudah",
        "Perbarui contoh dan periksa syarat versi baru sebelum menawarkan.",
      ],
      [
        "Tidak terlihat perbedaan",
        "Pilih versi yang lebih murah dibuat. Uji ulang dengan peserta berbeda sebelum menarik kesimpulan.",
      ],
    ],
  },
  {
    name: "Uji batas tawaran",
    gift: "Batas Tawaran Jelas",
    gain: 30,
    sk: 1,
    side: 4,
    signal:
      "Penerima meminta rincian setelah melihat penawaran dengan kontribusi positif.",
    stake:
      "Memperjelas batas layanan bisa membuat calon pelanggan mundur. Waktu persiapan mengurangi kesempatan menjangkau calon lain.",
    upside:
      "Cari tahu apakah yang menghambat keputusan adalah cakupan, waktu, atau nilai hasilnya.",
    results: [
      [
        "Cakupan awal sesuai",
        "Pertahankan cakupan. Periksa persetujuan hasil, harga dan tenggat secara terpisah.",
      ],
      [
        "Perlu perubahan",
        "Buat versi baru jika perubahan masih terjangkau. Hitung ulang biaya dan minta persetujuan baru.",
      ],
      [
        "Penawaran tidak sesuai",
        "Hentikan penawaran. Catat penolakan pada respons utama jika memang ditolak. Uji alternatif dengan orang lain.",
      ],
    ],
  },
];
function chance7() {
  let a = s.a,
    o = a?.offer,
    p = s.p;
  if (
    !p ||
    !a?.confirmed ||
    !a.code ||
    !a.uid ||
    a.group !== ix(a.id) ||
    a.contactClosed ||
    stopped(a.id, a.code) ||
    a.evaluation !== "yes" ||
    !validOffer(o) ||
    order(o) ||
    o.response === "no" ||
    !["pitch", "result"].includes(s.screen)
  )
    return;
  let d = Bayes.aggregate(evidenceRows(a.id, a.group));
  if (
    !d.y ||
    d.conflicts ||
    ["CHECK", "PAUSE", "REVIEW"].includes(d.act) ||
    p.menit < 15 ||
    !Number.isSafeInteger(o.costVar) ||
    o.costVar < 0 ||
    o.costVar > p.biaya_rp ||
    o.price <= o.costVar ||
    o.trial !== "pass" ||
    [a.event, a.old, o.sample, o.observation].some((t) => !!noise7(t)) ||
    norm7(o.observation) === norm7(o.sample)
  )
    return;
  let r =
    !o.sent && o.invite7 === true
      ? 0
      : o.sent && o.response === "interest" && o.request7 === true
        ? 1
        : -1;
  if (r < 0 || done("r" + r)) return;
  let key = [a.uid, a.id, a.group, a.code, o.ver, r].join("|"),
    record = data().chances7?.[key] || {};
  if (["declined", "complete"].includes(record.status)) return;
  let sp = specials7[r],
    time = Math.min(60, Math.ceil(0.75 * p.menit));
  return {
    ...sp,
    r,
    key,
    record,
    time,
    ctx:
      current().judul +
      " · " +
      labelOf(a.id, a.group) +
      " · " +
      a.code +
      " · v" +
      o.ver,
    steps:
      r === 0
        ? [
            "Gunakan contoh “" +
              o.sample +
              "”. Ubah hanya satu hal, misalnya " +
              tasks7[a.id][1] +
              ", tanpa biaya tambahan.",
            "Minta peserta yang bersedia mencoba tugas yang sama pada keduanya. " +
              tasks7[a.id][0],
            "Bandingkan kesalahan atau bantuan yang dibutuhkan. Simpan hasil sebelum mengirim tawaran.",
          ]
        : [
            "Tuliskan batas untuk “" +
              o.scope +
              "” dengan harga " +
              money(o.price) +
              " dan tenggat " +
              o.due +
              ".",
            "Saat menanggapi permintaan, jelaskan satu hal yang termasuk dan satu yang di luar cakupan. Tanyakan bagian mana yang perlu disesuaikan.",
            "Catat respons tanpa identitas sebelum memperbarui tawaran utama. Berhenti jika izin dicabut.",
          ],
  };
}
function banner7() {
  let z = chance7();
  if (!z) return "";
  return (
    '<div class="risk7"><div><div class="tag7">' +
    ic("bolt") +
    " Risk Quest · " +
    (z.record.status === "accepted" ? "Aktif" : "Opsional") +
    "</div><h3>" +
    z.name +
    "</h3><p>" +
    esc(z.signal) +
    "</p><b>+" +
    z.gain +
    " poin · " +
    z.gift +
    " · ± " +
    z.time +
    " menit</b></div>" +
    bt(
      "risk",
      z.record.status === "accepted" ? "Buka laporan" : "Tinjau peluang",
      "hot",
    ) +
    "</div>"
  );
}
function rec7(z, values) {
  let d = data();
  d.chances7 ??= {};
  d.chances7[z.key] = { ...z.record, ...values, updated: Date.now() };
  storeQ();
}
function redraw7() {
  close();
  if (h.hidden) draw();
  else render();
}
function pulse7() {
  if (
    blocked ||
    !pid ||
    !h.hidden ||
    box.open ||
    data().quiet ||
    $("bayes").open
  )
    return;
  let z = chance7();
  if (z && !z.record.seen && safe()) open7();
}
function open7() {
  let z = chance7();
  if (!z) return redraw7();
  if (h.hidden) capture();
  rec7(z, { seen: true });
  if (blocked) return;
  let o = s.a.offer,
    accepted = z.record.status === "accepted",
    draft = z.record.draft || {};
  pop(
    "Risk Quest · " + (mode === "latihan" ? "simulasi" : "peluang lapangan"),
    z.name,
    '<div class="tag7">' +
      esc(z.ctx) +
      "</div><p>" +
      z.signal +
      "</p>" +
      note(
        "Kontribusi per pesanan · " +
          money(o.price) +
          " − " +
          money(o.costVar) +
          " = <b>" +
          money(o.price - o.costVar) +
          "</b> sebelum biaya tetap. Belum ada transaksi.",
      ) +
      '<div class="riskmeta7"><b>Yang dipertaruhkan · ± ' +
      z.time +
      " dari " +
      s.p.menit +
      " menit sesi uji berikutnya</b><p>" +
      z.stake +
      "</p><b>Yang bisa kamu pelajari</b><p>" +
      z.upside +
      "</p></div>" +
      '<ol class="todo7">' +
      z.steps.map((t) => "<li>" + esc(t) + "</li>").join("") +
      '</ol><div class="receipt7"><b>' +
      z.gift +
      " · +" +
      z.gain +
      " poin</b><br>" +
      attributes[z.sk] +
      " +3 · " +
      attributes[z.side] +
      " +2 · Otomatis dipakai avatar</div>" +
      "<p>Tidak perlu belanja. Tolak atau hentikan tanpa kehilangan poin. Jika izin berakhir, hentikan kontak. Peluang berlaku hanya selama kondisi dan versi ini sama.</p>" +
      (accepted
        ? '<div class="report7"><label>Hasil yang diamati<select id="out7"><option value="">Pilih satu hasil</option>' +
          z.results
            .map(
              ([v], j) =>
                '<option value="' +
                j +
                '" ' +
                (draft.out === String(j) ? "selected" : "") +
                ">" +
                v +
                "</option>",
            )
            .join("") +
          "</select></label>" +
          "<label>" +
          (z.r
            ? "Rincian apa yang ditanyakan dan bagaimana tanggapannya?"
            : "Apa yang diubah dan apa perbedaan saat dicoba?") +
          '<textarea id="obs7" maxlength="450" placeholder="Tulis hasil yang bisa diamati tanpa identitas.">' +
          esc(draft.obs || "") +
          '</textarea></label><label>Apa keputusanmu dan alasannya?<textarea id="dec7" maxlength="450">' +
          esc(draft.dec || "") +
          '</textarea></label><small>Dua catatan berbeda. Masing-masing minimal 20 karakter dan 4 kata berbeda.</small><label class="consent7"><input type="checkbox" id="real7">' +
          (mode === "latihan"
            ? "Saya menyelesaikan simulasi."
            : "Saya menjalankan uji ini dengan izin dan sesuai batas waktu serta biaya.") +
          "</label></div>" +
          act(
            bt("claim7", "Simpan laporan & ambil hadiah", "hot"),
            bt("draft7", "Simpan draf"),
            bt("decline7", "Hentikan", "plain"),
          )
        : act(
            bt("accept7", "Terima tantangan", "hot"),
            bt("close", "Nanti"),
            bt("decline7", "Lewati", "plain"),
          )),
    true,
  );
  box.dataset.chance = z.key;
}
function handle7(cmd) {
  let z = chance7(),
    d = data();
  if (!z || z.key !== box.dataset.chance || !box.open) return redraw7();
  if (cmd === "decline7") {
    rec7(z, { status: "declined", draft: null });
    return redraw7();
  }
  if (cmd === "accept7") {
    rec7(z, { status: "accepted", accepted: Date.now() });
    if (h.hidden) draw();
    else render();
    return open7();
  }
  if (z.record.status !== "accepted" || !$("out7")) return;
  let out = $("out7").value,
    obs = $("obs7").value.trim(),
    dec = $("dec7").value.trim(),
    draft = { out, obs, dec },
    msg = $("qerror");
  if (cmd === "draft7") {
    rec7(z, { draft });
    return redraw7();
  }
  if (
    !z.results[out] ||
    !$("real7").checked ||
    [obs, dec].some((t) => !enough(t, 20) || noise7(t, 4)) ||
    norm7(obs) === norm7(dec) ||
    [
      s.a.event,
      s.a.old,
      s.a.offer.sample,
      s.a.offer.observation,
      ...Object.values(d.chances7 || {}).flatMap((v) => [v.obs, v.dec]),
    ].some((v) => [norm7(obs), norm7(dec)].includes(norm7(v)))
  ) {
    msg.textContent =
      "Pilih hasil, isi dua catatan baru yang berbeda dan konfirmasi pelaksanaan. Periksa rangkaian huruf acak atau salinan catatan lama.";
    msg.scrollIntoView({ block: "nearest" });
    return;
  }
  let [answer, feedback] = z.results[out],
    id = "r" + z.r;
  if (done(id) || !safe()) return;
  d.log.push({ id, name: z.name, sk: z.sk, gain: z.gain, at: Date.now() });
  d.equipped7 = z.r + 1;
  snapshot(z.name);
  rec7(z, {
    status: "complete",
    name: z.name,
    ctx: z.ctx,
    answer,
    feedback,
    obs,
    dec,
    draft: null,
    gift: z.gift,
  });
  if (blocked) return;
  redraw7();
  chime();
  pop(
    "Laporan diterima · " + mode,
    z.gift + " terpasang",
    '<h3 class="qgold">+' +
      z.gain +
      " poin</h3><p>" +
      esc(answer) +
      "</p>" +
      note(esc(feedback)) +
      "<p>Hasil uji tersimpan di Riwayat. Perbarui respons utama secara terpisah. Laporan ini tidak menambah pesanan atau bukti pelanggan.</p>" +
      act(bt("ward", "Lihat avatar", "cta"), bt("close", "Lanjutkan")),
  );
}
function timeline7() {
  let recs = Object.values(data().chances7 || {})
    .filter((x) => x.status === "complete")
    .reverse();
  let rows = all()
    .filter((a) => a.confirmed)
    .reverse();
  if (!rows.length && !recs.length) return "";
  return (
    '<div class="qpanel qplainpad"><h3>Jejak keputusan</h3>' +
    recs
      .map(
        (r) =>
          '<details class="history7"><summary>' +
          esc(r.name) +
          " · " +
          esc(r.gift) +
          "</summary><small>" +
          esc(r.ctx) +
          "</small><p>" +
          esc(r.answer) +
          " · " +
          esc(r.obs) +
          "</p><p>Keputusanmu · " +
          esc(r.dec) +
          "</p><p>" +
          esc(r.feedback) +
          "</p></details>",
      )
      .join("") +
    rows
      .map(
        (a) =>
          '<details class="history7"><summary>' +
          esc(role(a.id).judul) +
          " · " +
          esc(a.code) +
          " · " +
          esc(a.outcome || verdict(a.offer)) +
          "</summary><small>" +
          esc(labelOf(a.id, a.group)) +
          "</small><p>" +
          esc(a.event || a.reason || "Menunggu temuan") +
          "</p>" +
          [...(a.older || []), a.offer]
            .filter(Boolean)
            .map(
              (o) =>
                "<p>v" +
                o.ver +
                " · " +
                esc(o.scope) +
                " · " +
                money(o.price) +
                " · " +
                esc(verdict(o)) +
                "<br>" +
                esc(o.observation || "") +
                "</p>",
            )
            .join("") +
          "<p>" +
          esc(a.next || "") +
          "</p></details>",
      )
      .join("") +
    "</div>"
  );
}

function context7(i) {
  let item = current() || (s.p && rank(s.p, s.skip).choices[0]);
  if (!item) return trials[i].slice();
  let [task, change, example] = tasks7[item.id],
    row = trials[i].slice(),
    o = s.a?.offer;
  if (i === 0)
    row.splice(
      3,
      3,
      "Temuan mana yang cukup spesifik untuk ditindaklanjuti?",
      [
        example,
        "Semua orang pasti membutuhkannya.",
        "Menurutku ini pasti laris.",
      ],
      "Contoh ini menyebut kejadian konkret. Carilah kejadian sejenis dalam wawancara sendiri.",
    );
  if (i === 1)
    row.splice(
      3,
      3,
      "Bagaimana kamu menggali pengalaman " +
        item.sasaran.toLowerCase() +
        " tanpa mengarahkan jawaban?",
      [
        item.pertanyaan,
        "Kamu pasti setuju kalau ini lebih bagus, kan?",
        "Kalau gratis, pasti mau ya?",
      ],
      "Minta pengalaman masa lalu dan beri ruang untuk menyangkal dugaan.",
    );
  if (i === 2 && o && o.costVar != null) {
    let v = o.price - o.costVar;
    row.splice(
      3,
      3,
      "Dengan harga " +
        money(o.price) +
        " dan biaya variabel " +
        money(o.costVar) +
        ", berapa kontribusi satu pesanan sebelum biaya tetap?",
      [money(v), money(v + 1000), money(v - 1000)],
      money(o.price) +
        " dikurangi " +
        money(o.costVar) +
        " menghasilkan " +
        money(v) +
        ". Ini perkiraan per pesanan.",
    );
  }
  if (i === 3)
    row.splice(
      2,
      4,
      "Pilih satu tugas yang bisa kamu amati.",
      "Bagaimana cara menguji “" + item.judul + "” dengan satu contoh?",
      [
        task,
        "Buat sepuluh variasi " + change + " sebelum menguji.",
        "Hitung jumlah suka pada unggahan.",
      ],
      "Tugas terukur menunjukkan bagian mana yang perlu diperbaiki.",
    );
  return row;
}
function trial(i) {
  if (!trials[i]) return;
  let [name, sk, task, prompt, variants, why] = context7(i),
    perm = [0, 1, 2];
  for (let j = 2; j > 0; j--) {
    let n = Math.floor(Math.random() * (j + 1));
    [perm[n], perm[j]] = [perm[j], perm[n]];
  }
  let g = guide7(),
    link = [
      "Cari peristiwa yang bisa diamati sebelum mempercayai asumsi.",
      "Susun pertanyaan yang memberi ruang untuk jawaban negatif.",
      "Periksa biaya variabel sebelum memberi harga.",
      "Pilih satu perilaku untuk diamati saat menguji contoh.",
    ][i];
  active = { perm, why: why + " " + link, answered: false, i };
  pop(
    "Side quest · " + attr[sk],
    prompt,
    note(esc(g.ctx) + " · " + esc(g.t) + "<br>" + link) +
      "<p>" +
      task +
      " Pilih satu jawaban. Jawaban benar pertama memberi 25 poin latihan dan tidak memengaruhi catatan pelanggan.</p>" +
      perm
        .map((n, j) =>
          bt(
            "answer:" + j,
            "<b>" + String.fromCharCode(65 + j) + "</b> " + variants[n],
            "qanswer",
          ),
        )
        .join("") +
      '<div role="status" id="qexplain"></div>',
  );
}
function answer(j) {
  if (!active || active.answered || !Number.isInteger(j) || j < 0 || j > 2)
    return;
  let { perm, i, why } = active;
  active.answered = true;
  if (perm[j] === 0) return grant("t" + i, trials[i][0], trials[i][1], 25);
  chime(0);
  box.querySelectorAll(".qanswer").forEach((b, k) => {
    b.disabled = true;
    b.classList.add(perm[k] === 0 ? "good" : j === k ? "bad" : "other");
  });
  $("qexplain").innerHTML =
    note("<b>Belum tepat. </b>" + why) +
    act(bt("trial:" + i, "Coba lagi", "cta"), bt("close", "Tutup", "plain"));
  $("qexplain").scrollIntoView({ block: "nearest" });
}

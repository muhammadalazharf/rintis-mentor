const prizes = [
  {
    kind: "gear",
    n: 4,
    title: "Jubah Penjejak",
    quest: "Periksa masalah pelanggan",
    sk: 0,
    rule: "Wawancarai orang yang bersedia. Catat kejadian dan cara lama atau alasan konkret yang menyangkal dugaan.",
  },
  {
    kind: "weap",
    n: 2,
    title: "Tongkat Prisma",
    quest: "Uji kegunaan contoh",
    sk: 3,
    rule: "Uji satu contoh dengan izin. Pilih berhasil atau gagal dan catat tugas serta perilaku yang benar-benar terlihat.",
  },
  {
    kind: "gear",
    n: 5,
    title: "Zirah Niaga",
    quest: "Periksa margin",
    sk: 2,
    rule: "Gunakan rincian harga dan biaya variabel berdasarkan penawaran nyata, lalu catat keputusan biayamu.",
  },
  {
    kind: "weap",
    n: 3,
    title: "Pedang Fajar",
    quest: "Validasi keputusan calon pembeli",
    sk: 5,
    rule: "Catat respons pada penawaran yang sudah disampaikan. Butuh kesepakatan penuh atau penolakan beralasan.",
  },
  {
    kind: "gear",
    n: 6,
    title: "Mantel Astral",
    quest: "Ubah strategi",
    sk: 7,
    rule: "Pelajari hambatan dari penyangkalan, kegagalan uji, margin tidak positif, atau penolakan. Catat perbaikan yang telah kamu lakukan.",
  },
];
const lookBase = () => ({
  cut: 0,
  body: 0,
  face: 0,
  shade: 0,
  gear: 0,
  weap: 0,
  aura: 0,
});
function owned(i) {
  return !!data().awards?.[i];
}
const itemLock = (k, n) => prizes.findIndex((p) => p.kind === k && p.n === n);
function usable4(k, n) {
  let i = itemLock(k, n);
  return i < 0 ? n === identity()?.[k] : owned(i);
}
function getLook() {
  let id = identity(),
    x = { ...fresh4(id?.gender === 1 ? 1 : 0), ...id };
  for (let k of ["gear", "weap"]) {
    let n = data().look?.[k];
    if (Number.isInteger(n) && usable4(k, n)) x[k] = n;
  }
  let j = data().equipped7;
  x.relic7 = [1, 2].includes(j) && done("r" + (j - 1)) ? j : 0;
  return x;
}
function impact() {
  let a = s.a,
    p = s.p,
    o = a?.offer,
    d = a ? Bayes.aggregate(evidenceRows(a.id, a.group)) : null,
    h = !!a?.confirmed && !!a.code,
    rows = [];
  const cut =
      h &&
      (a.contactClosed || a.evaluation === "stop" || stopped(a.id, a.code)),
    conflict = d?.conflicts > 0;
  let stage = !p
    ? 0
    : !h
      ? 1
      : !a.evaluation
        ? 2
        : !o || s.screen === "offer"
          ? 3
          : 4;
  if (
    cut ||
    conflict ||
    (s.screen === "result" && !a?.open) ||
    a?.evaluation === "no" ||
    o?.response === "no"
  )
    stage = 6;
  if (o && order(o) && !cut && !conflict) stage = 5;
  let context = p?.akses || "belum";
  const label = a ? role(a.id).judul : "",
    target = a ? role(a.id).sasaran : "",
    env = opts.akses[context] || "lingkunganmu";
  let places = [
    "Gerbang potensi",
    "Bursa peluang",
    "Ruang dialog",
    "Bengkel purwarupa",
    "Meja penawaran",
    "Menara kesepakatan",
    "Gerbang evaluasi",
  ];
  let name = [
    "Petakan potensimu",
    a ? "Kenali calon pengguna" : "Pilih peluangmu",
    "Uji masalahnya",
    "Uji contoh pertamamu",
    "Uji penawaranmu",
    "Sepakat, lalu apa?",
    cut
      ? "Hormati batas kontak"
      : conflict
        ? "Periksa konflik"
        : "Evaluasi hasil uji",
  ][stage];
  let hint = [
    "Mulai dari kemampuan, waktu, dan orang yang bisa kamu jangkau.",
    a
      ? target +
        " · " +
        label +
        ". Konfirmasi akses dan izin sebelum wawancara."
      : env +
        " · " +
        p?.menit +
        " menit · " +
        money(p?.biaya_rp || 0) +
        ". Pilih gagasan yang sesuai dengan bekalmu.",
    target +
      " · " +
      label +
      ". Cari satu kejadian terakhir atau alasan yang menyangkal dugaan.",
    label +
      " · Biarkan pengguna mencoba satu tugas. Catat apa yang berhasil dan apa yang perlu diubah.",
    label +
      " · " +
      (o?.sent
        ? "Periksa respons pada versi " +
          o?.ver +
          ". Jangan mendesak calon pelanggan."
        : "Tinjau biaya dan cakupan sebelum menawarkan."),
    label + " · Tinjau komitmen dan persiapkan penyerahan hasil.",
    cut
      ? "Kontak dihentikan. Simpan riwayat dan gunakan peserta lain yang bersedia."
      : conflict
        ? "Periksa kembali catatan yang berlawanan sebelum melangkah."
        : "Tinjau temuan dan rencanakan perubahan sebelum mencoba lagi.",
  ][stage];
  if (mode === "pribadi" && stage === 0) {
    name = records5().mission;
    hint = records5().prompt;
  }
  if (h && !cut && !conflict) {
    let observed =
      !!o &&
      ["pass", "fail"].includes(o.trial) &&
      enough(o.observation) &&
      !!o.sample;
    let priced =
        !!o &&
        o.price > 0 &&
        o.costVar != null &&
        Number.isSafeInteger(o.costVar),
      margin = priced ? o.price - o.costVar : null;
    let replied = !!(
      o?.sent &&
      (order(o) ||
        (o.response === "no" && o.why && o.why !== "Tidak diketahui"))
    );
    let fail = !!(
      (a.evaluation === "no" && enough(a.reason)) ||
      (observed && o.trial === "fail") ||
      (priced && margin <= 0) ||
      (replied && o.response === "no")
    );
    let evidence = !!(
      (a.evaluation === "yes" && enough(a.event) && enough(a.old, 8)) ||
      (a.evaluation === "no" && enough(a.reason))
    );
    let prior = Bayes.aggregate(
      evidenceRows(a.id, a.group).filter(
        (r) => r.from !== "Misi" || r.person !== a.code,
      ),
    );
    let uncertain = prior.min < 0.8 && prior.max > 0.2,
      scarce = prior.y + prior.n < 3;
    let past = s.past.filter(
      (t) =>
        t.id === a.id && t.group === a.group && t.offer && !t.contactClosed,
    );
    let repeat = past.some(
      (t) =>
        t.offer.trial === "pass" &&
        o &&
        t.offer.sample === o.sample &&
        t.code === a.code,
    );
    let sameCost =
      priced &&
      past.some(
        (t) =>
          t.offer.price === o.price &&
          t.offer.costVar === o.costVar &&
          t.offer.scope === o.scope,
      );
    let exposure = priced && (o.costVar > p.biaya_rp || margin <= 0),
      concern = ["REVIEW", "PAUSE"].includes(d.act);

    const add = (i, scope, risk, lever, available, reason, proof) => {
      if (owned(i)) return;
      let score = scope + risk + lever;
      rows.push({
        i,
        score,
        scope,
        risk,
        lever,
        reason,
        proof,
        available,
        eligible: available && score >= 75,
      });
    };
    if (
      stage === 2 ||
      evidence ||
      a.evaluation === "yes" ||
      a.evaluation === "no"
    )
      add(
        0,
        35,
        prior.act === "PAUSE" ? 8 : scarce ? 35 : uncertain ? 26 : 8,
        20,
        evidence,
        prior.y +
          prior.n +
          " jawaban terarah sebelum wawancara ini. " +
          (scarce
            ? "Bukti masih sedikit."
            : uncertain
              ? "Hasil masih sensitif terhadap asumsi awal."
              : "Bukti saat ini sudah mengarahkan keputusan."),
        a.evaluation === "no"
          ? "Sanggahan beralasan"
          : "Kejadian dan cara lama",
      );
    if (
      (a.evaluation === "yes" || d.act === "TEST") &&
      (stage === 3 || observed || o)
    )
      add(
        1,
        concern ? 18 : 40,
        o?.trial === "fail" ? 35 : repeat ? 9 : !observed ? 35 : 26,
        20,
        observed,
        concern
          ? "Bukti kelompok perlu ditinjau sebelum mengutamakan uji contoh."
          : repeat && o?.trial !== "fail"
            ? "Orang yang sama sudah berhasil menguji contoh identik. Uji dengan peserta lain yang bersedia."
            : "Dugaan masalah belum menjamin solusi dapat digunakan. Satu percobaan dapat mengungkap bagian yang sulit.",
        o?.trial === "fail"
          ? "Uji gagal dan observasi"
          : "Uji berhasil dan observasi",
      );
    if (o && o.price > 0)
      add(
        2,
        35,
        exposure || !priced ? 35 : sameCost ? 10 : 25,
        20,
        priced,
        sameCost && !exposure
          ? "Cakupan, harga dan biaya ini sudah diperiksa dalam segmen yang sama."
          : priced
            ? "Kontribusi per pesanan " +
              money(margin) +
              ". " +
              (margin <= 0
                ? "Periksa biaya sebelum melanjutkan."
                : exposure
                  ? "Biaya variabel melebihi anggaranmu. Tinjau kebutuhan modal."
                  : "Uji ulang dengan biaya yang sebenarnya.")
            : "Biaya per pesanan belum tercatat. Harga saja tidak menunjukkan kelayakan.",
        "Harga " +
          money(o.price) +
          " · Biaya " +
          (priced ? money(o.costVar) : "belum diisi"),
      );
    if (
      (o && o.price > 0 && o.trial !== "fail" && (!priced || margin > 0)) ||
      replied
    )
      add(
        3,
        concern && !replied ? 18 : 35,
        30,
        20,
        replied,
        concern && !replied
          ? "Tinjau kembali dugaan masalah sebelum menawarkan."
          : "Respons pada tawaran spesifik membantu membedakan minat dari kesediaan berkomitmen.",
        order(o)
          ? "Cakupan, harga, dan tenggat disetujui"
          : "Penolakan dengan alasan",
      );
    if (fail)
      add(
        4,
        40,
        35,
        25,
        true,
        "Temuan negatif memerlukan perubahan sebelum menambah biaya atau mengulang percobaan.",
        a.evaluation === "no"
          ? "Dugaan disangkal"
          : o?.trial === "fail"
            ? "Contoh gagal diuji"
            : margin !== null && margin <= 0
              ? "Kontribusi tidak positif"
              : "Penolakan tawaran",
      );
  }
  rows.sort((a, b) => b.score - a.score || a.i - b.i);
  return {
    rows,
    stage,
    name,
    hint,
    places,
    context,
    label,
    cut,
    conflict,
    d,
    target,
    what: rows.find((r) => r.eligible) || rows.find((r) => r.score >= 75),
    a,
  };
}
function enough(s, n = 15) {
  let t = String(s || "").trim();
  return t.length >= n && new Set(t.toLowerCase().split(/\s+/)).size >= 3;
}
function reasonAI(z) {
  return z.cut
    ? "Izin ditarik. Tidak ada hadiah untuk melanjutkan kontak."
    : z.conflict
      ? "Konflik bukti menahan hadiah. Periksa data dahulu."
      : !s.p
        ? "Selesaikan langkah awal dan pilih calon pengguna untuk mengaktifkan penilaian."
        : !z.a?.confirmed
          ? "Pilih ide dan konfirmasi akses untuk menilai tugas lapangan."
          : "Belum ada tugas baru yang melewati ambang. Cek bukti dan lanjutkan perjalanan.";
}
function lootBar(z) {
  let a = z.what,
    t = a && prizes[a.i],
    count = Object.keys(data().awards || {}).length;
  return (
    '<div class="qpanel lootbar"><div class="qflex"><div class="lootlogo">' +
    ic(t?.kind === "weap" ? "bolt" : "shield") +
    '</div><div class="qgrow"><div class="qey">Prioritas AI · ' +
    (a ? a.score + "/100" : count + "/5 relik") +
    "</div><b>" +
    (a ? t.quest : "Quest penentu") +
    "</b><p>" +
    (a
      ? (a.eligible ? "Tinjau bukti" : "Target hadiah") + " · " + t.title
      : reasonAI(z)) +
    "</p></div></div>" +
    bt(
      "assess",
      a?.eligible ? "Tinjau bukti" : "Lihat syarat",
      a?.eligible ? "cta" : "",
    ) +
    "</div>"
  );
}
function assessment() {
  let z = impact(),
    rows = z.rows;
  pop(
    "Sistem pakar · " + mode,
    "Quest penentu",
    "<p>" +
      esc(z.label || "Keputusan usaha") +
      "</p><p>XP mencatat progres belajar. Relik dan bonus atribut hanya terbuka untuk tugas prioritas dengan bukti. Ambil hadiah sebelum memulai percobaan baru.</p>" +
      (z.d
        ? note(
            "Bukti kelompok · " +
              z.d.y +
              " mendukung, " +
              z.d.n +
              " menyangkal, " +
              z.d.u +
              " tidak terarah. Saran sistem · " +
              {
                REVIEW: "tinjau ulang masalah",
                COLLECT: "kumpulkan bukti",
                TEST: "uji contoh",
                PAUSE: "jeda evaluasi",
                CHECK: "periksa konflik",
              }[z.d.act] +
              ".",
          )
        : "") +
      (z.what ? "" : note(reasonAI(z))) +
      rows
        .map((r) => {
          let t = prizes[r.i];
          return (
            '<div class="aicard"><div class="qrow"><b>' +
            t.quest +
            '</b><span class="qreward">' +
            r.score +
            "/100</span></div><p>" +
            esc(r.reason) +
            "</p><small>Keputusan " +
            r.scope +
            " · Risiko " +
            r.risk +
            " · Tindakan " +
            r.lever +
            "</small><p>" +
            t.rule +
            '</p><b class="qgold">' +
            t.title +
            " · " +
            attributes[t.sk] +
            " +1</b>" +
            (r.eligible
              ? act(bt("proof:" + r.i, "Catat dampak", "cta"))
              : note(
                  r.score < 75
                    ? "Di bawah ambang prioritas."
                    : r.i === 0 && s.a?.evaluation
                      ? "Catatan wawancara belum cukup rinci. Gunakan catatan konkret pada percobaan berikutnya."
                      : "Bukti lapangan belum lengkap.",
                )) +
            "</div>"
          );
        })
        .join("") +
      "<details><summary>Bagaimana AI memilih hadiah?</summary><p>Sistem pakar lokal memakai aturan dan sinyal Bayesian. Prioritas = kaitan dengan keputusan (maks. 40) + risiko atau ketidakpastian (35) + peluang bertindak (25). Ambang 75 adalah asumsi desain, bukan peluang sukses. Bukti, izin dan refleksi wajib. Validasi berdasarkan laporan pemain, tanpa pemeriksaan eksternal.</p></details>" +
      prizes
        .map(
          (t, i) =>
            '<div class="qrow itemrow"><span>' +
            t.title +
            '<small style="display:block;color:#9cbee0">' +
            attributes[t.sk] +
            ' +1</small></span><span class="qmono">' +
            (owned(i) ? "Dimiliki" : t.quest) +
            "</span></div>",
        )
        .join("") +
      act(
        bt("main", z.conflict ? "Periksa perjalanan" : "Buka misi", "cta"),
        bt("ward", "Perlengkapan"),
      ),
  );
}
function proof(i) {
  let z = impact(),
    r = z.rows.find((r) => r.i === i && r.eligible);
  if (!r) return assessment();
  let t = prizes[i];
  pop(
    "Bukti keputusan · " + r.score + "/100",
    t.quest,
    note(
      esc(z.label) +
        " · " +
        esc(labelOf(s.a.id, s.a.group)) +
        "<br>" +
        esc(r.proof),
    ) +
      "<p>" +
      (mode === "latihan"
        ? "Ini simulasi. Hadiah hanya untuk ruang latihan."
        : "Gunakan hasil nyata. Jangan tulis nama atau kontak pelanggan.") +
      "</p><label>" +
      (i === 2
        ? "Rincian biaya yang kamu periksa"
        : i === 4
          ? "Perubahan apa yang sudah kamu lakukan?"
          : "Apa yang kamu amati di lapangan?") +
      '<textarea maxlength="360" id="proofObs"></textarea></label><label>Keputusan apa yang berubah setelah temuan ini?<textarea maxlength="360" id="proofAct"></textarea></label><label class="agree3"><input type="checkbox" id="realcheck"> ' +
      (mode === "latihan"
        ? "Saya memahami ini simulasi."
        : "Saya benar-benar melakukan tugas ini dan menghormati izin pihak yang terlibat.") +
      "</label>" +
      act(bt("unlock:" + i, "Periksa & ambil", "cta"), bt("assess", "Kembali")),
  );
}
function unlock(i) {
  let z = impact(),
    r = z.rows.find((r) => r.i === i && r.eligible);
  if (!r || owned(i)) return assessment();
  let obs = $("proofObs").value.trim(),
    actn = $("proofAct").value.trim(),
    bad = $("qerror");
  const norm = (t) => t.toLowerCase().replace(/\s+/g, " ");
  if (noise7(obs) || noise7(actn)) {
    bad.textContent =
      "Periksa catatanmu. Tulis kejadian yang diamati dan keputusan yang berbeda.";
    return;
  }
  if (
    !enough(obs, 20) ||
    !enough(actn, 20) ||
    norm(obs) === norm(actn) ||
    !$("realcheck").checked
  ) {
    bad.textContent =
      "Berikan dua jawaban berbeda, minimal 20 karakter dan tiga kata per jawaban. Centang konfirmasi.";
    return;
  }
  let d = data();
  d.awards ??= {};
  if (
    Object.values(d.awards).some(
      (a) => norm(a.obs) === norm(obs) || norm(a.actn) === norm(actn),
    )
  ) {
    bad.textContent =
      "Catatan ini sudah dipakai. Jelaskan bukti dan keputusan khusus misi ini.";
    return;
  }
  let t = prizes[i];
  d.awards[i] = {
    i,
    at: Date.now(),
    parts: [r.scope, r.risk, r.lever],
    metric: z.d.act,
    obs,
    actn,
    score: r.score,
    reason: r.reason,
    proof: r.proof,
    role: z.label,
    source: s.a.uid,
    scope: labelOf(s.a.id, s.a.group),
    version: s.a.offer?.ver ?? null,
  };
  let previous = getLook();
  d.look = { gear: previous.gear, weap: previous.weap };
  d.look[t.kind] = t.n;
  snapshot(t.title);
  storeQ();
  if (!h.hidden) render();
  chime();
  pop(
    "Relik terbuka · " + mode,
    t.title,
    '<div class="qcenter">' +
      gem(false, "qflare") +
      "<h3>" +
      attributes[t.sk] +
      " +1</h3></div>" +
      note(
        notice ||
          "Perlengkapan langsung dipakai. Catatan ada di Riwayat. Tidak ada perubahan suara, pesanan, atau izin.",
      ) +
      act(bt("ward", "Lihat avatar", "cta"), bt("back", "Dashboard")),
  );
}
function impactLog() {
  let rows = Object.values(data().awards || {});
  if (!rows.length) return "";
  return (
    '<div class="qpanel qplainpad"><h3>Keputusan lapangan · ' +
    mode +
    "</h3>" +
    rows
      .map(
        (r) =>
          "<details><summary>" +
          esc(prizes[r.i].title) +
          " · " +
          r.score +
          "/100</summary><p>" +
          esc(r.role) +
          " · " +
          esc(r.scope) +
          (r.version ? " · Tawaran v" + r.version : "") +
          "</p>" +
          note(esc(r.reason)) +
          "<p>" +
          esc(r.proof) +
          "</p>" +
          "<p>" +
          esc(r.obs) +
          "</p><p>" +
          esc(r.actn) +
          "</p></details>",
      )
      .join("") +
    "</div>"
  );
}
const options3 = {
  body: ["Atletis", "Ramping", "Kekar"],
  cut: ["Tudung", "Rambut duri", "Kuncir", "Mahkota tanduk"],
  face: ["Sawo muda", "Terang", "Cokelat", "Gelap"],
  shade: ["Perak", "Hitam", "Kastanye", "Tembaga", "Lavender"],
  aura: ["Es biru", "Amethyst", "Bara", "Zamrud"],
  gear: [
    "Jubah Malam",
    "Jubah Nebula",
    "Jubah Merah",
    "Jubah Giok",
    "Jubah Penjejak",
    "Zirah Niaga",
    "Mantel Astral",
  ],
  weap: ["Tongkat Arus", "Bilah Baja", "Tongkat Prisma", "Pedang Fajar"],
};
const optionLabels = {
  body: "Postur",
  cut: "Kepala",
  face: "Warna kulit",
  shade: "Rambut",
  gear: "Kostum",
  weap: "Senjata",
  aura: "Aura",
};
let baseLook = null;
function wardrobe() {
  baseLook = getLook();
  pop(
    "Ruang perlengkapan · " + mode,
    "Perlengkapan",
    '<p>Identitas terkunci. Pilih set awal atau hadiah quest yang sudah kamu peroleh.</p><div class="forgegrid"><div><div class="forgestage"><canvas id="forgeview" aria-label="Karakter 3D, seret untuk memutar"></canvas><span>Seret untuk memutar</span></div><div class="qrow rotate3">' +
      bt("rotate:0", "↶ 45°") +
      bt("rotate:1", "45° ↷") +
      '</div></div><div class="forgeopts">' +
      ["gear", "weap"]
        .map(
          (k) =>
            "<label>" +
            optionLabels[k] +
            '<select data-fit="' +
            k +
            '" id="fit' +
            k +
            '">' +
            options3[k]
              .map((n, i) => {
                let j = itemLock(k, i);
                if ((j >= 0 && !owned(j)) || (j < 0 && i !== identity()[k]))
                  return "";
                return (
                  '<option value="' +
                  i +
                  '" ' +
                  (baseLook[k] === i ? "selected" : "") +
                  ">" +
                  (j >= 0 && !owned(j) ? "🔒 " : "") +
                  n +
                  "</option>"
                );
              })
              .join("") +
            "</select></label>",
        )
        .join("") +
      (specials7.some((v, i) => done("r" + i))
        ? '<label class="wideOpt">Relik Risk Quest<select data-fit="relic" id="fitrelic7"><option value="0">Lepas relik</option>' +
          specials7
            .map((v, i) =>
              done("r" + i)
                ? '<option value="' +
                  (i + 1) +
                  '" ' +
                  (baseLook.relic7 === i + 1 ? "selected" : "") +
                  ">" +
                  v.gift +
                  "</option>"
                : "",
            )
            .join("") +
          "</select></label>"
        : '<div class="wideOpt qnote">Set awal terkunci sesuai identitas. Tantangan lapangan opsional dapat membuka relik tambahan seperti ' +
          esc(specials7.map((v) => v.gift).join(" & ")) +
          ".</div>") +
      '<div id="lockhint" role="status"></div>' +
      act(bt("applylook", "Pakai", "cta"), bt("close", "Kembali")) +
      "</div></div>",
  );
  box.classList.add("ward3");
  fitLook();
}
function fitLook() {
  if (!$("forgeview")) return;
  if ($("fitrelic7")) baseLook.relic7 = +$("fitrelic7").value;
  let locked = [];
  for (let k of ["gear", "weap"]) {
    let n = +$("fit" + k).value;
    baseLook[k] = n;
    let j = itemLock(k, n);
    if (j >= 0 && !owned(j)) locked.push(prizes[j]);
  }
  $("lockhint").innerHTML = locked.length
    ? note("Pratinjau saja · " + locked.map((t) => t.quest).join(" + "))
    : "";
  box.querySelector('[data-q="applylook"]').disabled = !!locked.length;
  Worlds.attach($("forgeview"), baseLook);
}
box.addEventListener("change", (e) => {
  if (e.target.dataset.fit) fitLook();
});
function applyLook() {
  for (let k of ["gear", "weap"]) {
    if (!usable4(k, baseLook[k])) return;
  }
  data().equipped7 = baseLook.relic7 || 0;
  data().look = { gear: baseLook.gear, weap: baseLook.weap };
  storeQ();
  refresh();
}
function accounts() {
  let list = members();
  pop(
    "Pemain lokal",
    "Pilih karakter",
    "<p>Setiap pemain punya progres, perlengkapan, dan data usaha sendiri di peramban ini. Siapa pun yang membuka berkas di perangkat ini bisa berpindah profil.</p>" +
      list
        .map(
          (v, i) =>
            '<div class="qrow itemrow"><b>' +
            esc(v.name) +
            "</b>" +
            (v.id === pid
              ? '<span class="qmono">Aktif</span>'
              : bt("member:" + i, "Pilih")) +
            "</div>",
        )
        .join("") +
      act(
        bt("addmember", "Profil baru · mulai wawancara", "cta"),
        bt("close", "Kembali"),
      ),
  );
}
function swapMember(i) {
  which = 0;
  compare = -1;
  let m = members()[i];
  if (!m) return;
  try {
    sessionStorage.setItem("rintis:mentor8:pid", m.id);
  } catch {}
  close();
  hide();
  pid = m.id;
  mode = "pribadi";
  permit = null;
  load();
  draft8 = null;
  idea9 = "";
  choice8 = "";
  auto9();
}

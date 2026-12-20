const pct = (x) =>
  (100 * x).toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + "%";
const cod = (i) => "P" + String(i).padStart(2, "0"),
  bLabels = {
    yes: "Mendukung",
    no: "Menyangkal",
    unclear: "Belum jelas",
    stop: "Tidak bersedia",
  };
const bm = {
  VERIFY: "Periksa izin uji contoh",
  TEST: "Uji satu contoh kecil",
  COLLECT: "Cari bukti pembanding",
  CHECK: "Periksa catatan konflik",
  REVIEW: "Tinjau kembali dugaan",
  PAUSE: "Jeda dan evaluasi desain uji",
  STOP: "Akhiri percakapan",
  RESOLVE: "Tinjau tawaran aktif",
  INTRO: "Cari calon yang bersedia",
  PLAN: "Rencanakan contoh tanpa biaya",
  PREP: "Siapkan satu pertanyaan",
};
const bd = {
  VERIFY:
    "Pilih peserta yang mendukung dan masih bersedia. Pastikan izin khusus untuk mencoba contoh. Gunakan panel untuk mengonfirmasi.",
  TEST: "Gunakan contoh untuk satu orang yang pernah melaporkan masalah dan masih bersedia. Catat hasil yang bisa diamati.",
  COLLECT:
    "Tanyakan pengalaman terakhir kepada peserta lain dari kelompok yang sama. Jangan mengulang orang yang sudah dihitung.",
  CHECK:
    "Ada dua keterangan yang berlawanan pada kode yang sama. Periksa catatan sumber. Koreksi hanya jika terbukti salah catat.",
  REVIEW:
    "Dukungan lemah pada ketiga asumsi. Tinjau segmen dan pertanyaan sebelum membuat contoh baru.",
  PAUSE:
    "Tinjau ulang cara merekrut dan mengukur sebelum menambah wawancara. Jangan memaksa kesimpulan.",
  STOP: "Hormati penolakan. Jangan meminta kontak ulang. Pilih percobaan lain bila perlu.",
  RESOLVE:
    "Status kesepakatan tetap mengikuti tanggapan aktual. Tinjau jurnal atau draf untuk tindakan berikut.",
  INTRO: "Periksa izin dan peran yang benar-benar dapat dijangkau.",
  PLAN: "Susun opsi pembuatan contoh dengan bahan yang tersedia.",
  PREP: "Catat satu persiapan. Misi induk belum selesai.",
};

// Scope is local to the current mode and catalog hypothesis. Codes stay stable across rounds.
function groups(id) {
  return s.groups?.[id] || [{ segment: role(id).sasaran, round: 1 }];
}
function ix(id) {
  return s.activeScope?.[id] ?? 0;
}
function bucket(id, i = ix(id)) {
  return id + "@" + i;
}
function labelOf(id, i = ix(id)) {
  let g = groups(id)[i];
  return g.segment + " · Putaran " + g.round;
}
function panelRows(id, i = ix(id)) {
  return s.research?.[bucket(id, i)] || [];
}
function evidenceRows(id, i = ix(id)) {
  return [
    ...all()
      .filter((a) => a.id === id && a.group === i && a.code && a.evaluation)
      .map((a) => ({ person: a.code, answer: a.evaluation, from: "Misi" })),
    ...panelRows(id, i).filter((r) => !r.voided),
  ];
}
function pool(id) {
  return groups(id).flatMap((_, i) => evidenceRows(id, i));
}
function canMove(id) {
  return (
    !s.a ||
    s.a.id !== id ||
    (!s.a.confirmed && s.screen === "access") ||
    !!(s.screen === "result" && s.a.outcome && !s.a.open)
  );
}
function normalizeSeg(x) {
  return x.normalize("NFKC").trim().replace(/\s+/g, " ");
}
function moveScope(id, next, seg) {
  if (isStale()) {
    freezeTab();
    return false;
  }
  if (!role(id) || !canMove(id)) return false;
  let g = [...groups(id)];
  if (seg !== undefined) {
    let segment = normalizeSeg(seg);
    if (!segment || segment.length > 80) return false;
    let same = g.filter(
      (a) => a.segment.toLowerCase() === segment.toLowerCase(),
    );
    next = g.length;
    g.push({ segment: same[0]?.segment || segment, round: same.length + 1 });
  }
  if (!Number.isInteger(next) || !g[next]) return false;
  if (s.a?.id === id && s.a.confirmed) {
    archive();
    s.screen = "radar";
    s.draft = {};
  }
  if (s.a?.id === id) s.a.group = next;
  (s.groups ??= {})[id] = g;
  (s.activeScope ??= {})[id] = next;
  permit = null;
  save();
  return true;
}
function groupUI(id) {
  const active = ix(id),
    can = canMove(id);
  const rows = groups(id)
    .map((g, i) => {
      const d = Bayes.aggregate(evidenceRows(id, i));
      return (
        '<div class="scopeRow"><b>' +
        esc(labelOf(id, i)) +
        (i === active ? " · aktif" : "") +
        "</b><small>" +
        d.y +
        " dukung · " +
        d.n +
        " sanggah · " +
        d.u +
        " belum pasti</small></div>"
      );
    })
    .join("");
  return (
    '<div class="scopeBox"><div class="over">Kelompok bukti</div><label>Segmen dan putaran<select id="scopeSel" ' +
    (can ? "" : "disabled") +
    ">" +
    groups(id)
      .map(
        (g, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === active ? "selected" : "") +
          ">" +
          esc(labelOf(id, i)) +
          "</option>",
      )
      .join("") +
    "</select></label>" +
    (can
      ? '<details id="scopeNew"><summary>Mulai putaran atau segmen baru</summary><label>Segmen sasaran<input id="segName" maxlength="80" value="' +
        esc(groups(id)[active].segment) +
        '"></label><small>Gunakan nama segmen yang sama untuk putaran berikutnya. Ubah namanya untuk segmen baru. Percobaan yang selesai diarsipkan.</small>' +
        btn("Buka kelompok kosong", "scopeCreate") +
        "</details>"
      : "<small>Akhiri atau arsipkan percobaan yang sedang berjalan sebelum berpindah.</small>") +
    "<details><summary>Bandingkan kelompok · " +
    groups(id).length +
    "</summary>" +
    rows +
    "<small>Setiap kelompok dihitung sendiri. Gunakan kode yang sama untuk orang yang sama pada ide ini. Penolakan kontak tetap berlaku di seluruh putaran ide ini.</small></details></div>"
  );
}
function validateStudy(t) {
  const obj = (x) => x && typeof x === "object" && !Array.isArray(x);
  const code = (v) =>
    typeof v === "string" && /^P(?:0[1-9]|[1-5][0-9]|60)$/.test(v);
  const ok = (id, i) =>
    !!role(id) &&
    Number.isInteger(i) &&
    i >= 0 &&
    i < (t.groups?.[id]?.length ?? 1);
  for (let k of ["groups", "activeScope", "research"])
    if (t[k] !== undefined && !obj(t[k])) return false;
  for (const [id, g] of Object.entries(t.groups || {})) {
    if (
      !role(id) ||
      !Array.isArray(g) ||
      !g.length ||
      !g.every(
        (v, i) =>
          typeof v.segment === "string" &&
          normalizeSeg(v.segment) === v.segment &&
          v.segment.length > 0 &&
          v.segment.length <= 80 &&
          v.round ===
            1 +
              g
                .slice(0, i)
                .filter(
                  (z) => z.segment.toLowerCase() === v.segment.toLowerCase(),
                ).length,
      )
    )
      return false;
  }
  for (const [id, i] of Object.entries(t.activeScope || {}))
    if (!ok(id, i)) return false;
  for (const [key, rows] of Object.entries(t.research || {})) {
    const [id, i] = key.split("@");
    if (
      !ok(id, +i) ||
      key !== bucket(id, +i) ||
      !Array.isArray(rows) ||
      !rows.every(
        (r) =>
          code(r.person) &&
          ["yes", "no", "unclear", "stop"].includes(r.answer) &&
          r.from === "Panel" &&
          (!("voided" in r) || (r.voided === true && r.answer !== "stop")),
      )
    )
      return false;
  }
  const attempts = t.past.concat(t.a ? [t.a] : []);
  if (new Set(attempts.map((a) => a.uid)).size !== attempts.length)
    return false;
  if (t.a && t.a.group !== (t.activeScope?.[t.a.id] ?? 0)) return false;
  return attempts.every(
    (a) =>
      typeof a.uid === "string" &&
      a.uid.length > 0 &&
      ok(a.id, a.group) &&
      (!a.confirmed || code(a.code)) &&
      (!a.evaluation ||
        (code(a.code) &&
          ["yes", "no", "unclear", "stop"].includes(a.evaluation))) &&
      (!a.offer || validOffer(a.offer)),
  );
}
function validOffer(o) {
  return (
    !!o &&
    Number.isSafeInteger(o.ver) &&
    o.ver > 0 &&
    Number.isSafeInteger(o.price) &&
    o.price >= 0 &&
    typeof o.sent === "boolean" &&
    ["sample", "scope", "due"].every(
      (k) => typeof o[k] === "string" && o[k].trim(),
    ) &&
    Array.isArray(o.checks) &&
    o.checks.length === 3 &&
    [0, 1, 2].every((i) => typeof o.checks[i] === "boolean")
  );
}
function verdict(o) {
  if (!o) return "Belum ada tawaran";
  if (!validOffer(o)) return "Data tidak lengkap";
  if (!o.sent) return "Draf";
  if (o.response === "no") return "Ditolak";
  if (o.response === "interest") return "Minat atau sebagian";
  if (o.response !== "yes") return "Menunggu";
  if (o.accepted !== o.ver || !o.checks.every(Boolean))
    return "Perlu konfirmasi ulang";
  return o.price === 0 ? "Uji gratis" : "Pesanan disepakati";
}
function summary(id) {
  const list = all().filter((a) => a.id === id && a.group === ix(id));
  return (
    '<div class="scopeBox"><div class="over">Hasil di kelompok aktif</div><p>' +
    list.filter((a) => a.offer?.trial === "pass").length +
    " uji berhasil · " +
    list.filter((a) => a.offer?.trial === "fail").length +
    " uji gagal · " +
    list.filter((a) => order(a.offer)).length +
    " pesanan disepakati</p><small>Hasil uji memakai versi tawaran terakhir tiap percobaan. Pembayaran tidak diverifikasi.</small></div>"
  );
}
function economy(price, cost) {
  if (![price, cost].every((v) => Number.isSafeInteger(v) && v >= 0))
    return null;
  return { gap: price - cost, ratio: price ? (price - cost) / price : null };
}
function calcPreview() {
  if (!$("costVar")) return;
  const read = (id) =>
    /^\d+$/.test($(id).value.trim()) ? Number($(id).value.trim()) : NaN;
  let v = economy(read("price"), read("costVar"));
  $("outCost").textContent = v
    ? "Kontribusi per pesanan " +
      money(v.gap) +
      (v.ratio === null
        ? " · Rasio tidak tersedia untuk harga nol"
        : " · " + pct(v.ratio)) +
      " · Sebelum biaya tetap."
    : "Isi harga dan biaya variabel dalam rupiah utuh.";
}
function nextStep(d) {
  if (d.act !== "COLLECT" || d.conflicts || d.total + d.u >= 60) return "";
  let options = ["yes", "no"].map((x) => {
    for (let i = 1; i <= Math.min(12 - d.total, 60 - d.total - d.u); i++) {
      let k = Bayes.decide(
        d.y + (x === "yes" ? i : 0),
        d.n + (x === "no" ? i : 0),
        d.u,
      );
      if (k.act !== "COLLECT")
        return (
          i +
          " jawaban " +
          (x === "yes" ? "mendukung" : "menyangkal") +
          " berturut-turut → " +
          bm[k.act].toLowerCase() +
          "."
        );
    }
    return "Batas kode tercapai sebelum keputusan.";
  });
  return (
    '<details class="scopeBox"><summary>Seberapa dekat keputusan berubah?</summary><p>' +
    options.join("</p><p>") +
    "</p><small>Dua skenario ekstrem untuk merencanakan beban wawancara. Catat semua jawaban yang diperoleh sesuai rencana awal.</small></details>"
  );
}

// Experimental modules are callable only by the temporary lab UI. No state writes.

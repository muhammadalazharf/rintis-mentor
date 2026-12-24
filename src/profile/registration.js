function identified9() {
  const user = members().find((m) => m.id === pid);
  return !!(
    user &&
    user.name.trim() &&
    can5(user.origin) &&
    Object.keys(lookBase()).every(
      (k) => Number.isInteger(user.identity[k]) && user.identity[k] >= 0,
    )
  );
}
function active9(d = s.desk) {
  return !!(
    identified9() &&
    d?.chosen9 === pid &&
    d.p?.thing?.trim() &&
    d.p.who?.trim() &&
    d.unit
  );
}
let idea9 = "";
function mentors9(a) {
  let p = a.p,
    choices = catalog.filter(
      (i) =>
        i.biaya_rp <= p.biaya_rp &&
        i.menit <= p.menit &&
        (p.akses === "belum" || i.akses === p.akses),
    );
  let scores = (i) =>
    4 * (i.masalah === p.masalah) +
    3 * (i.kemampuan === p.kemampuan) +
    1 * (i.cara === p.cara);
  return choices
    .sort((x, y) => scores(y) - scores(x) || x.menit - y.menit)
    .slice(0, 3);
}
function choose9() {
  let a = records5(),
    p = a.p,
    d = s.desk,
    old = d?.p,
    stage =
      choice8 || (old?.thing ? (old.stage === "run" ? "run" : "try") : "seek"),
    options = mentors9(a),
    chosen = stage === "seek" && options.find((i) => i.id === idea9),
    v = draft8 || {},
    custom = idea9 === "custom" || !options.length;
  let prepared = stage !== "seek" || chosen || custom;
  let title = active9()
    ? "Tinjau arah usahamu"
    : old
      ? "Konfirmasi usaha yang ingin dilanjutkan"
      : "Usaha apa yang cocok untukmu?";
  let info =
    '<div class="id9 sysWin"><div class="portrait9"><canvas id="avpreview" aria-label="Avatar 3D milik ' +
    esc(playerName()) +
    '"></canvas></div><div>' +
    tag8(transient9 ? "PROFIL SEMENTARA" : "PROFIL TERSIMPAN") +
    "<h3>" +
    esc(playerName()) +
    " · " +
    esc(a.role) +
    "</h3><p>" +
    esc(opts.akses[p.akses]) +
    " · " +
    esc(opts.kemampuan[p.kemampuan]) +
    "<br>" +
    p.menit +
    " menit · " +
    money(p.biaya_rp) +
    "</p>" +
    bt("origin", "Lihat profil & SWOT") +
    "</div></div>";
  let desc =
    stage === "seek"
      ? "Aku memilih opsi berdasarkan lingkungan, masalah, kemampuan, dan batas ujimu. Pilih yang paling masuk akal untukmu. Kamu bisa mengubahnya sebelum memulai."
      : stage === "try"
        ? "Tentukan satu penawaran dan siapa yang ingin kamu bantu. Kita akan memeriksa kebutuhan mereka setelah kamu mengonfirmasi."
        : "Gunakan produk dan pelanggan yang benar-benar kamu layani agar kita bisa membahas hambatan usahamu.";
  let cards = options
    .map((i) => {
      let reasons = [
        i.kemampuan === p.kemampuan ? opts.kemampuan[p.kemampuan] : null,
        i.masalah === p.masalah ? opts.masalah[p.masalah] : null,
        i.cara === p.cara ? opts.cara[p.cara] : null,
      ].filter(Boolean);
      return (
        '<button type="button" data-m="pick9:' +
        i.id +
        '" aria-pressed="' +
        (idea9 === i.id) +
        '"><small>' +
        esc(i.sasaran) +
        "</small><b>" +
        esc(i.judul) +
        "</b><span>" +
        esc(i.hasil_jasa) +
        "</span><small>" +
        esc(reasons.join(" · ") || opts.akses[i.akses]) +
        "</small><strong>" +
        (idea9 === i.id ? "✓ Dipilih" : "Pilih opsi") +
        " · ± " +
        i.menit +
        " menit</strong></button>"
      );
    })
    .join("");
  let customCard =
    '<button type="button" class="customCard9" data-m="pick9:custom" aria-pressed="' +
    custom +
    '"><small>Kustom</small><b>Susun ide sendiri</b><span>Tulis produk atau jasa serta kelompok pelangganmu secara bebas</span><strong>' +
    (custom ? "✓ Dipilih" : "Pilih opsi") +
    "</strong></button>";
  let list =
    stage === "seek"
      ? cards
        ? '<div class="picks9">' +
          cards +
          customCard +
          '</div><p class="muted8">Durasi adalah perkiraan membuat contoh awal. Pilihan ini masih berupa dugaan yang perlu diuji.</p>'
        : '<div class="proof8">Belum ada contoh katalog yang sesuai dengan akses dan waktu saat ini. Gunakan kemampuan yang kamu ceritakan untuk merumuskan satu jasa kecil bersama mentor.</div><div class="picks9">' +
          customCard +
          "</div>"
      : "";
  let prior = stage === "seek" ? {} : old || {},
    prompt = a.details?.issue9 || "",
    story =
      v.story ??
      (stage === "seek" ? prompt || chosen?.dugaan || "" : prior.story || "");
  let form = prepared
    ? '<form id="intake8" data-stage="' +
      stage +
      '">' +
      (chosen
        ? '<div class="proof8"><b>Alasan memilih opsi ini</b><p>' +
          esc(chosen.dugaan) +
          "</p><small>Dugaan awal dari katalog. Sesuaikan dengan keadaan yang kamu lihat.</small></div>"
        : "") +
      fields8(
        input8(
          "thing",
          "Produk atau jasa yang ingin kamu jalankan",
          "Contoh, jasa desain poster acara",
          v.thing ?? chosen?.judul ?? prior.thing ?? "",
        ),
        input8(
          "who",
          "Siapa calon pelangganmu?",
          "Contoh, panitia acara kampus",
          v.who ??
            chosen?.sasaran ??
            prior.who ??
            (p.akses === "belum" ? "" : opts.akses[p.akses]),
        ),
      ) +
      input8(
        "story",
        stage === "run"
          ? "Apa kendala usahamu saat ini?"
          : "Masalah apa yang ingin kamu bantu selesaikan?",
        "Ceritakan satu kebutuhan konkret.",
        story,
        "area",
      ) +
      (stage === "seek"
        ? ""
        : sel8(
            "goal",
            "Tujuan pendampingan",
            stage === "run"
              ? aims8
              : {
                  auto: aims8.auto,
                  start: aims8.start,
                  price: aims8.price,
                  reach: aims8.reach,
                },
            v.goal || prior.goal || "auto",
          )) +
      fields8(
        input8(
          "mins",
          "Waktu yang tersedia (menit)",
          "",
          v.mins ?? old?.mins ?? p.menit,
          "num",
        ),
        input8(
          "budget",
          "Batas biaya uji (Rp)",
          "",
          v.budget ?? Number(old?.budget ?? p.biaya_rp).toLocaleString("id-ID"),
          "num",
        ),
      ) +
      '<p class="muted8">' +
      (old
        ? "Mengubah produk atau kelompok pelanggan memisahkan catatan angka dari periode sebelumnya. "
        : "") +
      "Jangan masukkan data pribadi pelanggan.</p>" +
      submit8(
        active9() ? "Perbarui arah usaha" : "Konfirmasi usaha & buka arahan",
      ) +
      "</form>"
    : "";
  return (
    '<div class="intro9">' +
    tag8("04 / 04 · Pilih usaha") +
    '<h1 tabindex="-1">' +
    title +
    "</h1></div>" +
    info +
    panel8(
      '<div class="segments8">' +
        Object.entries(modes8)
          .map(([k, l]) => b8("stage:" + k, l, stage === k ? "on8" : ""))
          .join("") +
        "</div><p>" +
        desc +
        "</p>" +
        list +
        form +
        (active9() ? b8("today", "Batal") : ""),
      "form8",
    )
  );
}
function auto9() {
  if (blocked) return;
  if (!identified9()) {
    fresh5();
    return;
  }
  screen8 = active9() ? "today" : "edit";
  show();
}
function remember9() {
  if (!draft4 || area.hidden || !entry5) return;
  try {
    sessionStorage.setItem(
      draftKey5() + ":avatar",
      JSON.stringify({
        step: step4,
        look: draft4,
        name: name4,
        applied: applied4,
        preset: selected6,
      }),
    );
  } catch {}
}
function clearDraft9() {
  try {
    sessionStorage.removeItem(draftKey5() + ":avatar");
    sessionStorage.removeItem(draftKey5());
  } catch {}
}
function resume9() {
  if (at5 !== 5 || !can5(origin5)) return;
  try {
    let old = JSON.parse(sessionStorage.getItem(draftKey5() + ":avatar"));
    if (!old?.look || ![0, 1, 2, 3].includes(old.step)) return;
    let base = fresh4(old.look?.gender === 1 ? 1 : 0);
    if (Object.keys(base).some((k) => !Number.isFinite(old.look[k]))) return;
    for (let k of Object.keys(base)) base[k] = old.look[k];
    draft4 = base;
    name4 = String(old.name || "").slice(0, 18);
    selected6 = old.preset || 0;
    applied4 = !!old.applied;
    starting4 = false;
    enter.hidden = true;
    enter.innerHTML = "";
    newPlayer4();
    if (old.step) visit4(old.step);
  } catch {}
}

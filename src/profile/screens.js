function head5() {
  return (
    (transient9
      ? '<p role="status" style="padding:12px 6%;color:#ffdca5">' +
        message9 +
        "</p>"
      : "") +
    '<header><div class="mark4">' +
    art +
    '<span>RINTIS<small>MENTOR USAHA</small></span></div><div class="phase5">' +
    ["Wawancara", "Profil awal", "Avatar 3D", "Pilih usaha"]
      .map(
        (n, i) =>
          '<span class="' +
          (i === (at5 === 5 ? 1 : 0) ? "here5" : "") +
          '"><i>0' +
          (i + 1) +
          "</i>" +
          n +
          "</span>",
      )
      .join("") +
    "</div>" +
    (identified9() ? '<button data-step5="exit">Batal</button>' : "") +
    "</header>"
  );
}
const signs5 = [
  "M2 9 12 4 22 9 12 14Z M6 11v6q6 5 12 0v-6 M22 9v7",
  "M4 11v9h16v-9M2 10 4 4h16l2 6q-3 5-5 0-3 5-5 0-3 5-5 0-3 5-5 0M10 20v-6h4v6",
  "M3 20v-2q0-6 7-6t7 6v2M10 3a3.5 3.5 0 1 0 .01 0 M16 4q6 3 0 6m2 3q5 1 4 7",
  "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M16 8l-2.5 5.5L8 16l2.5-5.5z",
];
function selects5(key, title, source = opts[key]) {
  const entries = Object.entries(source);
  if (key === "akses") entries.push(entries.shift());
  return (
    '<fieldset class="group5 ' +
    (key === "akses" ? "big5" : "") +
    '"><legend>' +
    title +
    "</legend><div>" +
    entries
      .map(
        ([k, t], i) =>
          '<label><input type="radio" name="' +
          key +
          '" value="' +
          k +
          '" ' +
          (entry5[key] === k ? "checked" : "") +
          "><span>" +
          (key === "akses"
            ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
              signs5[i] +
              '"/></svg>'
            : "") +
          "<strong>" +
          (key === "akses" && k === "belum" ? "Masih mencari" : t) +
          "</strong><i></i></span></label>",
      )
      .join("") +
    "</div></fieldset>"
  );
}
function questions5() {
  if (at5 === 0) return selects5("akses", "Pilih satu lingkungan");
  if (at5 === 1) return habits6();
  if (at5 === 2)
    return (
      selects5("cara", "Bagaimana kamu ingin membuat contoh?") +
      '<div class="numbers5">' +
      [
        ["menit", "Waktu (menit)"],
        ["biaya_rp", "Batas biaya (Rp)"],
      ]
        .map(
          ([k, t]) =>
            "<label>" +
            t +
            '<input type="text" inputmode="numeric" id="m5' +
            k +
            '" name="' +
            k +
            '" value="' +
            esc(k === "biaya_rp" ? money6(entry5[k]) : entry5[k]) +
            '" maxlength="21"></label>',
        )
        .join("") +
      '</div><p class="minor5">Untuk satu contoh. Waktu 1–1.440 menit. Kamu boleh mulai dari Rp0.</p>' +
      selects5("barrier", "Hambatan apa yang paling terasa?", barriers5) +
      '<div id="other6" ' +
      (entry5.barrier === "lain" ? "" : "hidden") +
      ">" +
      story6(
        "custom",
        "Ceritakan hambatannya",
        "Misalnya, transportasi terbatas.",
        3,
      ) +
      "</div>"
    );
  return at5 === 3 ? talent6() : confirm6();
}
function screen5() {
  at5 = Math.max(0, Math.min(5, at5));
  if (at5 === 5) {
    let invalid = [0, 1, 2, 3, 4].find((i) => !valid5(i));
    if (invalid !== undefined) {
      at5 = invalid;
      return screen5();
    }
    origin5 = analyze5(entry5);
    enter.innerHTML =
      head5() +
      '<div class="page5 review5"><div class="summary5"><div><div class="ey5">02 / 04 · PROFIL AWAL</div><h1 tabindex="-1">' +
      origin5.role +
      "</h1><p>" +
      esc(origin5.why) +
      '</p></div><div class="links5"><button data-step5="back">Tinjau jawaban</button><button class="next5" data-step5="avatar">Buat avatar 3D ' +
      ic("arrow") +
      "</button></div></div>" +
      report5(origin5) +
      '<div class="foot9"><span>Selanjutnya, buat identitasmu sebelum memilih usaha.</span><button data-step5="studio9">Lanjut ke avatar 3D →</button></div></div>';
  } else {
    origin5 = null;
    const title = [
      "Siapa yang paling mudah kamu temui?",
      "Apa yang menarik perhatianmu?",
      "Seberapa besar uji pertamamu?",
      "Kapan kemampuanmu terasa berguna?",
      "Kenali cara kerjamu",
    ][at5];
    const help = [
      "Mulai dari orang di sekitarmu. Kamu belum perlu punya ide usaha.",
      "Gunakan bahasamu sendiri. Sistem akan mencari kaitan antara masalah dan kegiatanmu.",
      "Tentukan waktu dan biaya yang nyaman untukmu.",
      "Ingat 30 hari terakhir, termasuk tugas kuliah atau kegiatan di rumah.",
      "Gunakan pengalaman 30 hari terakhir. Jawaban ini menjadi titik awal statistikmu.",
    ][at5];
    enter.innerHTML =
      head5() +
      '<div class="page5"><div class="duo5"><aside><div class="ey5">01 / 04 &nbsp; · &nbsp; WAWANCARA</div>' +
      constellation5() +
      '<h2>Kenali potensimu</h2><p>Jawab lima bagian untuk mengenali kekuatanmu. Setelah meninjau profil, buat avatar dan pilih usaha bersama mentor.</p><div class="trace5">' +
      chapter5
        .map(
          (v, i) =>
            '<span class="' +
            (i < at5 ? "past5" : i === at5 ? "now5" : "") +
            '"><b>' +
            (i < at5 ? "✓" : "0" + (i + 1)) +
            "</b>" +
            v +
            "</span>",
        )
        .join("") +
      '</div></aside><section><div class="heading5"><div class="ey5">' +
      chapter5[at5] +
      '</div><div class="count5">0' +
      (at5 + 1) +
      ' / 05</div></div><div class="meter5">' +
      chapter5
        .map((_, i) => '<i class="' + (i <= at5 ? "lit5" : "") + '"></i>')
        .join("") +
      '</div><h1 tabindex="-1">' +
      title +
      "</h1><p>" +
      help +
      '</p><div class="inputs5">' +
      questions5() +
      '</div><div id="error5" role="alert"></div><div class="actions5">' +
      (at5
        ? '<button data-step5="back">Kembali</button>'
        : "<span>± 6–10 menit</span>") +
      '<button class="next5" data-step5="next">' +
      (at5 === 4 ? "Lihat hasil analisis" : "Lanjutkan") +
      " " +
      ic("arrow") +
      '</button></div></section></div><p class="caption5">Wawancara pemain &nbsp; · &nbsp; Draf disimpan selama tab ini terbuka.</p></div>';
  }
  keep5();
  enter.querySelector("h1").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function report5(a) {
  let p = a.p;
  return (
    '<div class="pair5"><section class="rpanel5"><div class="rhead5"><h2>Statistik awal</h2><span>0 XP</span></div>' +
    profileChart6(a) +
    "</section>" +
    '<section class="rpanel5"><h2>Analisis SWOT</h2><div class="swot5">' +
    a.swot
      .map(
        (t, i) =>
          "<div><h3><b>" +
          "SWOT"[i] +
          "</b>" +
          ["Kekuatan", "Kelemahan", "Peluang", "Ancaman"][i] +
          "</h3><p>" +
          esc(
            at5 === 5 && starting4
              ? i === 0
                ? t
                : i === 1
                  ? "Area dengan pengalaman terbatas · " + labels5[a.focus]
                  : i === 2
                    ? opts.akses[p.akses] + " · " + opts.masalah[p.masalah]
                    : a.details.risk || barriers5[a.barrier]
              : t,
          ) +
          "</p></div>",
      )
      .join("") +
    "</div>" +
    (starting4
      ? ""
      : '<div class="tows5"><strong>Strategi awal · TOWS</strong><p>' +
        esc(a.strategy[0]) +
        "</p><details><summary>Lihat empat strategi</summary>" +
        a.strategy
          .map(
            (s, i) =>
              "<p><b>" +
              ["SO", "WO", "ST", "WT"][i] +
              "</b> · " +
              esc(s) +
              "</p>",
          )
          .join("") +
        "</details></div>") +
    "</section></div>" +
    insights6(a) +
    '<div class="lead5"><div><div class="ey5">FOKUS PENGEMBANGAN</div><h2>' +
    esc(labels5[a.focus]) +
    "</h2><p>Ini bagian yang bisa kamu kembangkan. Arahan usaha muncul setelah identitas dan pilihan usaha tersimpan.</p></div><div><b>Bekal awal</b><p>" +
    esc(opts.akses[p.akses]) +
    " · " +
    esc(opts.cara[p.cara]) +
    "<br>" +
    p.menit +
    " menit · " +
    money(p.biaya_rp) +
    "</p></div></div>" +
    '<details class="method5"><summary>Bagaimana hasil ini ditentukan?</summary><p>Pengalaman tertinggi menentukan sebutan awal. Jika seri, petunjuk dari cerita dan minat membantu memilih. Prioritas latihan dimulai dari pengalaman terendah, lalu minat yang lebih besar. Jika belum ada kelompok sasaran, observasi didahulukan. Preferensi MBTI tidak mengubah poin.</p><p>SWOT memisahkan pengalaman dan keterbatasan pribadi dari peluang dan ancaman di luar dirimu. Strategi TOWS menghubungkan bekal dengan lingkungan atau hambatan. Peluang masih perlu diuji. Pilihan fisik avatar tidak berpengaruh pada skor.</p><p>Masalah · ' +
    esc(opts.masalah[p.masalah]) +
    "<br>Kegiatan · " +
    esc(opts.kemampuan[p.kemampuan]) +
    "<br>Hambatan · " +
    esc(barriers5[a.barrier]) +
    "</p></details>"
  );
}
function recall5() {
  let a = records5();
  if (!a) return;
  pop(
    "Wawancara awal · " + esc(playerName()),
    a.role,
    '<div class="review5">' + report5(a) + "</div>",
  );
  box.classList.add("wide5");
}
function cancel5() {
  if (!identified9()) return;
  clearDraft9();
  try {
    sessionStorage.removeItem(draftKey5());
  } catch {}
  entry5 = origin5 = null;
  enter.hidden = true;
  enter.innerHTML = "";
  exit4();
  show();
}
enter.addEventListener("input", (e) => {
  let k = e.target.name,
    val = e.target.value;
  if (!entry5 || !k) return;
  if (k === "biaya_rp") {
    const cur = e.target,
      prev = cur.selectionStart,
      count = val.slice(0, prev).replace(/\D/g, "").length;
    if (/^\s*(Rp\s*)?[\d.]*\s*$/i.test(val)) {
      val = val.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
      cur.value = money6(val);
      let pos = 0,
        num = 0;
      while (pos < cur.value.length && num < count) {
        if (/\d/.test(cur.value[pos])) num++;
        pos++;
      }
      cur.setSelectionRange(pos, pos);
    }
  }
  if (/^sk[0-7]$/.test(k))
    entry5.skills[+k.slice(2)] = val === "" ? null : +val;
  else if (/^int[0-7]$/.test(k))
    entry5.interests[+k.slice(3)] = val === "" ? null : +val;
  else if (
    [
      "akses",
      "issue",
      "activity",
      "cara",
      "barrier",
      "menit",
      "biaya_rp",
      "mOverride",
      "kOverride",
      "custom",
      "story",
      "drive",
      "setback",
      "mb0",
      "mb1",
      "mb2",
      "mb3",
    ].includes(k)
  )
    entry5[k] = val;
  if (k === "barrier") $("other6").hidden = val !== "lain";
  if (k === "activity" || k === "issue") {
    entry5[k === "issue" ? "mOverride" : "kOverride"] = "";
    $("suggest6").innerHTML = suggest6();
  }
  if ($("error5")) $("error5").textContent = "";
  keep5();
});
enter.addEventListener("click", (e) => {
  let b = e.target.closest("button[data-step5]");
  if (!b || enter.hidden || !entry5) return;
  let k = b.dataset.step5;
  if (k === "exit") return cancel5();
  if (k === "avatar" || k === "studio9") {
    if (at5 !== 5 || !can5(origin5) || ![0, 1, 2, 3, 4].every((i) => valid5(i)))
      return;
    enter.hidden = true;
    enter.innerHTML = "";
    starting4 = false;
    newPlayer4();
    return;
  }
  if (k === "back")
    try {
      sessionStorage.removeItem(draftKey5() + ":avatar");
    } catch {}
  if (k === "next" && !valid5(at5)) {
    enter.querySelectorAll(".warn7").forEach((x) => x.remove());
    let fail = problem7(at5, entry5);
    if (fail) {
      let [key, msg] = fail,
        field = enter.querySelector('[name="' + key + '"]');
      $("error5").textContent = msg;
      enter
        .querySelectorAll("[aria-invalid]")
        .forEach((x) => x.removeAttribute("aria-invalid"));
      if (field) {
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", "error5");
        field.focus();
        field.insertAdjacentHTML(
          "afterend",
          '<small class="warn7" role="alert">' + esc(msg) + "</small>",
        );
        field.addEventListener(
          "input",
          () => {
            field.removeAttribute("aria-invalid");
            enter.querySelectorAll(".warn7").forEach((x) => x.remove());
            $("error5").textContent = "";
          },
          { once: true },
        );
      }
      return;
    }
    $("error5").textContent = [
      "Pilih satu lingkungan.",
      "Lengkapi kedua cerita. Minimal 8 karakter dan dua kata berbeda per bagian.",
      "Periksa cara, waktu 1–1.440 menit, biaya, dan hambatan. Jika memilih hambatan lain, isi keterangannya.",
      "Tuliskan tiga cerita, masing-masing minimal 8 karakter dan dua kata berbeda.",
      "Isi pengalaman dan minat untuk semua delapan kegiatan.",
    ][at5];
    let f = [...enter.querySelectorAll("fieldset")].find(
      (x) => !x.querySelector("input:checked"),
    );
    let missing = [...enter.querySelectorAll("textarea,.rate6 select")].find(
      (x) =>
        x.offsetWidth &&
        x.value.trim().length <
          (x.tagName === "SELECT" ? 1 : x.name === "custom" ? 3 : 12),
    );
    (f?.querySelector("input") || missing || $("m5menit"))?.focus();
    return;
  }
  at5 += k === "back" ? -1 : 1;
  screen5();
});

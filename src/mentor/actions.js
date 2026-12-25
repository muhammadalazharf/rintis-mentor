function paint8() {
  Worlds.clear();
  let d = s.desk,
    screen = screen8;
  if (!identified9()) return fresh5();
  if (!active9(d) && screen !== "profile") screen = "edit";
  let body =
    screen === "edit"
      ? '<div class="one8">' + intake8() + "</div>"
      : screen === "profile"
        ? profile8(d)
        : screen === "weeks"
          ? numbers8(d)
          : screen === "history"
            ? history8(d)
            : screen === "today"
              ? today8(d)
              : report8(d, screen);
  const navHtml = active9(d)
    ? '<header class="sysTop"><div class="sysTopIn"><div class="sysBrand">' +
      art +
      '<span>RINTIS<small>MENTOR USAHA</small></span></div>' +
      '<span class="scopePill8" title="' +
      esc(d.p.thing + " · " + d.p.who) +
      '">' +
      esc(short8(d.p.thing + " · " + d.p.who, 34)) +
      '</span><div class="sysTopRight"><nav class="mentorNav8" aria-label="Menu mentor">' +
      [
        ["today", "Arahan"],
        ["weeks", "Angka usaha"],
        ["history", "Jurnal"],
      ]
        .map(([k, l]) => b8(k, l, k === screen ? "active8" : ""))
        .join("") +
      b8(
        "profile",
        pid ? esc(playerName()) : "Profil & avatar",
        screen === "profile" ? "active8" : "",
      ) +
      "</nav></div></div></header>"
    : sysTop(
        3,
        '<nav class="mentorNav8" aria-label="Profil">' +
          b8(
            "profile",
            pid ? esc(playerName()) : "Profil & avatar",
            screen === "profile" ? "active8" : "",
          ) +
          "</nav>",
      );
  h.innerHTML =
    '<div id="mentor8">' +
    navHtml +
    '<div class="wrap8 main8">' +
    (transient9 ? '<div class="flash8">' + message9 + "</div>" : "") +
    (flash8 || notice
      ? '<div class="flash8" role="status">' + esc(notice || flash8) + "</div>"
      : "") +
    body +
    (screen === "today" ? panelPoin() : "") +
    "<footer>RINTIS · Pendamping berbasis aturan dan laporanmu. Data lokal di peramban ini. Unduh jurnal untuk menyimpan salinan.</footer></div></div>";
  if ($("avpreview")) Worlds.attach($("avpreview"), getLook());
  if (
    d &&
    screen === "today" &&
    current8(d).k === "expand" &&
    !d.risk &&
    !done("r1") &&
    !d.complaint &&
    !d.block &&
    d.p.mins >= 15
  )
    h.querySelector(".focus8").insertAdjacentHTML(
      "beforeend",
      '<details><summary>Ada permintaan dari mitra baru?</summary><form id="invite8">' +
        input8(
          "obs",
          "Apa yang diminta dan apa risikonya?",
          "Tanpa nama atau kontak",
          "",
          "area",
        ) +
        '<label class="tick8"><input name="real" type="checkbox">Ada permintaan nyata dan izin membahas satu pesanan uji.</label>' +
        submit8("Periksa peluang") +
        "</form></details>",
    );
  flash8 = "";
}
function navigate8(next, msg = "") {
  if (!active9() && !["profile", "edit"].includes(next)) next = "edit";
  flash8 = msg;
  screen8 = next;
  paint8();
  h.querySelector("h1")?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function log8(d, title, obs, outcome = "", follow = true) {
  let next = follow ? d.block?.title || current8(d).title : "";
  d.log.push({
    title,
    obs,
    outcome,
    next,
    scope: (d.p.thing || "Penemuan") + " / " + d.p.who,
    at: Date.now(),
  });
  if (follow) d.entry = { obs, outcome };
}
function persist8(msg, next = "today") {
  msg = [pesanPoin(), msg].filter(Boolean).join(" ");
  save();
  if (!blocked) navigate8(next, msg);
}
function download8() {
  let d = s.desk,
    txt =
      "# RINTIS · Jurnal keputusan\n\n" +
      d.log
        .map(
          (a) =>
            "## " +
            dt8(a.at) +
            " · " +
            a.title +
            "\n\n" +
            a.scope +
            "\n\n" +
            a.obs +
            "\n\n" +
            a.outcome +
            (a.next ? "\n\nTindak lanjut · " + a.next : ""),
        )
        .join("\n\n") +
      "\n";
  let a = document.createElement("a"),
    u = URL.createObjectURL(
      new Blob([txt], { type: "text/markdown;charset=utf-8" }),
    );
  a.href = u;
  a.download = "RINTIS-Jurnal-" + day8() + ".md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
h.addEventListener("click", (e) => {
  let cmd = e.target.closest("[data-m]")?.dataset.m;
  if (!cmd || !safe()) return;
  let [k, arg] = cmd.split(":"),
    d = s.desk;
  poinAwal = points();
  if (
    starting4 ||
    !identified9() ||
    (!active9(d) && !["today", "edit", "stage", "pick9", "profile"].includes(k))
  )
    return;
  if (k === "pick9") {
    idea9 = arg;
    draft8 = null;
    choice8 = "seek";
    navigate8("edit");
    $("intake8")?.scrollIntoView({ block: "nearest" });
    return;
  }
  if (k === "stage") {
    if (!Object.hasOwn(modes8, arg)) return;
    draft8 = null;
    idea9 = "";
    choice8 = arg;
    return navigate8("edit");
  }
  if (k === "edit") {
    draft8 = null;
    choice8 = "";
    idea9 = "";
  }
  if ($("intake8") && k === "profile") {
    let form = $("intake8");
    draft8 = Object.fromEntries(new FormData(form));
    choice8 = form.dataset.stage;
  }
  if (k === "skip") {
    d.risk.state = "skip";
    log8(
      d,
      "Peluang dilewati",
      "Tidak ada perubahan pada pesanan atau poin.",
      "",
      false,
    );
    return persist8("Peluang dilewati tanpa penalti.");
  }
  if (k === "keep") {
    let v = $("temp8").value.trim();
    if (!v) return;
    log8(d, "Draf kerja", v, "Belum dianggap sebagai bukti lapangan.", false);
    save();
    $("copied8").textContent = notice || "Tersimpan di jurnal.";
    return;
  }
  if (k === "copy") {
    let ta = $("temp8"),
      status = $("copied8"),
      fallbackCopy = () => {
        ta.focus();
        ta.select();
        try {
          let ok = document.execCommand("copy");
          status.textContent = ok
            ? "Teks disalin. Sesuaikan sebelum digunakan."
            : "Tekan Ctrl+C untuk menyalin.";
        } catch {
          status.textContent = "Tekan Ctrl+C untuk menyalin.";
        }
      };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(ta.value)
        .then(() => {
          status.textContent = "Teks disalin. Sesuaikan sebelum digunakan.";
        })
        .catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
    return;
  }
  if (k === "export") return download8();
  if (k === "risk" && !d?.risk) return;
  navigate8(k);
});
h.addEventListener("input", (e) => {
  let el = e.target;
  if (!el.closest("#mentor8")) return;
  if (el.dataset.num) {
    let raw = el.value.replace(/\./g, ""),
      pos = el.selectionStart ?? el.value.length,
      digitsBefore = el.value.slice(0, pos).replace(/\D/g, "").length;
    if (/^\d+$/.test(raw)) {
      let formatted = Number(raw).toLocaleString("id-ID");
      el.value = formatted;
      if (document.activeElement === el && el.setSelectionRange) {
        let seen = 0,
          nextPos = 0;
        while (nextPos < formatted.length && seen < digitsBefore) {
          if (/\d/.test(formatted[nextPos])) seen++;
          nextPos++;
        }
        el.setSelectionRange(nextPos, nextPos);
      }
    }
  }
  if (el.form?.id === "week8") {
    let f = el.form.elements,
      pv = f.price.value.replaceAll(".", "").trim(),
      cv = f.cost.value.replaceAll(".", "").trim();
    if (
      /^\d+$/.test(pv) &&
      /^\d+$/.test(cv) &&
      Number.isSafeInteger(+pv) &&
      Number.isSafeInteger(+cv)
    ) {
      $("margin8").textContent =
        money(+pv - +cv) + " kontribusi per pesanan sebelum biaya tetap.";
    } else {
      $("margin8").textContent =
        pv || cv
          ? "Isi harga dan biaya dalam angka bulat untuk melihat kontribusi."
          : "Isi harga dan biaya untuk memeriksa kontribusi per pesanan.";
    }
  }
});
function smaller8(kind, obs, t, p) {
  const map = {
    time: [
      "Kerjakan satu bagian dulu",
      "Sisihkan paling lama " + Math.min(5, p.mins) + " menit.",
      "Tuliskan satu hal yang bisa disiapkan tanpa menunggu orang lain.",
    ],
    access: [
      "Ubah jalur perkenalan",
      "Pilih satu komunitas yang dapat menjangkau " + p.who + ".",
      "Minta perkenalan dengan izin. Jangan kirim pesan ulang kepada orang yang menolak.",
    ],
    cost: [
      "Pisahkan kebutuhan dari belanja",
      "Tandai bagian yang memerlukan biaya dan tunda pembelian.",
      "Coba jelaskan hasil di atas kertas atau gunakan alat yang sudah ada.",
    ],
    fear: [
      "Siapkan satu kalimat pembuka",
      "Tulis satu pertanyaan yang membuat orang lain bebas menolak.",
      "Gunakan pada satu orang yang bersedia saat kamu siap.",
    ],
    work: [
      "Urutkan janji yang sudah dibuat",
      "Tulis pesanan yang tenggatnya paling dekat.",
      "Periksa pekerjaan yang tersisa sebelum menjanjikan waktu untuk pesanan lain.",
    ],
    other: [
      "Temukan titik pertama yang terhenti",
      "Tuliskan hasil yang kamu harapkan dan yang sebenarnya terjadi.",
      "Pisahkan apa yang bisa kamu lakukan sendiri dari hal yang membutuhkan bantuan.",
    ],
  };
  let a = map[kind];
  return {
    title: a[0],
    why: "Kita tunda “" + t.title + "” sampai hambatan ini lebih jelas.",
    steps: [a[1], a[2], "Catat hasilnya. Tugas utama tetap tersimpan."],
    obs,
  };
}
h.addEventListener("submit", (e) => {
  let f = e.target;
  if (!f.closest("#mentor8")) return;
  e.preventDefault();
  if (
    !safe() ||
    starting4 ||
    !identified9() ||
    (!active9() && f.id !== "intake8")
  )
    return;
  let a = Object.fromEntries(new FormData(f)),
    d = s.desk,
    m = f.querySelector(".e8"),
    t = active9(d) && current8(d);
  poinAwal = points();
  function fail(k, msg) {
    m.textContent = msg;
    f.elements.namedItem(k)?.focus();
    m.scrollIntoView({ block: "nearest" });
    throw "input8";
  }
  function line(k, n = 2) {
    let v = trim8(a[k]);
    if (!v || noise7(v, n) || v.length < (n > 1 ? 8 : 2))
      fail(
        k,
        "Periksa isian ini. Gunakan kata yang jelas dan ceritakan kejadian yang spesifik.",
      );
    return v;
  }
  function num(k, min = 0, max = 1e10) {
    let raw = String(a[k] || "");
    if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(raw))
      fail(
        k,
        "Isi angka bulat. Jika belum diketahui, kumpulkan datanya dahulu.",
      );
    let v = Number(raw.replaceAll(".", ""));
    if (!Number.isSafeInteger(v) || v < min || v > max)
      fail(k, "Masukkan angka antara " + min + " dan " + max + ".");
    return v;
  }
  try {
    if (f.id === "intake8") {
      let stage = f.dataset.stage,
        who = line("who", 1),
        skill =
          records5().p.kemampuan === "belum"
            ? "kemampuan yang kamu ceritakan"
            : opts.kemampuan[records5().p.kemampuan].toLowerCase(),
        thing = line("thing", 1),
        story = line("story"),
        mins = num("mins", 1, 1440),
        budget = num("budget"),
        goal = a.goal || "auto",
        p = { stage, who, skill, thing, story, mins, budget, goal };
      if (!Object.hasOwn(modes8, stage)) return;
      if (stage === "seek") p.stage = "try";
      let change =
        d &&
        (norm7(who) !== norm7(d.p.who) || norm7(thing) !== norm7(d.p.thing));
      if (!d || change) {
        d = {
          unit: crypto.getRandomValues(new Uint32Array(2)).join("-"),
          weeks: [],
          log: d?.log || [],
          archive: d
            ? [
                ...(d.archive || []),
                { p: d.p, weeks: d.weeks, complaint: d.complaint },
              ]
            : [],
        };
        s.desk = d;
      }
      let resume9 =
        d.p &&
        !d.chosen9 &&
        !change &&
        d.p.story === story &&
        d.p.goal === goal &&
        d.p.stage === p.stage &&
        d.p.mins === mins &&
        d.p.budget === budget;
      d.chosen9 = pid;
      if (resume9) {
        draft8 = null;
        choice8 = "";
        idea9 = "";
        return persist8(
          "Usaha dikonfirmasi. Pendampingan dilanjutkan dari laporan terakhir.",
        );
      }
      d.p = p;
      d.block = null;
      d.risk = null;
      d.entry = null;
      let cue = stage === "seek" ? "auto" : hints8(story),
        intent =
          goal === "auto" || ["service", "deliver"].includes(cue) ? cue : goal;
      if (stage === "try" && intent === "start") intent = "auto";
      if (intent === "service") d.complaint = true;
      d.next = priority8(d, intent);
      log8(
        d,
        "Kondisi usaha",
        story,
        (change ? "Lingkup baru · " : "") +
          aims8[goal] +
          " · " +
          mins +
          " menit · " +
          money(budget),
      );
      draft8 = null;
      choice8 = "";
      idea9 = "";
      return persist8(
        change
          ? "Catatan sebelumnya tetap di jurnal. Angka untuk lingkup baru dihitung terpisah."
          : "",
      );
    }
    if (f.id === "week8") {
      let w = { end: a.end };
      if (!a.end || a.end > day8())
        fail("end", "Pilih tanggal akhir yang sudah berlalu atau hari ini.");
      for (let k of [
        "paid",
        "repeat",
        "done",
        "late",
        "pending",
        "cap",
        "price",
        "cost",
      ])
        w[k] = num(k, k === "cap" ? 1 : 0);
      if (w.repeat > w.paid)
        fail(
          "repeat",
          "Pesanan ulang tidak boleh melebihi pesanan yang dibayar.",
        );
      if (w.late > w.done)
        fail("late", "Jumlah terlambat tidak boleh melebihi pesanan selesai.");
      let prev = d.weeks.at(-1),
        edit = prev && w.end === prev.end;
      if (prev && !edit && Date.parse(w.end) - Date.parse(prev.end) < 6048e5)
        fail(
          "end",
          "Periode harus sesudah minggu terakhir dan tidak tumpang tindih. Pilih tanggal akhir yang sama untuk koreksi.",
        );
      if (edit) d.weeks.pop();
      if (w.paid && d.p.thing) d.p.stage = "run";
      d.weeks.push(w);
      d.next = priority8(d, d.p.goal === "expand" ? "expand" : "auto");
      d.risk = null;
      d.block = null;
      let rec = [
        w.end,
        w.paid + " dibayar",
        w.repeat + " ulang",
        w.done + " selesai",
        w.late + " selesai terlambat",
        w.pending + " lewat tenggat",
        w.cap + " kapasitas",
        money(w.price) + " harga",
        money(w.cost) + " biaya variabel",
      ].join(" · ");
      log8(
        d,
        edit ? "Koreksi angka" : "Tinjauan mingguan",
        rec,
        money(w.price - w.cost) +
          " kontribusi per pesanan sebelum biaya tetap.",
      );
      if (!edit) tandaiPoin(d, "minggu");
      return persist8("Angka diperbarui. Arahan sudah ditinjau ulang.");
    }
    if (f.id === "claim8") {
      let badge = +f.dataset.badge,
        salah = ambilLencana(badge, a.obs, a.act, !!a.real);
      if (salah) fail("obs", salah);
      return persist8("Selamat, lencana " + LENCANA[badge].nama + " didapat.");
    }
    if (f.id === "funnel8") {
      let c = line("channel", 1),
        chat = num("chat"),
        offers = num("offer"),
        buyers = num("buy");
      if (offers > chat || buyers > offers)
        fail(
          "offer",
          "Gunakan pelanggan yang sama. Jumlah pembeli tidak boleh melebihi penerima tawaran dan jumlah penerima tawaran tidak boleh melebihi yang bertanya.",
        );
      let summary =
        c +
        " · " +
        chat +
        " bertanya, " +
        offers +
        " menerima tawaran, " +
        buyers +
        " membeli.";
      let insight = !chat
        ? "Belum ada percakapan untuk menilai tawaran."
        : !offers
          ? "Belum ada penawaran dari percakapan yang tercatat."
          : chat - offers > offers - buyers
            ? chat - offers + " orang berhenti sebelum ditawari."
            : offers > buyers
              ? offers -
                buyers +
                " orang menerima tawaran tanpa membeli. Penyebabnya masih perlu diperiksa."
              : "Semua yang bertanya tercatat membeli. Periksa pengalaman setelah penyerahan.";
      d.next = !chat
        ? "listen"
        : !offers || chat - offers > offers - buyers
          ? "pitch"
          : offers > buyers
            ? "reason"
            : "review";
      log8(d, "Periksa alur penjualan", summary + " " + insight, insight);
      return persist8(insight);
    }
    if (f.id === "invite8") {
      let obs = line("obs");
      if (!a.real || !pulse8(d).stable || d.complaint || t.k !== "expand")
        fail(
          "real",
          "Periksa izin dan kesiapan layanan sebelum membuka peluang.",
        );
      d.risk = { type: 1, unit: d.unit, state: "open", obs };
      log8(
        d,
        "Permintaan calon mitra",
        obs,
        "Belum ada pesanan terkonfirmasi.",
        false,
      );
      return persist8(
        "Peluang baru tersedia. Periksa risikonya sebelum bertindak.",
      );
    }
    if (!a.result) fail("result", "Pilih hasil atau hambatan terlebih dahulu.");
    let obs = line("obs"),
      result = a.result,
      label = f.elements.result.selectedOptions[0].textContent;
    if (d.log.some((x) => norm7(x.obs) === norm7(obs)))
      fail(
        "obs",
        "Catatan yang sama sudah ada. Tambahkan kejadian atau hasil baru.",
      );
    if (f.id === "block8") {
      d.block = smaller8(result, obs, t, d.p);
      log8(d, "Hambatan · " + label, obs, "Tugas tertunda");
      return persist8("Tidak ada penalti. Tugas utama disimpan.");
    }
    if (f.id === "unblock8") {
      if (result !== "again") d.block = null;
      log8(d, "Tinjau hambatan", obs, label);
      if (result === "resume") tandaiPoin(d, "hambatan");
      return persist8(
        "",
        result === "review" ? "edit" : result === "again" ? "block" : "today",
      );
    }
    if (f.id === "risk8") {
      let r = d.risk;
      if (
        !r ||
        r.state !== "open" ||
        r.unit !== d.unit ||
        done("r" + r.type) ||
        d.complaint ||
        d.block ||
        (r.type === 1 && !pulse8(d).stable)
      )
        fail("result", "Kondisi peluang sudah berubah.");
      let dec = line("decision", 3);
      if (
        !a.real ||
        norm7(dec) === norm7(obs) ||
        obs.length < 20 ||
        dec.length < 20
      )
        fail(
          "obs",
          "Isi dua catatan berbeda, minimal 20 karakter, dan konfirmasi izin.",
        );
      let sp = specials7[r.type];
      r.state = "closed";
      data().log.push({
        id: "r" + r.type,
        gain: sp.gain,
        at: Date.now(),
        sk: sp.sk,
        name: sp.gift,
      });
      d.next =
        r.type === 1
          ? { good: "deliver", bad: "process", same: "reach" }[result]
          : result === "good"
            ? "improve"
            : "pitch";
      log8(d, "Uji lapangan · " + sp.gift, obs + " • " + dec, label);
      return persist8(
        "Lencana " +
          sp.gift +
          " didapat. Laporan tidak mengubah angka penjualan.",
      );
    }
    if (f.id === "report8") {
      if (!Object.hasOwn(t.options, result))
        fail("result", "Periksa lagi kondisi saat ini.");
      if (a.thing !== undefined) {
        let name = line("thing", 1);
        d.p.thing = name;
        d.p.stage = "try";
      }
      d.next = result === "compare8" ? "pitch" : result;
      d.risk =
        result === "compare8" && d.p.mins >= 15 && !done("r0")
          ? { type: 0, unit: d.unit, state: "open" }
          : null;
      if (t.k === "service" && result === "review") d.complaint = false;
      if (d.next === "service") d.complaint = true;
      if (d.complaint && d.next !== "process") d.next = "service";
      if (result === "review" && t.k === "deliver") d.p.stage = "run";
      log8(d, t.title, obs, label);
      tandaiPoin(d, "lapor", t.k, result);
      return persist8(
        "Laporan dicatat. " +
          (result === "wait"
            ? "Jangan menghubungi ulang tanpa izin."
            : "Lihat langkah berdasarkan hasil terakhirmu."),
      );
    }
  } catch (x) {
    if (x !== "input8") throw x;
  }
});

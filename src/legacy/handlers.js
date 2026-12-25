function doAction(action) {
  if (
    !pid ||
    !identity() ||
    !can5(records5()) ||
    document.body.classList.contains("enroll")
  )
    return;
  if (action === "refresh") {
    location.reload();
    return;
  }
  if (isStale()) {
    freezeTab();
    return;
  }
  if (
    ["scopeCreate", "bayes", "bayesDemo", "bAdd", "bUndo", "bPermit"].includes(
      action,
    ) ||
    action.startsWith("sim")
  )
    return bAction(action);
  const [act, id] = action.split(":"),
    a = s.a,
    o = a?.offer;
  if (
    a?.contactClosed &&
    [
      "branch",
      "evidence",
      "make",
      "sent",
      "agree",
      "reject",
      "pause",
      "interest",
      "rejected",
      "finish",
      "backPitch",
      "editOffer",
      "wait",
    ].includes(act)
  ) {
    go("result", "Kontak sudah dihentikan");
    return;
  }
  if (act === "clear") {
    if (
      confirm(
        "Hapus semua data " + mode + " di peramban ini? Mode lain tetap utuh.",
      )
    ) {
      try {
        vault9.removeItem(key());
        load();
        draw("Sesi dihapus");
      } catch {
        $("alert").textContent = "Penghapusan gagal.";
      }
    }
    return;
  }
  if (act === "switch" || act === "demo") {
    if (!blocked) {
      capture();
      save();
      if (
        notice &&
        !confirm("Perubahan sementara bisa hilang. Tetap ganti mode?")
      )
        return;
    }
    let old = mode;
    mode =
      act === "demo" ? "latihan" : mode === "pribadi" ? "latihan" : "pribadi";
    load();
    if (act === "demo" && !blocked) {
      if (
        (s.p || s.research || s.groups) &&
        !confirm("Mulai ulang cerita Dina? Data latihan lama diganti.")
      ) {
        mode = old;
        load();
        draw();
        return;
      }
      s = blank();
      s.p = { ...dina };
      s.first = Date.now();
      credit(1);
      go("radar");
      return;
    }
    draw();
    return;
  }
  if (act === "journal") {
    capture();
    s.ret = s.screen;
    s.keep = s.draft;
    s.returnN = Number(document.querySelector(".here b")?.textContent) || 1;
    go("journal");
    return;
  }
  if (act === "resume") {
    s.draft = s.keep || {};
    go(s.ret || "radar", "", true);
    return;
  }
  if (act === "copy") {
    let t =
      "RINTIS / " +
      mode +
      " · " +
      orders() +
      " pesanan · " +
      xp[s.g] +
      " poin\n" +
      Array.from(document.querySelectorAll(".entry"), (x) => x.innerText).join(
        "\n\n",
      );
    $("copyArea").innerHTML =
      '<label>Ringkasan siap disalin<textarea readonly id="summary"></textarea></label>';
    $("summary").value = t;
    $("summary").select();
    navigator.clipboard
      ?.writeText(t)
      .then(() => ($("live").textContent = "Ringkasan disalin"))
      .catch(() => {});
    return;
  }
  if (act === "return5") {
    QH.show();
    return;
  }
  if (act === "commit5") {
    if (s.screen !== "startTask5" || s.g || mode !== "pribadi") return;
    const note = str("firstNote5");
    check7("firstNote5", note);
    if (
      note.length < 15 ||
      note.length > 360 ||
      new Set(note.toLowerCase().split(/\s+/)).size < 3
    )
      return bad(
        "firstNote5",
        "Tulis sedikitnya tiga kata berbeda dan 15 karakter.",
      );
    s.firstExercise = note;
    s.p = { ...records5().p };
    if (s.p.akses === "belum" && Object.hasOwn(opts.akses, $("access5")?.value))
      s.p.akses = $("access5").value;
    s.first = Date.now();
    credit(1);
    go("radar", "Langkah awal selesai. Bekal wawancara sudah diterapkan.");
    return;
  }
  if (act === "start" || act === "edit") {
    capture();
    s.before = s.screen;
    s.saved = s.draft;
    go("profile");
    return;
  }
  if (act === "cancelProfile") {
    s.draft = s.saved || {};
    go(s.before || "home", "", true);
    return;
  }
  if (act === "observe") {
    go("observe");
    return;
  }
  if (act === "noticed") {
    s.before = "observe";
    s.saved = {};
    s.draft = {
      akses: id,
      masalah: { kampus: "pesanan", pedagang: "informasi", warga: "barang" }[
        id
      ],
    };
    go("profile", "Periksa bekal sebelum menyimpan", true);
    return;
  }
  if (act === "rank") {
    let p = Object.fromEntries(Object.keys(opts).map((k) => [k, str(k)]));
    p.menit = number("menit");
    if (p.menit < 1 || p.menit > 1440)
      bad("menit", "Waktu harus 1 sampai 1.440 menit.");
    p.biaya_rp = number("biaya_rp");
    let valid = a && rank(p).local.some((i) => i.id === a.id);
    if (a && !valid) {
      if (
        !confirm(
          "Ide aktif tidak lagi sesuai. Arsipkan percobaan dan kembali ke pilihan?",
        )
      )
        return;
      archive();
    }
    if (JSON.stringify(p) !== JSON.stringify(s.p)) s.skip = [];
    s.p = p;
    s.first ??= Date.now();
    credit(1);
    if (valid) {
      s.draft = s.saved || {};
      go(s.before, "Bekal diperbarui", true);
    } else go("radar");
    return;
  }
  if (act === "skip") {
    s.skip.push(id);
    go("radar", "Ide disisihkan");
    return;
  }
  if (act === "restore") {
    s.skip = [];
    go("radar", "Pilihan dipulihkan");
    return;
  }
  if (act === "choose") {
    if (!rank(s.p, s.skip).choices.some((i) => i.id === id)) return;
    s.a = {
      id,
      group: ix(id),
      uid: Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),
      confirmed: false,
    };
    go("access");
    return;
  }
  if (act === "confirmRole") {
    if (!$("code").value || stopped(a.id, $("code").value))
      return bad("code", "Tidak ada peserta yang dapat dipilih.");
    a.code = $("code").value;
    a.confirmed = true;
    credit(2);
    go("talk");
    return;
  }
  if (act === "unsure") {
    a.unsure = true;
    go("access");
    return;
  }
  if (act === "declineRole" || act === "backRadar") {
    if (
      act === "declineRole" &&
      confirm("Sisihkan ide ini sampai kamu ingin menampilkannya lagi?")
    )
      s.skip.push(a.id);
    s.a = null;
    go("radar");
    return;
  }
  if (act === "wait") {
    a.wait = true;
    go("talk", "Status menunggu tersimpan");
    return;
  }
  if (act === "branch") {
    a.branch = id;
    s.draft = a.notes?.type === id ? a.notes.data : {};
    go("evidence", "", true);
    return;
  }
  if (act === "draft") {
    capture();
    save();
    $("err").textContent = notice || "Draf tersimpan. Poin tidak berubah.";
    return;
  }
  if (act === "returnTalk") {
    capture();
    a.notes = { type: a.branch, data: s.draft };
    go("talk");
    return;
  }
  if (act === "stop") {
    if (s.screen === "talk") a.evaluation = "stop";
    else a.evaluation = "unclear";
    finalise(
      "Percakapan selesai",
      "Tidak perlu meminta penjelasan tambahan. Cari orang lain yang bersedia atau istirahat dulu.",
    );
    return;
  }
  if (act === "evidence") {
    if (a.branch === "no") {
      a.reason = str("reason", false);
      if (a.reason) check7("reason", a.reason, 1);
      a.evaluation = a.reason ? "no" : "unclear";
      if (a.reason) {
        credit(3);
        s.g3at ??= Date.now();
      }
      finalise(
        "Masalah tidak terjadi",
        "Simpan temuan ini. Kamu bisa menguji dugaan lain tanpa memaksa narasumber.",
      );
      return;
    }
    let e = str("event"),
      prev = str("old");
    check7("event", e);
    check7("old", prev);
    if (norm7(e) === norm7(prev))
      bad("old", "Pisahkan kejadian dari cara lama mengatasinya.");
    a.event = e;
    a.evaluation = $("match").value;
    a.old = prev;
    a.wait = false;
    credit(3);
    s.g3at ??= Date.now();
    go("offer");
    return;
  }
  if (
    act === "stop7" &&
    a?.confirmed &&
    a.code &&
    !order(o) &&
    ["offer", "pitch", "result", "agree", "reject"].includes(s.screen)
  ) {
    if (
      !confirm("Hentikan kontak untuk peserta ini? Peluang aktif akan ditutup.")
    )
      return;
    a.contactClosed = true;
    a.open = false;
    if (!stopped(a.id, a.code)) {
      s.research ??= {};
      let k = bucket(a.id, a.group);
      (s.research[k] ??= []).push({
        person: a.code,
        answer: "stop",
        from: "Panel",
      });
    }
    finalise(
      "Izin kontak berakhir",
      "Simpan riwayat dan jangan hubungi kembali peserta ini.",
    );
    return;
  }
  if (act === "make") {
    if (
      !a?.confirmed ||
      !a.code ||
      !a.event ||
      !a.old ||
      a.group !== ix(a.id) ||
      stopped(a.id, a.code) ||
      (o && order(o))
    )
      return;
    if (Bayes.aggregate(evidenceRows(a.id)).conflicts)
      return bad(
        "sample",
        "Periksa konflik di Bukti usaha sebelum melanjutkan.",
      );
    let costVar = str("costVar", false) ? number("costVar") : null,
      trial = str("trial"),
      observation = str("observation", trial !== "none");
    if (!["pass", "fail", "none"].includes(trial)) return;
    let sample = str("sample"),
      scope = str("scope"),
      price = number("price"),
      due = str("due");
    check7("sample", sample);
    check7("scope", scope, 1);
    if (observation) check7("observation", observation);
    if (!$("built").checked)
      bad("built", "Konfirmasi bahwa contoh sudah dibuat.");
    if (o) {
      if (!confirm("Buat versi baru dan minta persetujuan kembali?")) return;
      (a.older ??= []).push(o);
    }
    a.replyVersion = null;
    a.offer = {
      invite7: $("invite7").checked,
      sample,
      scope,
      price,
      due,
      costVar,
      trial,
      observation,
      ver: (o?.ver || 0) + 1,
      sent: false,
      checks: [false, false, false],
    };
    a.outcome = "";
    a.next = "";
    credit(4);
    go("pitch");
    return;
  }
  if (act === "editOffer") {
    go("offer");
    return;
  }
  if (
    [
      "sent",
      "agree",
      "reject",
      "rejected",
      "interest",
      "finish",
      "pause",
      "editOffer",
    ].includes(act)
  ) {
    if (
      !o ||
      !validOffer(o) ||
      order(o) ||
      o.response === "no" ||
      a.group !== ix(a.id) ||
      stopped(a.id, a.code) ||
      (!o.sent && !["sent", "editOffer"].includes(act))
    )
      return;
    if (
      ["sent", "agree", "finish"].includes(act) &&
      Bayes.aggregate(evidenceRows(a.id)).conflicts
    ) {
      $("err").textContent =
        "Periksa konflik di Bukti usaha sebelum melanjutkan.";
      return;
    }
    if (act === "agree") a.replyVersion = o.ver;
    if (act === "finish" && (a.replyVersion !== o.ver || s.screen !== "agree"))
      return;
  }
  if (act === "sent") {
    o.sent = true;
    go("pitch", "Tawaran disampaikan");
    return;
  }
  if (act === "agree" || act === "reject") {
    go(act);
    return;
  }
  if (act === "cancelOffer" || act === "backPitch") {
    go("pitch");
    return;
  }
  if (act === "pause") {
    finalise(
      a.outcome || "Menunggu jawaban",
      a.next || "Buka kembali percobaan ini saat ada jawaban.",
      true,
    );
    return;
  }
  if (act === "passive7") {
    if (
      s.screen !== "pitch" ||
      !o?.sent ||
      a.contactClosed ||
      o.response === "no" ||
      order(o) ||
      stopped(a.id, a.code)
    )
      return;
    o.request7 = false;
    o.response = "interest";
    credit(5);
    finalise(
      "Berminat",
      "Tunggu izin atau permintaan yang jelas sebelum menanggapi.",
      true,
    );
    return;
  }
  if (act === "interest") {
    o.request7 = true;
    o.response = "interest";
    credit(5);
    finalise(
      "Meminta rincian",
      "Perjelas hasil, harga, dan waktu. Belum ada pesanan.",
      true,
    );
    return;
  }
  if (act === "rejected") {
    o.response = "no";
    o.why = str("why");
    credit(5);
    finalise(
      "Tawaran ditolak · " + o.why,
      o.why === "Harga"
        ? "Uji cakupan lebih kecil dengan calon lain yang bersedia."
        : o.why === "Tidak diketahui"
          ? "Alasan belum diketahui. Jangan menyimpulkan harga terlalu tinggi."
          : "Tinjau kembali kebutuhan bersama calon lain yang bersedia.",
    );
    return;
  }
  if (act === "finish") {
    const proposed = ["scopeOk", "priceOk", "dueOk"].map((k) => $(k).checked);
    if (!proposed.some(Boolean)) {
      bad(
        "scopeOk",
        "Belum ada persetujuan. Kembali untuk menyimpan status menunggu atau minat.",
      );
    }
    o.request7 = false;
    o.checks = proposed;
    credit(5);
    o.response = o.checks.every(Boolean) ? "yes" : "interest";
    o.accepted = o.response === "yes" ? o.ver : null;
    if (o.response === "interest")
      finalise(
        "Perlu konfirmasi",
        "Lengkapi persetujuan yang masih terbuka.",
        true,
      );
    else
      finalise(
        order(o) ? "Pesanan disepakati" : "Uji coba gratis",
        "Catat jadwal dan sampaikan hasil sesuai kesepakatan.",
      );
    return;
  }
  if (
    act === "retry" &&
    confirm(
      "Arsipkan percobaan ini? poin tetap. Catatan tetap berada di kelompok asal.",
    )
  ) {
    archive();
    go("radar");
  }
}
document.addEventListener("input", calcPreview);
document.addEventListener("input", preview);
document.addEventListener("click", (e) => {
  let b = e.target.closest("button[data-go]");
  if (b)
    try {
      doAction(b.dataset.go);
    } catch (err) {
      if (err !== "invalid") throw err;
    }
});
try {
  if (sessionStorage.getItem("rintis:mentor8:quest:mode") === "latihan")
    mode = "latihan";
} catch {}

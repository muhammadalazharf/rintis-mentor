function refresh() {
  close();
  if (!h.hidden) render();
}
function action(cmd) {
  if (starting4 || !pid) return;
  if (!safe()) return;
  let [k, x] = cmd.split(":"),
    i = +x,
    d = data();
  if (k === "close" || k === "later") {
    refresh();
    return;
  }
  if (
    ![
      "ward",
      "applylook",
      "rotate",
      "members",
      "member",
      "addmember",
      "origin",
    ].includes(k)
  )
    return;
  if (k === "back" || k === "tab") {
    close();
    which = 0;
    compare = -1;
    show(i || 0);
    return;
  }
  if (k === "view" || k === "versus") {
    if (k === "view") {
      which = i;
      compare = -1;
    } else compare = i;
    render();
    window.scrollTo(0, 0);
    return;
  }
  if (k === "survey") return survey();
  if (k === "submitsurvey") {
    let val = qs.map((q, j) => +$("survey" + j).value);
    if (val.includes(0)) {
      $("qerror").textContent = "Isi kedelapan nilai terlebih dahulu.";
      $("survey" + val.indexOf(0)).focus();
      return;
    }
    d.mood ??= [];
    d.mood.push({
      name: "Refleksi " + (d.mood.length + 1),
      val,
      at: Date.now(),
    });
    compare = d.mood.length - 2;
    storeQ();
    refresh();
    return;
  }
  if (k === "sound") {
    snd = !snd;
    chime();
    render();
    return;
  }
  if (k === "ward") return wardrobe();
  if (k === "applylook") return applyLook();
  if (k === "rotate") return Worlds.rotate(i ? Math.PI / 4 : -Math.PI / 4);
  if (k === "members") return accounts();
  if (k === "member") return swapMember(i);
  if (k === "addmember") return fresh5();
  if (k === "origin") return recall5();
  if (k === "assess") {
    if (h.hidden) {
      capture();
      storeQ();
    }
    return assessment();
  }
  if (k === "proof") return proof(i);
  if (k === "unlock") return unlock(i);
  if (k === "edit") return edit();
  if (k === "saveavatar") {
    d.quiet = $("qquiet").checked;
    storeQ();
    refresh();
    return;
  }
  if (k === "skill")
    return pop(
      "Panduan sistem",
      "Aturan perkembangan",
      "<p>Setiap 100 poin menaikkan satu level. Rank E sampai A dan poin usaha hanya naik saat lima gerbang usaha terpenuhi.</p>" +
        note(
          "Side quest memberi 25 poin. Risk Quest memberi 30 poin dan satu lencana sekali per jenis per mode. Jurnal mentor memberi poin: laporan 20, angka mingguan 30, pemulihan hambatan 20, masing-masing sekali per hari. Lencana mentor baru bisa diambil setelah hasil dilaporkan dan dibuktikan dengan dua catatan berbeda.",
        ) +
        "<p>Contoh harus berhasil diuji, masalah didukung peserta, dan biaya variabel diketahui, sesuai batas serta di bawah harga. Siapkan minimal 15 menit. Pemicu pertama adalah izin membandingkan dua contoh sebelum menawarkan. Pemicu kedua adalah permintaan rincian setelah tawaran dikirim. Simpan laporan sebelum berganti versi atau merespons. Gagal atau melewatkan tantangan tidak mengurangi poin. Mode latihan terpisah dari data pribadi.</p>" +
        act(bt("tab:3", "Lihat statistik", "cta"), bt("close", "Tutup")),
    );
  if (k === "mode")
    return pop(
      "Sumber data",
      "Ganti mode",
      "<p>Mode pribadi menyimpan perjalananmu sendiri. Mode latihan memakai ruang terpisah untuk mencoba skenario tanpa mengubah data pribadi.</p>" +
        act(
          bt("switch", mode === "latihan" ? "Ke pribadi" : "Ke latihan", "cta"),
          bt("demo", "Coba cerita Dina"),
        ),
    );
  if (k === "switch" || k === "demo") {
    which = 0;
    compare = -1;
    close();
    hide();
    doAction(k);
    if (!blocked && k === "switch") show();
    return;
  }
  if (k === "main" || k === "journal") return beginMain(k === "journal");
  if (k === "classic") {
    close();
    hide();
    draw();
    return;
  }
  if (k === "plan") return plan();
  if (k === "schedule" || k === "unschedule") {
    if (k === "schedule") {
      let at = Date.parse($("qdate").value);
      if (!Number.isFinite(at) || at < Date.now()) {
        $("qerror").textContent = "Pilih tanggal dan waktu yang akan datang.";
        return;
      }
      d.plan = { name: impact().name, at };
    } else delete d.plan;
    storeQ();
    refresh();
    return;
  }
  if (k === "guide7")
    return pop(
      "Main quest · Panduan",
      esc(guide7().ctx),
      card7(guide7()) +
        act(bt("main", "Buka tugas", "cta"), bt("close", "Tutup")),
    );
  if (k === "brief" && main[i])
    return pop(
      "Panduan · Gerbang 0" + (i + 1),
      esc(main[i][0]),
      card7(guide7(i)) +
        act(bt("close", "Tutup"), bt("main", "Buka tahap aktif", "cta")),
    );
  if (k === "trial") return trial(i);
  if (k === "risk") return open7();
  if (["accept7", "draft7", "claim7", "decline7"].includes(k))
    return handle7(k);
  if (k === "answer") return answer(i);
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("button[data-q]");
  if (b) action(b.dataset.q);
});
h.addEventListener("change", (e) => {
  if (e.target.id === "qcompare") {
    compare = +e.target.value;
    render();
  }
});
function milestone(n) {
  const d = data();
  snapshot(n === 1 && mode === "pribadi" ? records5().mission : main[n - 1][0]);
  delete d.plan;
}

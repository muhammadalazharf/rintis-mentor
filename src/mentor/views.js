function suggestion8(d, t) {
  let p = d.p,
    text = norm7(
      [p.story, d.entry?.obs, p.skill, p.thing].filter(Boolean).join(" "),
    );
  let choices = [
    [
      /pesanan|nota|order|antrian|antrean|transaksi/,
      "Rekap pesanan satu halaman",
      "Buat tiga baris berisi kode, isi pesanan dan status. Minta pengguna menemukan pesanan yang belum diproses.",
      "Jumlah pesanan yang terlewat sebelum dan sesudah memakai rekap.",
    ],
    [
      /stok|gudang|peminjaman|inventaris/,
      "Kartu pergerakan stok",
      "Catat stok awal dan dua perpindahan satu jenis barang. Minta pengguna memeriksa sisa barang.",
      "Waktu dan selisih antara catatan dan jumlah fisik.",
    ],
    [
      /laundry|cuci|cucian|bersih/,
      "Layanan untuk satu barang",
      "Sepakati satu hasil kecil, dokumentasikan kondisi sebelum dan sesudah dengan izin, lalu minta tanggapan.",
      "Apakah hasil diterima tanpa pekerjaan ulang dan berapa waktu yang diperlukan.",
    ],
    [
      /poster|lokasi|undangan|jadwal|pengumuman/,
      "Informasi utama dalam satu layar",
      "Tampilkan waktu dan lokasi pada satu layar. Minta satu orang mencari keduanya tanpa bantuan.",
      "Jumlah pertanyaan tambahan sebelum informasi dipahami.",
    ],
    [
      /foto|promosi|katalog|desain|menu/,
      "Katalog ringkas untuk satu produk",
      "Tampilkan satu produk, harga dan cara memesan. Amati apakah pembaca menemukan ketiga hal itu.",
      "Informasi yang masih harus ditanyakan.",
    ],
    [
      /mengajar|belajar|pelajaran|paham|tutor/,
      "Pendampingan satu soal",
      "Minta orang menjelaskan bagian yang membingungkan. Bahas satu contoh lalu amati saat ia mencoba contoh lain sendiri.",
      "Langkah yang sekarang dapat diselesaikan tanpa bantuan.",
    ],
    [
      /makan|minum|masak|kue|nasi|kopi/,
      "Prapesan satu varian",
      "Periksa satu menu, porsi, waktu pengambilan dan kesediaan membayar sebelum menyiapkan stok.",
      "Permintaan yang benar-benar dikonfirmasi.",
    ],
  ];
  let match = choices.find((x) => x[0].test(text));
  if (!["sample", "listen", "observe", "improve", "pivot"].includes(t.k))
    return "";
  if (!match && p.thing && t.k === "listen") return "";
  let title = p.thing || match?.[1] || "Bantu satu pekerjaan secara manual";
  let method =
    match?.[2] ||
    "Gunakan " +
      (p.skill || "alat yang ada") +
      " untuk membantu satu orang menyelesaikan bagian tersulit. Ukur perbedaan sebelum menawarkan layanan.";
  let metric =
    match?.[3] ||
    "Waktu, biaya atau kesalahan pada satu tugas sebelum dan sesudah bantuan.";
  return (
    '<div class="suggest8">' +
    tag8("IDE UNTUK DIPERIKSA") +
    "<h3>" +
    esc(title) +
    "</h3><p>" +
    esc(method) +
    "</p><p><b>Yang diamati</b> · " +
    esc(metric) +
    "</p>" +
    (t.k === "observe" || t.k === "listen"
      ? "<small>Uji dugaan masalah lebih dulu. Hindari mengarahkan jawaban orang ke ide ini.</small>"
      : "") +
    "</div>"
  );
}
function funnel8(d, t) {
  if (t.k !== "reach") return "";
  return panel8(
    tag8("DIAGNOSIS PENJUALAN") +
      '<h3>Di mana calon pelanggan berhenti?</h3><p>Hitung orang unik dari satu saluran dan kelompok yang sama. Gunakan hanya percakapan yang sudah berakhir.</p><form id="funnel8">' +
      input8("channel", "Saluran yang diperiksa", "Misalnya, WhatsApp") +
      fields8(
        ...[
          ["chat", "Bertanya"],
          ["offer", "Menerima tawaran"],
          ["buy", "Akhirnya membeli"],
        ].map(([k, l]) => input8(k, l, "", undefined, "num")),
      ) +
      submit8("Analisis percakapan") +
      "</form>",
  );
}

const tag8 = (t) => '<div class="tag8">' + esc(t) + "</div>",
  panel8 = (t, c = "") =>
    '<section class="panel8 sysWin' + (c ? " " + c : "") + '">' + t + "</section>";
function intake8() {
  return choose9();
}
function why8(d, t) {
  let c = d.entry,
    last = d.log.at(-1);
  return (
    '<div class="memory8"><div>' +
    tag8(
      c && d.log.length > 1
        ? "LAPORAN TERAKHIR"
        : "KONDISI YANG KAMU CERITAKAN",
    ) +
    "<p>“" +
    esc(short8(c?.obs || d.p.story, 210)) +
    "”</p></div></div>"
  );
}
function ready8(d) {
  let { w, v, fresh, margin, pair, good, stable, fits } = pulse8(d);
  let list = [
    ["Data tujuh hari terbaru", fresh],
    [
      "Dua minggu berurutan dengan pesanan terbayar, kontribusi positif dan pengiriman tepat waktu",
      pair && good(v) && good(w),
    ],
    ["Pesanan terbayar tidak turun", pair && w.paid >= v.paid],
    ["Ada pembelian ulang", w?.repeat > 0],
    ["Ada kapasitas tersisa", fits],
    ["Tidak ada keluhan terbuka", !d.complaint],
  ];
  let met = list.filter(([, b]) => b).length;
  return panel8(
    '<div class="readyHead8">' +
      tag8("TINJAUAN EKSPANSI") +
      "<b>" +
      met +
      " / " +
      list.length +
      " terpenuhi</b></div>" +
      '<div class="readyMeter8" aria-hidden="true">' +
      list
        .map(([, b]) => '<i class="' + (b ? "lit" : "") + '"></i>')
        .join("") +
      "</div><h3>" +
      (stable && !d.complaint
        ? "Bisa meninjau uji kecil"
        : "Yang perlu diperiksa dulu") +
      "</h3>" +
      list
        .map(
          ([l, b]) =>
            '<div class="gate8"><b class="' +
            (b ? "yes8" : "") +
            '">' +
            (b ? "✓" : "○") +
            "</b>" +
            l +
            "</div>",
        )
        .join("") +
      '<p class="muted8">Aturan awal untuk usaha dengan siklus mingguan. Sesuaikan dengan musim dan pola pesananmu. Hasil ini tidak menjamin keberhasilan ekspansi.</p>' +
      b8("weeks", "Periksa angka"),
  );
}
function headline8(d) {
  let p = d.p;
  return (
    '<div class="head8">' +
    tag8(modes8[p.stage]) +
    '<h1 tabindex="-1">' +
    esc(p.thing || "Dari masalah ke ide usaha") +
    "</h1><p>" +
    esc(p.who) +
    " · " +
    p.mins +
    " menit tersedia · Batas " +
    money(p.budget) +
    "</p></div>"
  );
}
function today8(d) {
  let t = current8(d),
    p = d.p,
    stop = d.block,
    r = d.risk,
    validRisk =
      r &&
      r.unit === d.unit &&
      r.state !== "skip" &&
      r.state !== "closed" &&
      !stop &&
      !d.complaint &&
      p.mins >= 15 &&
      ((r.type === 0 && t.k === "pitch") ||
        (r.type === 1 && t.k === "expand" && pulse8(d).stable));
  let sample = t.k === "measure" || t.k === "compare",
    measure = p.stage === "run" || d.weeks.length,
    em = stop ? "Langkah yang lebih kecil" : t.phase,
    answers = Object.values(t.options);
  let last = d.log.at(-1),
    e = d.entry,
    sp = validRisk && specials7[r.type];
  let tone =
    !stop && ["service", "deliver", "process", "price"].includes(t.k)
      ? " urgent8"
      : !stop && t.k === "expand"
        ? " clear8"
        : "";
  let focus = panel8(
    tag8("ARAHAN HARI INI · " + em) +
      "<h2>" +
      esc(stop ? stop.title : t.title) +
      "</h2>" +
      why8(d, t) +
      "<p>" +
      esc(stop ? stop.why : t.why) +
      "</p>" +
      (p.mins <= 10
        ? "<p><b>Hari ini cukup mulai dari langkah 1.</b> Simpan draf jika waktumu habis.</p>"
        : "") +
      (stop ? "" : suggestion8(d, t)) +
      '<ol class="steps8">' +
      (stop ? stop.steps : t.steps)
        .map(
          (item, i) =>
            "<li><span>0" +
            (i + 1) +
            "</span><div>" +
            esc(item) +
            "</div></li>",
        )
        .join("") +
      "</ol>" +
      '<div class="proof8"><b>Hasil yang perlu kamu bawa kembali</b><p>' +
      esc(
        stop
          ? "Ceritakan apa yang berhasil dicoba dan hambatan yang tersisa."
          : t.proof,
      ) +
      "</p></div>" +
      actions8(
        b8(
          stop ? "unblock" : sample ? "weeks" : "report",
          stop
            ? "Laporkan perubahan"
            : sample
              ? "Catat angka usaha"
              : "Laporkan hasil " + ic("arrow"),
          "prime8",
        ),
        stop ? b8("block", "Ganti hambatan") : b8("block", "Saya terhambat"),
      ),
    "focus8" + tone,
  );
  let fit = panel8(
    tag8("ALAT KERJA") +
      "<h3>" +
      (stop ? "Catatan singkat" : "Draf untuk disesuaikan") +
      '</h3><label for="temp8">Draf pesan atau catatan kerja</label><textarea id="temp8" rows="4">' +
      esc(
        stop
          ? "Hambatan saya …, langkah kecil yang dicoba …, hasilnya …"
          : t.template,
      ) +
      "</textarea>" +
      actions8(b8("copy", "Salin teks"), b8("keep", "Simpan ke jurnal")) +
      '<small id="copied8" aria-live="polite"></small>',
    "tool8",
  );
  let mini = panel8(
    (pid
      ? '<div class="sideAvatar8"><canvas id="avpreview" aria-label="Avatar 3D pemilik usaha"></canvas></div>'
      : "") +
      tag8("CATATAN USAHA") +
      "<h3>" +
      esc(aims8[p.goal]) +
      "</h3><p>" +
      esc(short8(p.story)) +
      "</p>" +
      b8("edit", "Ubah kondisi") +
      (d.weeks.length
        ? "<hr><small>7 hari hingga " +
          d.weeks.at(-1).end +
          "</small><p>" +
          d.weeks.at(-1).paid +
          " pesanan dibayar · " +
          d.weeks.at(-1).done +
          " selesai</p>"
        : "") +
      (measure ? b8("weeks", "Angka usaha") : "") +
      (pid
        ? "<hr><small>Fokus pengembangan diri · " +
          esc(labels5[records5().focus]) +
          "</small>" +
          b8("profile", "Profil & avatar")
        : ""),
  );
  let risk = validRisk
    ? panel8(
        tag8("PELUANG OPSIONAL · UJI TERBATAS") +
          "<h3>" +
          (r.type ? "Satu slot untuk mitra baru" : "Bandingkan dua pilihan") +
          "</h3><p>" +
          esc(
            r.type
              ? "Ada permintaan nyata dari saluran baru. Batasi uji pada satu pesanan tanpa komitmen volume."
              : "Peserta bersedia membandingkan dua versi. Ubah satu bagian dan bandingkan kesulitan pada tugas yang sama.",
          ) +
          "</p><p>" +
          esc(
            r.type
              ? "Waktu layanan pelanggan lama bisa terganggu. Batalkan bila kapasitas berubah."
              : "Waktu membuat variasi bisa terbuang. Hentikan jika izin dicabut.",
          ) +
          "</p><b>Lencana opsional · " +
          esc(sp.gift) +
          " · +" +
          sp.gain +
          " poin</b>" +
          actions8(b8("risk", "Lihat syarat"), b8("skip", "Lewati")),
        "op8",
      )
    : "";
  return (
    headline8(d) +
    '<div class="cols8"><div>' +
    focus +
    (stop ? "" : funnel8(d, t)) +
    fit +
    "</div><aside>" +
    risk +
    mini +
    (p.goal === "expand" || t.k === "expand" || t.k === "compare"
      ? ready8(d)
      : "") +
    "</aside></div>"
  );
}
function numbers8(d) {
  let a = pulse8(d),
    w = a.w,
    v = a.v,
    last = w
      ? new Date(Date.parse(w.end) + 6048e5).toISOString().slice(0, 10)
      : day8();
  let compareBox =
    d.weeks.length >= 2 && v && w
      ? (() => {
          let delta = w.paid - v.paid,
            contrib = w.price - w.cost;
          return panel8(
            tag8("PERBANDINGAN 2 PERIODE TERAKHIR") +
              "<h3>" +
              esc(v.end) +
              " → " +
              esc(w.end) +
              '</h3><div class="compare8">' +
              '<div class="compareRow8"><span>Δ Pesanan dibayar</span><b class="' +
              (delta >= 0 ? "ok" : "bad") +
              '">' +
              (delta > 0 ? "+" : "") +
              delta +
              "</b></div>" +
              '<div class="compareRow8"><span>Beban minggu lalu</span><b>' +
              v.done +
              " / " +
              v.cap +
              "</b></div>" +
              '<div class="compareRow8"><span>Beban minggu ini</span><b class="' +
              (w.done < w.cap ? "ok" : "bad") +
              '">' +
              w.done +
              " / " +
              w.cap +
              "</b></div>" +
              '<div class="compareRow8"><span>Kontribusi unit terbaru</span><b class="' +
              (contrib > 0 ? "ok" : "bad") +
              '">' +
              esc(money(contrib)) +
              "</b></div>" +
              '<div class="compareRow8"><span>Jarak antar periode</span><b class="' +
              (a.pair ? "ok" : "bad") +
              '">' +
              (a.pair ? "Berurutan (7 hari)" : "Jeda > 7 hari") +
              "</b></div></div>",
          );
        })()
      : "";
  if (!d.p.thing)
    return (
      headline8(d) +
      panel8(
        "<h2>Produk apa yang ingin diukur?</h2><p>Tentukan produk dan kelompok pelanggan dahulu agar angka penjualan tidak tercampur dengan observasi awal.</p>" +
          actions8(
            b8("edit", "Perbarui kondisi usaha", "prime8"),
            b8("today", "Kembali"),
          ),
      )
    );
  return (
    headline8(d) +
    '<div class="cols8"><div>' +
    panel8(
      tag8("SATU PRODUK · SATU KELOMPOK") +
        '<h2>Angka usaha selama 7 hari</h2><p>Gunakan periode yang sudah selesai. Jika tidak punya catatan lengkap, kumpulkan dulu. Angka nol berarti benar-benar tidak ada.</p><form id="week8">' +
        '<div class="group8"><div class="groupTitle8">Periode Laporan</div>' +
        input8(
          "end",
          "Hari terakhir periode",
          "",
          last <= day8() ? last : day8(),
          "date",
        ) +
        '<small style="margin:-6px 0 10px">Untuk memperbaiki periode terakhir, pilih tanggal akhir yang sama dan masukkan kembali semua angka.</small></div>' +
        '<div class="group8"><div class="groupTitle8">Permintaan &amp; Pembelian Ulang</div>' +
        fields8(
          input8("paid", "Pesanan dibayar", "", undefined, "num"),
          input8("repeat", "Di antaranya pesanan ulang", "", undefined, "num"),
        ) +
        '</div><div class="group8"><div class="groupTitle8">Penyelesaian, Kapasitas &amp; Ekonomi Unit</div>' +
        fields8(
          input8("done", "Pesanan selesai", "", undefined, "num"),
          input8("late", "Di antaranya selesai terlambat", "", undefined, "num"),
          input8("pending", "Belum selesai dan lewat tenggat", "", undefined, "num"),
          input8("cap", "Kapasitas normal per minggu", "", undefined, "num"),
          input8("price", "Harga rata-rata per pesanan (Rp)", "", undefined, "num"),
          input8("cost", "Biaya variabel rata-rata per pesanan (Rp)", "", undefined, "num"),
        ) +
        "</div>" +
        '<div id="margin8" class="proof8">Isi harga dan biaya untuk memeriksa kontribusi per pesanan.</div>' +
        submit8("Tinjau bersama mentor") +
        "</form>",
    ) +
    "</div><aside>" +
    ready8(d) +
    compareBox +
    panel8(
      tag8("RIWAYAT ANGKA") +
        (w
          ? d.weeks
              .slice()
              .reverse()
              .map(
                (item) =>
                  '<div class="period8"><b>' +
                  item.end +
                  "</b><p>" +
                  item.paid +
                  " dibayar · " +
                  item.repeat +
                  " ulang · " +
                  item.done +
                  " selesai · " +
                  item.late +
                  " terlambat</p><p>Kontribusi " +
                  money(item.price - item.cost) +
                  " per pesanan</p></div>",
              )
              .join("")
          : "<p>Belum ada periode yang dicatat.</p>"),
    ) +
    "</aside></div>"
  );
}
function badge8(title) {
  let t = String(title || "").toLowerCase();
  if (/kondisi usaha/.test(t)) return ["Kondisi", ""];
  if (/tinjauan mingguan|koreksi angka/.test(t)) return ["Metrik 7 hari", ""];
  if (/hambatan|tinjau hambatan/.test(t)) return ["Hambatan", "warn"];
  if (/draf kerja/.test(t)) return ["Draf", ""];
  if (/uji lapangan|permintaan calon mitra|peluang/.test(t))
    return ["Uji opsional", "warn"];
  return ["Laporan", "clear"];
}
function history8(d) {
  return (
    headline8(d) +
    panel8(
      tag8("MEMORI USAHA") +
        "<h2>Jurnal keputusan</h2><p>Telusuri laporan yang mengubah arahanmu. Catatan dari kelompok sebelumnya tetap terpisah.</p>" +
        actions8(
          b8("export", "Unduh jurnal (.md)"),
          b8("today", "Kembali ke arahan"),
        ) +
        '<div class="timeline8">' +
        d.log
          .slice()
          .reverse()
          .map((item) => {
            let [bLabel, bTone] = badge8(item.title);
            return (
              '<article class="entry8"><div class="entryHead8"><span class="badge8' +
              (bTone ? " " + bTone : "") +
              '">' +
              bLabel +
              "</span><small>" +
              esc(dt8(item.at)) +
              " · " +
              esc(item.scope) +
              "</small></div><h3>" +
              esc(item.title) +
              "</h3><p>" +
              esc(item.obs) +
              "</p>" +
              (item.outcome ? "<b>" + esc(item.outcome) + "</b>" : "") +
              (item.next
                ? '<p class="next8">Arahan berikutnya → ' + esc(item.next) + "</p>"
                : "") +
              "</article>"
            );
          })
          .join("") +
        "</div>",
    )
  );
}
const stuck8 = {
  time: "Waktu terbatas",
  access: "Sulit menjangkau calon pelanggan",
  cost: "Dana terbatas",
  fear: "Takut ditolak atau bingung memulai",
  work: "Pesanan menumpuk",
  other: "Kendala lain",
};
function report8(d, kind) {
  let t = current8(d),
    risk = kind === "risk",
    block = kind === "block",
    back = kind === "unblock",
    r = d.risk;
  let title = block
    ? "Apa yang menghalangimu?"
    : back
      ? "Apa yang berubah?"
      : risk
        ? r.type
          ? "Uji satu permintaan mitra"
          : "Bandingkan dua versi"
        : t.title;
  let f = block
    ? sel8("result", "Hambatan utama", { "": "Pilih satu", ...stuck8 })
    : back
      ? sel8("result", "Hasil langkah kecil", {
          "": "Pilih satu",
          resume: "Bisa kembali ke tugas utama",
          again: "Masih terhambat",
          review: "Perlu mengubah kondisi usaha",
        })
      : risk
        ? sel8("result", "Hasil uji", {
            "": "Pilih hasil yang benar-benar terjadi",
            good: r.type
              ? "Satu pesanan dikonfirmasi"
              : "Versi baru lebih membantu",
            bad: r.type
              ? "Pelayanan lama terganggu"
              : "Versi awal lebih membantu",
            same: r.type
              ? "Tidak terjadi pesanan"
              : "Tidak ada perbedaan jelas",
          })
        : sel8("result", "Apa yang terjadi?", {
            "": "Pilih hasil sebenarnya",
            ...t.options,
          });
  if (!risk && !block && !back && t.k === "sample" && !d.p.thing)
    f += input8(
      "thing",
      "Nama solusi yang kamu coba",
      "Misalnya, rekap pesanan harian",
    );
  if (risk)
    f +=
      "<p>" +
      esc(
        r.type
          ? "Cek ketersediaan satu slot lagi, sepakati cakupan, lalu bandingkan waktu layanan lama dan biaya tambahan. Tolak jika mengganggu komitmen yang ada."
          : "Ubah satu bagian dari contoh. Dengan izin, minta peserta mencoba tugas yang sama pada dua versi. Catat kesalahan atau waktu masing-masing.",
      ) +
      "</p><p>Gunakan maksimal " +
      Math.ceil(d.p.mins * 0.75) +
      " menit dari waktu yang tersedia. Tidak perlu biaya tambahan. Laporan lengkap membuka " +
      specials7[r.type].gift +
      ". Berhenti jika izin ditarik.</p>";
  if (!block && !back && !risk) f += "<p>" + esc(t.proof) + "</p>";
  f += input8(
    "obs",
    block
      ? "Apa yang sudah kamu coba dan di mana kamu berhenti?"
      : "Apa yang kamu amati?",
    "Tuliskan apa yang benar-benar terjadi tanpa data pribadi.",
    "",
    "area",
  );
  if (risk)
    f +=
      input8(
        "decision",
        "Keputusanmu dan alasannya",
        "Apa yang perlu diubah setelah uji ini?",
        "",
        "area",
      ) +
      '<label class="tick8"><input type="checkbox" name="real">Uji ini dilakukan dengan izin dan dalam batas yang tersedia.</label>';
  return (
    '<div class="one8">' +
    panel8(
      tag8(
        block
          ? "BANTUAN MENTOR"
          : risk
            ? "PELUANG OPSIONAL"
            : "LAPORAN LAPANGAN",
      ) +
        '<h1 tabindex="-1">' +
        esc(title) +
        '</h1><form id="' +
        kind +
        '8">' +
        f +
        actions8(
          submit8(block ? "Cari langkah yang lebih kecil" : "Simpan dan tinjau"),
          b8("today", "Kembali"),
        ) +
        "</form>",
    ) +
    "</div>"
  );
}
function profile8(d) {
  return (
    '<div class="one8">' +
    panel8(
      tag8(transient9 ? "IDENTITAS SEMENTARA" : "IDENTITAS TERSIMPAN") +
        '<h1 tabindex="-1">' +
        esc(playerName()) +
        '</h1><div class="profileAvatar8"><canvas id="avpreview" aria-label="Avatar 3D"></canvas></div><p>Wajah dan identitas dikunci saat akun dibuat. Kamu dapat memakai perlengkapan yang sudah terbuka.</p>' +
        actions8(bt("origin", "Profil & SWOT"), bt("ward", "Perlengkapan")) +
        (active9(d)
          ? specials7
              .map(
                (sp, i) =>
                  '<div class="gate8"><b class="' +
                  (done("r" + i) ? "yes8" : "") +
                  '">' +
                  (done("r" + i) ? "[✓]" : "[ ]") +
                  "</b><span>" +
                  esc(sp.gift) +
                  " · " +
                  (i ? "Uji mitra baru" : "Bandingkan dua versi") +
                  " · " +
                  (done("r" + i) ? "Terbuka" : "Belum terbuka") +
                  "</span></div>",
              )
              .join("")
          : "") +
        actions8(
          b8(
            "today",
            active9(d) ? "Kembali ke arahan" : "Lanjut pilih usaha",
            "prime8",
          ),
          bt("members", "Ganti atau tambah profil"),
        ),
    ) +
    "</div>"
  );
}

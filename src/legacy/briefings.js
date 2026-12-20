const tasks7 = {
  I01: [
    "Minta peserta menunjukkan lokasi dan jam acara tanpa petunjuk. Hitung informasi yang benar dari dua jawaban.",
    "ukuran teks lokasi",
    "Peserta menyebut jam dengan benar tetapi salah memilih gerbang.",
  ],
  I02: [
    "Minta pengurus menjumlahkan tiga pesanan per varian. Cocokkan totalnya dengan data contoh.",
    "letak subtotal",
    "Pengurus menghitung ulang tiga pesan karena satu varian terlewat.",
  ],
  I03: [
    "Minta peminjam mengembalikan tiga benda ke kategori asal. Hitung berapa yang kembali dengan tepat.",
    "simbol kategori",
    "Dua kabel masuk kotak yang salah seusai acara.",
  ],
  I04: [
    "Minta pembeli menemukan harga dua menu. Catat jumlah jawaban benar tanpa dibantu.",
    "urutan nama menu",
    "Pembeli menanyakan dua harga yang belum terlihat di menu.",
  ],
  I05: [
    "Minta penjual memisahkan pesanan selesai dari lima data contoh. Catat status yang keliru.",
    "warna status",
    "Dua pesanan yang selesai justru dicatat sebagai pesanan baru.",
  ],
  I06: [
    "Minta orang memperkirakan ukuran produk dari foto. Bandingkan dengan ukuran sebenarnya.",
    "posisi pembanding ukuran",
    "Tiga pembeli meminta foto tambahan untuk mengetahui ukuran.",
  ],
  I07: [
    "Minta pembaca menyebut waktu, tempat dan tindakan yang dibutuhkan. Catat berapa dari tiga yang benar.",
    "urutan waktu dan tempat",
    "Dua warga salah jam setelah membaca pengumuman grup.",
  ],
  I08: [
    "Minta pengurus menunjuk barang yang belum kembali dari tiga entri. Cocokkan jawabannya dengan status asli.",
    "posisi kolom status",
    "Pengurus mengecek ulang tiga pesan karena status pinjaman tidak jelas.",
  ],
};
function guidance7(a, o) {
  if (!a || !o) return;
  const pref = [a.uid, a.id, a.group, a.code, o.ver].join("|") + "|",
    rows = s.hunt?.chances7 || {};
  return [rows[pref + 1], rows[pref + 0]].find((x) => x?.status === "complete");
}

function guide7(index) {
  let a = s.a,
    o = a?.offer,
    pg = s.screen,
    profile = mode === "pribadi" ? records5() : null,
    p = s.p || profile?.p,
    i = current() || (p && rank(p, s.skip).choices[0]),
    last = s.past.at(-1),
    now = index == null,
    at = now
      ? !s.p
        ? 0
        : !a?.confirmed
          ? 1
          : !a.evaluation
            ? 2
            : !o || pg === "offer"
              ? 3
              : 4
      : index;
  const clip = (t) =>
    String(t || "").slice(0, 132) + (t?.length > 132 ? "…" : "");
  let ctx = [
    i ? (a ? i.judul : "Saran awal · " + i.judul) : "Pemetaan awal",
    a && labelOf(a.id, a.group),
    a?.code,
    o && "v" + o.ver,
  ]
    .filter(Boolean)
    .join(" · ");
  let note = p
    ? "Batas uji " + p.menit + " menit · " + money(p.biaya_rp)
    : "Tentukan batas waktu dan biaya dahulu";
  let hold =
      a?.code &&
      (a.contactClosed || stopped(a.id, a.code) || a.evaluation === "stop"),
    conflict = a && Bayes.aggregate(evidenceRows(a.id, a.group)).conflicts;
  let t, why, steps, proof, next;
  const set = (...v) => {
    [t, why, steps, proof, next] = v;
  };
  if (at === 0)
    set(
      profile?.mission || "Tentukan bekal pertamamu",
      profile
        ? "Dari wawancara, fokus latihanmu adalah " +
            labels5[profile.focus].toLowerCase() +
            ". " +
            profile.direction
        : "Kita perlu membatasi uji pertama agar bisa kamu jalankan.",
      [
        profile?.prompt || "Pilih satu lingkungan yang kamu kenal.",
        profile
          ? "Kerjakan satu contoh kecil yang bisa kamu tunjukkan."
          : "Tentukan satu kemampuan dan batas uji.",
        profile
          ? "Catat apa yang berhasil dibuat tanpa menyertakan identitas."
          : "Simpan pilihan untuk melihat ide yang terjangkau.",
      ],
      profile
        ? "Satu hasil kegiatan dalam setidaknya tiga kata berbeda dan 15 karakter."
        : "Satu profil uji tersimpan.",
      "Bandingkan ide yang sesuai dengan bekalmu.",
    );
  else if (at === 1 || (!i && now)) {
    if (!i)
      set(
        "Cari satu masalah di sekitarmu",
        "Belum ada pilihan aktif yang cocok dengan batas dan aksesmu.",
        [
          "Ingat satu kejadian yang kamu lihat sendiri.",
          "Pilih lingkungan yang sesuai atau tinjau ide yang disisihkan.",
          "Perbarui bekal hanya kalau kondisi berubah.",
        ],
        "Satu lingkungan yang bisa kamu jangkau.",
        "Buka ulang daftar peluang.",
      );
    else
      set(
        "Temukan satu narasumber",
        (last
          ? "Percobaan sebelumnya · " + clip(last.outcome || last.event) + ". "
          : s.firstExercise
            ? "Hasilmu · " + clip(s.firstExercise) + ". "
            : "") +
          "Dugaan yang perlu diperiksa · " +
          i.dugaan,
        [
          (a ? "Periksa sasaran" : "Bandingkan pilihan lalu pilih satu ide") +
            " untuk kelompok " +
            i.sasaran +
            ".",
          "Cari satu orang yang mengalami proses tersebut. Tanyakan apakah ia bersedia bercerita.",
          "Pilih kode anonim. Gunakan kode yang sama untuk orang yang sama.",
        ],
        "Satu peran yang sesuai dan izin untuk melanjutkan.",
        "Jika tidak ada akses, pilih ide lain atau tunda.",
      );
  } else if (at === 2) {
    if (now && a?.branch === "no")
      set(
        "Rekam temuan yang menyangkal dugaan",
        "Orang ini tidak mengalami masalah yang kamu duga.",
        [
          "Terima jawabannya.",
          "Catat alasan hanya jika disampaikan.",
          "Simpan dan akhiri tanpa menawarkan produk.",
        ],
        "Alasan boleh kosong.",
        "Bandingkan dengan responden lain secara terpisah.",
      );
    else
      set(
        "Gali satu kejadian terakhir",
        a?.wait
          ? "Kamu sudah bertanya. Tunggu jawaban tanpa mengirim pesan lagi."
          : "Kamu perlu tahu apakah dugaan ini terjadi · " +
              (i?.dugaan || "masalah yang dipilih calon pengguna") +
              ".",
        [
          i
            ? "Setelah mendapat izin, tanyakan “" + i.pertanyaan + "”"
            : "Tanyakan kapan masalah terakhir terjadi.",
          "Catat apa yang terjadi dan cara lama mengatasinya dalam dua kolom berbeda.",
          "Bandingkan dengan dugaan. Pilih belum jelas jika ada perbedaan.",
        ],
        "Satu kejadian dan cara lama, atau catatan bahwa dugaan tidak terjadi.",
        "Jika ia menolak berbicara, hentikan kontak. Jika jawabannya umum, minta satu contoh bila diizinkan.",
      );
  } else if (at === 3)
    set(
      a?.evaluation === "unclear"
        ? "Uji asumsi yang masih kabur"
        : "Bangun satu contoh yang bisa diuji",
      a?.event
        ? "Kejadian · " + clip(a.event) + " / Cara lama · " + clip(a.old)
        : "Uji satu perubahan kecil sebelum menjanjikan hasil.",
      [
        i ? i.uji_contoh : "Buat satu contoh yang mengatasi masalah terpilih.",
        i
          ? "Dengan izin, uji satu tugas. " + tasks7[i.id][0]
          : "Amati satu tugas tanpa membantu. Pilih belum diamati jika belum diuji.",
        "Isi hasil, biaya variabel, harga dan waktu penyerahan. Jangan menebak biaya yang belum diketahui.",
      ],
      "Contoh yang sudah dibuat dan status pengujiannya. Catat tindakan yang terlihat bila sudah diuji.",
      "Jika gagal, ubah satu hal lalu uji ulang. Jika berhasil, periksa margin dan izin sebelum menawarkan.",
    );
  else
    set(
      o?.sent ? "Catat keputusan calon pelanggan" : "Periksa satu penawaran",
      o
        ? clip(o.scope) +
            " · " +
            money(o.price) +
            " · " +
            clip(o.due) +
            (o.costVar != null
              ? " · Kontribusi " + money(o.price - o.costVar)
              : " · Biaya belum diketahui")
        : "Kamu perlu membedakan pujian, minat dan kesepakatan.",
      [
        o?.sent
          ? "Jangan kirim ulang. Tunggu atau gunakan jawaban yang sudah diberikan."
          : "Baca ulang draf. Minta izin sebelum menyampaikan satu tawaran.",
        "Bedakan permintaan rincian, penolakan dan persetujuan. Jika belum dibalas, simpan dan tunggu.",
        "Untuk kesepakatan, periksa hasil, harga, dan tenggat pada versi yang sama.",
      ],
      "Respons aktual atau status menunggu. Persetujuan parsial belum cukup.",
      "Jika syarat berubah, buat versi baru. Jangan menghitung minat sebagai pesanan.",
    );
  if (now && pg === "profile")
    set(
      "Tetapkan batas percobaan",
      "Pilihan ide bergantung pada kemampuan dan aksesmu saat ini.",
      [
        "Pilih orang yang bisa kamu jangkau.",
        "Pilih keterampilan dan cara kerja.",
        "Masukkan menit serta rupiah yang tersedia.",
      ],
      "Simpan profil yang sesuai keadaanmu.",
      "Pilih peluang yang dapat diuji.",
    );
  if (now && pg === "reject")
    set(
      "Simpan satu alasan penolakan",
      "Penerima menolak tawaran ini.",
      [
        "Akhiri percakapan.",
        "Pakai alasan yang ia berikan atau pilih tidak diketahui.",
        "Simpan hasil tanpa menebak alasan.",
      ],
      "Satu respons untuk versi ini.",
      "Uji revisi dengan peserta lain.",
    );
  if (now && o?.response === "interest" && pg !== "reject" && pg !== "agree")
    set(
      "Uraikan rincian yang diminta",
      "Minat tercatat untuk " +
        clip(o.scope) +
        " seharga " +
        money(o.price) +
        ". Belum ada persetujuan lengkap.",
      [
        "Periksa rincian yang diminta dan izin menanggapi.",
        "Jelaskan satu contoh hasil, batas revisi serta tenggat " +
          clip(o.due) +
          ".",
        "Buka respons. Catat jawaban aktual atau tunggu.",
      ],
      "Catat syarat yang benar-benar disepakati di versi " + o.ver + ".",
      "Jika cakupan berubah, buat versi baru dan minta persetujuan ulang.",
    );
  if (
    now &&
    o?.response === "interest" &&
    !o.request7 &&
    ["result", "pitch"].includes(pg)
  )
    set(
      "Tunggu konfirmasi",
      a.outcome || "Belum ada permintaan rincian yang jelas.",
      [
        "Jangan mengirim penawaran berulang.",
        "Periksa bagian yang sudah disetujui dan yang belum.",
        "Catat perubahan hanya jika ada tanggapan baru.",
      ],
      "Simpan respons tanpa menebak persetujuan.",
      "Lanjutkan saat calon pelanggan menanggapi.",
    );
  let rec = guidance7(a, o);
  if (
    now &&
    rec &&
    ["pitch", "result"].includes(pg) &&
    !hold &&
    !conflict &&
    !order(o) &&
    o.response !== "no" &&
    (!o.sent || (o.request7 && rec.name === "Uji batas tawaran"))
  ) {
    why = rec.answer + " · " + clip(rec.obs);
    steps[0] = rec.feedback;
    next = "Keputusanmu · " + clip(rec.dec);
    if (rec.answer === "Penawaran tidak sesuai") {
      t = "Akhiri penawaran ini";
      steps = [
        rec.feedback,
        "Gunakan jawaban yang sudah diterima. Jangan menghubungi ulang.",
        "Jika ditolak, pilih Menolak dan simpan alasan bila ada.",
      ];
      proof = "Catat jawaban aktual pada respons utama.";
    }
  }
  if (now && pg === "agree")
    set(
      "Cocokkan tiga syarat",
      "Satu persetujuan lisan belum tentu mencakup semuanya.",
      [
        "Cocokkan hasil dengan " + clip(o?.scope) + ".",
        "Cek harga " + money(o?.price) + ".",
        "Cek tenggat " + clip(o?.due) + ". Tandai hanya yang disepakati.",
      ],
      "Status tiga syarat pada versi yang sama.",
      "Perubahan syarat membutuhkan persetujuan baru.",
    );
  if (now && pg === "result" && a && !a.open)
    set(
      "Tinjau hasil percobaan",
      a.outcome || "Percobaan berakhir.",
      [
        "Buka jurnal dan cocokkan hasil dengan dugaan awal.",
        a.next || "Catat apa yang perlu diubah.",
        "Pilih satu hal untuk diuji pada percobaan berikutnya.",
      ],
      "Hasil ini sudah tersimpan di jurnal.",
      "Gunakan peserta lain yang bersedia dan pisahkan data kelompok.",
    );
  if (now && o && order(o))
    set(
      "Siapkan penyerahan",
      clip(o.scope) + " disepakati untuk " + clip(o.due) + ".",
      [
        "Periksa ruang lingkup versi " + o.ver + ".",
        "Jadwalkan penyelesaian dan tinjau biaya aktual.",
        "Simpan catatan penyerahan di luar aplikasi.",
      ],
      "Kesepakatan tercatat. Pembayaran belum diverifikasi.",
      "Jangan menambah jumlah pesanan untuk kesepakatan yang sama.",
    );
  if (
    (now || at >= 2) &&
    a &&
    (hold || conflict || o?.response === "no" || a.evaluation === "no")
  )
    set(
      hold
        ? "Hentikan kontak"
        : conflict
          ? "Periksa data yang bertentangan"
          : "Tinjau penolakan",
      hold
        ? "Izin tidak tersedia."
        : conflict
          ? "Bukti kelompok belum konsisten."
          : a.outcome || "Dugaan atau tawaran ini ditolak.",
      [
        "Jangan hubungi ulang peserta ini.",
        "Tinjau catatan yang sudah tersedia di Bukti usaha.",
        conflict
          ? "Periksa kode peserta dan kelompok. Tunda penawaran."
          : "Pertimbangkan satu perubahan untuk peserta lain.",
      ],
      "Pertahankan status asli. Jangan mengarang alasan.",
      "Lanjutkan hanya dengan data yang konsisten dan izin yang sesuai.",
    );
  return {
    t,
    why,
    steps,
    proof,
    next,
    ctx: at === 0 ? "Profil awal" : ctx,
    note,
    at,
  };
}
function card7(g, style = "full") {
  let head =
      '<div class="tag7">' +
      esc(g.ctx) +
      "</div><h3>" +
      esc(g.t) +
      "</h3><p>" +
      esc(g.why) +
      "</p>",
    rest =
      "<ol>" +
      g.steps.map((x) => "<li>" + esc(x) + "</li>").join("") +
      '</ol><div class="receipt7"><b>Yang perlu dilaporkan</b><br>' +
      esc(g.proof) +
      "</div><p><b>Setelah itu</b> · " +
      esc(g.next) +
      "</p><small>" +
      esc(g.note) +
      "</small>";
  return (
    '<div class="guide7">' +
    head +
    (style === "full"
      ? rest
      : "<details " +
        (style === "open" ? "open" : "") +
        "><summary>3 langkah dan bukti yang diperlukan</summary>" +
        rest +
        "</details>") +
    "</div>"
  );
}

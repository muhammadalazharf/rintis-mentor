let screen8 = "today",
  choice8 = "",
  flash8 = "",
  err8 = "",
  draft8 = null;
const modes8 = {
  seek: "Belum punya ide",
  try: "Sudah punya ide",
  run: "Sudah berjualan",
};
const aims8 = {
  auto: "Temukan prioritas",
  start: "Dapatkan pembeli pertama",
  reach: "Cari pelanggan",
  price: "Periksa harga dan biaya",
  deliver: "Penuhi pesanan",
  service: "Tangani keluhan",
  repeat: "Dapatkan pembelian ulang",
  expand: "Perluas pasar",
};
const trim8 = (t) => String(t || "").trim(),
  day8 = () =>
    new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10),
  dt8 = (v) =>
    new Date(v).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
const short8 = (v, n = 125) =>
  String(v || "").length > n ? String(v).slice(0, n) + "…" : String(v || "");
const input8 = (
  name,
  label,
  ph = "",
  v = "",
  kind = "text",
  optional = false,
) =>
  "<label>" +
  label +
  (optional ? " <small>· opsional</small>" : "") +
  (kind === "area"
    ? '<textarea name="' +
      name +
      '" maxlength="600" rows="3" placeholder="' +
      esc(ph) +
      '">' +
      esc(v) +
      "</textarea>"
    : '<input name="' +
      name +
      '" type="' +
      (kind === "date" ? "date" : "text") +
      '" ' +
      (kind === "date"
        ? 'max="' + day8() + '"'
        : kind === "num"
          ? 'inputmode="numeric" data-num="1" maxlength="14"'
          : 'maxlength="125"') +
      ' value="' +
      esc(v) +
      '" placeholder="' +
      esc(ph) +
      '">') +
  "</label>";
const sel8 = (name, label, opts, val = "") =>
  "<label>" +
  label +
  '<select name="' +
  name +
  '">' +
  Object.entries(opts)
    .map(
      ([k, x]) =>
        '<option value="' +
        k +
        '" ' +
        (val === k ? "selected" : "") +
        ">" +
        esc(x) +
        "</option>",
    )
    .join("") +
  "</select></label>";
const b8 = (cmd, label, c = "") =>
  '<button type="button" data-m="' +
  cmd +
  '" class="' +
  c +
  '">' +
  label +
  "</button>";
const submit8 = (label) =>
  '<div class="e8" role="alert"></div><button type="submit" class="prime8">' +
  label +
  " " +
  ic("arrow") +
  "</button>";
const fields8 = (...v) => '<div class="fields8">' + v.join("") + "</div>";
const actions8 = (...v) => '<div class="actions8">' + v.join("") + "</div>";
function hints8(t) {
  const a = norm7(t);
  return /komplain|keluhan|kecewa|rusak|salah kirim|refund|cacat/.test(a)
    ? "service"
    : /tertunda|terlambat|telat|kewalahan|menumpuk|keterlambatan|keteteran/.test(
          a,
        )
      ? "deliver"
      : /rugi|tekor|biaya naik|harga jual|margin|modal habis/.test(a)
        ? "price"
        : /beli lagi|pembelian ulang|repeat order/.test(a)
          ? "repeat"
          : /tidak laku|belum laku|belum ada pembeli|sepi|nggak laku|tidak ada pelanggan/.test(
                a,
              )
            ? "reach"
            : /ekspansi|reseller|cabang|pasar baru/.test(a)
              ? "expand"
              : "auto";
}
function pulse8(d) {
  let w = d.weeks.at(-1),
    v = d.weeks.at(-2),
    fresh = w && Date.parse(day8()) - Date.parse(w.end) < 7 * 864e5;
  let good = (x) =>
    !!x &&
    x.paid > 0 &&
    x.done > 0 &&
    x.late === 0 &&
    x.price > x.cost &&
    x.pending === 0;
  let pair = !!v && Date.parse(w.end) - Date.parse(v.end) === 7 * 864e5;
  let fits = !!w && w.cap > w.done,
    stable =
      !!fresh &&
      pair &&
      good(w) &&
      good(v) &&
      fits &&
      w.repeat > 0 &&
      w.paid >= v.paid;
  return {
    w,
    v,
    fresh,
    good,
    pair,
    fits,
    stable,
    margin: w ? w.price - w.cost : null,
  };
}
function priority8(d, request = "auto") {
  let p = d.p,
    { w, v, fresh, pair, margin, fits, stable } = pulse8(d);
  if (request === "service" || d.complaint) return "service";
  if (fresh && w.pending > 0) return "deliver";
  if (fresh && (w.late > 0 || w.done > w.cap)) return "process";
  if (fresh && margin <= 0) return "price";
  if (["price", "deliver", "reach", "repeat", "start"].includes(request))
    return {
      start: "pitch",
      price: "price",
      deliver: "deliver",
      reach: "reach",
      repeat: "repeat",
    }[request];
  if (p.stage === "seek") return "observe";
  if (p.stage === "try") return "listen";
  if (!fresh) return "measure";
  if (!w.paid) return "reach";
  if (!w.done) return "deliver";
  if (!fits) return "process";
  if (!w.repeat) return "repeat";
  if (!stable) return "compare";
  if (request === "expand" || p.goal === "expand") return "expand";
  return "retain";
}
function current8(d) {
  let p = d.p,
    { w, v, fresh, pair, margin, fits, stable } = pulse8(d),
    k = d.next || priority8(d, p.goal),
    z = d.entry || {},
    who = p.who,
    thing = p.thing || "solusi kecil",
    job = p.skill || "keterampilan yang kamu miliki",
    time = p.mins,
    cap = p.budget;
  if (k === "expand" && (!stable || d.complaint)) k = priority8(d, "expand");
  if (k === "retain" && !fresh) k = "measure";
  let context = "“" + short8(p.story, 145) + "”",
    inv = "Mintalah izin kepada satu orang dari kelompok " + who + ".",
    ref = w
      ? "Periode 7 hari hingga " +
        w.end +
        " · " +
        w.paid +
        " pesanan berbayar · " +
        w.done +
        " selesai. "
      : "";
  let task = (phase, title, why, steps, proof, template, options) => ({
    k,
    phase,
    title,
    why,
    steps,
    proof,
    template,
    options,
  });
  switch (k) {
    case "observe":
      return task(
        "Penemuan",
        "Temukan satu pekerjaan yang menyulitkan " + who,
        "Kamu bisa menjangkau " +
          who +
          " dan punya bekal " +
          job +
          ". Kita perlu melihat satu kejadian sebelum memilih produk.",
        [
          inv,
          "Amati bagian yang harus diulang, ditunggu, atau dibantu orang lain. Pilih satu kejadian terakhir.",
          "Catat tindakan, kesulitannya, dan cara mereka mengatasinya sekarang. Jangan minta data pribadi.",
        ],
        "Satu kejadian dan akibatnya, atau catatan bahwa masalah belum terlihat.",
        "Boleh aku tahu bagian kegiatanmu yang paling menyita waktu kemarin? Waktu itu kamu mengatasinya bagaimana?",
        {
          listen: "Ada kejadian spesifik",
          pivot: "Tidak menemukan masalah",
          wait: "Belum mendapat izin",
        },
      );
    case "listen":
      return task(
        "Validasi masalah",
        "Cek apakah masalah itu berulang",
        z.obs
          ? "Kamu mencatat “" +
              short8(z.obs) +
              "”. Satu kejadian belum cukup untuk menyimpulkan orang membutuhkan solusi."
          : "Gagasanmu perlu diuji lewat kejadian yang pernah dialami " +
              who +
              ".",
        [
          inv,
          "Tanyakan kapan terakhir terjadi, berapa kali terulang dan waktu atau biaya yang hilang. Hindari menawarkan produk dulu.",
          "Bandingkan jawabannya dengan catatanmu. Pilih satu bagian yang cukup penting untuk dibantu.",
        ],
        "Cara lama dan satu dampak yang bisa diamati. Jika tidak ada, simpan bantahannya.",
        "Kapan terakhir kali hal itu terjadi? Apa yang kamu lakukan saat itu dan apa akibatnya?",
        {
          sample: "Ada masalah berulang dan ingin dibantu",
          pivot: "Masalahnya berbeda atau tidak penting",
          listen: "Buktinya belum jelas",
          wait: "Tidak ada izin untuk melanjutkan",
        },
      );
    case "pivot":
      return task(
        "Meninjau asumsi",
        "Ganti satu asumsi yang tidak terbukti",
        "Temuan terakhirmu menunjukkan ada yang perlu diubah. Mengulangi tawaran yang sama belum menjawab penyebabnya.",
        [
          "Tulis dugaan mana yang tidak cocok dengan cerita terakhir.",
          "Pilih satu hal untuk diubah, misalnya kejadian yang diamati atau kelompok pengguna.",
          "Jika kelompok berubah, ubah kondisi usaha agar catatan kelompok lama tetap terpisah.",
        ],
        "Satu dugaan baru dan alasan memilihnya.",
        "Aku tadinya mengira …, tetapi yang terjadi …, jadi aku akan memeriksa …",
        {
          listen: "Ada dugaan baru untuk kelompok yang sama",
          observe: "Perlu mengamati ulang",
          wait: "Belum ada akses",
        },
      );
    case "sample":
      return task(
        "Uji manfaat",
        "Buat satu hasil yang bisa dicoba",
        z.obs
          ? "Masalah yang kamu temukan · " + short8(z.obs)
          : "Sebelum memperluas pekerjaan, periksa manfaat hasil terkecilnya.",
        [
          "Pilih bagian yang bisa kamu kerjakan dengan " +
            job +
            ". Gunakan bahan yang tersedia.",
          "Buat satu contoh " +
            (p.thing ? "dari " + thing : "untuk menyelesaikan bagian itu") +
            ". Hentikan jika perlu biaya di luar batas.",
          "Minta seseorang yang bersedia mencoba tanpa dibantu. Catat apa yang lebih cepat, lebih jelas, atau masih gagal.",
        ],
        "Nama solusi, satu tugas yang dicoba dan hasil pengamatan.",
        "Coba pakai contoh ini untuk pekerjaan tadi. Bagian mana yang masih memerlukan bantuan?",
        {
          pitch: "Contoh membantu dan ada izin menawarkan",
          compare8: "Peserta juga meminta perbandingan dua versi",
          improve: "Contoh belum membantu",
          wait: "Belum ada izin mencoba",
        },
      );
    case "improve":
      return task(
        "Perbaikan",
        "Perbaiki satu penyebab kegagalan",
        "Percobaan terakhir belum memberi hasil yang diinginkan. Mengubah semua bagian sekaligus akan menyulitkan evaluasi.",
        [
          "Tandai titik pertama saat pengguna bingung atau berhenti.",
          "Ubah satu bagian " + thing + " tanpa menambah biaya.",
          "Dengan izin, minta pengguna melakukan tugas yang sama. Bandingkan hasilnya dengan catatan sebelumnya.",
        ],
        "Satu perubahan dan perbedaan hasil yang teramati.",
        "Sebelumnya …, perubahan yang dicoba …, dan hasilnya …",
        {
          pitch: "Lebih mudah dan diizinkan menawarkan",
          pivot: "Tetap tidak membantu",
          wait: "Belum bisa diuji ulang",
        },
      );
    case "pitch":
      return task(
        "Penjualan",
        "Ajukan satu tawaran yang bisa dijawab",
        "Orang yang terbantu belum tentu mau membayar. Periksa hasil, harga dan waktu yang bisa kamu janjikan.",
        [
          "Hitung biaya langsung dan batasi hasil yang mampu kamu serahkan.",
          "Jika calon pembeli mengizinkan, jelaskan satu tawaran " +
            thing +
            " dengan harga serta tenggat yang jelas.",
          "Tunggu jawaban. Pisahkan minat, kesepakatan dan pembayaran. Jangan mengirim ulang jika ditolak.",
        ],
        "Isi tawaran dan tanggapan aktual. Jangan cantumkan nama atau bukti transfer.",
        "Untuk kebutuhan tadi, saya bisa menyiapkan " +
          thing +
          " dengan cakupan [hasil] seharga Rp[…] dan selesai [tanggal]. Apakah sesuai?",
        {
          deliver: "Pesanan disepakati, perlu dikerjakan",
          terms: "Calon pembeli meminta rincian",
          reason: "Ditolak atau dianggap mahal",
          wait: "Belum dijawab",
          reach: "Tidak memiliki izin menghubungi",
        },
      );
    case "terms":
      return task(
        "Negosiasi",
        "Perjelas bagian yang belum disepakati",
        "Permintaan rincian memberi kesempatan memastikan kebutuhan tanpa buru-buru mengubah harga.",
        [
          "Baca ulang permintaan yang masuk.",
          "Jelaskan bagian yang termasuk, pengecualian dan tenggat. Cek biaya jika cakupan berubah.",
          "Catat apakah ketiga syarat sudah disepakati. Jangan menganggap permintaan rincian sebagai transaksi.",
        ],
        "Syarat yang diterima atau masih terbuka.",
        "Yang termasuk adalah […]. Di luar itu perlu penyesuaian. Apakah hasil ini dan waktu penyerahannya cocok?",
        {
          deliver: "Hasil, harga dan waktu disepakati",
          reason: "Penawaran ditolak",
          wait: "Belum ada keputusan",
        },
      );
    case "reason":
      return task(
        "Penjualan",
        "Pisahkan keberatan harga dari kebutuhan",
        "Tawaran terakhir tidak diterima. Menurunkan harga tanpa mengetahui penyebabnya bisa menambah masalah.",
        [
          "Gunakan hanya alasan yang sudah diberikan. Hormati penolakan.",
          "Bandingkan manfaat yang diminta dengan hasil yang kamu tawarkan.",
          "Jika penyebab belum diketahui, cari satu calon lain yang bersedia bercerita.",
        ],
        "Alasan yang diketahui atau pernyataan bahwa alasannya belum diketahui.",
        "Kebutuhan awal …, bagian yang ditolak …, hal yang masih perlu dibuktikan …",
        {
          price: "Biaya atau harga perlu dihitung ulang",
          improve: "Hasil belum sesuai kebutuhan",
          reach: "Alasan tidak diketahui",
        },
      );
    case "wait":
      return task(
        "Akses",
        "Cari jalur lain tanpa mendesak orang yang sama",
        "Izin atau jawaban belum ada. Menunggu tidak menghapus progresmu.",
        [
          "Hentikan kontak jika orangnya sudah menolak.",
          "Cari satu tempat lain yang mempertemukanmu dengan " + who + ".",
          "Siapkan satu pertanyaan untuk calon lain yang bersedia.",
        ],
        "Satu jalur yang bisa digunakan tanpa menghubungi ulang orang yang menolak.",
        "Bolehkah aku bertanya tentang caramu menangani pekerjaan ini?",
        {
          listen: "Ada orang lain yang bersedia",
          observe: "Hanya bisa mengamati",
          wait: "Masih terkendala akses",
        },
      );
    case "reach":
      return task(
        "Akuisisi",
        "Cari titik putus sebelum pembelian",
        ref +
          "Kamu perlu membedakan antara tidak ada calon pembeli dan tawaran yang tidak cocok.",
        [
          "Pilih satu saluran yang biasa dipakai " + who + ".",
          "Periksa maksimal lima interaksi terakhir tentang " +
            thing +
            ". Hitung yang melihat, bertanya, menerima tawaran dan membeli jika datanya ada.",
          "Temukan tahap paling awal yang kehilangan calon pembeli. Jika belum ada percakapan, minta izin satu orang untuk diwawancarai.",
        ],
        "Nama saluran, jumlah yang diketahui dan tahap yang terhenti. Jangan mengisi data yang tidak tersedia dengan nol.",
        "Saluran … • bertanya … • menerima tawaran … • membeli … • hambatan pertama …",
        {
          listen: "Belum ada percakapan yang relevan",
          pitch: "Ada calon yang meminta penawaran",
          reason: "Sudah ditawari tetapi ditolak",
          deliver: "Ada pesanan untuk dipenuhi",
        },
      );
    case "price":
      return task(
        "Biaya",
        "Periksa kontribusi satu pesanan " + thing,
        fresh
          ? "Harga rata-rata " +
              money(w.price) +
              " dikurangi biaya variabel " +
              money(w.cost) +
              " menyisakan " +
              money(margin) +
              " sebelum biaya tetap."
          : "Kamu perlu mengetahui biaya satu pesanan sebelum menjanjikan harga atau diskon.",
        [
          "Ambil satu pesanan atau penawaran terakhir. Gunakan satuan yang sama.",
          "Jumlahkan bahan, kemasan, biaya transaksi dan ongkos kirim yang kamu tanggung.",
          "Bandingkan dengan harga diterima. Jika tidak menutup biaya, hentikan penawaran baru dengan syarat yang sama dan tinjau cakupannya.",
        ],
        "Harga, biaya langsung dan perubahan yang akan diperiksa. Gunakan kembali data mingguan untuk mengevaluasi dampaknya.",
        "Harga diterima Rp[…] − biaya variabel Rp[…] = Rp[…] per pesanan, sebelum biaya tetap.",
        {
          improve: "Cakupan perlu disederhanakan",
          pitch: "Biaya tertutup, uji tawaran baru",
          measure: "Perlu memeriksa angka usaha",
          price: "Masih ada komponen biaya yang belum jelas",
        },
      );
    case "deliver":
      return task(
        "Operasional",
        "Amankan satu janji penyerahan",
        ref +
          (fresh && w.pending
            ? w.pending + " pesanan melewati tenggat. "
            : "") +
          "Pastikan pelanggan mengetahui hasil dan waktu yang bisa dipenuhi.",
        [
          "Pilih pesanan dengan tenggat paling dekat atau paling lama terlambat.",
          "Cocokkan hasil yang dijanjikan dengan pekerjaan yang tersisa. Jika terancam terlambat, komunikasikan pilihan waktu yang realistis.",
          "Serahkan sesuai kesepakatan dan catat penerimaan serta status pembayaran secara terpisah.",
        ],
        "Apa yang sudah diserahkan, apakah diterima, dan kendala yang masih terbuka.",
        "Saya sudah menyelesaikan […]. Sisa pekerjaan […]. Apakah [waktu] sesuai untuk serah terima?",
        {
          review: "Hasil diserahkan dan diterima",
          process: "Ada keterlambatan atau beban berlebih",
          service: "Ada keluhan",
          deliver: "Masih dalam pengerjaan",
        },
      );
    case "service":
      return task(
        "Pemulihan",
        "Selesaikan satu keluhan yang masih terbuka",
        "Keluhan perlu dipahami sebelum menerima lebih banyak pekerjaan.",
        [
          "Bandingkan hasil yang dijanjikan dengan yang diterima.",
          "Tawarkan perbaikan yang sanggup kamu lakukan dan sepakati batas waktunya.",
          "Minta konfirmasi penerimaan perbaikan. Jika belum diterima, biarkan kasus terbuka.",
        ],
        "Selisih hasil, tindakan perbaikan dan tanggapan setelahnya.",
        "Saya memahami kendalanya di bagian […]. Saya bisa memperbaiki […] pada […]. Apakah itu menjawab masalahnya?",
        {
          review: "Pelanggan mengonfirmasi perbaikan",
          service: "Keluhan belum selesai",
          process: "Perlu memperbaiki proses terlebih dahulu",
        },
      );
    case "process":
      return task(
        "Kapasitas",
        "Temukan satu tahap yang menahan pesanan",
        ref +
          (fresh
            ? "Terlambat " +
              w.late +
              " dari " +
              w.done +
              " yang selesai. Kapasitas normal " +
              w.cap +
              " per minggu."
            : "Gunakan satu pesanan yang paling lambat."),
        [
          "Urutkan penerimaan, persiapan, pengerjaan dan penyerahan satu pesanan.",
          "Catat waktu tunggu terpanjang dan penyebabnya. Uji satu perubahan tanpa menambah beban baru.",
          "Bandingkan durasi sebelum dan sesudah. Dahulukan pesanan yang sudah dijanjikan.",
        ],
        "Tahap terlama dan perubahan waktu atau penyebab yang masih tersisa.",
        "Tahap … • sebelum … menit • sesudah … menit • dampak pada janji penyerahan …",
        {
          deliver: "Masih ada pesanan tertunda",
          measure: "Proses berubah, ukur hasil minggu berikutnya",
          process: "Penyebab belum tertangani",
        },
      );
    case "review":
    case "repeat":
    case "retain":
      return task(
        "Pelanggan kembali",
        k === "review"
          ? "Periksa dampak sesudah penyerahan"
          : "Cari alasan pelanggan kembali",
        ref +
          "Kamu perlu tahu bagian hasil yang benar-benar dipakai dan kapan kebutuhan serupa muncul.",
        [
          "Pilih satu transaksi yang selesai. Periksa apakah pelanggan bersedia memberi tanggapan.",
          "Tanyakan apa yang berubah dan kapan kebutuhan serupa muncul. Bila produk sekali beli, cari kebutuhan lanjutan yang relevan.",
          "Catat tindak lanjut yang diizinkan. Konfirmasi minat dan pembayaran secara terpisah.",
        ],
        "Manfaat yang dirasakan dan permintaan lanjutan jika ada.",
        "Setelah menggunakan " +
          thing +
          ", bagian mana yang paling membantu dan apa yang masih merepotkan?",
        {
          service: "Ada keluhan yang harus diperbaiki",
          deliver: "Ada pesanan lanjutan",
          measure: "Siap meninjau data mingguan",
          reach: "Kebutuhan satu kali atau tidak ada izin",
        },
      );
    case "expand":
      return task(
        "Ekspansi terbatas",
        "Uji satu saluran baru dengan satu pesanan",
        ref +
          "Dua periode berurutan memenuhi pemeriksaan awal. Masih ada ruang " +
          (w.cap - w.done) +
          " pesanan berdasarkan kapasitas yang kamu laporkan.",
        [
          "Pilih satu saluran baru untuk " +
            who +
            ". Pertahankan produk, harga dan kelompok agar hasil bisa dibandingkan.",
          "Batasi ke satu slot. Periksa ulang ketersediaan dan biaya tambahan sebelum menyetujui apa pun.",
          "Pisahkan hasil saluran baru. Catat biaya, respons, waktu dan dampaknya pada pesanan lama.",
        ],
        "Nama saluran, respons aktual, biaya tambahan serta dampak pada layanan lama.",
        "Saluran … • calon yang bertanya … • pesanan terbayar … • biaya tambahan … • keterlambatan …",
        {
          deliver: "Ada pesanan uji untuk dipenuhi",
          reach: "Belum memperoleh permintaan",
          process: "Pesanan lama terganggu",
          measure: "Uji selesai, tinjau dampak mingguan",
        },
      );
    default:
      return task(
        "Tinjauan mingguan",
        k === "compare"
          ? "Periksa kestabilan sebelum menambah beban"
          : "Catat satu minggu operasional",
        ref +
          (k === "compare"
            ? "Periksa dua periode berurutan dan tren pesanan."
            : "Keputusan operasional membutuhkan data terkini untuk produk dan kelompok yang sama."),
        [
          "Pilih tujuh hari yang telah selesai. Gunakan catatan pesanan yang tersedia.",
          "Pisahkan pesanan terbayar dari pekerjaan yang sudah selesai dan yang terlambat.",
          "Buka Angka usaha. Masukkan biaya, kapasitas dan data pengiriman. Jika belum tahu, kumpulkan catatan dulu.",
        ],
        "Satu laporan tujuh hari, tanpa mengarang angka yang belum diketahui.",
        "Pesanan dibayar … • selesai … • terlambat … • biaya rata-rata … • kapasitas …",
        {},
      );
  }
}

const norm7 = (t) =>
  String(t ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
function noise7(t, min = 2) {
  let v = norm7(t),
    w = v.match(/\p{L}+/gu) || [],
    u = new Set(w);
  if (!v || !w.length) return "Belum ada kata yang bisa dibaca.";
  if (
    /(.)\1{4,}|([a-z]{2,6})\2{3,}|qwert|asdfg|zxcvb|lorem ipsum|^tes( tes)*$|^test( test)*$/.test(
      v,
    ) ||
    w.some(
      (x) =>
        /^[a-z]+$/.test(x) &&
        (/[^aiueo]{7,}/.test(x) ||
          x.length >= 21 ||
          (x.length >= 9 && !/[aeiou]/.test(x))),
    ) ||
    (w.length >= 4 && u.size <= w.length * 0.33)
  )
    return "Ada rangkaian huruf atau kata yang berulang. Periksa lagi ketikanmu.";
  if (
    (w.length > 1 &&
      w.every((x) => /^[a-z]{3,}$/.test(x) && !/[aeiou]/.test(x))) ||
    (/^(?:lorem|asdf|qwer|zxcv|abcd|haha|wkwk|hahaha|blabla|foo|bar|baz)(?: |$)/.test(
      v,
    ) &&
      w.length <= 4) ||
    /(?:^| )([a-z]{3,})(?: \1){2,}(?: |$)/.test(v)
  )
    return "Coba tuliskan kejadian itu dengan kata-katamu sendiri.";
  if (
    u.size < min ||
    w.every((x) => x.length < 2) ||
    w.every((x) =>
      /^(?:tes|test|coba|halo|hai|abc|satu|dua|tiga|saya|aku|iya|oke|ngasal|asal|bla|wkwk|haha|apa|saja|ini|itu|dan|atau|yang|tidak|ada|ya|gak|random)$/.test(
        x,
      ),
    )
  )
    return "Isi jawaban belum cukup jelas.";
  return "";
}
const examples7 = {
  issue: "Stok sering hilang saat pergantian shift.",
  activity: "Saya mencatat stok setiap sore.",
  story: "Saya membuat denah ketika peserta tersesat.",
  setback: "Setelah dikritik, saya memperjelas arah panah.",
  drive: "Saya betah mencari pola dari catatan penjualan.",
  custom: "Jaringan sering terputus.",
};
function problem7(i, f) {
  let keys =
    i === 1
      ? ["issue", "activity"]
      : i === 3
        ? ["story", "setback", "drive"]
        : i === 2 && f?.barrier === "lain"
          ? ["custom"]
          : [];
  for (let k of keys) {
    let t = clean6(f[k]),
      v = norm7(t),
      free = k === "custom",
      msg = noise7(t, free ? 1 : 2);
    if (!msg && !free && v.length < 8) msg = "Tambahkan konteks singkat.";
    if (
      !msg &&
      !free &&
      !/^(belum|tidak) (ada|punya|pernah|tahu)/.test(v) &&
      Object.keys(examples7)
        .slice(0, Object.keys(examples7).indexOf(k))
        .some((b) => norm7(clean6(f[b])) === v)
    )
      msg =
        "Jawaban ini sama dengan bagian sebelumnya. Ceritakan sisi yang ditanyakan.";
    if (msg)
      return [k, msg + " Contoh untuk bagian ini “" + examples7[k] + "”"];
  }
}
function check7(id, t, n = 2) {
  let msg = noise7(t, n);
  if (msg)
    bad(id, msg + " Tulis tindakan atau kejadian yang benar-benar kamu amati.");
}

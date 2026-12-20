function can5(v) {
  return (
    v &&
    v.version === 1 &&
    v.v?.length === 8 &&
    v.v.every((n) => Number.isInteger(n) && n >= 0 && n <= 3) &&
    v.p &&
    Object.keys(opts).every((k) => Object.hasOwn(opts[k], v.p[k])) &&
    Number.isSafeInteger(v.p.menit) &&
    v.p.menit >= 1 &&
    v.p.menit <= 1440 &&
    Number.isSafeInteger(v.p.biaya_rp) &&
    v.p.biaya_rp >= 0 &&
    Object.hasOwn(barriers5, v.barrier)
  );
}

let transient9 = false;
const vault9 = (() => {
  try {
    let db = window.localStorage;
    db.getItem("rintis:mentor8:members");
    return db;
  } catch {
    transient9 = true;
    let m = new Map();
    return {
      getItem: (k) => m.get(k) ?? null,
      setItem: (k, v) => m.set(k, String(v)),
      removeItem: (k) => m.delete(k),
    };
  }
})();
const message9 =
  "Penyimpanan lokal diblokir. Profil dan kemajuan hanya tersedia sampai halaman ditutup atau dimuat ulang. Buka berkas langsung di peramban dengan penyimpanan lokal aktif untuk menyimpan permanen.";
function members() {
  try {
    const all = JSON.parse(vault9.getItem("rintis:mentor8:members"));
    if (Array.isArray(all))
      return all.filter(
        (m) =>
          m?.id && m.identity && can5(m.origin) && typeof m.name === "string",
      );
  } catch {}
  return [];
}
let pid = members()[0]?.id || "";
try {
  let v = sessionStorage.getItem("rintis:mentor8:pid");
  if (members().some((m) => m.id === v)) pid = v;
} catch {}
const identity = () => members().find((m) => m.id === pid)?.identity;
const playerName = () =>
  members().find((m) => m.id === pid)?.name || "Perintis";
const key = () =>
  "rintis:mentor8:desk" + (pid && members()[0]?.id !== pid ? ":" + pid : "");
const current = () => (s.a ? role(s.a.id) : null),
  all = () => s.past.concat(s.a ? [s.a] : []),
  orders = () =>
    new Set(
      all()
        .filter((a) => order(a.offer))
        .map((a) => a.uid),
    ).size;
let lastRead = null;
function isStale() {
  try {
    return vault9.getItem(key()) !== lastRead;
  } catch {
    return false;
  }
}
function freezeTab() {
  QH.hide();
  permit = null;
  blocked = true;
  notice =
    "Data berubah di tab lain. Muat ulang untuk membaca versi terbaru sebelum melanjutkan.";
  if ($("bayes").open) $("bayes").close();
  draw();
  $("app").innerHTML =
    '<h1 tabindex="-1">Perbarui data</h1>' + btn("Muat ulang", "refresh");
}
function load() {
  try {
    sessionStorage.setItem("rintis:mentor8:quest:mode", mode);
  } catch {}
  blocked = false;
  notice = "";
  s = blank();
  let raw;
  try {
    raw = vault9.getItem(key());
    lastRead = raw;
  } catch {
    notice = "Penyimpanan tidak tersedia. Salin hasil sebelum memuat ulang.";
    return;
  }
  if (!raw && mode === "pribadi" && records5()) s.screen = "startTask5";
  if (raw)
    try {
      let t = JSON.parse(raw);
      if (
        t?.schema !== 32 ||
        !validateStudy(t) ||
        !Array.isArray(t.past) ||
        !Array.isArray(t.skip) ||
        !pages[t.screen] ||
        !Number.isInteger(t.g) ||
        t.g < 0 ||
        t.g > 5 ||
        !t.draft ||
        (t.a && !role(t.a.id))
      )
        throw Error();
      s = t;
    } catch {
      blocked = true;
      notice =
        "Data mode ini tidak dapat dibaca. Data lama dilindungi. Pilih mode lain atau hapus sesi ini setelah memeriksa.";
    }
}
function save() {
  if (blocked) return;
  if (isStale()) {
    freezeTab();
    return;
  }
  try {
    let serial = JSON.stringify(s);
    vault9.setItem(key(), serial);
    lastRead = serial;
    notice = "";
  } catch {
    notice =
      "Progres hanya ada di memori. Salin hasil sebelum memuat ulang atau menutup tab.";
  }
}

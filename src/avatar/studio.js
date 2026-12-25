const dims4 = {
  width: "Lebar wajah",
  length: "Panjang wajah",
  jaw: "Sudut rahang",
  chin: "Lebar dagu",
  eyes: "Ukuran mata",
  gap: "Jarak mata",
  brow: "Tinggi alis",
  arch: "Lengkung alis",
  browWidth: "Tebal alis",
  nose: "Lebar hidung",
  bridge: "Panjang hidung",
  depth: "Proyeksi hidung",
  mouth: "Lebar bibir",
  lip: "Tebal bibir",
  warmth: "Rona hangat",
  height: "Tinggi badan",
  shoulders: "Lebar bahu",
  stance: "Kemiringan badan",
};
const fresh4 = (g = 1) => ({
  ...lookBase(),
  gender: g,
  beard: 0,
  eyeTint: 0,
  lipTint: 0,
  weap: 0,
  detail: 0,
  ...Object.fromEntries(Object.keys(dims4).map((k) => [k, 50])),
  ...facesFor4(g)[0],
});
const cutNames4 = (g) =>
  g === 1
    ? ["Undercut", "Cepak", "Belah tengah", "Sisir samping", "Gondrong"]
    : ["Poni", "Bob pendek", "Kuncir", "Samping", "Panjang"];
const lipNames4 = (g) =>
  g === 1
    ? ["Natural", "Hangat", "Pucat", "Gelap"]
    : ["Mawar", "Beri", "Nude", "Delima"];
const lipPal4 = (g) =>
  g === 1
    ? ["8b564e", "9c6758", "7c534d", "613b36"]
    : ["a54653", "923043", "a86964", "732137"];
const pick4 = {
  beard: ["Polos", "Tipis", "Kumis & janggut", "Penuh"],
  detail: ["Polos", "Bintik", "Gurat", "Rune"],
  body: ["Atletis", "Ramping", "Kekar"],
  cut: cutNames4(1),
  eyeTint: ["Ambra", "Laut", "Zaitun", "Ungu", "Baja"],
  lipTint: lipNames4(1),
  face: [
    "Gading",
    "Madu muda",
    "Sawo muda",
    "Karamel",
    "Sawo matang",
    "Tembaga",
    "Kopi",
    "Eboni",
  ],
  shade: [
    "Perak",
    "Hitam",
    "Kastanye",
    "Tembaga",
    "Lavender",
    "Safir",
    "Emas",
    "Delima",
  ],
  gear: options3.gear.slice(0, 4),
  weap: options3.weap.slice(0, 3),
  aura: ["Monarch Ungu", "Es Biru", "Blood Moon", "Zamrud"],
};
const palette4 = {
  eyeTint: ["784833", "327681", "648057", "70639c", "435376"],
  lipTint: lipPal4(1),
  face: [
    "ffd8ba",
    "efbc98",
    "e6a478",
    "c7835a",
    "9b6042",
    "78402c",
    "552f25",
    "3c211e",
  ],
  shade: [
    "c8efff",
    "1c1732",
    "693c28",
    "d98842",
    "d5baf4",
    "325da4",
    "e5bd70",
    "883a5b",
  ],
  aura: ["9d6bff", "5ce1ff", "f04e6e", "4af8ab"],
  gear: ["6d38e8", "c83759", "2b78c2", "19997c"],
};
let draft4,
  step4 = 0,
  pane4 = 0,
  ai4 = false,
  zoom4 = "face",
  name4 = "",
  camera4 = null,
  seq4 = 0,
  result4 = null,
  applied4 = false,
  queue4,
  starting4 = false;
const area = $("studio"),
  tabs4 = ["Wajah", "Tubuh & kulit", "Perlengkapan", "Konfirmasi"];
function paint4() {
  if (!draft4 || !$("studio3")) return;
  const can = $("studio3");
  can.dataset.zoom = zoom4;
  Worlds.attach(can, draft4);
}
function changeView4(k) {
  zoom4 = k;
  $("studio3").dataset.rot = 0;
  for (let b of area.querySelectorAll("[data-zoom4]"))
    b.setAttribute("aria-pressed", String(b.dataset.zoom4 === k));
  paint4();
}
function choices4(key, label) {
  const g = draft4?.gender === 1 ? 1 : 0,
    list =
      key === "cut"
        ? cutNames4(g)
        : key === "lipTint"
          ? lipNames4(g)
          : pick4[key],
    pal = key === "lipTint" ? lipPal4(g) : palette4[key],
    sw = pal && key !== "gear";
  return (
    '<div class="block4"><div class="lab4">' +
    label +
    '<span id="value4' +
    key +
    '">' +
    list[draft4[key] ?? 0] +
    '</span></div><div class="options4 ' +
    (sw ? "sw4 " : "") +
    key +
    '4">' +
    list
      .map(
        (n, i) =>
          '<button type="button" data-pick4="' +
          key +
          '" data-val4="' +
          i +
          '" aria-pressed="' +
          ((draft4[key] ?? 0) === i) +
          '" aria-label="' +
          n +
          '" title="' +
          n +
          '">' +
          (pal ? '<i style="background:#' + pal[i] + '"></i>' : "") +
          (sw ? "" : n) +
          "</button>",
      )
      .join("") +
    "</div></div>"
  );
}
function sliders4(keys) {
  return keys
    .map(
      (k) =>
        '<label class="row4" for="val4' +
        k +
        '"><span>' +
        dims4[k] +
        '</span><input type="range" min="0" max="100" value="' +
        draft4[k] +
        '" id="val4' +
        k +
        '" data-dim4="' +
        k +
        '" style="--val:' +
        draft4[k] +
        '%"><output>' +
        draft4[k] +
        "</output></label>",
    )
    .join("");
}
const facesMale6 = [
  {
    cut: 0,
    shade: 1,
    face: 2,
    beard: 0,
    jaw: 68,
    chin: 54,
    width: 52,
    length: 54,
    brow: 38,
    browWidth: 68,
    eyes: 46,
    eyeTint: 4,
    lipTint: 0,
  },
  {
    cut: 2,
    shade: 1,
    face: 1,
    beard: 0,
    jaw: 56,
    chin: 52,
    width: 48,
    length: 56,
    brow: 42,
    browWidth: 58,
    eyes: 50,
    eyeTint: 4,
    lipTint: 0,
  },
  {
    cut: 1,
    shade: 2,
    face: 4,
    beard: 2,
    jaw: 80,
    chin: 72,
    width: 66,
    nose: 62,
    brow: 30,
    browWidth: 80,
    eyes: 40,
    eyeTint: 0,
    lipTint: 1,
  },
  {
    cut: 3,
    shade: 1,
    face: 3,
    beard: 1,
    jaw: 68,
    chin: 60,
    width: 55,
    length: 54,
    brow: 36,
    browWidth: 68,
    eyes: 46,
    eyeTint: 2,
    lipTint: 0,
  },
  {
    cut: 0,
    shade: 0,
    face: 0,
    beard: 0,
    jaw: 64,
    chin: 58,
    width: 52,
    brow: 34,
    arch: 32,
    browWidth: 65,
    eyes: 48,
    eyeTint: 1,
    lipTint: 2,
  },
  {
    cut: 4,
    shade: 2,
    face: 5,
    beard: 3,
    jaw: 76,
    chin: 68,
    width: 60,
    nose: 58,
    brow: 32,
    browWidth: 78,
    eyes: 42,
    eyeTint: 0,
    lipTint: 3,
  },
];
const facesFemale6 = [
  {
    cut: 2,
    shade: 1,
    face: 1,
    width: 36,
    length: 50,
    jaw: 25,
    eyes: 47,
    nose: 31,
    brow: 35,
    eyeTint: 0,
    lipTint: 0,
  },
  {
    cut: 0,
    shade: 1,
    face: 2,
    width: 55,
    length: 42,
    jaw: 48,
    eyes: 57,
    brow: 38,
    lipTint: 2,
    eyeTint: 2,
  },
  {
    cut: 3,
    shade: 2,
    face: 4,
    width: 45,
    chin: 58,
    length: 57,
    nose: 71,
    lip: 63,
    browWidth: 71,
    eyeTint: 0,
    lipTint: 3,
  },
  {
    cut: 4,
    shade: 0,
    face: 0,
    width: 39,
    jaw: 23,
    length: 58,
    arch: 74,
    lipTint: 1,
    eyeTint: 4,
  },
  {
    cut: 2,
    shade: 3,
    face: 5,
    eyes: 64,
    chin: 61,
    nose: 64,
    lip: 64,
    brow: 49,
    eyeTint: 0,
    lipTint: 0,
  },
  {
    cut: 3,
    shade: 4,
    face: 1,
    jaw: 21,
    lipTint: 0,
    eyeTint: 3,
    arch: 33,
    eyes: 72,
  },
];
const facesFor4 = (g) => (g === 1 ? facesMale6 : facesFemale6);
const faces6 = facesFemale6;
const panels6 = ["Bentuk wajah", "Mata & alis", "Hidung & bibir", "Rambut"];
let thumbCache6 = {},
  selected6 = 0;
function side6() {
  const g = draft4?.gender === 1 ? 1 : 0,
    list = facesFor4(g);
  return (
    '<div class="side6"><b>Preset wajah ' +
    (g === 1 ? "pria" : "wanita") +
    '</b><div class="tiles6">' +
    list
      .map(
        (a, i) =>
          '<button type="button" aria-pressed="' +
          (selected6 === i) +
          '" data-preset6="' +
          i +
          '" aria-label="Preset ' +
          (g === 1 ? "pria " : "wanita ") +
          (i + 1) +
          '"><canvas data-portrait="' +
          i +
          '" data-zoom="face"></canvas></button>',
      )
      .join("") +
    '</div><div class="sub6">' +
    panels6
      .map(
        (t, i) =>
          '<button type="button" data-pane4="' +
          i +
          '" aria-pressed="' +
          (i === pane4) +
          '">' +
          t +
          " <span>›</span></button>",
      )
      .join("") +
    "</div><small>Pilih preset sebelum menyetel detail wajah.</small></div>"
  );
}
async function thumbs6() {
  const g = draft4?.gender === 1 ? 1 : 0,
    list = facesFor4(g);
  for (let cv of area.querySelectorAll("[data-portrait]")) {
    let i = +cv.dataset.portrait,
      cacheKey = g + ":" + i;
    await new Promise((r) => requestAnimationFrame(r));
    if (!cv.isConnected || (draft4?.gender === 1 ? 1 : 0) !== g) return;
    if (thumbCache6[cacheKey]) {
      cv.width = thumbCache6[cacheKey].width;
      cv.height = thumbCache6[cacheKey].height;
      cv.getContext("2d").drawImage(thumbCache6[cacheKey], 0, 0);
      continue;
    }
    if (!viewer5) continue;
    viewer5.preview(cv, { ...fresh4(g), ...list[i] });
    let copy = document.createElement("canvas");
    copy.width = cv.width;
    copy.height = cv.height;
    copy.getContext("2d").drawImage(cv, 0, 0);
    thumbCache6[cacheKey] = copy;
  }
}
function control6() {
  const g = draft4?.gender === 1 ? 1 : 0;
  const fields = [
    ["width", "length", "jaw", "chin"],
    ["eyes", "gap", "brow", "arch", "browWidth"],
    ["nose", "bridge", "depth", "mouth", "lip"],
    [],
  ];
  return (
    '<div id="manual4"><h3>' +
    panels6[pane4] +
    "</h3>" +
    sliders4(fields[pane4]) +
    (pane4 === 1
      ? choices4("eyeTint", "Warna mata")
      : pane4 === 2
        ? choices4("lipTint", g === 1 ? "Rona bibir" : "Warna bibir")
        : pane4 === 3
          ? choices4("cut", "Gaya rambut") + choices4("shade", "Warna rambut")
          : choices4("face", "Warna kulit") +
            (g === 1 ? choices4("beard", "Kumis & janggut") : "")) +
    '<button type="button" class="ghost4" data-do4="reset">↺ &nbsp; Atur ulang bagian ini</button></div>'
  );
}
function sync6() {
  area.dataset.part = step4;
  area
    .querySelectorAll("[data-pane4]")
    .forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String(+b.dataset.pane4 === pane4 && !ai4),
      ),
    );
  area.querySelectorAll("[data-preset6]").forEach((b) => {
    b.disabled = step4 !== 0;
    b.setAttribute("aria-pressed", String(+b.dataset.preset6 === selected6));
  });
}

function manual4() {
  return side6() + control6();
}
function stop4() {
  seq4++;
  if (camera4) camera4.getTracks().forEach((t) => t.stop());
  camera4 = null;
  if ($("cam4")) {
    $("cam4").srcObject = null;
    $("cam4").hidden = true;
  }
  result4 = null;
}
function aiPanel4() {
  return '<p>Gunakan satu foto wajahmu dari depan. Pilih cahaya merata dan lepaskan masker.</p><div class="choice4"><button type="button" data-do4="upload">↑ &nbsp; Pilih foto</button><button type="button" data-do4="camera">◎ &nbsp; Kamera</button></div><input hidden type="file" id="upload4" accept="image/jpeg,image/png,image/webp"><video id="cam4" muted playsinline hidden></video><div class="choice4" id="snaprow4" hidden><button type="button" data-do4="stopcam">Batal</button><button type="button" data-do4="snap">Ambil foto</button></div><div id="scan4" role="status">JPG, PNG, atau WebP hingga 10 MB.</div><div id="applyrow4" hidden class="choice4"><button type="button" data-do4="discard">Abaikan</button><button type="button" data-do4="applyPhoto" class="main4">Terapkan ke wajah</button></div><p class="note4">Foto diproses di perangkat ini dan tidak disimpan. AI memperkirakan proporsi wajah dari 68 titik. Pilih sendiri warna kulit, gaya rambut, dan bentuk tubuh. Hasilnya berupa karakter bergaya RPG.</p>';
}
function form4() {
  const g = draft4?.gender === 1 ? 1 : 0;
  sync6();
  stop4();
  let el = $("form4");
  if (!el) return;
  el.innerHTML =
    step4 === 0
      ? '<div class="genderBlock4"><div class="lab4">Model karakter<span>' +
        (g === 1 ? "Pria" : "Wanita") +
        '</span></div><div class="choice4"><button type="button" data-gender4="1" aria-pressed="' +
        (g === 1) +
        '">Pria</button><button type="button" data-gender4="0" aria-pressed="' +
        (g === 0) +
        '">Wanita</button></div></div><div class="choice4 modes4"><button type="button" data-do4="manual" aria-pressed="' +
        !ai4 +
        '">' +
        ic("settings") +
        ' Manual</button><button type="button" data-do4="photo" aria-pressed="' +
        ai4 +
        '">' +
        ic("xp") +
        " AI dari foto</button></div>" +
        (ai4
          ? aiPanel4()
          : (applied4
              ? '<p class="ok4">Hasil AI diterapkan. Kamu masih bisa menyesuaikannya.</p>'
              : "") + manual4())
      : step4 === 1
        ? choices4("body", "Postur") +
          sliders4(["height", "shoulders", "stance"]) +
          choices4("face", "Warna kulit") +
          sliders4(["warmth"]) +
          choices4("detail", "Detail kulit") +
          "<p>Tekan Wajah untuk melihat detail kulit dari dekat.</p>"
        : step4 === 2
          ? choices4("gear", "Kostum awal") +
            choices4("weap", "Senjata awal") +
            choices4("aura", "Warna aura") +
            '<p class="note4">Pilih satu set awal. Setelah akun dibuat, kamu bisa memakai kembali set ini atau menggunakan perlengkapan hasil quest. Warna aura mengikuti identitas awal.</p>'
          : '<label class="lab4" for="name4">Nama pemain</label><input id="name4" autocomplete="off" maxlength="18" value="' +
            esc(name4) +
            '" placeholder="Nama karakter"><div class="review4">' +
            [
              ["Model", g === 1 ? "Pria" : "Wanita"],
              ["Wajah", applied4 ? "AI + penyesuaian" : "Manual"],
              [
                "Rambut",
                cutNames4(g)[draft4.cut] + " · " + pick4.shade[draft4.shade],
              ],
              ...(g === 1
                ? [["Kumis & janggut", pick4.beard[draft4.beard || 0]]]
                : []),
              [
                "Postur & kulit",
                pick4.body[draft4.body] + " · " + pick4.face[draft4.face],
              ],
              ["Detail kulit", pick4.detail[draft4.detail]],
              [
                "Set awal",
                pick4.gear[draft4.gear] + " · " + pick4.weap[draft4.weap],
              ],
              ["Aura", pick4.aura[draft4.aura]],
            ]
              .map(
                ([a, b]) => "<div><span>" + a + "</span><b>" + b + "</b></div>",
              )
              .join("") +
            '</div><div class="note4">' +
            (transient9
              ? message9
              : "Kamu membuat profil lokal di peramban ini. Pilih nama samaran. Tahap berikutnya adalah memilih usaha bersama mentor.") +
            '</div><label class="agree4"><input type="checkbox" id="seal4">Saya paham nama, wajah, tubuh, kulit, rambut, dan aura akan terkunci setelah akun dibuat.</label>';
  $("err4").textContent = "";
  if (step4 === 0 && !ai4) thumbs6();
}
function visit4(i) {
  step4 = i;
  pane4 = 0;
  ai4 = false;
  form4();
  $("step4").textContent = "0" + (i + 1) + " / 04";
  $("title4").textContent = [
    "Karakter",
    "Tubuh & kulit",
    "Perlengkapan awal",
    "Kunci karakter",
  ][i];
  $("forward4").innerHTML =
    (i === 3 ? "Simpan avatar & lanjut" : "Lanjutkan") + " " + ic("arrow");
  $("prev4").textContent = i ? "Kembali" : "Profil awal";
  $("prev4").hidden = false;
  area.querySelectorAll("[data-step4]").forEach((b, k) => {
    b.setAttribute("aria-current", i === k ? "step" : "false");
    b.classList.toggle("past4", k < i);
  });
  changeView4(i ? "body" : "face");
  window.scrollTo(0, 0);
}

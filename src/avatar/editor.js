function backReport5() {
  try {
    sessionStorage.removeItem(draftKey5() + ":avatar");
  } catch {}
  stop4();
  cancelAnimationFrame(queue4);
  Worlds.clear();
  starting4 = false;
  area.hidden = true;
  area.innerHTML = "";
  enter.hidden = false;
  at5 = 5;
  screen5();
}

function newPlayer4() {
  if (!can5(origin5) || at5 !== 5) return;
  if (starting4) return;
  starting4 = true;
  close();
  clearTimeout(pending);
  hide();
  document.body.classList.add("enroll");
  area.hidden = false;
  if (!draft4) {
    selected6 = 0;
    draft4 = fresh4(1);
    name4 = "";
    applied4 = false;
  }
  area.innerHTML =
    sysTop(2) +
    '<div class="wrap4"><nav class="studioTabs4">' +
    tabs4
      .map(
        (v, i) =>
          '<button type="button" data-step4="' +
          i +
          '"><em>0' +
          (i + 1) +
          "</em>" +
          v +
          "</button>",
      )
      .join("") +
    '</nav><div class="shell4">' +
    '<section class="show4 sysWin"><canvas id="studio3" aria-label="Avatar 3D yang dapat diputar"></canvas><div class="viewer4"><button type="button" data-zoom4="face">Wajah</button><button type="button" data-zoom4="body">Tubuh</button></div><div class="spin4"><button type="button" data-do4="left" aria-label="Putar kiri">↶</button><button type="button" data-do4="zoomOut" aria-label="Perkecil">−</button><span>Putar 360°</span><button type="button" data-do4="zoomIn" aria-label="Perbesar">+</button><button type="button" data-do4="right" aria-label="Putar kanan">↷</button></div></section><section class="controls4 sysWin"><div class="head4"><h1 id="title4"></h1><div id="step4" class="mono4"></div></div><div id="form4"></div><div id="err4" role="alert"></div><div class="foot4"><button type="button" id="prev4" data-do4="prev"></button><button type="button" id="forward4" class="main4" data-do4="next"></button></div></section></div><div class="small4">Setelah identitas disimpan, mentor akan membantumu menentukan usaha. Perlengkapan bisa diganti nanti.</div></div>';
  visit4(0);
  remember9();
}
function exit4() {
  stop4();
  cancelAnimationFrame(queue4);
  Worlds.clear();
  starting4 = false;
  draft4 = null;
  name4 = "";
  area.hidden = true;
  area.innerHTML = "";
  document.body.classList.remove("enroll");
}
function create4() {
  if (!safe()) return;
  if (!entry5 || ![0, 1, 2, 3, 4].every((i) => valid5(i))) return;
  if (!can5(origin5) || step4 !== 3 || !draft4 || area.hidden) return;
  const name = $("name4").value.trim().normalize("NFKC"),
    err = $("err4"),
    arr = members();
  if (
    !name ||
    name.length > 18 ||
    arr.some((v) => v.name.toLowerCase() === name.toLowerCase())
  ) {
    err.textContent = "Pilih nama unik sepanjang 1–18 karakter.";
    return;
  }
  if (!$("seal4").checked) {
    err.textContent = "Centang konfirmasi untuk mengunci profil.";
    return;
  }
  let id = crypto.getRandomValues(new Uint32Array(3)).join("-");
  arr.push({
    id,
    name,
    identity: { ...draft4 },
    origin: origin5,
    created: Date.now(),
  });
  try {
    vault9.setItem("rintis:mentor8:members", JSON.stringify(arr));
  } catch {
    err.textContent =
      "Profil gagal disimpan. Aktifkan penyimpanan lokal di peramban.";
    return;
  }
  clearDraft9();
  entry5 = origin5 = null;
  exit4();
  swapMember(arr.length - 1);
}
async function cameraOn4() {
  stop4();
  let token = seq4;
  $("applyrow4").hidden = true;
  $("snaprow4").hidden = false;
  $("scan4").textContent = "Menunggu izin kamera…";
  try {
    let stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: { ideal: 720 },
        height: { ideal: 720 },
      },
      audio: false,
    });
    if (token !== seq4) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    camera4 = stream;
    let cam = $("cam4");
    cam.srcObject = stream;
    cam.hidden = false;
    await cam.play();
    if (token === seq4)
      $("scan4").textContent = "Posisikan wajah di tengah, lalu ambil foto.";
  } catch {
    if (token === seq4) {
      stop4();
      $("snaprow4").hidden = true;
      $("scan4").textContent =
        "Kamera tidak tersedia atau izin ditolak. Pilih foto atau gunakan mode manual.";
    }
  }
}
async function analyze4(file) {
  let cv = document.createElement("canvas"),
    img,
    token = ++seq4;
  result4 = null;
  $("applyrow4").hidden = true;
  $("scan4").textContent = "Memeriksa foto di perangkat…";
  try {
    if (file) {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 10485760)
        throw Error("Gunakan JPG, PNG atau WebP hingga 10 MB.");
      img = await createImageBitmap(file);
      if (token !== seq4) return;
    } else if (!camera4 || !$("cam4").videoWidth)
      throw Error("Tunggu hingga kamera siap.");
    const src = img || $("cam4"),
      w = img ? img.width : src.videoWidth,
      h = img ? img.height : src.videoHeight,
      r = Math.min(1, 900 / Math.max(w, h));
    if (!w || !h || Math.min(w, h) < 130)
      throw Error("Pilih potret yang lebih besar dan jelas.");
    cv.width = Math.round(w * r);
    cv.height = Math.round(h * r);
    cv.getContext("2d", { willReadFrequently: true }).drawImage(
      src,
      0,
      0,
      cv.width,
      cv.height,
    );
    stop4();
    token = seq4;
    $("snaprow4").hidden = true;
    $("scan4").textContent = "Mendeteksi wajah dan mengukur proporsi…";
    await new Promise((r) => setTimeout(r, 45));
    if (token !== seq4) return;
    let dims = await scanFace(cv);
    if (token !== seq4) return;
    result4 = dims;
    $("scan4").textContent =
      "68 titik terdeteksi. Terapkan 11 pengaturan rahang, dagu, panjang wajah, mata, alis, hidung, dan bibir.";
    $("applyrow4").hidden = false;
  } catch (e) {
    if (token === seq4) {
      stop4();
      $("snaprow4").hidden = true;
      $("scan4").textContent =
        e.name === "Error"
          ? e.message
          : "Foto tidak dapat dibaca. Coba gambar lain.";
    }
  } finally {
    cv.width = cv.height = 0;
    if (img) img.close();
  }
}
area.addEventListener("input", (e) => {
  let el = e.target,
    k = el.dataset.dim4;
  if (k) {
    draft4[k] = +el.value;
    el.style.setProperty("--val", el.value + "%");
    el.nextElementSibling.textContent = el.value;
    cancelAnimationFrame(queue4);
    queue4 = requestAnimationFrame(paint4);
  }
  if (el.id === "name4") name4 = el.value;
});
area.addEventListener("change", (e) => {
  if (e.target.id === "upload4") {
    let file = e.target.files[0];
    e.target.value = "";
    if (file) analyze4(file);
  }
});
area.addEventListener("click", (e) => {
  let btn = e.target.closest("button");
  if (!btn || !starting4) return;
  let {
    step4: step,
    zoom4: zoom,
    do4: cmd,
    pick4: pick,
    pane4: pane,
    val4: index,
  } = btn.dataset;
  if (step !== undefined) {
    if (result4) {
      $("err4").textContent = "Terapkan atau abaikan hasil AI terlebih dahulu.";
      return;
    }
    return visit4(+step);
  }
  if (zoom) return changeView4(zoom);
  if (pick) {
    draft4[pick] = +index;
    if (pick === "detail" && zoom4 !== "face") changeView4("face");
    for (let b of area.querySelectorAll('[data-pick4="' + pick + '"]'))
      b.setAttribute("aria-pressed", String(b === btn));
    const g = draft4.gender === 1 ? 1 : 0,
      names =
        pick === "cut"
          ? cutNames4(g)
          : pick === "lipTint"
            ? lipNames4(g)
            : pick4[pick];
    $("value4" + pick).textContent = names[+index];
    return paint4();
  }
  if (pane !== undefined) {
    pane4 = +pane;
    ai4 = false;
    stop4();
    form4();
    if (zoom4 !== "face") changeView4("face");
    return;
  }
  if (btn.dataset.gender4 !== undefined && step4 === 0) {
    const g = +btn.dataset.gender4;
    if (draft4.gender === g) return;
    selected6 = 0;
    let d = { ...fresh4(g), ...facesFor4(g)[0] };
    for (let k of [
      "body",
      "height",
      "shoulders",
      "stance",
      "gear",
      "weap",
      "aura",
    ])
      d[k] = draft4[k];
    draft4 = d;
    applied4 = false;
    form4();
    changeView4("face");
    return;
  }
  if (btn.dataset.preset6 !== undefined && step4 === 0) {
    const g = draft4.gender === 1 ? 1 : 0;
    selected6 = +btn.dataset.preset6;
    let d = { ...fresh4(g), ...facesFor4(g)[selected6] };
    for (let k of [
      "body",
      "height",
      "shoulders",
      "stance",
      "gear",
      "weap",
      "aura",
    ])
      d[k] = draft4[k];
    draft4 = d;
    ai4 = false;
    applied4 = false;
    form4();
    changeView4("face");
    return;
  }
  if (cmd === "zoomIn" || cmd === "zoomOut") {
    let can = $("studio3");
    can.dataset.frustum = Math.min(
      40,
      Math.max(19, +(can.dataset.frustum || 27) + (cmd === "zoomIn" ? -3 : 3)),
    );
    if (zoom4 !== "face") changeView4("face");
    else Worlds.run();
    return;
  }
  if (cmd === "manual" || cmd === "photo") {
    ai4 = cmd === "photo";
    form4();
    changeView4("face");
    return;
  }
  if (cmd === "left" || cmd === "right")
    return Worlds.rotate(cmd === "left" ? -0.53 : 0.53);
  if (cmd === "reset") {
    let orig = fresh4(draft4.gender === 1 ? 1 : 0);
    for (let b of area.querySelectorAll("[data-dim4],[data-pick4]")) {
      let k = b.dataset.dim4 || b.dataset.pick4;
      draft4[k] = orig[k];
    }
    form4();
    paint4();
    return;
  }
  if (cmd === "camera") return cameraOn4();
  if (cmd === "upload") {
    stop4();
    $("snaprow4").hidden = true;
    $("applyrow4").hidden = true;
    $("scan4").textContent = "Pilih satu potret dari perangkatmu.";
    $("upload4").click();
    return;
  }
  if (cmd === "snap") return analyze4();
  if (cmd === "stopcam" || cmd === "discard") return form4();
  if (cmd === "applyPhoto" && result4) {
    Object.assign(draft4, result4);
    applied4 = true;
    ai4 = false;
    pane4 = 0;
    form4();
    changeView4("face");
    return;
  }
  if (cmd === "prev") {
    if (step4) return visit4(step4 - 1);
    return backReport5();
  }
  if (cmd === "next") {
    if (step4 === 3) return create4();
    if (result4) {
      $("err4").textContent = "Terapkan atau abaikan hasil AI terlebih dahulu.";
      return;
    }
    visit4(step4 + 1);
  }
});
area.addEventListener("input", remember9);
area.addEventListener("click", remember9);
window.addEventListener("pagehide", remember9);
window.addEventListener("pagehide", stop4);
document.addEventListener("visibilitychange", () => {
  if (
    document.hidden &&
    starting4 &&
    ai4 &&
    $("snaprow4") &&
    !$("snaprow4").hidden
  )
    form4();
});
function view3() {
  let z = impact(),
    l = getLook();
  Worlds.clear();
  Worlds.attach($("avpreview"), l);
  Worlds.attach($("world3"), l, z.stage, s.a?.id, z.context);
}
function main3() {
  let g = s.g,
    z = impact(),
    guide = guide7(),
    e = z.stage,
    r = e < 5 && e === g && e !== 6,
    fg = g < 5 && r;
  let what =
    s.screen === "home" || s.screen === "startTask5"
      ? "Mulai quest"
      : e === 6 || e === 5
        ? "Lihat hasil"
        : "Lanjutkan quest";
  return (
    '<div class="qpanel qhero terrain' +
    e +
    '"><div class="qheroart"><canvas id="world3" aria-label="' +
    z.places[e] +
    ' · adegan 3D"></canvas></div><div class="qherotext"><div class="qflex qkicker"><span class="qey">Main quest</span>' +
    (e < 5
      ? "Gerbang 0" + (e + 1) + " / 05"
      : e === 5
        ? "Kesepakatan"
        : "Evaluasi") +
    "</div><h2>" +
    esc(guide.t) +
    "</h2><p>" +
    esc(guide.steps[0]) +
    '</p><div class="qloot"><span>' +
    ic("xp") +
    (fg ? "+" + reward[e] + " poin" : xp[g] + " poin usaha") +
    "</span><span>" +
    ic("time") +
    "± " +
    (main[e]?.[2] || 5) +
    ' menit</span></div><div class="qcta">' +
    bt("main", what + ic("arrow"), "cta") +
    bt("guide7", "Panduan", "plain") +
    bt("plan", ic("time") + "Rencanakan", "plain") +
    '</div></div><span class="scene3">' +
    esc(z.places[e]) +
    "</span></div>"
  );
}

// RINTIS | State comes from owner reports. No orders are created by completing a task.

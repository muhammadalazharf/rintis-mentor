let netPromise;
async function scanFace(cv) {
  if (!netPromise)
    netPromise = (async () => {
      const api = window.faceapi,
        tf = api.tf;
      await tf.setBackend("cpu");
      await tf.ready();
      [api.nets.tinyFaceDetector, api.nets.faceLandmark68Net].forEach(
        (net, k) => {
          const [spec, encoded] = modelPacks[k],
            u = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
          net.loadFromWeightMap(tf.io.decodeWeights(u.buffer, spec));
        },
      );
    })();
  try {
    await netPromise;
  } catch (e) {
    netPromise = null;
    throw Error(
      "Model lokal gagal dimuat. Coba buka ulang berkas di Chrome atau gunakan editor manual.",
    );
  }
  let ds = await faceapi
    .detectAllFaces(
      cv,
      new faceapi.TinyFaceDetectorOptions({
        inputSize: 416,
        scoreThreshold: 0.45,
      }),
    )
    .withFaceLandmarks();
  if (ds.length > 1)
    throw Error(
      "Ada lebih dari satu wajah. Gunakan foto diri sendiri tanpa orang lain.",
    );
  if (!ds.length)
    throw Error(
      "Wajah belum terdeteksi. Gunakan cahaya dari depan dan dekatkan wajah ke kamera.",
    );
  let pts = ds[0].landmarks.positions;
  const dist = (a, b) => Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y),
    width = dist(0, 16),
    mid = dist(36, 45),
    h = dist(27, 8);
  if (width < 100 || mid < 48 || !Number.isFinite(h) || h < 45)
    throw Error("Wajah terlalu kecil. Gunakan potret dari jarak dekat.");
  if (
    Math.abs(pts[36].y - pts[45].y) > 0.19 * mid ||
    Math.abs(dist(30, 0) - dist(30, 16)) > 0.21 * width
  )
    throw Error("Hadapkan wajah lurus ke kamera dan sejajarkan kedua mata.");
  const pct = (v, a, b) =>
    Math.round(Math.max(0, Math.min(100, ((v - a) * 100) / (b - a))));
  const dims = {
    jaw: pct(dist(4, 12) / width, 0.64, 0.91),
    chin: pct(dist(6, 10) / width, 0.33, 0.56),
    length: pct(h / width, 0.6, 0.89),
    eyes: pct((dist(36, 39) + dist(42, 45)) / (2 * width), 0.15, 0.248),
    gap: pct(dist(39, 42) / width, 0.154, 0.31),
    brow: pct((dist(19, 37) + dist(24, 44)) / (2 * width), 0.067, 0.167),
    arch: pct(
      (pts[17].y + pts[26].y - pts[19].y - pts[24].y) / (2 * width),
      0.005,
      0.092,
    ),
    nose: pct(dist(31, 35) / width, 0.152, 0.285),
    bridge: pct(dist(27, 33) / h, 0.335, 0.55),
    mouth: pct(dist(48, 54) / width, 0.266, 0.458),
    lip: pct((dist(51, 62) + dist(57, 66)) / width, 0.044, 0.123),
  };
  if (!Object.values(dims).every(Number.isFinite))
    throw Error("Proporsi tidak terbaca. Coba foto lain.");
  return dims;
}

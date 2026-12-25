function initWorlds5() {
  const T = THREE,
    PI = Math.PI,
    TAU = PI * 2;
  const ink = 0x0e0b19,
    leather = 0x161122,
    black = 0x080612,
    steel = 0x8ea6cc,
    ivory = 0xe8f4ff,
    gold = 0xcfa468,
    white = 0xf6f3ff;
  // 0: Monarch Ungu, 1: Es Biru, 2: Blood Moon, 3: Zamrud
  const gems = [0x9d6bff, 0x5ce1ff, 0xf04e6e, 0x4af8ab],
    gemsSub = [0x72c8ff, 0x8b5cf6, 0xff7e47, 0x72f0ff],
    coatBase = [
      0x120e1f, 0x180c19, 0x0e172a, 0x0c191b, 0x141124, 0x181220, 0x120c24,
    ],
    coatLine = [
      0x34196b, 0x78193a, 0x1d4a8a, 0x146356, 0x2c2058, 0x583222, 0x441b8a,
    ],
    coatTrim = [
      0x685a8f, 0xcfa166, 0x8fb8de, 0x78b0aa, 0x8692b8, 0xdcb46c, 0xc4a7ff,
    ],
    skin = [
      0xffd8ba, 0xefbc98, 0xe6a478, 0xc7835a, 0x9b6042, 0x78402c, 0x552f25,
      0x3c211e,
    ],
    hair = [
      0xd0efff, 0x19152b, 0x693c28, 0xd98842, 0xd5baf4, 0x325da4, 0xe5bd70,
      0x883a5b,
    ];
  let mat = new Map(),
    runeTexCache = new Map(),
    wispTexCache = new Map(),
    R = null,
    failed = false,
    views = [],
    request = 0,
    elapsed = 0,
    last = 0;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const cl01 = (x) => Math.min(1, Math.max(0, x));
  const lerpNum = (a, b, t) => a + (b - a) * t;
  function group(parent, x = 0, y = 0, z = 0) {
    let g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  // mType: 0 = smooth cloth/skin, 1 = emissive basic, 2 = satin leather/armor, 3 = polished blade
  function material(c, mType = 0) {
    let t = mType === true ? 1 : mType === false ? 0 : mType;
    let k = c + "_" + t;
    if (!mat.has(k)) {
      let m =
        t === 1
          ? new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })
          : new T.MeshStandardMaterial({
              color: c,
              roughness: t === 3 ? 0.18 : t === 2 ? 0.34 : 0.68,
              metalness: t === 3 ? 0.78 : t === 2 ? 0.42 : 0.05,
              flatShading: false,
              side: T.DoubleSide,
            });
      m.userData.mType = t;
      mat.set(k, m);
    }
    return mat.get(k);
  }
  function obj(p, g, c, x, y, z, mType = 0) {
    let m = new T.Mesh(g, material(c, mType));
    p.add(m);
    m.position.set(x, y, z);
    return m;
  }
  function box(p, c, x, y, z, w, h, d, mType = 0) {
    return obj(p, new T.BoxGeometry(w, h, d), c, x, y, z, mType);
  }
  function cyl(p, c, x, y, z, r, b, h, n = 14, mType = 0) {
    return obj(p, new T.CylinderGeometry(r, b, h, n), c, x, y, z, mType);
  }
  function rock(p, c, x, y, z, w, h, d, t = 0, mType = 0) {
    let o = obj(p, new T.DodecahedronGeometry(1, t), c, x, y, z, mType);
    o.scale.set(w, h, d);
    return o;
  }
  function shard(p, c, x, y, z, w, h, d, mType = 0) {
    let m = obj(p, new T.OctahedronGeometry(1), c, x, y, z, mType);
    m.scale.set(w, h, d);
    return m;
  }
  function tor(p, c, x, y, z, r, t, n = 36, mType = 0) {
    return obj(p, new T.TorusGeometry(r, t, 6, n), c, x, y, z, mType);
  }
  function ray(p, c, a, b, r, mType = 0, s = r, n = 10) {
    let u = V(...a),
      v = V(...b),
      d = v.clone().sub(u),
      len = Math.max(0.001, d.length()),
      m = cyl(
        p,
        c,
        ...u.clone().lerp(v, 0.5).toArray(),
        s,
        r,
        len,
        n,
        mType,
      );
    m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    return m;
  }
  function geo(p, c, vs, mType = 0) {
    let g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vs.flat(), 3));
    g.computeVertexNormals();
    return obj(p, g, c, 0, 0, 0, mType);
  }
  function panel(p, c, vs, mType = 0) {
    let tri = [];
    for (let i = 2; i < vs.length; i++) tri.push(vs[0], vs[i - 1], vs[i]);
    return geo(p, c, tri, mType);
  }
  // Smooth indexed loft supporting full rings or open sculpted arcs (coat panels & collar)
  function smoothLoft(p, c, rows, segs = 20, mType = 0, a0 = 0, a1 = TAU) {
    const pos = [],
      inds = [],
      closed = Math.abs(a1 - a0 - TAU) < 0.01;
    rows.forEach((row, r) => {
      let [y, w, d, z = 0, x = 0, gap] = row;
      let startA = gap !== undefined ? gap : a0,
        endA = gap !== undefined ? TAU - gap : a1;
      for (let i = 0; i <= segs; i++) {
        let a = startA + ((endA - startA) * i) / segs;
        pos.push(x + Math.sin(a) * w, y, z + Math.cos(a) * d);
        if (r > 0 && i > 0) {
          let k = r * (segs + 1) + i,
            prev = k - segs - 1;
          inds.push(prev - 1, prev, k, prev - 1, k, k - 1);
        }
      }
    });
    let g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setIndex(inds);
    g.computeVertexNormals();
    let m = obj(p, g, c, 0, 0, 0, mType);
    if (closed) m.userData.closed = true;
    return m;
  }
  // Smooth curved tube lofted through control points with interpolated radius (limbs, grips, straps)
  function smoothTube(p, c, pts, r0, r1, segs = 14, mType = 0, sx = 1, sz = 1) {
    const pos = [],
      inds = [],
      curve = new T.CatmullRomCurve3(pts.map((pt) => V(...pt))),
      steps = Math.max(6, pts.length * 4),
      path = curve.getPoints(steps),
      ref = V(0, 0, 1);
    for (let i = 0; i <= steps; i++) {
      let t = i / steps,
        pt = path[i],
        dir = path[Math.min(steps, i + 1)]
          .clone()
          .sub(path[Math.max(0, i - 1)])
          .normalize();
      let u = dir.clone().cross(Math.abs(dir.dot(ref)) > 0.92 ? V(1, 0, 0) : ref);
      if (u.length() < 0.001) u.set(1, 0, 0);
      u.normalize();
      let v = dir.clone().cross(u).normalize(),
        r = Array.isArray(r0)
          ? r0[Math.min(r0.length - 1, Math.round(t * (r0.length - 1)))]
          : lerpNum(r0, r1, t);
      for (let j = 0; j <= segs; j++) {
        let a = (TAU * j) / segs,
          q = pt
            .clone()
            .addScaledVector(u, Math.cos(a) * r * sx)
            .addScaledVector(v, Math.sin(a) * r * sz);
        pos.push(q.x, q.y, q.z);
        if (i > 0 && j > 0) {
          let k = i * (segs + 1) + j,
            prev = k - segs - 1;
          inds.push(prev - 1, prev, k, prev - 1, k, k - 1);
        }
      }
    }
    let g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setIndex(inds);
    g.computeVertexNormals();
    return obj(p, g, c, 0, 0, 0, mType);
  }
  function shape(p, c, rows, n = 12, mType = 0) {
    return smoothLoft(p, c, rows, n, mType, 0, TAU);
  }
  // Curved thin double-sided ribbon strip (lapels, coat hems, lightning bolts)
  function ribbon(p, c, rows, mType = 0) {
    const pos = [],
      inds = [];
    rows.forEach((row, r) => {
      let n = row.length;
      row.forEach((pt, i) => {
        pos.push(pt[0], pt[1], pt[2]);
        if (r > 0 && i > 0) {
          let k = r * n + i,
            prev = k - n;
          inds.push(prev - 1, prev, k, prev - 1, k, k - 1);
        }
      });
    });
    let g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setIndex(inds);
    g.computeVertexNormals();
    return obj(p, g, c, 0, 0, 0, mType);
  }
  function transformNormals(normArr, invElements) {
    const e = invElements;
    for (let i = 0; i < normArr.length; i += 3) {
      let nx = normArr[i],
        ny = normArr[i + 1],
        nz = normArr[i + 2];
      let tx = e[0] * nx + e[1] * ny + e[2] * nz,
        ty = e[4] * nx + e[5] * ny + e[6] * nz,
        tz = e[8] * nx + e[9] * ny + e[10] * nz;
      let len = Math.hypot(tx, ty, tz) || 1;
      normArr[i] = tx / len;
      normArr[i + 1] = ty / len;
      normArr[i + 2] = tz / len;
    }
  }
  // 4-bucket smooth merge preserving precomputed smooth normals via inverse-transpose
  function merge(g) {
    g.updateWorldMatrix(true, true);
    let inv = g.matrixWorld.clone().invert(),
      parts = [[], [], [], []],
      norms = [[], [], [], []],
      cols = [[], [], [], []];
    for (let m of [...g.children]) {
      if (!m.isMesh || m.material.transparent || m.material.isShaderMaterial)
        continue;
      if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
      let a = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry,
        matLocal = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld),
        invLocal = matLocal.clone().invert(),
        t = m.material.userData?.mType ?? (m.material.isMeshBasicMaterial ? 1 : 0);
      a.applyMatrix4(matLocal);
      let pa = a.attributes.position.array,
        na = a.attributes.normal
          ? new Float32Array(a.attributes.normal.array)
          : new Float32Array(pa.length);
      if (a.attributes.normal) transformNormals(na, invLocal.elements);
      else for (let j = 2; j < na.length; j += 3) na[j] = 1;
      let c = m.material.color;
      for (let j = 0; j < pa.length; j++) {
        parts[t].push(pa[j]);
        norms[t].push(na[j]);
      }
      for (let j = 0; j < a.attributes.position.count; j++)
        cols[t].push(c.r, c.g, c.b);
      m.geometry.dispose();
      if (a !== m.geometry) a.dispose();
      g.remove(m);
    }
    parts.forEach((vs, t) => {
      if (!vs.length) return;
      let bGeo = new T.BufferGeometry();
      bGeo.setAttribute("position", new T.Float32BufferAttribute(vs, 3));
      bGeo.setAttribute("normal", new T.Float32BufferAttribute(norms[t], 3));
      bGeo.setAttribute("color", new T.Float32BufferAttribute(cols[t], 3));
      let k = "merged_s_" + t;
      if (!mat.has(k))
        mat.set(
          k,
          t === 1
            ? new T.MeshBasicMaterial({
                vertexColors: true,
                side: T.DoubleSide,
              })
            : new T.MeshStandardMaterial({
                vertexColors: true,
                side: T.DoubleSide,
                roughness: t === 3 ? 0.18 : t === 2 ? 0.34 : 0.68,
                metalness: t === 3 ? 0.78 : t === 2 ? 0.42 : 0.05,
                flatShading: false,
              }),
        );
      g.add(new T.Mesh(bGeo, mat.get(k)));
    });
  }
  function glow(p, c, x, y, z, size, opacity = 0.55, stretch = 1) {
    let m = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color: c,
        transparent: true,
        blending: T.AdditiveBlending,
        opacity,
        depthWrite: false,
      }),
    );
    m.position.set(x, y, z);
    m.scale.set(size, size * stretch, 1);
    p.add(m);
    return m;
  }
  let cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  let ctx = cv.getContext("2d"),
    glowpaint = ctx.createRadialGradient(64, 64, 1, 64, 64, 64);
  [1, 0.62, 0.24, 0.06, 0].forEach((x, i) =>
    glowpaint.addColorStop(
      [0, 0.14, 0.36, 0.68, 1][i],
      "rgba(255,255,255," + x + ")",
    ),
  );
  ctx.fillStyle = glowpaint;
  ctx.fillRect(0, 0, 128, 128);
  const halo = new T.CanvasTexture(cv);

  // Cached procedural Monarch rune circle texture
  function runeTexture(hex) {
    if (runeTexCache.has(hex)) return runeTexCache.get(hex);
    let c = document.createElement("canvas");
    c.width = c.height = 512;
    let x = c.getContext("2d"),
      col = "#" + hex.toString(16).padStart(6, "0");
    x.translate(256, 256);
    x.strokeStyle = col;
    x.shadowColor = col;
    x.shadowBlur = 12;
    // Outer & inner concentric magic circles
    for (let [r, lw, dash] of [
      [234, 3.2, []],
      [212, 1.8, [18, 10]],
      [182, 2.4, []],
      [132, 1.5, [8, 8]],
    ]) {
      x.beginPath();
      x.setLineDash(dash);
      x.lineWidth = lw;
      x.globalAlpha = lw > 2 ? 0.92 : 0.65;
      x.arc(0, 0, r, 0, TAU);
      x.stroke();
    }
    x.setLineDash([]);
    // 8-point geometric star compass & rune diamonds
    x.globalAlpha = 0.78;
    for (let k = 0; k < 2; k++) {
      x.beginPath();
      for (let i = 0; i < 4; i++) {
        let a = (i * PI) / 2 + (k * PI) / 4;
        let px = Math.cos(a) * 182,
          py = Math.sin(a) * 182;
        if (i === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.closePath();
      x.lineWidth = 1.6;
      x.stroke();
    }
    // 24 radial rune ticks & diamond glyphs
    for (let i = 0; i < 24; i++) {
      let a = (i * TAU) / 24;
      x.save();
      x.rotate(a);
      x.fillStyle = col;
      x.globalAlpha = i % 3 === 0 ? 0.95 : 0.55;
      if (i % 3 === 0) {
        x.beginPath();
        x.moveTo(202, -5);
        x.lineTo(209, 0);
        x.lineTo(202, 5);
        x.lineTo(195, 0);
        x.closePath();
        x.fill();
      } else {
        x.fillRect(190, -1, 14, 2);
      }
      x.restore();
    }
    let tex = new T.CanvasTexture(c);
    runeTexCache.set(hex, tex);
    return tex;
  }

  // Cached vertical wispy shadow flame texture
  function wispTexture(hex) {
    if (wispTexCache.has(hex)) return wispTexCache.get(hex);
    let c = document.createElement("canvas");
    c.width = 64;
    c.height = 128;
    let x = c.getContext("2d"),
      col = "#" + hex.toString(16).padStart(6, "0"),
      g = x.createRadialGradient(32, 86, 2, 32, 64, 58);
    g.addColorStop(0, col);
    g.addColorStop(0.32, col + "cc");
    g.addColorStop(0.7, col + "33");
    g.addColorStop(1, col + "00");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 128);
    let tex = new T.CanvasTexture(c);
    wispTexCache.set(hex, tex);
    return tex;
  }

  // Build jagged 3D lightning ribbon mesh
  function makeBolt(parent, pts, cMain, width = 0.015) {
    let rows = [];
    for (let i = 0; i < pts.length; i++) {
      let [px, py, pz] = pts[i],
        t = i / Math.max(1, pts.length - 1),
        w = width * (0.45 + 0.9 * Math.sin(t * PI));
      rows.push([
        [px - w, py, pz],
        [px + w, py, pz],
      ]);
    }
    let m = ribbon(parent, cMain, rows, 1);
    m.material = new T.MeshBasicMaterial({
      color: cMain,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      depthWrite: false,
    });
    m.material.userData.unique = true;
    m.userData.boltPts = pts;
    return m;
  }

  function sculpt6(head, look, flesh, fur, gem, cloth, rim) {
    const rig = group(head),
      dark = 0x241621,
      skinC = new T.Color(flesh),
      hairC = new T.Color(fur),
      eyeBase = new T.Color(
        [0x784833, 0x327681, 0x648057, 0x70639c, 0x435376][look.eyeTint ?? 0],
      ),
      eyeC = eyeBase.clone().lerp(new T.Color(gem), 0.22),
      cut = look.cut;
    const n = (k) => ((look[k] ?? 50) - 50) / 50,
      cl = cl01,
      G = (x, s) => Math.exp((-x * x) / (s * s)),
      mul = (c, v) => c.clone().multiplyScalar(v),
      mix = (a, b, q) => a.clone().lerp(new T.Color(b), cl(q));
    let meshes = [[], [], []],
      inds = [[], [], []],
      colors = [[], [], []];
    function patch(k, U, W, cb) {
      let vert = meshes[k],
        start = vert.length / 3;
      for (let j = 0; j <= W; j++)
        for (let i = 0; i <= U; i++) {
          let [x, y, z, c] = cb(i / U, j / W);
          vert.push(x, y, z);
          let rgb = typeof c === "number" ? new T.Color(c) : c;
          colors[k].push(rgb.r, rgb.g, rgb.b);
          if (i * j) {
            let a = start + j * (U + 1) + i;
            inds[k].push(a - U - 2, a - U - 1, a, a - U - 2, a, a - 1);
          }
        }
    }
    function ball(c, x, y, z, w, h, d, k = 0) {
      patch(k, 20, 14, (u, v) => [
        x + w * Math.sin(u * TAU) * Math.sin(v * PI),
        y - h * Math.cos(v * PI),
        z + d * Math.cos(u * TAU) * Math.sin(v * PI),
        c,
      ]);
    }
    const male = look.gender === 1,
      beard = male ? (look.beard ?? 0) : 0;
    const jaw = n("jaw"),
      chin = n("chin"),
      ey = (male ? 0.08 : 0.079) + 0.015 * n("gap"),
      es = 1 + 0.19 * n("eyes"),
      nw = (male ? 0.022 : 0.019) + 0.005 * n("nose"),
      ny = -0.068 - 0.016 * n("bridge"),
      my = -0.126 - 0.006 * n("bridge"),
      mw = (male ? 0.06 : 0.058) + 0.016 * n("mouth"),
      lip = (male ? 0.0085 : 0.0122) + (male ? 0.0034 : 0.005) * n("lip");
    const rows = male
      ? [
          [-0.233, 0.011, 0.02, 0.128],
          [-0.22, 0.058 + 0.014 * chin, 0.066, 0.115],
          [-0.195, 0.102 + 0.018 * chin, 0.108, 0.078],
          [-0.153, 0.15 + 0.021 * jaw, 0.158, 0.028],
          [-0.11, 0.168 + 0.02 * jaw, 0.185, 0.01],
          [-0.05, 0.191 + 0.008 * jaw, 0.21, -0.003],
          [0.003, 0.201, 0.216, -0.005],
          [0.07, 0.203, 0.219, -0.008],
          [0.132, 0.2, 0.215, -0.012],
          [0.19, 0.187, 0.201, -0.014],
          [0.24, 0.15, 0.165, -0.012],
          [0.283, 0.085, 0.09, -0.02],
          [0.296, 0.001, 0.002, -0.02],
        ]
      : [
          [-0.231, 0.006, 0.015, 0.128],
          [-0.22, 0.043 + 0.013 * chin, 0.053, 0.115],
          [-0.195, 0.086 + 0.017 * chin, 0.098, 0.079],
          [-0.153, 0.137 + 0.021 * jaw, 0.15, 0.025],
          [-0.11, 0.16 + 0.02 * jaw, 0.18, 0.008],
          [-0.05, 0.187 + 0.008 * jaw, 0.207, -0.004],
          [0.003, 0.198, 0.213, -0.006],
          [0.07, 0.196, 0.216, -0.009],
          [0.132, 0.195, 0.214, -0.013],
          [0.19, 0.184, 0.201, -0.014],
          [0.24, 0.147, 0.164, -0.012],
          [0.283, 0.083, 0.088, -0.02],
          [0.296, 0.001, 0.002, -0.02],
        ];
    const yMin = rows[0][0],
      ySpan = rows[rows.length - 1][0] - yMin - 0.000001;
    function ring(y) {
      let j = Math.max(
          1,
          rows.findIndex((r) => r[0] >= y),
        ),
        a = rows[j - 1],
        b = rows[j],
        t = cl((y - a[0]) / (b[0] - a[0]));
      let tang = (i, k) => {
        let l = rows[Math.max(0, i - 1)],
          r = rows[Math.min(rows.length - 1, i + 1)];
        return ((r[k] - l[k]) / (r[0] - l[0])) * (b[0] - a[0]);
      };
      return [1, 2, 3].map(
        (k) =>
          a[k] +
          (b[k] - a[k]) * t * t * (3 - 2 * t) +
          t * (1 - t) * ((1 - t) * tang(j - 1, k) - t * tang(j, k)),
      );
    }
    function relief(x, y) {
      const ax = Math.abs(x);
      let bVol = 0;
      if (male && beard >= 2) {
        bVol =
          (beard === 3 ? 0.0075 : 0.0045) *
            G(y - (my - 0.06), 0.048) *
            G(ax, beard === 3 ? 0.125 : 0.056) +
          0.004 * G(y - (my + 0.022), 0.011) * G(ax, mw * 0.98);
      }
      return (
        (male ? 0.014 : 0.017) * G(x, 0.083) * G(y - my, 0.05) +
        (male ? 0.011 : 0.012) * G(ax - 0.113, 0.05) * G(y + 0.036, 0.041) -
        0.015 * G(ax - ey, 0.054) * G(y - 0.022, 0.029) +
        (male ? 0.016 : 0.009) * G(ax - 0.079, 0.058) * G(y - 0.065, 0.029) +
        ((male ? 0.045 : 0.042) + 0.012 * n("depth")) *
          G(x, nw) *
          G(y + 0.02, 0.076) +
        ((male ? 0.03 : 0.028) + 0.007 * n("depth")) *
          G(x, nw * 1.28) *
          G(y - ny, 0.021) +
        0.017 * G(ax - 1.25 * nw, 0.014) * G(y - ny + 0.005, 0.014) +
        (male ? 0.015 : 0.009) * G(x, 0.044) * G(y + 0.19, 0.024) +
        bVol
      );
    }
    function zf(x, y) {
      let [w, d, z] = ring(y);
      return (
        z +
        d * Math.pow(Math.max(0.001, 1 - (x / w) ** 2), 0.435) +
        relief(x, y)
      );
    }
    const beardC = mix(hairC, 0x161218, 0.28);
    patch(0, 152, 124, (u, v) => {
      let a = (u - 0.5) * TAU,
        y = yMin + v * ySpan,
        [w, d, z] = ring(y),
        x = w * Math.sin(a),
        ax = Math.abs(x),
        co = Math.cos(a);
      z += co < 0 ? d * co : d * Math.pow(co, 0.87) + relief(x, y) * cl(co * 3);
      let blush = G(ax - 0.113, 0.061) * G(y + 0.039, 0.042),
        socket = G(ax - ey, 0.064) * G(y - 0.043, 0.029),
        edge = G(y - 0.168, 0.057);
      // Softer manhwa shading contrast around sockets & temples
      let c = mul(
        skinC,
        1.01 - 0.21 * socket - 0.11 * edge - 0.12 * G(y + 0.223, 0.027),
      );
      c = mix(
        c,
        0xbd5155,
        (male ? 0.045 : 0.16) * blush +
          (male ? 0.05 : 0.11) * G(x, 0.044) * G(y - ny, 0.023),
      );
      c = mix(
        c,
        0x5a283c,
        0.13 * socket +
          0.31 * G(ax - nw * 0.85, 0.009) * G(y - ny + 0.009, 0.004),
      );
      if (male && beard > 0 && co > 0.08) {
        let lipGap = 1 - G(y - my, 0.014) * G(ax, mw * 0.94);
        let stache = G(y - (my + 0.023), 0.011) * G(ax, mw * 1.08);
        let goatee = G(y - (my - 0.056), 0.044) * G(ax, mw * 0.78);
        let jawMask =
          y < -0.068 && y > -0.236
            ? cl(((-0.068 - y) / 0.052) * (co > 0.16 ? 1 : 0))
            : 0;
        let cheekBurn =
          ax > 0.12 && y < 0.025 && y > -0.19 && co > 0.12 && co < 0.85 ? 1 : 0;
        let grain =
          0.84 + 0.16 * Math.sin(790 * x + 231 * y) * Math.cos(610 * y - 190 * x);
        let mask = 0;
        if (beard === 1)
          mask =
            0.36 *
            Math.max(stache * 0.95, goatee * 0.95, jawMask * 0.82) *
            lipGap *
            grain;
        else if (beard === 2)
          mask = 0.88 * Math.max(stache * 1.2, goatee * 1.18) * lipGap;
        else if (beard === 3)
          mask =
            0.9 *
            Math.max(stache * 1.2, goatee * 1.2, jawMask * 1.08, cheekBurn * 0.9) *
            lipGap;
        if (mask > 0.01) c = mix(c, beardC, cl(mask));
      }
      if (
        look.detail === 1 &&
        blush > 0.4 &&
        Math.sin(683 * x + 183 * y) * Math.sin(535 * y - 233 * x) > 0.88
      )
        c.multiplyScalar(0.6);
      return [x, y, z, c];
    });
    const strip = (side, count, fun, k = 0) =>
      patch(k, count, 5, (u, v) => {
        let [x, y, z, c] = fun(side < 0 ? 1 - u : u, v);
        return [x * side, y, zf(x, y) + z, c];
      });
    for (let j of [-1, 1]) {
      ball(
        mul(skinC, 0.94),
        (male ? 0.196 : 0.192) * j,
        -0.024,
        -0.021,
        0.036,
        0.062,
        0.029,
      );
      ball(
        mul(skinC, 0.56),
        (male ? 0.21 : 0.206) * j,
        -0.018,
        0.002,
        0.016,
        0.034,
        0.008,
      );
      if (!male) {
        ball(0xcfa166, j * 0.204, -0.078, 0.003, 0.0085, 0.0095, 0.0085);
        ball(gem, j * 0.204, -0.1, 0.006, 0.0055, 0.015, 0.0055, 1);
      }
      if (look.detail === 2 && j === 1)
        strip(j, 10, (u, v) => [
          0.148 - 0.035 * u + 0.003 * v,
          -0.008 - 0.071 * u,
          0.002,
          0xb46358,
        ]);
      if (look.detail === 3)
        strip(
          j,
          20,
          (u, v) => [
            0.117 + 0.049 * u,
            -0.054 + 0.02 * Math.abs(u - 0.45) + 0.005 * v,
            0.003,
            gem,
          ],
          1,
        );
      let w = 0.046 * es,
        eh = (male ? 0.0132 : 0.0162) * es,
        irisR = (male ? 0.0162 : 0.0185) * es;
      function eye(u, v) {
        let t = u * 2 - 1,
          x = ey + w * t,
          curve = Math.pow(Math.max(0.0001, 1 - t * t), 0.69),
          y = 0.015 + (male ? 0.0035 : 0.006) * t + eh * curve * (v * 1.85 - 0.8),
          z = 0.005 + 0.016 * curve * (1 - 0.2 * (v - 0.55) ** 2);
        return [x, y, z];
      }
      patch(1, 70, 27, (u, v) => {
        let [x, y, z] = eye(u, v),
          dx = (x - ey + 0.002) / irisR,
          dy = (y - 0.019) / irisR,
          r = Math.hypot(dx, dy);
        let c = mul(
          new T.Color(0xfff7f2),
          0.96 - 0.42 * Math.pow(v, 4) - 0.16 * Math.abs(2 * u - 1) ** 5,
        );
        if (r < 1) {
          let glowArc = cl(-dy * 1.15) * cl(1 - Math.abs(r - 0.64) * 3.5);
          c = mul(
            eyeC,
            (1.18 - 0.62 * dy) *
              (0.92 + 0.08 * Math.cos(39 * Math.atan2(dy, dx))),
          );
          if (glowArc > 0.01) c = mix(c, gem, glowArc * 0.62);
          if (r > 0.82) c.multiplyScalar(0.18);
          if (r < 0.41) c = new T.Color(0x0f0b18);
          if (v > 0.76) c.multiplyScalar(0.48);
        }
        // Dual sharp manhwa catchlights
        if (
          Math.hypot(dx + j * 0.3, dy - 0.36) < 0.18 ||
          Math.hypot(dx - j * 0.28, dy + 0.38) < 0.09
        )
          c = new T.Color(0xffffff);
        return [x * j, y, zf(x, y) + z, c];
      });
      for (let upper of [0, 1]) {
        strip(j, 48, (u, v) => {
          let [x, y, z] = eye(u, upper),
            k = upper ? 1 : -1;
          return [
            x,
            y + k * v * (upper ? 0.014 : 0.009),
            z * (1 - v) ** 2 + 0.00045,
            mul(skinC, upper ? 0.56 + 0.38 * v : 1.1 - 0.1 * v),
          ];
        });
        strip(j, 52, (u, v) => {
          let [x, y, z] = eye(u, upper);
          return [
            x,
            y +
              (upper ? 1 : -1) *
                (v - 0.24) *
                (male
                  ? upper
                    ? 0.002 + 0.002 * u
                    : 0.0009
                  : upper
                    ? 0.0024 + 0.0042 * u
                    : 0.0016),
            z + 0.0021,
            dark,
          ];
        });
      }
      if (!male)
        strip(j, 18, (u, v) => {
          let x = ey + w + u * 0.013,
            y = 0.021 + 0.009 * u + v * 0.006 * (1 - u);
          return [x, y, 0.006, dark];
        });
      strip(j, 42, (u, v) => {
        let x = (male ? 0.029 : 0.031) + (male ? 0.124 : 0.119) * u,
          y =
            (male ? 0.056 : 0.067) +
            (male ? 0.014 : 0.015) * n("brow") +
            (male
              ? (0.005 + 0.008 * n("arch")) * Math.sin(PI * u * 0.85)
              : (0.015 + 0.01 * n("arch")) * Math.sin(PI * u * 0.91)) +
            (male ? 0.003 : 0.002) * u +
            (v - 0.55) *
              (male
                ? 0.012 + 0.0045 * n("browWidth")
                : 0.008 + 0.003 * n("browWidth")) *
              (1 - u ** (male ? 4 : 3));
        return [
          x,
          y,
          0.0026,
          mix(new T.Color(dark), fur, male ? 0.45 : 0.19),
        ];
      });
      strip(j, 12, (u, v) => [
        nw * (0.47 + u * 0.87),
        ny - 0.009 + 0.002 * Math.sin(PI * u) + 0.0025 * v,
        0.0015,
        0x572b29,
      ]);
    }
    let lipC = male
      ? mix(
          skinC,
          [0x8b564e, 0x9c6758, 0x7c534d, 0x613b36][look.lipTint || 0],
          0.35,
        )
      : new T.Color(
          [0xa54653, 0x923043, 0xa86964, 0x732137][look.lipTint || 0],
        );
    for (let upper of [0, 1])
      patch(0, 60, 9, (u, v) => {
        let t = 2 * u - 1,
          x = t * mw,
          arc = Math.max(0, 1 - t * t),
          y = my + 0.004 * t * t + 0.001 * Math.cos(2 * PI * t);
        let ht =
          lip *
          arc *
          (upper
            ? (male ? 0.56 : 0.69) + (male ? 0.2 : 0.37) * G(Math.abs(t) - 0.28, 0.23)
            : male
              ? 0.88
              : 1.05);
        y += v * ht * (upper ? 1 : -1);
        return [
          x,
          y,
          zf(x, y) +
            (male ? 0.001 : 0.0015) +
            (male ? 0.0055 : 0.009) * arc * (1 - v * 0.85 + 0.4 * Math.sin(PI * v)),
          mul(
            lipC,
            male
              ? upper
                ? 0.8 + v * 0.2
                : 0.92 + 0.14 * Math.sin(v * PI)
              : upper
                ? 0.48 + v * 0.37
                : 0.78 + 0.41 * Math.sin(v * PI),
          ),
        ];
      });
    strip(1, 52, (u, v) => [
      (u * 2 - 1) * mw,
      my +
        0.004 * (u * 2 - 1) ** 2 +
        0.001 * Math.cos(2 * PI * (u * 2 - 1)) +
        (v - 0.5) * 0.0022,
      (male ? 0.002 : 0.003) + (male ? 0.006 : 0.009) * (1 - (2 * u - 1) ** 2),
      male ? mix(skinC, 0x3f2422, 0.5) : 0x5c222b,
    ]);
    const hc = hairC;
    // Sharper tapered manhwa hair strands
    function lock(coords, w, seed, k = 9) {
      let spline = new T.CatmullRomCurve3(coords.map((a) => V(...a))),
        up = V(0, 0, 1);
      let path = spline.getPoints(22),
        axes = path.map((p, i) => {
          let dir = path[Math.min(22, i + 1)]
              .clone()
              .sub(path[Math.max(0, i - 1)])
              .normalize(),
            a = dir.clone().cross(up);
          if (a.length() < 0.001) a.set(1, 0, 0);
          a.normalize();
          return [a, a.clone().cross(dir).normalize()];
        });
      patch(2, k, 22, (u, v) => {
        let i = Math.round(v * 22),
          p = path[i],
          a = axes[i],
          t = TAU * u,
          f =
            w *
            (0.46 + 0.56 * Math.sin(PI * (0.14 + 0.8 * v))) *
            Math.pow(1 - v, 0.56);
        let q = p
          .clone()
          .addScaledVector(a[0], f * Math.cos(t))
          .addScaledVector(a[1], f * 0.48 * Math.sin(t));
        return [
          q.x,
          q.y,
          q.z,
          mul(
            hc,
            (0.84 +
              0.28 * Math.cos(seed * 43 + 19 * t) +
              0.09 * Math.sin(t * 49)) *
              (0.72 + 0.46 * Math.sin(PI * v)),
          ),
        ];
      });
    }
    if (male) {
      const hairLow = (aa) => {
        if (aa < 0.3) return 0.144 + 0.008 * Math.cos((aa / 0.3) * PI * 0.5);
        if (aa < 0.43) {
          let t = (aa - 0.3) / 0.13;
          return 0.144 * (1 - t) + 0.008 * t;
        }
        if (aa < 0.56) {
          let t = (aa - 0.43) / 0.13;
          return 0.008 + 0.064 * Math.sin(t * PI);
        }
        if (aa < 0.72) {
          let t = (aa - 0.56) / 0.16;
          return 0.008 * (1 - t) - 0.075 * t;
        }
        return -0.075;
      };
      const baseOff = cut === 1 ? 0.011 : cut === 0 ? 0.014 : 0.017;
      patch(2, 72, 24, (u, v) => {
        let a = (u - 0.5) * TAU,
          aa = Math.abs(a) / PI,
          y0 = hairLow(aa),
          y = y0 + v * (yMin + ySpan - y0),
          [w, d, z0] = ring(y),
          co = Math.cos(a),
          edge = v < 0.08 ? 0.45 + 0.55 * (v / 0.08) : 1,
          off = baseOff * edge * (1 - v * 0.88),
          hx = (w + off) * Math.sin(a),
          hz =
            z0 +
            (co < 0 ? (d + off) * co : (d + off) * Math.pow(co, 0.87)) +
            (co > 0 ? 0.004 * cl(co * 2) : 0),
          hy = y + baseOff * 0.85 * v * v,
          fade =
            cut === 0 || cut === 1
              ? aa > 0.32 && v < 0.32
                ? 0.76 + 0.24 * (v / 0.32)
                : 1
              : 1,
          tex = 0.88 + 0.12 * Math.cos(u * 138 + v * 12) * (0.65 + 0.35 * v);
        return [hx, hy, hz, mul(hc, fade * tex * (0.86 + 0.2 * v))];
      });
      if (cut === 0) {
        // Undercut with swept crown + 4 wispy Sung Jinwoo forehead bangs
        for (let i = -8; i <= 8; i++) {
          let f = i / 8,
            x = f * 0.15;
          lock(
            [
              [x * 0.86, 0.17, 0.214 - 0.032 * Math.abs(f)],
              [x * 1.01, 0.295 + 0.032 * (1 - f * f), 0.185 - 0.04 * Math.abs(f)],
              [x * 1.1, 0.345 + 0.022 * Math.cos(i * 1.6), 0.015],
              [x * 1.04, 0.272, -0.18],
              [x * 0.85, 0.105, -0.255],
            ],
            0.038 + 0.009 * Math.cos(i * 2.1),
            i + 11,
          );
        }
        for (let b = 0; b < 8; b++) {
          let f = b / 7,
            bx = -0.145 + f * 0.29,
            len = 0.058 + 0.03 * Math.sin(f * PI) + (b % 2 ? 0.012 : -0.008),
            sweep = (f < 0.45 ? -0.024 : 0.028) + (b - 3.5) * 0.004;
          lock(
            [
              [bx * 0.72, 0.29, 0.16],
              [bx + sweep * 0.35, 0.22, 0.218 - Math.abs(bx) * 0.14],
              [bx + sweep * 0.75, 0.155 - len * 0.45, 0.228 - Math.abs(bx) * 0.18],
              [bx + sweep, 0.125 - len, 0.216 - Math.abs(bx) * 0.22],
            ],
            0.016 - Math.abs(f - 0.5) * 0.004,
            b + 71,
          );
        }
      } else if (cut === 1) {
        for (let i = -7; i <= 7; i++) {
          let f = i / 7,
            x = f * 0.142;
          lock(
            [
              [x * 0.86, 0.166, 0.205 - 0.034 * Math.abs(f)],
              [x * 0.96, 0.268 + 0.022 * (1 - f * f), 0.12 - 0.03 * Math.abs(f)],
              [x * 0.94, 0.295, -0.06],
              [x * 0.84, 0.185, -0.21],
            ],
            0.029,
            i + 20,
          );
        }
      } else if (cut === 2) {
        for (let j of [-1, 1]) {
          for (let i = 0; i < 8; i++) {
            let f = i / 7;
            lock(
              [
                [j * 0.012, 0.324, 0.035],
                [j * (0.045 + 0.115 * f), 0.275 - 0.02 * f, 0.19 - 0.06 * f],
                [j * (0.095 + 0.115 * f), 0.15 - 0.018 * f, 0.22 - 0.09 * f],
                [
                  j * (0.142 + 0.072 * f),
                  0.07 + 0.018 * Math.sin(i * 1.4),
                  0.19 - 0.11 * f,
                ],
              ],
              0.035 + 0.006 * Math.cos(i * 1.8),
              i + 30 * j,
            );
          }
          for (let i = 0; i < 9; i++) {
            let f = i / 8,
              side = j * (0.172 + 0.044 * Math.sin(f * PI * 0.9));
            lock(
              [
                [j * 0.016, 0.314, -0.03],
                [side * 0.88, 0.25, -0.02 - 0.15 * f],
                [side, 0.125, -0.06 - 0.17 * f],
                [side * 0.86, -0.035 - 0.03 * f, -0.14 - 0.14 * f],
              ],
              0.035,
              i + 5,
            );
          }
        }
      } else if (cut === 3) {
        for (let i = 0; i < 12; i++) {
          let f = i / 11;
          lock(
            [
              [-0.142 + 0.03 * f, 0.225 + 0.075 * f, 0.165 + 0.045 * (1 - f)],
              [-0.01, 0.258 + 0.062 * (1 - f * 0.4), 0.222 - 0.07 * f],
              [0.142, 0.198 + 0.052 * (1 - f), 0.192 - 0.13 * f],
              [0.214, 0.11 + 0.025 * f, 0.06 - 0.21 * f],
            ],
            0.038,
            i + 7,
          );
        }
        for (let j of [-1, 1]) {
          for (let i = 0; i < 6; i++) {
            let f = i / 5;
            lock(
              [
                [j * 0.12, 0.26, -0.04 - 0.13 * f],
                [j * 0.204, 0.14, -0.07 - 0.15 * f],
                [j * 0.19, 0.015, -0.12 - 0.14 * f],
              ],
              0.028,
              i + 4,
            );
          }
        }
      } else {
        for (let i = -9; i <= 9; i++) {
          let f = i / 9,
            x = f * 0.185;
          lock(
            [
              [x * 0.78, 0.185, 0.212 - 0.06 * Math.abs(f)],
              [x * 0.94, 0.312, 0.085 - 0.05 * Math.abs(f)],
              [x * 1.12, 0.17, -0.14 - 0.04 * Math.cos(i * 1.9)],
              [x * 1.16, -0.09 - 0.05 * Math.cos(i * 2.3), -0.25],
              [x * 1.05, -0.34 - 0.08 * Math.sin(i * 2.7), -0.29],
            ],
            0.04 + 0.008 * Math.cos(i * 2),
            i + 15,
          );
        }
      }
      if (cut !== 4) {
        for (let i = -6; i <= 6; i++) {
          let x = i * 0.026;
          lock(
            [
              [x, 0.17, -0.18],
              [x * 1.02, 0.05, -0.24],
              [x * 0.9, -0.075, -0.215],
            ],
            0.03,
            i + 42,
          );
        }
      }
    } else {
      ball(hc, 0, 0.134, -0.065, 0.228, 0.212, 0.225, 2);
      for (let j of [-1, 1]) {
        for (let i = 0; i < 19; i++) {
          let f = i / 18,
            side = j * (0.205 + 0.027 * Math.sin(i * 1.7)),
            drop = cut === 4 ? 0.46 : cut === 1 ? 0.19 : cut === 2 ? 0.03 : 0.27;
          lock(
            [
              [j * 0.018, 0.312, -0.011],
              [side * 0.72, 0.247, 0.123 - 0.21 * f],
              [side, 0.101, 0.105 - 0.31 * f],
              [
                side * (cut === 2 ? 0.75 : 1.02),
                -0.019 - drop * (0.45 + f * 0.35),
                cut === 2 ? -0.216 : 0.052 - 0.32 * f,
              ],
              [
                side * (cut === 2 ? 0.18 : 1.2),
                cut === 2 ? 0.047 : -drop * (0.77 + 0.3 * Math.sin(i * 3.3)),
                cut === 2 ? -0.28 : -0.025 - 0.36 * f,
              ],
            ],
            0.034 + 0.011 * Math.cos(i * 2),
            i,
          );
        }
        for (let i = 0; i < 14; i++) {
          let f = i / 13,
            a = j * (0.195 + 0.023 * f);
          if (cut === 1 || cut === 3)
            lock(
              [
                [0.015, 0.29, 0.021],
                [a * 0.65, 0.272, 0.128],
                [a, 0.172, 0.071],
                [a * 1.03, 0.108 + f * 0.054, -0.146],
              ],
              0.045,
              i,
            );
          else
            lock(
              [
                [0.015 * j, 0.274, 0.153],
                [0.048 * j, 0.287 + 0.032 * f, 0.166 - 0.06 * f],
                [a * 0.68, 0.237 + 0.05 * f, 0.156 - 0.065 * f],
                [a, 0.124 + 0.069 * f, 0.074 - 0.06 * f],
                [a * 0.94, 0.031 + 0.109 * f, -0.107 - f * 0.074],
              ],
              0.038,
              i,
            );
        }
        for (let i = 0; i < 6; i++) {
          let f = i / 5,
            x = j * (0.159 + 0.043 * f);
          lock(
            [
              [0.03 * j, 0.275, 0.146],
              [j * 0.121, 0.231, 0.166],
              [x, 0.137, 0.149 - 0.036 * f],
              [x * 1.04, 0.044, 0.133 - 0.036 * f],
              [
                x * (0.94 + 0.085 * Math.sin(i * 2)),
                -0.068 - 0.098 * f + 0.045 * Math.sin(i * 4),
                0.115 - 0.046 * f,
              ],
            ],
            0.0035 + i * 0.002,
            i,
          );
        }
        if (cut === 2 || cut === 4)
          for (let i = 0; i < 9; i++) {
            let f = i / 8;
            lock(
              [
                [j * 0.019, 0.262, 0.143],
                [j * (0.065 + 0.04 * f), 0.212 + 0.039 * f, 0.209 - 0.036 * f],
                [j * (0.144 + 0.035 * f), 0.155 + 0.06 * f, 0.158 - 0.057 * f],
                [j * (0.178 + 0.044 * f), 0.026 + 0.086 * f, 0.123 - 0.056 * f],
                [j * (0.196 + 0.04 * f), -0.151 + 0.178 * f, 0.125 - 0.114 * f],
              ],
              0.004 + 0.002 * Math.sin(6 * f),
              i,
            );
          }
        if (cut === 0)
          for (let i = 0; i < 10; i++) {
            let f = i / 10;
            lock(
              [
                [0.037 * j, 0.304, 0.09],
                [j * 0.1 * f, 0.23, 0.196],
                [j * 0.18 * f, 0.142, 0.219 - 0.075 * f],
                [
                  j * (0.015 + 0.164 * f),
                  0.075 + 0.02 * Math.sin(i),
                  0.221 - 0.079 * f,
                ],
              ],
              0.025,
              i,
            );
          }
        if (cut === 3 && j === 1)
          for (let i = 0; i < 9; i++) {
            let f = i / 9;
            lock(
              [
                [-0.12, 0.274, 0.09],
                [-0.076, 0.23, 0.194],
                [0.065, 0.147 + 0.062 * f, 0.224],
                [0.19, 0.016 + 0.12 * f, 0.112],
              ],
              0.033,
              i,
            );
          }
      }
      if (cut === 2) {
        ball(hc, 0, 0.275, -0.205, 0.157, 0.137, 0.137, 2);
        for (let i = -7; i < 8; i++) {
          let x = i * 0.018;
          lock(
            [
              [x, 0.23, -0.213],
              [x * 1.18, 0.143, -0.32],
              [x, 0.003, -0.354],
              [x * 1.17, -0.251, -0.346],
              [x * 0.93, -0.582 + 0.091 * Math.sin(i), -0.52],
            ],
            0.045,
            i,
          );
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      let a = new T.BufferGeometry();
      a.setAttribute("position", new T.Float32BufferAttribute(meshes[i], 3));
      a.setAttribute("color", new T.Float32BufferAttribute(colors[i], 3));
      a.setIndex(inds[i]);
      a.computeVertexNormals();
      let matObj =
        i === 1
          ? new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
          : new T.MeshStandardMaterial({
              vertexColors: true,
              side: T.DoubleSide,
              metalness: i === 2 ? 0.22 : 0.02,
              roughness: i === 2 ? 0.36 : 0.72,
              flatShading: false,
            });
      matObj.userData.unique = true;
      let m = new T.Mesh(a, matObj);
      rig.add(m);
    }
  }

  // Sculpted gloved hand (palm + thumb + curled fingers) instead of box rock
  function buildHand(parent, x, y, z, side, gloveCol) {
    let h = group(parent, x, y, z);
    let palm = obj(h, new T.SphereGeometry(0.056, 12, 10), gloveCol, 0, -0.022, 0.01, 2);
    palm.scale.set(0.68, 1.05, 0.92);
    // Curled fingers
    for (let f = -1; f <= 1; f++) {
      smoothTube(
        h,
        gloveCol,
        [
          [side * -0.004, -0.052, 0.028 - f * 0.018],
          [side * 0.006, -0.095, 0.04 - f * 0.016],
          [side * -0.014, -0.118, 0.026 - f * 0.014],
        ],
        0.015,
        0.01,
        8,
        2,
      );
    }
    // Thumb
    smoothTube(
      h,
      gloveCol,
      [
        [side * -0.01, -0.025, 0.048],
        [side * -0.016, -0.058, 0.072],
        [side * -0.006, -0.082, 0.068],
      ],
      0.016,
      0.011,
      8,
      2,
    );
    return h;
  }

  // Curved Shadow Monarch Dagger (Sung Jinwoo style)
  function buildDagger(parent, scale, cMain, trimCol, reverse = false) {
    let w = group(parent, reverse ? -0.01 : 0.012, -0.055, 0.036);
    if (reverse) {
      w.rotation.x = 2.68;
      w.rotation.z = 0.28;
      w.rotation.y = 0.18;
    } else {
      w.rotation.x = 0.94;
      w.rotation.z = -0.46;
      w.rotation.y = -0.16;
    }
    w.scale.setScalar(scale);
    // Leather-wrapped handle & pommel
    cyl(w, leather, 0, -0.04, 0, 0.02, 0.022, 0.26, 12, 2);
    for (let y of [-0.14, -0.08, -0.02, 0.04])
      tor(w, 0x382852, 0, y, 0, 0.022, 0.005, 12, 2).rotation.x = PI / 2;
    shard(w, trimCol, 0, -0.185, 0, 0.028, 0.045, 0.024, 2);
    shard(w, cMain, 0, -0.185, 0.018, 0.012, 0.022, 0.009, 1);
    // Swept antique-gold / monarch guard
    panel(
      w,
      gold,
      [
        [-0.088, 0.095, 0.006],
        [-0.02, 0.072, 0.016],
        [0.02, 0.072, 0.016],
        [0.088, 0.118, 0.006],
        [0.018, 0.118, 0.018],
        [-0.018, 0.112, 0.018],
      ],
      2,
    );
    shard(w, cMain, 0, 0.1, 0.02, 0.024, 0.036, 0.012, 1);
    // Curved obsidian-steel blade (front + back double ridge)
    const steps = 12,
      rows = [],
      edgeRows = [];
    for (let i = 0; i <= steps; i++) {
      let t = i / steps,
        y = 0.11 + t * 0.72,
        curveX = Math.sin(t * PI * 0.9) * 0.056 - t * t * 0.032,
        bw = (0.058 - t * 0.052) * (1 + 0.22 * Math.sin(t * PI * 1.3));
      rows.push([
        [curveX - bw * 0.65, y, 0.002],
        [curveX, y, 0.016 * (1 - t * 0.65)],
        [curveX + bw, y, 0.002],
      ]);
      edgeRows.push([
        [curveX + bw * 0.72, y, 0.004],
        [curveX + bw * 1.12, y, 0.002],
      ]);
    }
    ribbon(w, 0x1e2038, rows, 3);
    // Flip back ridge for full 3D blade depth
    let backRows = rows.map((r) => [r[0], [r[1][0], r[1][1], -r[1][2]], r[2]]);
    ribbon(w, 0x2a2648, backRows, 3);
    // Glowing mana cutting edge + core line
    ribbon(w, cMain, edgeRows, 1);
    glow(w, cMain, 0.022, 0.44, 0.02, 0.42, 0.42, 2.2);
    return w;
  }

  function avatar(scene, look) {
    const { aura, body, face, cut, shade, gear, weap } = look,
      c = gems[aura] ?? gems[0],
      cSub = gemsSub[aura] ?? gemsSub[0],
      coat = coatBase[gear] ?? coatBase[0],
      lining = coatLine[gear] ?? coatLine[0],
      trim = coatTrim[gear] ?? coatTrim[0],
      fur = hair[shade] ?? hair[1],
      pantsCol = 0x0c0a16,
      innerCol = 0x100c1d;
    const hue = ((look.warmth ?? 50) - 50) / 50,
      basePigment = new T.Color(skin[face] ?? skin[2]);
    basePigment.r *= 1 + 0.12 * hue;
    basePigment.g *= 1 + 0.045 * hue;
    basePigment.b *= 1 - 0.37 * hue;
    const flesh = basePigment.getHex();
    const root = group(scene),
      upper = group(root, 0, 1.26, 0),
      head = group(upper, 0, 1.07, 0.015),
      coatL = group(upper, -0.02, 0.14, -0.02),
      coatR = group(upper, 0.02, 0.14, -0.02),
      coatBack = group(upper, 0, 0.14, -0.11),
      arms = [];
    const male = look.gender === 1;
    const wide =
      [1, 0.89, 1.1][body] *
      (male ? 1.03 : 0.94) *
      (1 + ((look.shoulders ?? 50) - 50) * 0.0022);
    upper.scale.x = wide;

    // 1. Slim tactical legs & satin boots with natural contrapposto stance (y = 0.00..1.30)
    const hipX = male ? 0.114 : 0.102;
    for (let j of [-1, 1]) {
      let fwd = j === 1 ? 0.055 : -0.045,
        out = j === 1 ? 0.008 : 0.026,
        hx = j * hipX,
        kx = j * (hipX + out * 0.55),
        ax = j * (hipX + out);
      // Tailored slim pants leg (thigh -> knee -> ankle)
      smoothTube(
        root,
        pantsCol,
        [
          [hx, 1.32, j === 1 ? 0.012 : -0.01],
          [kx, 0.72, fwd * 0.82],
          [ax, 0.28, fwd * 0.72],
        ],
        [male ? 0.096 : 0.088, male ? 0.072 : 0.066, 0.058],
        0.056,
        16,
        0,
        0.96,
        1.04,
      );
      // Subtle seam highlight along outer leg
      ray(
        root,
        coatTrim[gear] ?? trim,
        [hx + j * 0.088, 1.16, 0.01],
        [ax + j * 0.056, 0.36, fwd * 0.72],
        0.004,
        2,
      );
      // Satin combat boot shaft & ankle strap (y = 0.04..0.38)
      smoothLoft(
        root,
        leather,
        [
          [0.06, 0.062, 0.072, fwd * 0.72 + 0.012, ax],
          [0.14, 0.059, 0.066, fwd * 0.72 + 0.004, ax],
          [0.34, 0.068, 0.076, fwd * 0.72, ax],
          [0.38, 0.063, 0.07, fwd * 0.72, ax],
        ],
        16,
        2,
      );
      // Ankle strap & metallic buckle
      cyl(
        root,
        0x1d162e,
        ax,
        0.24,
        fwd * 0.72,
        0.067,
        0.067,
        0.026,
        16,
        2,
      );
      box(
        root,
        trim,
        ax + j * 0.062,
        0.24,
        fwd * 0.72 + 0.02,
        0.016,
        0.032,
        0.032,
        2,
      );
      // Boot vamp & flat beveled sole resting cleanly on y = 0.00
      let toeZ = fwd * 0.72 + 0.092;
      smoothLoft(
        root,
        black,
        [
          [0.0, 0.064, 0.148, toeZ - 0.01, ax],
          [0.032, 0.062, 0.142, toeZ - 0.012, ax],
          [0.088, 0.056, 0.106, toeZ - 0.032, ax],
        ],
        16,
        2,
      );
      // Subtle glowing energy welt on boot side
      ray(
        root,
        c,
        [ax + j * 0.058, 0.034, fwd * 0.72 - 0.04],
        [ax + j * 0.05, 0.034, toeZ + 0.09],
        0.005,
        1,
      );
    }

    // 2. Inner fitted obsidian turtleneck / compression torso (local y = -0.06..0.80)
    smoothLoft(
      upper,
      innerCol,
      [
        [-0.08, male ? 0.195 : 0.198, 0.128],
        [0.06, male ? 0.168 : 0.148, 0.114],
        [0.28, male ? 0.192 : 0.168, 0.124],
        [0.52, male ? 0.242 : 0.205, 0.138],
        [0.68, male ? 0.268 : 0.222, 0.132],
        [0.78, male ? 0.205 : 0.175, 0.105],
      ],
      24,
      0,
    );
    // Subtle chest sternum energy sigil (refined, slim — replaces giant blue block)
    shard(upper, trim, 0, 0.56, 0.142, 0.026, 0.054, 0.012, 2);
    shard(upper, c, 0, 0.56, 0.15, 0.014, 0.042, 0.008, 1);
    glow(upper, c, 0, 0.56, 0.18, 0.28, 0.32);

    // Waist belt & chamfered buckle
    smoothLoft(
      upper,
      leather,
      [
        [0.03, male ? 0.192 : 0.174, 0.132],
        [0.1, male ? 0.196 : 0.176, 0.134],
      ],
      22,
      2,
    );
    box(upper, trim, 0, 0.065, 0.142, 0.072, 0.054, 0.022, 2);
    box(upper, c, 0, 0.065, 0.155, 0.036, 0.012, 0.008, 1);

    // 3. Shadow Monarch Longcoat Bodice (open V-front over turtleneck)
    smoothLoft(
      upper,
      coat,
      [
        [0.08, male ? 0.214 : 0.194, 0.148, -0.004, 0, 0.2],
        [0.28, male ? 0.228 : 0.202, 0.154, -0.006, 0, 0.28],
        [0.52, male ? 0.268 : 0.228, 0.162, -0.008, 0, 0.38],
        [0.72, male ? 0.286 : 0.24, 0.154, -0.01, 0, 0.44],
        [0.79, male ? 0.215 : 0.185, 0.128, -0.012, 0, 0.48],
      ],
      24,
      0,
    );
    // Sharp folded lapels + inner lining + thin glowing edge piping
    for (let j of [-1, 1]) {
      let sx = j * (male ? 0.118 : 0.102);
      ribbon(
        upper,
        lining,
        [
          [
            [j * 0.034, 0.09, 0.152],
            [j * 0.054, 0.09, 0.158],
          ],
          [
            [j * 0.068, 0.36, 0.158],
            [j * 0.118, 0.38, 0.162],
          ],
          [
            [j * 0.102, 0.62, 0.152],
            [j * 0.168, 0.66, 0.132],
          ],
          [
            [sx, 0.785, 0.102],
            [j * (male ? 0.21 : 0.178), 0.76, 0.058],
          ],
        ],
        0,
      );
      ray(
        upper,
        c,
        [j * 0.035, 0.09, 0.158],
        [j * 0.072, 0.38, 0.165],
        0.0045,
        1,
      );
      ray(
        upper,
        c,
        [j * 0.072, 0.38, 0.165],
        [j * 0.106, 0.66, 0.15],
        0.0045,
        1,
      );
      ray(
        upper,
        c,
        [j * 0.106, 0.66, 0.15],
        [j * (male ? 0.14 : 0.12), 0.785, 0.105],
        0.004,
        1,
      );
      // Slim metallic shoulder trim / lapel clasp
      ray(
        upper,
        trim,
        [j * (male ? 0.12 : 0.1), 0.78, 0.04],
        [j * (male ? 0.275 : 0.23), 0.735, -0.005],
        0.006,
        2,
      );
    }

    // 4. Sculpted High Standing Monarch Collar (replaces old stacked torus donuts)
    smoothLoft(
      upper,
      coat,
      [
        [0.74, male ? 0.134 : 0.116, 0.12, -0.014, 0, 0.58],
        [0.82, male ? 0.14 : 0.122, 0.124, -0.018, 0, 0.56],
        [0.895, male ? 0.142 : 0.124, 0.126, -0.022, 0, 0.54],
      ],
      24,
      0,
    );
    smoothLoft(
      upper,
      lining,
      [
        [0.744, male ? 0.124 : 0.106, 0.11, -0.014, 0, 0.6],
        [0.82, male ? 0.13 : 0.112, 0.114, -0.018, 0, 0.58],
        [0.888, male ? 0.132 : 0.114, 0.116, -0.022, 0, 0.56],
      ],
      24,
      0,
    );
    // Glowing upper collar rim seam
    const colRimPts = [];
    for (let i = 0; i <= 16; i++) {
      let a = 0.55 + ((TAU - 1.1) * i) / 16;
      colRimPts.push([
        Math.sin(a) * (male ? 0.14 : 0.122),
        0.896,
        -0.022 + Math.cos(a) * 0.124,
      ]);
    }
    for (let i = 0; i < colRimPts.length - 1; i++)
      ray(upper, c, colRimPts[i], colRimPts[i + 1], 0.0045, 1);

    // 5. Flowing Split Longcoat Tails (symmetric smooth flaps with clean inner-outer separation)
    function makeFlap(pivot, side) {
      let rowsO = [], rowsI = [];
      for (let [y, x0, x1, x2, z0, z1, z2] of [
        [-0.03, 0.065, 0.145, 0.215, 0.132, 0.105, -0.04],
        [-0.26, 0.098, 0.192, 0.268, 0.142, 0.098, -0.075],
        [-0.54, 0.148, 0.252, 0.332, 0.132, 0.072, -0.115],
        [-0.84, 0.198, 0.308, 0.392, 0.115, 0.036, -0.155],
      ]) {
        rowsO.push([
          [side * x0, y, z0],
          [side * x1, y, z1],
          [side * x2, y, z2],
        ]);
        rowsI.push([
          [side * (x0 - 0.008), y, z0 - 0.022],
          [side * (x1 - 0.018), y, z1 - 0.022],
          [side * (x2 - 0.022), y, z2 + 0.016],
        ]);
      }
      if (side < 0) {
        rowsO = rowsO.map((r) => r.slice().reverse());
        rowsI = rowsI.map((r) => r.slice().reverse());
      }
      ribbon(pivot, coat, rowsO, 0);
      ribbon(pivot, lining, rowsI, 0);
      // Glowing front split seam + bottom hem trim
      ray(pivot, c, [side * 0.065, -0.03, 0.135], [side * 0.148, -0.54, 0.136], 0.0042, 1);
      ray(pivot, c, [side * 0.148, -0.54, 0.136], [side * 0.198, -0.84, 0.118], 0.0045, 1);
      ray(pivot, c, [side * 0.198, -0.84, 0.118], [side * 0.392, -0.84, -0.155], 0.0045, 1);
    }
    makeFlap(coatL, -1);
    makeFlap(coatR, 1);
    // Back dramatic flowing longcoat sweep
    ribbon(
      coatBack,
      coat,
      [
        [[-0.215, -0.03, -0.035], [0, -0.03, -0.08], [0.215, -0.03, -0.035]],
        [[-0.295, -0.42, -0.12], [0, -0.44, -0.172], [0.295, -0.42, -0.12]],
        [[-0.39, -0.86, -0.23], [0, -0.94, -0.305], [0.39, -0.86, -0.23]],
      ],
      0,
    );
    ribbon(
      coatBack,
      lining,
      [
        [[-0.198, -0.03, -0.012], [0, -0.03, -0.056], [0.198, -0.03, -0.012]],
        [[-0.275, -0.42, -0.096], [0, -0.44, -0.146], [0.275, -0.42, -0.096]],
        [[-0.368, -0.86, -0.205], [0, -0.94, -0.278], [0.368, -0.86, -0.205]],
      ],
      0,
    );
    ray(coatBack, c, [-0.39, -0.86, -0.232], [0, -0.94, -0.308], 0.005, 1);
    ray(coatBack, c, [0, -0.94, -0.308], [0.39, -0.86, -0.232], 0.005, 1);
    // Glowing dorsal monarch spine accent on coat back
    ray(coatBack, c, [0, -0.02, -0.088], [0, -0.62, -0.232], 0.006, 1);
    shard(coatBack, c, 0, -0.18, -0.126, 0.03, 0.072, 0.014, 1);

    // 6. Tailored Slim Arms & Sculpted Gloved Hands
    const armX = male ? 0.278 : 0.232;
    for (let j of [-1, 1]) {
      let arm = group(upper, j * armX, 0.72, -0.01);
      arms.push(arm);
      // Rounded tailored shoulder cap (no giant blocky pauldrons)
      let cap = obj(arm, new T.SphereGeometry(0.088, 14, 10), coat, j * 0.018, -0.01, 0, 0);
      cap.scale.set(0.95, 1.05, 1.0);
      // Sleek curved sleeve (upper arm -> slightly bent elbow -> wrist)
      smoothTube(
        arm,
        coat,
        [
          [j * 0.015, -0.01, 0],
          [j * 0.068, -0.27, -0.02],
          [j * 0.09, -0.58, 0.068],
        ],
        [0.074, 0.062, 0.048],
        0.048,
        14,
        0,
      );
      // Tailored sleeve cuff band + glowing energy piping
      cyl(arm, leather, j * 0.09, -0.56, 0.062, 0.052, 0.05, 0.048, 14, 2);
      tor(arm, c, j * 0.09, -0.585, 0.068, 0.051, 0.004, 16, 1).rotation.x =
        PI / 2 - 0.16;
      buildHand(arm, j * 0.092, -0.59, 0.072, j, leather);
      // Quest reward gear (4, 5, 6): sleek angled monarch pauldrons
      if (gear >= 4) {
        panel(
          arm,
          coat,
          [
            [-j * 0.02, 0.095, -0.085],
            [j * 0.13, 0.055, -0.07],
            [j * 0.165, -0.035, 0.04],
            [j * 0.02, 0.09, 0.085],
          ],
          2,
        );
        ray(
          arm,
          trim,
          [j * 0.13, 0.055, -0.07],
          [j * 0.165, -0.035, 0.04],
          0.008,
          2,
        );
      }
      arm.rotation.z = j * 0.1;
    }

    // Mantel Astral (gear 6): spectral shadow wings
    if (gear === 6) {
      for (let j of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          let tipX = j * (0.64 + i * 0.11),
            tipY = 1.06 - i * 0.18;
          ray(
            upper,
            i % 2 ? lining : c,
            [j * 0.12, 0.56, -0.155],
            [tipX, tipY, -0.44 - i * 0.04],
            0.036 - i * 0.005,
            i % 2 ? 0 : 1,
            0.002,
          );
        }
      }
    }

    // 7. Smooth Organic Neck & Manhwa Head Proportions (1:6.35)
    smoothLoft(
      upper,
      flesh,
      [
        [0.77, male ? 0.118 : 0.1, 0.104, -0.008],
        [0.85, male ? 0.092 : 0.076, 0.084, -0.004],
        [0.94, male ? 0.084 : 0.07, 0.079, -0.001],
        [1.01, male ? 0.086 : 0.072, 0.081, 0.004],
      ],
      24,
      0,
    );
    const norm = (k) => ((look[k] ?? 50) - 50) / 50;
    const tall = 1 + 0.06 * norm("height"),
      tilt = norm("stance") * 0.075;
    root.scale.y = tall;
    upper.rotation.x = tilt;
    const headBase = 0.72;
    head.position.set(0, 1.035, 0.015);
    head.scale.set(
      (headBase / wide) * (1 + 0.1 * norm("width")),
      headBase * (1 + 0.1 * norm("length")),
      headBase,
    );
    sculpt6(head, look, flesh, fur, c, coat, trim);

    // 8. Weapons (0: Belati Bayangan [default dual], 1: Katana, 2: Tanpa Senjata, 3: Tongkat Prisma, 4: Pedang Fajar)
    const weapon = group(arms[1], 0.092, -0.62, 0.08);
    const offWeapon = group(arms[0], -0.092, -0.62, 0.08);
    let orbAnchor = null;
    if (weap === 0) {
      buildDagger(weapon, 0.96, c, trim, false);
      buildDagger(offWeapon, 0.84, c, trim, true);
    } else if (weap === 1) {
      // Katana Bayangan: sleek long curved obsidian blade framed cleanly inside viewport
      weapon.rotation.x = 0.96;
      weapon.rotation.z = -0.58;
      cyl(weapon, leather, 0, -0.08, 0, 0.018, 0.02, 0.32, 12, 2);
      shard(weapon, trim, 0, 0.1, 0, 0.065, 0.014, 0.055, 2);
      const steps = 16,
        kRows = [],
        kBack = [],
        kEdge = [];
      for (let i = 0; i <= steps; i++) {
        let t = i / steps,
          y = 0.11 + t * 1.02,
          cx = -t * t * 0.072,
          bw = 0.032 * (1 - t * 0.68);
        kRows.push([
          [cx - bw, y, 0.002],
          [cx, y, 0.012 * (1 - t * 0.5)],
          [cx + bw, y, 0.002],
        ]);
        kBack.push([
          [cx - bw, y, -0.002],
          [cx, y, -0.012 * (1 - t * 0.5)],
          [cx + bw, y, -0.002],
        ]);
        kEdge.push([
          [cx + bw * 0.8, y, 0.002],
          [cx + bw * 1.22, y, 0],
        ]);
      }
      ribbon(weapon, 0x1d2038, kRows, 3);
      ribbon(weapon, 0x262442, kBack, 3);
      ribbon(weapon, c, kEdge, 1);
      glow(weapon, c, -0.025, 0.72, 0.02, 0.44, 0.34, 2.8);
    } else if (weap === 2) {
      // Tanpa Senjata: empty hands + hovering arcane mana orb above left hand
      orbAnchor = group(offWeapon, 0, 0.16, 0.09);
      shard(orbAnchor, c, 0, 0, 0, 0.055, 0.072, 0.055, 1);
      shard(orbAnchor, white, 0, 0, 0, 0.024, 0.032, 0.024, 1);
      tor(orbAnchor, cSub, 0, 0, 0, 0.11, 0.005, 24, 1).rotation.x = 1.1;
      glow(orbAnchor, c, 0, 0, 0, 0.36, 0.68);
    } else if (weap === 3) {
      // Tongkat Prisma (quest relic)
      weapon.rotation.z = -0.22;
      weapon.rotation.x = 0.24;
      cyl(weapon, ink, 0, 0.14, 0, 0.019, 0.024, 1.9, 12, 2);
      for (let y of [-0.66, -0.14, 0.22, 0.94])
        cyl(weapon, trim, 0, y, 0, 0.03, 0.03, 0.045, 12, 2);
      tor(weapon, trim, 0, 1.16, 0, 0.15, 0.014, 16, 2);
      tor(weapon, c, 0, 1.16, 0, 0.125, 0.007, 24, 1);
      shard(weapon, c, 0, 1.16, 0, 0.064, 0.13, 0.064, 1);
      glow(weapon, c, 0, 1.16, 0, 0.56, 0.72);
    } else if (weap === 4) {
      // Pedang Fajar (quest relic)
      weapon.rotation.z = -0.36;
      weapon.rotation.x = 0.22;
      cyl(weapon, leather, 0, -0.02, 0, 0.022, 0.022, 0.36, 12, 2);
      shard(weapon, gold, 0, 0.18, 0, 0.175, 0.034, 0.032, 2);
      shard(weapon, c, 0, 0.19, 0.02, 0.042, 0.072, 0.018, 1);
      smoothLoft(
        weapon,
        0xd4eeff,
        [
          [0.2, 0.034, 0.014],
          [0.52, 0.064, 0.022],
          [1.06, 0.036, 0.014],
          [1.32, 0.001, 0.001],
        ],
        4,
        3,
      );
      shard(weapon, c, 0, 0.62, 0.016, 0.018, 0.38, 0.008, 1);
      glow(weapon, c, 0, 0.72, 0.02, 0.55, 0.44, 2.4);
    }

    if (look.relic7 === 1) {
      tor(head, 0xffbd42, 0, 0.12, -0.34, 0.398, 0.013, 48, 1);
      for (let j = -3; j <= 3; j++) {
        let th = j * 0.42;
        shard(
          head,
          j % 2 ? 0xffecaa : 0xffac22,
          0.415 * Math.sin(th),
          0.12 + 0.415 * Math.cos(th),
          -0.34,
          0.035,
          j === 0 ? 0.115 : 0.073,
          0.03,
          1,
        ).rotation.z = -th;
      }
    } else if (look.relic7 === 2) {
      for (let side of [-1, 1])
        for (let j = 0; j < 5; j++) {
          let x = side * (0.62 + 0.068 * j),
            y = 0.24 + 0.15 * j;
          shard(upper, 0x351e58, x, y, -0.29, 0.088, 0.42, 0.056, 2).rotation.z =
            -side * (1.43 - j * 0.148);
          shard(
            upper,
            j % 2 ? 0xc4a7ff : c,
            x,
            y + 0.03,
            -0.23,
            0.036,
            0.39,
            0.018,
            1,
          ).rotation.z = -side * (1.43 - j * 0.148);
        }
    }

    [head, arms[0], arms[1], coatL, coatR, coatBack, weapon, offWeapon, upper, root].forEach(
      merge,
    );
    return {
      root,
      upper,
      arms,
      head,
      cape: coatBack,
      weapon,
      pose(t, mode = 0) {
        let v = Math.sin(t * 1.86);
        upper.position.y = 1.26 + v * 0.008;
        head.rotation.y = 0.04 * Math.sin(t * 0.72);
        head.rotation.x = 0.018 * Math.sin(t * 1.15) - tilt * 0.65;
        // Flowing split longcoat tail animation
        coatBack.rotation.x = 0.065 + 0.048 * Math.sin(t * 1.72);
        coatL.rotation.z = -0.05 - 0.038 * Math.sin(t * 1.9 + 0.6);
        coatL.rotation.x = 0.025 * Math.cos(t * 1.4);
        coatR.rotation.z = 0.05 + 0.038 * Math.sin(t * 1.9 + 1.4);
        coatR.rotation.x = 0.025 * Math.cos(t * 1.4 + 0.8);
        // Heroic relaxed fighting stance
        arms[1].rotation.x = -0.18 + 0.042 * v;
        arms[1].rotation.z = 0.1 + 0.016 * Math.sin(t * 1.4);
        arms[0].rotation.x =
          mode === 2 || mode === 4
            ? -0.78 + 0.16 * Math.cos(t * 2.11)
            : mode === 3
              ? -1.04 + 0.34 * Math.sin(t * 3.1)
              : weap === 2
                ? -0.62 + 0.05 * Math.sin(t * 1.8)
                : -0.14 + 0.04 * Math.cos(t * 1.66);
        arms[0].rotation.z = mode === 2 ? 0.24 : -0.11;
        if (orbAnchor) {
          orbAnchor.rotation.y = t * 1.6;
          orbAnchor.position.y = 0.16 + 0.03 * Math.sin(t * 2.8);
        }
      },
    };
  }

  function sceneFor(canvas, cfg, stage, roleId, context) {
    let scene = new T.Scene(),
      hero = stage >= 0,
      creator =
        canvas.id === "studio3" || canvas.dataset.portrait !== undefined,
      closeUp = creator && canvas.dataset.zoom === "face",
      editor = canvas.id === "forgeview" || creator,
      auraIdx = cfg.aura ?? 0,
      col = gems[auraIdx] ?? gems[0],
      subCol = gemsSub[auraIdx] ?? gemsSub[0],
      tone = hero
        ? [
            0x9d6bff, 0xf4b266, 0x5ef2c6, 0xff7e47, 0xc4a7ff, 0x72c8ff,
            0xe15570,
          ][stage]
        : col;
    let cam = new T.PerspectiveCamera(
      hero ? 39 : editor ? 36 : 32,
      1,
      0.04,
      72,
    );
    let hero3 = avatar(scene, cfg),
      add = (x, y, z, color, int) => {
        let l = new T.DirectionalLight(color, int);
        l.position.set(x, y, z);
        scene.add(l);
      };
    // 4-light Shadow Monarch Studio Rig
    add(-3.2, 5.2, 4.5, 0xfff2eb, creator ? 2.1 : 2.2);
    add(3.4, 3.6, -4.2, col, creator ? 4.6 : 4.2);
    add(-3.5, 2.4, -3.2, subCol, creator ? 1.9 : 1.7);
    add(0.4, -1.6, 3.2, 0xffe0cc, creator ? 0.36 : 0.65);
    scene.add(new T.HemisphereLight(0xb8a8ff, 0x261238, 0.95));

    let island = group(scene),
      spin = [],
      fxNodes = {
        runes: [],
        wisps: [],
        shards: [],
        bolts: [],
      },
      fog = hero ? 0x1e113d : 0x110b22;
    scene.background = new T.Color(0x090712);
    scene.fog = new T.FogExp2(fog, hero ? 0.052 : 0.024);
    let rng = (stage + 4) * 2591 + auraIdx * 137;
    function rand() {
      rng = (rng * 16807) % 2147483647;
      return rng / 2147483647;
    }
    let beam = (c, x, y, z, power, max) => {
      let t = new T.PointLight(c, power, max);
      t.position.set(x, y, z);
      scene.add(t);
      return t;
    };
    let golem;
    function tower(x, y, z, w, h, pal) {
      let design = pal || 0x1b1236;
      cyl(island, design, x, y + h * 0.47, z, w * 0.85, w, h, 7);
      cyl(island, 0x594d78, x, y + h, z, w * 1.13, w, 0.092, 7, 2);
      cyl(island, design, x, y + h + 1.9 * w, z, 0.016, 1.1 * w, 3.7 * w, 7);
      for (let m = 0; m < 3; m++)
        box(
          island,
          tone,
          x + (m - 1) * w * 0.43,
          y + h - 0.34,
          z + 0.77 * w,
          0.055,
          0.26,
          0.059,
          1,
        );
    }
    function buildPedestal(radius = 1.08) {
      // Sleek dark obsidian monolith pedestal
      cyl(island, 0x0e0a1c, 0, -0.055, 0, radius, radius * 1.12, 0.11, 24, 2);
      cyl(island, 0x18112e, 0, -0.14, 0, radius * 1.05, radius * 1.24, 0.09, 16, 0);
      tor(island, 0x3e3260, 0, 0.002, 0, radius * 0.99, 0.014, 48, 2).rotation.x =
        PI / 2;
      tor(island, col, 0, 0.006, 0, radius * 0.92, 0.008, 48, 1).rotation.x =
        PI / 2;
      tor(island, subCol, 0, 0.005, 0, radius * 0.62, 0.005, 40, 1).rotation.x =
        PI / 2;
    }
    function addMonarchVFX(scale = 1) {
      // 1. Dual rotating magic rune sigils (textured plane + 3D tick rings)
      let outerG = group(scene, 0, 0.018, 0),
        innerG = group(scene, 0, 0.032, 0);
      let planeOuter = new T.Mesh(
        new T.PlaneGeometry(2.55 * scale, 2.55 * scale),
        new T.MeshBasicMaterial({
          map: runeTexture(col),
          color: 0xffffff,
          transparent: true,
          opacity: 0.76,
          blending: T.AdditiveBlending,
          side: T.DoubleSide,
          depthWrite: false,
        }),
      );
      planeOuter.rotation.x = -PI / 2;
      planeOuter.material.userData.unique = true;
      outerG.add(planeOuter);
      let planeInner = new T.Mesh(
        new T.PlaneGeometry(1.62 * scale, 1.62 * scale),
        new T.MeshBasicMaterial({
          map: runeTexture(subCol),
          color: 0xffffff,
          transparent: true,
          opacity: 0.64,
          blending: T.AdditiveBlending,
          side: T.DoubleSide,
          depthWrite: false,
        }),
      );
      planeInner.rotation.x = -PI / 2;
      planeInner.material.userData.unique = true;
      innerG.add(planeInner);
      // 3D emissive diamond glyphs around outer ring so fallback renders sharp runes too
      for (let i = 0; i < 8; i++) {
        let a = (i * TAU) / 8,
          r = 1.1 * scale;
        shard(
          outerG,
          i % 2 ? col : subCol,
          Math.cos(a) * r,
          0.01,
          Math.sin(a) * r,
          0.032 * scale,
          0.018 * scale,
          0.068 * scale,
          1,
        ).rotation.y = -a;
      }
      tor(outerG, col, 0, 0.008, 0, 1.14 * scale, 0.009, 48, 1).rotation.x =
        PI / 2;
      tor(innerG, subCol, 0, 0.008, 0, 0.72 * scale, 0.008, 36, 1).rotation.x =
        PI / 2;
      fxNodes.runes.push([outerG, 0.28], [innerG, -0.48]);

      // 2. 14 Rising Shadow / Mana Flame Wisps swirling around boots, coat hem & shoulders
      let texMain = wispTexture(col),
        texSub = wispTexture(0x3a1088);
      for (let i = 0; i < 14; i++) {
        let a = (i * TAU) / 14,
          r = (0.42 + (i % 3) * 0.24) * scale,
          m = new T.Sprite(
            new T.SpriteMaterial({
              map: i % 3 === 0 ? texSub : texMain,
              color: 0xffffff,
              transparent: true,
              blending: T.AdditiveBlending,
              opacity: 0.45,
              depthWrite: false,
            }),
          );
        let sz = (0.28 + rand() * 0.22) * scale;
        m.scale.set(sz * 0.65, sz * 1.55, 1);
        m.position.set(Math.cos(a) * r, 0.1 + rand() * 2.0, Math.sin(a) * r);
        m.material.userData.unique = true;
        scene.add(m);
        fxNodes.wisps.push({
          m,
          angle: a,
          r,
          phase: rand(),
          speed: 0.22 + rand() * 0.18,
          baseSz: sz,
        });
      }

      // 3. 6 Orbiting Mana Crystal Shards
      for (let i = 0; i < 6; i++) {
        let a = (i * TAU) / 6,
          r = (0.78 + (i % 2) * 0.26) * scale,
          h = 0.55 + (i / 6) * 1.55,
          m = shard(
            scene,
            i % 2 ? col : 0xe4d6ff,
            Math.cos(a) * r,
            h,
            Math.sin(a) * r,
            0.032 * scale,
            0.092 * scale,
            0.032 * scale,
            1,
          );
        fxNodes.shards.push({
          m,
          angle: a,
          r,
          h,
          speed: (i % 2 ? 0.58 : -0.44),
        });
      }

      // 4. Organic asymmetric forked lightning arcs (thin crackling aura, not rigid side brackets)
      const boltCoords = [
        [
          [-0.56, 0.14, -0.18],
          [-0.72, 0.42, -0.26],
          [-0.61, 0.68, -0.22],
          [-0.84, 0.98, -0.32],
          [-0.76, 1.24, -0.28],
          [-0.95, 1.56, -0.36],
        ],
        [
          [0.62, 0.22, -0.22],
          [0.48, 0.52, -0.16],
          [0.71, 0.78, -0.24],
          [0.58, 1.08, -0.18],
          [0.82, 1.38, -0.26],
          [0.69, 1.72, -0.32],
          [0.88, 1.98, -0.38],
        ],
        [
          [-0.72, 0.42, -0.26],
          [-0.92, 0.56, -0.3],
          [-0.98, 0.82, -0.34],
        ],
        [
          [0.71, 0.78, -0.24],
          [0.95, 0.92, -0.28],
          [1.04, 1.18, -0.34],
        ],
      ];
      boltCoords.forEach((pts, i) => {
        let b = makeBolt(
          scene,
          pts.map(([x, y, z]) => [x * scale, y * scale, z * scale]),
          i < 2 ? col : subCol,
          i < 2 ? 0.01 : 0.007,
        );
        fxNodes.bolts.push({ m: b, phase: i * 1.15 });
      });
    }

    if (hero) {
      let sky = new T.Mesh(
        new T.SphereGeometry(48, 32, 24),
        new T.ShaderMaterial({
          side: T.BackSide,
          depthWrite: false,
          uniforms: { sun: { value: new T.Color(tone) } },
          vertexShader:
            "varying vec3 v; void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragmentShader:
            "varying vec3 v;uniform vec3 sun;void main(){vec3 d=normalize(v);float a=clamp(0.95-2.9*d.y,0.,1.);float n=pow(max(0.,dot(d,normalize(vec3(.2,.09,-1.)))),20.);vec3 c=mix(vec3(.035,.02,.085),vec3(.18,.08,.32),a)+sqrt(sun)*n*.38;gl_FragColor=vec4(c,1.);}",
        }),
      );
      scene.add(sky);
      for (let i = 0; i < 31; i++) {
        let x = (rand() - 0.5) * 40,
          hh = rand() * 4 + 1 + Math.abs(x) * 0.32,
          z = -8 - rand() * 17;
        let cliff = shard(
          island,
          i % 2 ? 0x1b1236 : 0x261a4a,
          x,
          -2.81,
          z,
          2 + rand() * 2.9,
          hh + 2.1,
          1.8,
        );
        cliff.rotation.z = rand() * 0.44 - 0.22;
        if (i % 2) tower(x, -0.8, z + 1, 0.22 + rand() * 0.49, hh * 0.8);
      }
      for (let j of [-1, 1])
        for (let i = 0; i < 5; i++) {
          let x = j * (3.5 + i * 0.6),
            y = i * 0.52 - 1,
            z = -2 - i * 1.3;
          rock(island, 0x140d2a, x, y - 1, z, 2, 1.88, 1.54);
          tower(x, y, z, 0.29 + 0.22 * rand(), 1.96 + rand() * 1.48);
          for (let k = 0; k < 3; k++)
            shard(
              island,
              0x4c288c,
              x + rand(),
              y + 1.23,
              z + 0.92,
              0.25,
              0.46 + rand(),
              0.24,
            ).rotation.z = j * 0.35;
        }
      for (let i = 0; i < 55; i++) {
        let a = i * 2.4,
          r = 1.7 + rand() * 3.4;
        let m = rock(
          island,
          [0x120c28, 0x1a1134, 0x241846][i % 3],
          Math.cos(a) * r,
          -0.81 - rand() * 0.52,
          Math.sin(a) * r,
          0.4 + rand(),
          1,
          0.43 + rand(),
        );
        m.rotation.y = rand() * 3;
      }
      cyl(island, 0x1b1236, 0, -0.195, 0, 3.53, 3.75, 0.34, 14);
      for (let j = -3; j <= 3; j++) {
        box(
          island,
          j % 2 ? 0x211642 : 0x181032,
          0,
          -0.029,
          j * 0.66,
          5.47,
          0.04,
          0.639,
        );
      }
      buildPedestal(1.75);
      hero3.root.position.set(-0.54, 0.0, 0.96);
      hero3.root.scale.setScalar(0.84);
      hero3.root.rotation.y = 2.52;
      if (stage === 0 || stage >= 5) {
        let gate = group(scene, 0.63, 1.74, -2.78);
        spin.push([gate, 0.045]);
        for (let j = 0; j < 4; j++)
          tor(
            gate,
            j % 2 ? tone : 0x5d449c,
            0,
            0,
            0,
            1.57 + j * 0.132,
            j % 2 ? 0.025 : 0.075,
            4,
            j % 2 ? 1 : 0,
          );
        tor(gate, tone, 0, 0, 0.01, 1.176, 0.016, 48, 1);
        for (let j = 0; j < 32; j++) {
          let a = (j * TAU) / 32;
          box(
            gate,
            tone,
            Math.cos(a) * 1.26,
            Math.sin(a) * 1.26,
            0.02,
            0.019,
            j % 4 ? 0.068 : 0.154,
            0.02,
            1,
          ).rotation.z = a + PI / 2;
        }
        for (let j of [-1, 1]) {
          tower(0.63 + j * 1.9, -0.4, -2.95, 0.255, 2.9);
          shard(gate, tone, j * 1.92, 0, 0, 0.064, 0.33, 0.09, 1);
        }
        if (stage === 5) {
          ray(gate, white, [-0.54, 0, 0.36], [-0.21, -0.32, 0.36], 0.079, 1);
          ray(gate, white, [-0.21, -0.32, 0.36], [0.56, 0.51, 0.36], 0.079, 1);
        } else if (stage === 6) {
          for (let j of [-1, 1])
            shard(
              gate,
              j < 0 ? tone : gold,
              j * 0.238,
              0.121,
              0.34,
              0.114,
              0.503,
              0.097,
              1,
            ).rotation.z = -0.56 * j;
          shard(gate, white, 0, -0.396, 0.33, 0.089, 0.28, 0.074, 1);
        } else {
          shard(gate, col, 0, 0, 0, 0.42, 0.853, 0.35);
          shard(gate, white, 0, 0, 0.33, 0.074, 0.59, 0.064, 1);
        }
        tor(gate, tone, 0, 0, 0.09, 0.89, 0.03, 4, 1);
        glow(gate, tone, 0, 0, 0.54, 4.7, stage === 0 ? 0.95 : 0.46);
        glow(gate, ivory, 0, 0, 0.64, 1.4, stage === 0 ? 0.95 : 0.12);
        glow(gate, tone, 0, 0.03, 0.7, 0.32, 1, 23);
        merge(gate);
        beam(tone, 1.1, 1.76, -1, 12, 6);
      } else {
        let roof =
          context === "kampus"
            ? 0x452b96
            : context === "pedagang"
              ? 0x9f3548
              : 0x1a665d;
        for (let x of [-2.45, 2.55]) {
          box(island, 0x1e153b, x, 1.01, -4.5, 3.9, 2.7, 1.66);
          cyl(island, roof, x, 2.87, -4.5, 0.036, 2.8, 1.45, 4).rotation.y =
            0.78;
          for (let k = -1; k <= 1; k++)
            box(
              island,
              0xffce75,
              x + k * 0.97,
              1.74,
              -3.632,
              0.28,
              0.5,
              0.053,
              1,
            );
        }
        for (let j of [-1, 1]) {
          box(
            island,
            leather,
            1.13 + j * 1.34,
            1.34,
            -1.87,
            0.087,
            2.68,
            0.085,
          );
          box(island, gold, 1.13 + j * 1.34, 2, -1.87, 0.25, 0.33, 0.25, 1);
          glow(island, gold, 1.13 + j * 1.34, 2, -1.64, 0.9);
        }
        for (let i = 0; i < 9; i++)
          box(
            island,
            i % 2 === 0 ? roof : 0xe4ceac,
            -0.15 + i * 0.32,
            2.73,
            -1.84,
            0.315,
            0.105,
            1.56,
          ).rotation.x = 0.16;
        if (stage !== 3) {
          golem = avatar(scene, {
            ...cfg,
            aura: 2,
            body: 1,
            gear: 3,
            cut: 2,
            shade: 2,
            weap: 2,
          });
          golem.root.position.set(1.32, 0.0, -1.44);
          golem.root.rotation.y = -0.48;
          golem.root.scale.setScalar(0.78);
        }
        if (stage >= 3) {
          box(island, 0x4b2e26, 0.88, 0.793, -0.37, 2.31, 0.16, 1.13);
          for (let i of [-0.12, 1.86])
            for (let j of [-0.78, 0.071])
              box(island, leather, i, 0.39, j, 0.136, 0.8, 0.14);
          let page = group(scene, 0.778, 1.32, -0.401);
          spin.push([page, 0.14]);
          box(page, gold, 0, 0, 0, 0.731, 0.83, 0.055);
          box(page, 0xe5f6f3, 0, 0, 0.042, 0.67, 0.773, 0.025, 1);
          let n = Number((roleId || "I01").slice(1)) || 1;
          if (n === 1) {
            shard(page, roof, 0, 0.091, 0.076, 0.247, 0.21, 0.035);
            box(page, ink, 0, -0.19, 0.074, 0.501, 0.046, 0.026);
          } else {
            for (let i = 0; i < 5; i++) {
              box(page, ink, 0.055, 0.273 - 0.135 * i, 0.076, 0.403, 0.035, 0.024);
              box(page, roof, -0.231, 0.27 - 0.135 * i, 0.075, 0.074, 0.071, 0.027);
            }
          }
          if (stage === 4)
            for (let i = 0; i < 8; i++)
              cyl(island, gold, 1.52, 0.897 + i * 0.042, -0.25, 0.145, 0.145, 0.036, 12);
          merge(page);
        } else {
          let signal = group(scene, 1.3, 2.34, -1.34);
          spin.push([signal, 0.16]);
          tor(signal, tone, 0, 0, 0, 0.32, 0.02, 4, 1);
          shard(signal, white, 0, 0.064, 0, 0.054, 0.125, 0.04, 1);
          shard(signal, white, 0, -0.113, 0, 0.042, 0.048, 0.04, 1);
          glow(signal, tone, 0, 0, 0.04, 0.92, 0.75);
          merge(signal);
        }
        beam(tone, 0.96, 1.58, 0.36, 4, 5);
      }
      cam.position.set(0.18, 1.84, 6.14);
      cam.lookAt(0.18, 1.29, 0);
    } else {
      // Studio / Wardrobe / Mentor Preview Stages
      buildPedestal(1.06);
      addMonarchVFX(1.0);
      // Volumetric Shadow Monarch backdrop glows (Monarch violet + Blood Moon crimson + cyan core)
      glow(scene, col, 0, 1.48, -1.25, 4.4, 0.56);
      glow(scene, 0xe15570, -1.25, 2.35, -1.85, 3.2, 0.2);
      glow(scene, subCol, 0.9, 1.1, -1.55, 2.8, 0.22);
      beam(col, -0.4, 1.6, 0.9, 0.36, 4);

      let ht = hero3.root.scale.y;
      if (closeUp) {
        // Clean sharp portrait framing with hair peak clear below top pill
        let cy = 2.26 * ht;
        hero3.root.rotation.y = -0.24;
        island.visible = false;
        fxNodes.runes.forEach(([g]) => (g.visible = false));
        fxNodes.wisps.forEach(({ m }) => (m.visible = false));
        fxNodes.shards.forEach(({ m }) => (m.visible = false));
        fxNodes.bolts.forEach(({ m }) => (m.visible = false));
        scene.children
          .filter((m) => m.isSprite)
          .forEach((m) => (m.visible = false));
        scene.background = new T.Color(0x0a0714);
        cam.position.set(0, cy + 0.03, 1.72);
        cam.lookAt(0, cy, 0);
        glow(scene, col, 0.1, cy + 0.02, -1.15, 3.1, 0.56);
        glow(scene, subCol, -0.58, cy - 0.16, -1.35, 2.6, 0.22);
      } else if (creator) {
        let cy = 1.3 * ht;
        hero3.root.rotation.y = -0.24;
        cam.position.set(0, cy + 0.14, 5.65);
        cam.lookAt(0, cy, 0);
      } else if (editor) {
        // forgeview wardrobe modal
        let cy = 1.28 * ht;
        hero3.root.rotation.y = -0.22;
        cam.position.set(0, 1.42 * ht, 5.5);
        cam.lookAt(0, cy, 0);
      } else {
        // avpreview (Mentor sidebar / profile / portrait9)
        let cy = 2.02 * ht;
        hero3.root.rotation.y = -0.2;
        cam.position.set(0, 2.18 * ht, 2.85);
        cam.lookAt(0, cy, 0);
      }
    }

    merge(island);

    // Dual-layer particle fields: 180 mana sparks + 55 warm Blood Moon embers
    let makeParticles = (count, color, size, opacity, ySpan) => {
      let pg = new T.BufferGeometry(),
        arr = [];
      for (let j = 0; j < count; j++)
        arr.push((rand() - 0.5) * 6.4, rand() * ySpan - 0.3, rand() * -3.6 + 0.8);
      pg.setAttribute("position", new T.Float32BufferAttribute(arr, 3));
      let pts = new T.Points(
        pg,
        new T.PointsMaterial({
          color,
          transparent: true,
          size,
          opacity,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      );
      scene.add(pts);
      return pts;
    };
    let specks = makeParticles(closeUp ? 60 : 180, tone, 0.03, 0.86, 4.4);
    let embers = closeUp ? null : makeParticles(55, 0xff7e47, 0.024, 0.65, 3.8);

    let yaw = Number(canvas.dataset.rot || 0),
      drag = null,
      base = hero3.root.rotation.y,
      ox = 0;
    canvas.onpointerdown = (e) => {
      drag = e.clientX;
      ox = yaw;
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (drag != null) {
        yaw = ox + (e.clientX - drag) * 0.014;
        canvas.dataset.rot = yaw;
        run();
      }
    };
    canvas.onpointerup = canvas.onpointercancel = () => (drag = null);

    return {
      canvas,
      scene,
      cam,
      editor,
      hero,
      closeUp,
      auraCol: col,
      subCol,
      spinBy: (d) => {
        yaw += d;
        canvas.dataset.rot = yaw;
      },
      draw(t) {
        let idle = t === 0;
        hero3.root.rotation.y = base + yaw + Math.sin(t * 0.45) * 0.068;
        hero3.pose(t, hero ? stage : 0);
        if (golem) golem.pose(t + 1.68, 2);
        specks.position.y = 0.36 * Math.sin(t * 0.34);
        specks.rotation.y = t * 0.035;
        if (embers) {
          embers.position.y = (t * 0.24) % 1.4;
          embers.rotation.y = -t * 0.02;
        }
        // Rotating dual magic rune sigils
        for (let [g, spd] of fxNodes.runes) g.rotation.y = t * spd;
        // Rising swirling shadow flame wisps
        for (let w of fxNodes.wisps) {
          let prog = (w.phase + t * w.speed) % 1,
            a = w.angle + t * 0.45 + prog * 1.1;
          w.m.position.set(
            Math.cos(a) * w.r * (1 - prog * 0.25),
            0.08 + prog * 2.25,
            Math.sin(a) * w.r * (1 - prog * 0.25),
          );
          let fade = Math.sin(prog * PI);
          w.m.material.opacity = idle ? 0.32 : fade * 0.48;
          let sc = w.baseSz * (0.65 + fade * 0.65);
          w.m.scale.set(sc * 0.65, sc * 1.55, 1);
        }
        // Orbiting mana crystal shards
        for (let s of fxNodes.shards) {
          let a = s.angle + t * s.speed;
          s.m.position.set(
            Math.cos(a) * s.r,
            s.h + 0.1 * Math.sin(t * 2.1 + s.angle),
            Math.sin(a) * s.r,
          );
          s.m.rotation.y = t * 1.8 + s.angle;
          s.m.rotation.z = 0.25 * Math.sin(t * 1.3 + s.angle);
        }
        // Pulsing organic 3D lightning arcs (subtle static arcs on reduced motion, muted on compact preview)
        let boltCap = !editor && !hero ? 0.28 : 0.78;
        fxNodes.bolts.forEach((b, i) => {
          if (idle) {
            b.m.material.opacity = (!editor && !hero) ? 0.0 : (i < 3 ? 0.48 : 0.36);
          } else {
            let cyc = (t * 0.9 + b.phase) % 2.6;
            b.m.material.opacity =
              cyc < 0.24 ? Math.sin((cyc / 0.24) * PI) * boltCap : 0;
          }
        });
        for (let [m, speed] of spin) {
          m.rotation.y = 0.12 * Math.sin(t * speed * 5);
          m.userData.start ??= m.position.y;
          m.position.y = m.userData.start + 0.046 * Math.sin(t * 2);
        }
      },
      dispose() {
        scene.traverse((o) => {
          if (o.geometry && !o.isSprite) o.geometry.dispose();
          if (
            o.material &&
            (o.material.userData?.unique ||
              !o.isMesh ||
              o.material.isShaderMaterial)
          )
            o.material.dispose();
        });
      },
    };
  }

  // Upgraded CPU software fallback with obsidian-crimson-violet backdrop, smooth normal shading, sprites & points
  function software(v, ctx, w, h) {
    const T = THREE;
    let tris = [],
      mvp = new T.Matrix4(),
      tmp = new T.Vector3(),
      normal = new T.Vector3(),
      n0 = new T.Vector3(),
      n1 = new T.Vector3(),
      n2 = new T.Vector3(),
      p = new T.Vector3(),
      q = new T.Vector3(),
      r = new T.Vector3(),
      base = new T.Color(),
      rimC = new T.Color(v.auraCol ?? 0x9d6bff),
      subC = new T.Color(v.subCol ?? 0x72c8ff),
      lamp = V(-0.48, 0.72, 0.86).normalize(),
      rimDir = V(0.65, 0.35, -0.75).normalize(),
      subDir = V(-0.68, 0.25, -0.68).normalize();
    // Rich Shadow Monarch obsidian + Blood Moon + aura radial backdrop
    ctx.fillStyle = "#090712";
    ctx.fillRect(0, 0, w, h);
    let bgMain = ctx.createRadialGradient(w * 0.5, h * 0.44, 4, w * 0.5, h * 0.46, Math.max(w, h) * 0.72);
    bgMain.addColorStop(0, "rgba(124, 58, 237, 0.34)");
    bgMain.addColorStop(0.55, "rgba(38, 18, 72, 0.24)");
    bgMain.addColorStop(1, "rgba(9, 7, 18, 0)");
    ctx.fillStyle = bgMain;
    ctx.fillRect(0, 0, w, h);
    if (!v.closeUp) {
      let bgMoon = ctx.createRadialGradient(w * 0.16, h * 0.18, 2, w * 0.16, h * 0.18, Math.max(w, h) * 0.5);
      bgMoon.addColorStop(0, "rgba(225, 85, 112, 0.22)");
      bgMoon.addColorStop(1, "rgba(9, 7, 18, 0)");
      ctx.fillStyle = bgMoon;
      ctx.fillRect(0, 0, w, h);
    }

    v.scene.updateMatrixWorld();
    v.cam.updateMatrixWorld();
    let vp = new T.Matrix4().multiplyMatrices(
      v.cam.projectionMatrix,
      v.cam.matrixWorldInverse,
    );
    const sprites = [],
      pointsList = [];
    v.scene.traverseVisible((o) => {
      if (o.isSprite) {
        let pos = new T.Vector3(0, 0, 0).applyMatrix4(o.matrixWorld).applyMatrix4(vp);
        if (pos.z >= -1 && pos.z <= 1)
          sprites.push({
            x: (pos.x + 1) * w * 0.5,
            y: (1 - pos.y) * h * 0.5,
            sx: (o.scale?.x ?? 0.5) * h * 0.16,
            sy: (o.scale?.y ?? 0.5) * h * 0.16,
            col: o.material?.color?.getStyle?.() ?? "#9d6bff",
            op: o.material?.opacity ?? 0.3,
          });
        return;
      }
      if (o.isPoints && o.geometry?.attributes?.position) {
        let pa = o.geometry.attributes.position,
          colStr = o.material?.color?.getStyle?.() ?? "#c4a7ff",
          op = o.material?.opacity ?? 0.7;
        mvp.multiplyMatrices(vp, o.matrixWorld);
        for (let i = 0; i < pa.count; i++) {
          p.fromBufferAttribute(pa, i).applyMatrix4(mvp);
          if (p.z < -1 || p.z > 1 || p.x < -1 || p.x > 1 || p.y < -1 || p.y > 1)
            continue;
          pointsList.push([(p.x + 1) * w * 0.5, (1 - p.y) * h * 0.5, colStr, op]);
        }
        return;
      }
      if (!o.isMesh || o.material.isShaderMaterial) return;
      if (o.material.transparent && (o.material.opacity ?? 1) <= 0.02) return;
      if (o.material.map && o.material.transparent) return; // textured plane skipped in CPU fallback (3D rings handle it)
      let g = o.geometry.index
          ? (o.userData.cpu ??= o.geometry.toNonIndexed())
          : o.geometry,
        a = g.attributes.position,
        na = g.attributes.normal,
        c = g.attributes.color;
      if (!a) return;
      mvp.multiplyMatrices(vp, o.matrixWorld);
      let matOp = o.material.transparent ? (o.material.opacity ?? 1) : 1;
      let isBasic = !!o.material.isMeshBasicMaterial;
      let mCol = o.material.color;
      for (let i = 0; i < a.count; i += 3) {
        p.fromBufferAttribute(a, i);
        q.fromBufferAttribute(a, i + 1);
        r.fromBufferAttribute(a, i + 2);
        if (na) {
          n0.fromBufferAttribute(na, i);
          n1.fromBufferAttribute(na, i + 1);
          n2.fromBufferAttribute(na, i + 2);
          normal.set(n0.x + n1.x + n2.x, n0.y + n1.y + n2.y, n0.z + n1.z + n2.z);
          if (normal.length() < 0.001)
            normal.subVectors(q, p).cross(tmp.subVectors(r, p));
          normal.transformDirection(o.matrixWorld);
        } else {
          normal
            .subVectors(q, p)
            .cross(tmp.subVectors(r, p))
            .transformDirection(o.matrixWorld);
        }
        p.applyMatrix4(mvp);
        q.applyMatrix4(mvp);
        r.applyMatrix4(mvp);
        if (
          Math.min(p.z, q.z, r.z) < -1 ||
          Math.max(p.z, q.z, r.z) > 1 ||
          Math.min(p.x, q.x, r.x) > 1 ||
          Math.max(p.x, q.x, r.x) < -1 ||
          Math.min(p.y, q.y, r.y) > 1 ||
          Math.max(p.y, q.y, r.y) < -1
        )
          continue;
        if (c) base.fromBufferAttribute(c, i);
        else if (mCol) base.set(mCol);
        else base.set(0x888888);
        if (!isBasic) {
          let nx = normal.z < 0 ? -normal.x : normal.x,
            ny = normal.z < 0 ? -normal.y : normal.y,
            nz = Math.abs(normal.z),
            kd = Math.max(0, nx * lamp.x + ny * lamp.y + nz * lamp.z),
            fres = Math.pow(Math.max(0, 1 - nz), 2.8),
            kr = nx > 0 ? fres * nx : 0,
            ks = nx < 0 ? fres * -nx : 0;
          base.multiplyScalar(0.52 + kd * 0.6);
          if (kr > 0.04) base.lerp(rimC, Math.min(0.24, kr * 0.26));
          if (ks > 0.04) base.lerp(subC, Math.min(0.18, ks * 0.18));
        }
        tris.push([
          p.z + q.z + r.z,
          base.getStyle(),
          matOp,
          isBasic,
          (p.x + 1) * w * 0.5,
          (1 - p.y) * h * 0.5,
          (q.x + 1) * w * 0.5,
          (1 - q.y) * h * 0.5,
          (r.x + 1) * w * 0.5,
          (1 - r.y) * h * 0.5,
        ]);
      }
    });
    // Back halo sprites
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let sp of sprites) {
      let rad = Math.max(8, sp.sx);
      let g = ctx.createRadialGradient(sp.x, sp.y, 1, sp.x, sp.y, rad);
      g.addColorStop(0, sp.col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = Math.min(0.28, sp.op * 0.38);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, rad, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    // Depth-sorted triangles
    tris.sort((a, b) => b[0] - a[0]);
    for (let [, color, op, isBasic, x, y, a, b, c, d] of tris) {
      ctx.save();
      if (op < 1) {
        ctx.globalAlpha = op;
        if (isBasic) ctx.globalCompositeOperation = "lighter";
      }
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(a, b);
      ctx.lineTo(c, d);
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = color;
      ctx.lineWidth = 0.5;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // Foreground mana sparks & embers
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let [px, py, colStr, op] of pointsList) {
      ctx.globalAlpha = op * 0.72;
      ctx.fillStyle = colStr;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1, w * 0.003), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function paint(v) {
    let cv = v.canvas,
      ratio = Math.min(1.7, window.devicePixelRatio || 1.25),
      w = cv.dataset.portrait ? 142 : Math.floor(cv.clientWidth * ratio),
      h = cv.dataset.portrait ? 158 : Math.floor(cv.clientHeight * ratio);
    if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    let ctx = cv.getContext("2d");
    v.cam.aspect = w / h;
    v.cam.fov =
      v.canvas.dataset.zoom === "face"
        ? Number(v.canvas.dataset.frustum || 27)
        : v.hero
          ? 39
          : v.editor
            ? 36
            : 32;
    if (v.cam.aspect < 0.75) v.cam.fov *= Math.min(1.4, 0.75 / v.cam.aspect);
    v.cam.updateProjectionMatrix();
    if (!R && !failed) {
      try {
        R = new T.WebGLRenderer({
          antialias: true,
          alpha: false,
          powerPreference: "low-power",
        });
        R.setPixelRatio(1);
        if (T.ACESFilmicToneMapping !== undefined) {
          R.toneMapping = T.ACESFilmicToneMapping;
          R.toneMappingExposure = 1.12;
        }
        R.domElement.addEventListener("webglcontextlost", () => {
          failed = true;
        });
      } catch {
        failed = true;
      }
    }
    if (failed) {
      software(v, ctx, w, h);
      return;
    }
    let target = R.domElement;
    if (target.width < w || target.height < h)
      R.setSize(Math.max(w, target.width), Math.max(h, target.height), false);
    R.setViewport(0, 0, w, h);
    R.setScissor(0, 0, w, h);
    R.setScissorTest(true);
    R.render(v.scene, v.cam);
    ctx.drawImage(target, 0, target.height - h, w, h, 0, 0, w, h);
  }
  function frame(now) {
    request = 0;
    let idle = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gap = failed ? 600 : 50;
    if (document.hidden) return;
    if (now - last >= gap || !last) {
      last = now;
      elapsed = idle ? 0 : now * 0.001;
      for (let v of views) {
        if (
          !v.canvas.isConnected ||
          (!v.editor && $("qd").open) ||
          v.canvas.getBoundingClientRect().bottom < 0
        )
          continue;
        v.draw(elapsed);
        paint(v);
      }
    }
    if (
      !failed &&
      !idle &&
      views.some((v) => v.canvas.isConnected && (v.editor || !$("qd").open))
    )
      request = requestAnimationFrame(frame);
  }
  function run() {
    last = 0;
    if (!request) request = requestAnimationFrame(frame);
  }
  function remove(filter) {
    views = views.filter((v) => {
      if (filter(v)) {
        v.dispose();
        return false;
      }
      return true;
    });
  }
  function attach(canvas, look, stage = -1, id, ctx) {
    if (!canvas) return;
    remove((v) => !v.canvas.isConnected || v.canvas === canvas);
    views.push(sceneFor(canvas, look, stage, id, ctx));
    run();
  }
  window.addEventListener("resize", run);
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
    "change",
    run,
  );
  document.addEventListener("visibilitychange", run);
  $("qd").addEventListener("close", () => {
    remove((v) => v.canvas.id === "forgeview");
    run();
  });
  return {
    attach,
    preview: (cv, l) => {
      const v = sceneFor(cv, l, -1);
      v.draw(0);
      paint(v);
      v.dispose();
      cv.onpointerdown =
        cv.onpointermove =
        cv.onpointerup =
        cv.onpointercancel =
          null;
    },
    clear: () => remove(() => true),
    rotate: (k) => {
      let v = views.find((v) => v.editor);
      if (v) {
        v.spinBy(k);
        run();
      }
    },
    run,
  };
}
let viewer5 = null;
const Worlds = {
  clear: () => viewer5?.clear(),
  attach: (...args) => {
    if (args[0]) (viewer5 ??= initWorlds5()).attach(...args);
  },
  rotate: (a) => viewer5?.rotate(a),
  run: () => viewer5?.run(),
};

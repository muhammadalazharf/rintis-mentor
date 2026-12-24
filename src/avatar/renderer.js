function initWorlds5() {
  const T = THREE,
    PI = Math.PI,
    TAU = PI * 2;
  const ink = 0x101327,
    leather = 0x2c2032,
    black = 0x080d1c,
    steel = 0x8aa7cf,
    ivory = 0xe3f5ff,
    gold = 0xffc974,
    white = 0xffffff;
  const gems = [0x4de9ff, 0xbc83ff, 0xff6535, 0x4af8ab],
    robes = [
      0x1b3e83, 0x522e87, 0x8c2437, 0x14655c, 0x173953, 0x793136, 0x371d65,
    ],
    skin = [
      0xffd8ba, 0xefbc98, 0xe6a478, 0xc7835a, 0x9b6042, 0x78402c, 0x552f25,
      0x3c211e,
    ],
    hair = [
      0xc8efff, 0x1c1732, 0x693c28, 0xd98842, 0xd5baf4, 0x325da4, 0xe5bd70,
      0x883a5b,
    ];
  let mat = new Map(),
    R = null,
    failed = false,
    views = [],
    request = 0,
    elapsed = 0,
    last = 0;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  function group(parent, x = 0, y = 0, z = 0) {
    let g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function material(c, e = false) {
    let k = c + "_" + e;
    if (!mat.has(k))
      mat.set(
        k,
        e
          ? new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })
          : new T.MeshStandardMaterial({
              color: c,
              roughness: 0.69,
              metalness: 0.13,
              flatShading: true,
              side: T.DoubleSide,
            }),
      );
    return mat.get(k);
  }
  function obj(p, g, c, x, y, z, e = false) {
    let m = new T.Mesh(g, material(c, e));
    p.add(m);
    m.position.set(x, y, z);
    return m;
  }
  function box(p, c, x, y, z, w, h, d, e = false) {
    return obj(p, new T.BoxGeometry(w, h, d), c, x, y, z, e);
  }
  function cyl(p, c, x, y, z, r, b, h, n = 10, e = false) {
    return obj(p, new T.CylinderGeometry(r, b, h, n), c, x, y, z, e);
  }
  function rock(p, c, x, y, z, w, h, d, t = 0, e = false) {
    let o = obj(p, new T.DodecahedronGeometry(1, t), c, x, y, z, e);
    o.scale.set(w, h, d);
    return o;
  }
  function shard(p, c, x, y, z, w, h, d, e = false) {
    let m = obj(p, new T.OctahedronGeometry(1), c, x, y, z, e);
    m.scale.set(w, h, d);
    return m;
  }
  function tor(p, c, x, y, z, r, t, n = 32, e = false) {
    return obj(p, new T.TorusGeometry(r, t, 5, n), c, x, y, z, e);
  }
  function ray(p, c, a, b, r, e = false, s = r, n = 6) {
    let u = V(...a),
      v = V(...b),
      d = v.clone().sub(u),
      m = cyl(
        p,
        c,
        ...u.clone().lerp(v, 0.5).toArray(),
        s,
        r,
        d.length(),
        n,
        e,
      );
    m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    return m;
  }
  function geo(p, c, vs, e = false) {
    let g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vs.flat(), 3));
    g.computeVertexNormals();
    return obj(p, g, c, 0, 0, 0, e);
  }
  function panel(p, c, vs, e = false) {
    let tri = [];
    for (let i = 2; i < vs.length; i++) tri.push(vs[0], vs[i - 1], vs[i]);
    return geo(p, c, tri, e);
  }
  function shape(p, c, rows, n = 10, e = false) {
    let prev,
      vs = [];
    rows.forEach(([y, w, d, z = 0, x = 0]) => {
      let pts = Array.from({ length: n }, (_, j) => [
        x + Math.sin((j * TAU) / n) * w,
        y,
        z + Math.cos((j * TAU) / n) * d,
      ]);
      if (prev)
        for (let i = 0; i < n; i++) {
          let j = (i + 1) % n;
          vs.push(prev[i], prev[j], pts[j], prev[i], pts[j], pts[i]);
        }
      prev = pts;
    });
    return geo(p, c, vs, e);
  }
  function merge(g) {
    g.updateWorldMatrix(true, true);
    let inv = g.matrixWorld.clone().invert(),
      parts = [[], []],
      cols = [[], []];
    for (let m of [...g.children]) {
      if (!m.isMesh || m.material.transparent) continue;
      let a = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
      a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld));
      let i = m.material.isMeshBasicMaterial ? 1 : 0,
        c = m.material.color;
      for (let j of a.attributes.position.array) parts[i].push(j);
      for (let j = 0; j < a.attributes.position.count; j++)
        cols[i].push(c.r, c.g, c.b);
      m.geometry.dispose();
      if (a !== m.geometry) a.dispose();
      g.remove(m);
    }
    parts.forEach((vs, i) => {
      if (!vs.length) return;
      let geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(vs, 3));
      geo.setAttribute("color", new T.Float32BufferAttribute(cols[i], 3));
      geo.computeVertexNormals();
      let k = "merged" + i;
      if (!mat.has(k))
        mat.set(
          k,
          i
            ? new T.MeshBasicMaterial({
                vertexColors: true,
                side: T.DoubleSide,
              })
            : new T.MeshStandardMaterial({
                vertexColors: true,
                side: T.DoubleSide,
                roughness: 0.72,
                metalness: 0.12,
                flatShading: true,
              }),
        );
      g.add(new T.Mesh(geo, mat.get(k)));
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
  [1, 0.58, 0.22, 0.055, 0].forEach((x, i) =>
    glowpaint.addColorStop(
      [0, 0.13, 0.35, 0.68, 1][i],
      "rgba(255,255,255," + x + ")",
    ),
  );
  ctx.fillStyle = glowpaint;
  ctx.fillRect(0, 0, 128, 128);
  const halo = new T.CanvasTexture(cv);
  function sculpt6(head, look, flesh, fur, gem, cloth, rim) {
    const rig = group(head),
      dark = 0x352126,
      skinC = new T.Color(flesh),
      hairC = new T.Color(fur),
      eyeC = new T.Color(
        [0x784833, 0x327681, 0x648057, 0x70639c, 0x435376][look.eyeTint ?? 0],
      ),
      cut = look.cut;
    const n = (k) => ((look[k] ?? 50) - 50) / 50,
      cl = (x) => Math.min(1, Math.max(0, x)),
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
      nw = (male ? 0.023 : 0.019) + 0.005 * n("nose"),
      ny = -0.068 - 0.016 * n("bridge"),
      my = -0.126 - 0.006 * n("bridge"),
      mw = (male ? 0.062 : 0.059) + 0.016 * n("mouth"),
      lip = (male ? 0.0088 : 0.0125) + (male ? 0.0035 : 0.005) * n("lip");
    const rows = male
      ? [
          [-0.233, 0.012, 0.022, 0.126],
          [-0.22, 0.064 + 0.015 * chin, 0.068, 0.114],
          [-0.195, 0.106 + 0.019 * chin, 0.11, 0.078],
          [-0.153, 0.156 + 0.021 * jaw, 0.16, 0.028],
          [-0.11, 0.172 + 0.02 * jaw, 0.187, 0.01],
          [-0.05, 0.194 + 0.008 * jaw, 0.211, -0.003],
          [0.003, 0.203, 0.217, -0.005],
          [0.07, 0.204, 0.22, -0.008],
          [0.132, 0.201, 0.216, -0.012],
          [0.19, 0.188, 0.202, -0.014],
          [0.24, 0.15, 0.166, -0.012],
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
        (male ? 0.014 : 0.018) * G(x, 0.083) * G(y - my, 0.05) +
        (male ? 0.009 : 0.011) * G(ax - 0.113, 0.05) * G(y + 0.036, 0.041) -
        0.016 * G(ax - ey, 0.054) * G(y - 0.022, 0.029) +
        (male ? 0.016 : 0.009) * G(ax - 0.079, 0.058) * G(y - 0.065, 0.029) +
        ((male ? 0.045 : 0.042) + 0.012 * n("depth")) *
          G(x, nw) *
          G(y + 0.02, 0.076) +
        ((male ? 0.03 : 0.028) + 0.007 * n("depth")) *
          G(x, nw * 1.28) *
          G(y - ny, 0.021) +
        0.017 * G(ax - 1.25 * nw, 0.014) * G(y - ny + 0.005, 0.014) +
        (male ? 0.014 : 0.009) * G(x, 0.044) * G(y + 0.19, 0.024) +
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
      let c = mul(
        skinC,
        0.99 - 0.34 * socket - 0.19 * edge - 0.17 * G(y + 0.223, 0.027),
      );
      c = mix(
        c,
        0xbd5155,
        (male ? 0.04 : 0.17) * blush +
          (male ? 0.06 : 0.13) * G(x, 0.044) * G(y - ny, 0.023),
      );
      c = mix(
        c,
        0x612a36,
        0.2 * socket +
          0.36 * G(ax - nw * 0.85, 0.009) * G(y - ny + 0.009, 0.004),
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
        let [x, y, z, c] = fun(u, v);
        return [x * side, y, zf(x, y) + z, c];
      });
    for (let j of [-1, 1]) {
      ball(
        mul(skinC, 0.94),
        (male ? 0.2 : 0.195) * j,
        -0.025,
        -0.021,
        0.038,
        0.064,
        0.031,
      );
      ball(
        mul(skinC, 0.52),
        (male ? 0.214 : 0.209) * j,
        -0.019,
        0.002,
        0.017,
        0.036,
        0.009,
      );
      if (!male) {
        ball(0xc6a064, j * 0.208, -0.079, 0.003, 0.009, 0.01, 0.009);
        ball(gem, j * 0.208, -0.101, 0.006, 0.006, 0.015, 0.006, 1);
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
        eh = (male ? 0.0128 : 0.016) * es,
        irisR = (male ? 0.0158 : 0.0183) * es;
      function eye(u, v) {
        let t = u * 2 - 1,
          x = ey + w * t,
          curve = Math.pow(Math.max(0.0001, 1 - t * t), 0.69),
          y = 0.015 + (male ? 0.003 : 0.006) * t + eh * curve * (v * 1.85 - 0.8),
          z = 0.005 + 0.016 * curve * (1 - 0.2 * (v - 0.55) ** 2);
        return [x, y, z];
      }
      patch(1, 70, 27, (u, v) => {
        let [x, y, z] = eye(u, v),
          dx = (x - ey + 0.002) / irisR,
          dy = (y - 0.019) / irisR,
          r = Math.hypot(dx, dy);
        let c = mul(
          new T.Color(0xfff6ee),
          0.95 - 0.49 * Math.pow(v, 4) - 0.19 * Math.abs(2 * u - 1) ** 5,
        );
        if (r < 1) {
          c = mul(
            eyeC,
            (1.15 - 0.74 * dy) *
              (0.91 + 0.09 * Math.cos(39 * Math.atan2(dy, dx))),
          );
          if (r > 0.82) c.multiplyScalar(0.19);
          if (r < 0.44) c = new T.Color(0x120d18);
          if (v > 0.74) c.multiplyScalar(0.46);
        }
        if (
          Math.hypot(dx + j * 0.29, dy - 0.37) < 0.17 ||
          (!male && Math.hypot(dx - j * 0.31, dy + 0.42) < 0.075)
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
            y + k * v * (upper ? 0.015 : 0.009),
            z * (1 - v) ** 2 + 0.00045,
            mul(skinC, upper ? 0.51 + 0.37 * v : 1.12 - 0.12 * v),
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
                    ? 0.0014 + 0.0014 * u
                    : 0.001
                  : upper
                    ? 0.002 + 0.004 * u
                    : 0.0018),
            z + 0.002,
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
            (male ? 0.057 : 0.067) +
            (male ? 0.014 : 0.015) * n("brow") +
            (male
              ? (0.005 + 0.008 * n("arch")) * Math.sin(PI * u * 0.85)
              : (0.015 + 0.01 * n("arch")) * Math.sin(PI * u * 0.91)) +
            (male ? 0.003 : 0.002) * u +
            (v - 0.55) *
              (male
                ? 0.0125 + 0.0045 * n("browWidth")
                : 0.008 + 0.003 * n("browWidth")) *
              (1 - u ** (male ? 4 : 3));
        return [
          x,
          y,
          0.0025,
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
          0.38,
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
                ? 0.78 + v * 0.2
                : 0.9 + 0.14 * Math.sin(v * PI)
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
        (v - 0.5) * 0.0024,
      (male ? 0.002 : 0.003) + (male ? 0.006 : 0.009) * (1 - (2 * u - 1) ** 2),
      male ? mix(skinC, 0x3f2422, 0.55) : 0x5c222b,
    ]);
    const hc = hairC;
    function lock(coords, w, seed, k = 9) {
      let spline = new T.CatmullRomCurve3(coords.map((a) => V(...a))),
        up = V(0, 0, 1);
      let path = spline.getPoints(22),
        axes = path.map((p, i) => {
          let dir = path[Math.min(22, i + 1)]
              .clone()
              .sub(path[Math.max(0, i - 1)])
              .normalize(),
            a = dir.clone().cross(up).normalize();
          return [a, a.clone().cross(dir).normalize()];
        });
      patch(2, k, 22, (u, v) => {
        let i = Math.round(v * 22),
          p = path[i],
          a = axes[i],
          t = TAU * u,
          f =
            w *
            (0.48 + 0.54 * Math.sin(PI * (0.15 + 0.82 * v))) *
            Math.pow(1 - v, 0.34);
        let q = p
          .clone()
          .addScaledVector(a[0], f * Math.cos(t))
          .addScaledVector(a[1], f * 0.51 * Math.sin(t));
        return [
          q.x,
          q.y,
          q.z,
          mul(
            hc,
            (0.85 +
              0.27 * Math.cos(seed * 43 + 19 * t) +
              0.09 * Math.sin(t * 49)) *
              (0.69 + 0.48 * Math.sin(PI * v)),
          ),
        ];
      });
    }
    if (male) {
      // Ring-conformed scalp hair shell with crisp masculine hairline, sideburns, ear clearance & nape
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
        // Undercut: close tapered fade sides + bold swept-back textured crown
        for (let i = -8; i <= 8; i++) {
          let f = i / 8,
            x = f * 0.148;
          lock(
            [
              [x * 0.88, 0.168, 0.214 - 0.032 * Math.abs(f)],
              [x * 1.0, 0.285 + 0.03 * (1 - f * f), 0.185 - 0.04 * Math.abs(f)],
              [x * 1.08, 0.34 + 0.02 * Math.cos(i * 1.6), 0.02],
              [x * 1.02, 0.275, -0.175],
              [x * 0.85, 0.11, -0.25],
            ],
            0.036 + 0.008 * Math.cos(i * 2.1),
            i + 11,
          );
        }
      } else if (cut === 1) {
        // Cepak: crisp crew/buzz cut with short tight forward-textured crown tufts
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
            0.028,
            i + 20,
          );
        }
      } else if (cut === 2) {
        // Belah tengah: modern layered two-block curtain bangs + neat tapered back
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
                  0.076 + 0.018 * Math.sin(i * 1.4),
                  0.19 - 0.11 * f,
                ],
              ],
              0.034 + 0.006 * Math.cos(i * 1.8),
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
              0.034,
              i + 5,
            );
          }
        }
      } else if (cut === 3) {
        // Sisir samping: sharp diagonal side-part swept cleanly across forehead
        for (let i = 0; i < 12; i++) {
          let f = i / 11;
          lock(
            [
              [-0.142 + 0.03 * f, 0.225 + 0.075 * f, 0.165 + 0.045 * (1 - f)],
              [-0.01, 0.258 + 0.062 * (1 - f * 0.4), 0.222 - 0.07 * f],
              [0.142, 0.198 + 0.052 * (1 - f), 0.192 - 0.13 * f],
              [0.214, 0.11 + 0.025 * f, 0.06 - 0.21 * f],
            ],
            0.037,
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
              0.027,
              i + 4,
            );
          }
        }
      } else {
        // Gondrong: medium-long masculine hair swept back behind ears with angular back layers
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
            0.039 + 0.008 * Math.cos(i * 2),
            i + 15,
          );
        }
      }
      // Clean back-of-nape fill for short styles so head never shows bare gaps when rotated
      if (cut !== 4) {
        for (let i = -6; i <= 6; i++) {
          let x = i * 0.026;
          lock(
            [
              [x, 0.17, -0.18],
              [x * 1.02, 0.05, -0.24],
              [x * 0.9, -0.075, -0.215],
            ],
            0.029,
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
            0.032 + 0.011 * Math.cos(i * 2),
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
              0.044,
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
              0.037,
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
            0.003 + i * 0.0019,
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
              0.0037 + 0.002 * Math.sin(6 * f),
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
              0.024,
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
              0.032,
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
            0.044,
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
      let material =
        i === 1
          ? new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
          : new T.MeshStandardMaterial({
              vertexColors: true,
              side: T.DoubleSide,
              metalness: i === 2 ? 0.16 : 0,
              roughness: i === 2 ? 0.39 : 0.76,
            });
      material.userData.unique = true;
      let m = new T.Mesh(a, material);
      rig.add(m);
    }
  }

  function avatar(scene, look) {
    const { aura, body, face, cut, shade, gear, weap } = look,
      c = gems[aura],
      cloth = robes[gear],
      rim = gear > 3 ? gold : steel,
      fur = hair[shade];
    const hue = ((look.warmth ?? 50) - 50) / 50,
      basePigment = new T.Color(skin[face]);
    basePigment.r *= 1 + 0.12 * hue;
    basePigment.g *= 1 + 0.045 * hue;
    basePigment.b *= 1 - 0.37 * hue;
    const flesh = basePigment.getHex();
    const root = group(scene),
      upper = group(root, 0, 1.03, 0),
      head = group(upper, 0, 1.11, 0.02),
      cape = group(upper, 0, 0.75, -0.15),
      arms = [];
    const male = look.gender === 1;
    const wide =
      [1, 0.86, 1.13][body] *
      (male ? 1.08 : 0.96) *
      (1 + ((look.shoulders ?? 50) - 50) * 0.0024);
    upper.scale.x = wide;
    for (let j of [-1, 1]) {
      let a = j * 0.17,
        b = j * 0.225;
      ray(root, ink, [a, 1.08, 0], [b, 0.58, 0.05], 0.147, false, 0.112, 8);
      ray(
        root,
        leather,
        [b, 0.62, 0.05],
        [b, 0.13, -0.03],
        0.114,
        false,
        0.081,
        8,
      );
      ray(
        root,
        cloth,
        [b, 0.52, 0.04],
        [b, 0.21, -0.01],
        0.125,
        false,
        0.098,
        8,
      );
      rock(root, black, b, 0.098, 0.055, 0.15, 0.106, 0.229);
      shard(root, rim, b, 0.144, 0.16, 0.096, 0.06, 0.113);
      shard(root, rim, b, 0.59, 0.136, 0.116, 0.133, 0.046);
      shard(root, ink, b, 0.583, 0.16, 0.096, 0.09, 0.035);
      shard(root, c, b, 0.598, 0.198, 0.027, 0.052, 0.018, true);
      for (let y of [0.23, 0.45, 0.74])
        cyl(
          root,
          y === 0.74 ? leather : rim,
          b,
          y,
          0.008,
          0.119,
          0.12,
          0.026,
          9,
        );
    }
    shape(
      upper,
      ink,
      [
        [-0.08, 0.32, 0.206],
        [0.18, male ? 0.285 : 0.253, male ? 0.185 : 0.171],
        [0.43, 0.315, 0.19],
        [0.69, 0.451, 0.232],
        [0.77, 0.34, 0.2],
        [0.86, 0.16, 0.15],
      ],
      12,
    );
    shape(
      upper,
      cloth,
      [
        [0.24, 0.269, 0.187],
        [0.53, 0.39, 0.252],
        [0.71, 0.465, 0.235],
        [0.78, 0.34, 0.209],
      ],
      10,
    );
    for (let j of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        let y = 0.4 - k * 0.086;
        panel(upper, k === 1 ? cloth : ink, [
          [0, y - 0.09, 0.225],
          [j * 0.291, y + 0.023, 0.106],
          [j * 0.285, y + 0.126, 0.13],
          [0, y + 0.027, 0.257],
        ]);
        ray(
          upper,
          rim,
          [0, y - 0.09, 0.228],
          [j * 0.287, y + 0.025, 0.108],
          0.009,
        );
      }
      panel(upper, rim, [
        [0, 0.38, 0.26],
        [j * 0.37, 0.69, 0.166],
        [j * 0.397, 0.798, 0.14],
        [0, 0.54, 0.279],
      ]);
      panel(upper, ink, [
        [0, 0.45, 0.265],
        [j * 0.347, 0.705, 0.186],
        [j * 0.34, 0.759, 0.181],
        [0, 0.58, 0.294],
      ]);
      ray(
        upper,
        c,
        [j * 0.065, 0.53, 0.292],
        [j * 0.285, 0.684, 0.231],
        0.009,
        true,
      );
      panel(upper, cloth, [
        [j * 0.03, 0.102, 0.218],
        [j * 0.268, 0.122, 0.113],
        [j * 0.36, -0.25, 0.185],
        [j * 0.21, -0.41, 0.24],
      ]);
      ray(
        upper,
        rim,
        [j * 0.21, -0.41, 0.245],
        [j * 0.032, 0.09, 0.224],
        0.012,
      );
      let arm = group(upper, j * 0.431, 0.669, 0);
      arms.push(arm);
      ray(
        arm,
        ink,
        [0, 0, 0],
        [j * 0.075, -0.36, 0.006],
        0.13,
        false,
        0.104,
        8,
      );
      ray(
        arm,
        black,
        [j * 0.075, -0.36, 0.006],
        [j * 0.093, -0.698, 0.09],
        0.102,
        false,
        0.066,
        8,
      );
      for (let k = 0; k < 3; k++) {
        let y = -0.43 - 0.086 * k;
        shard(
          arm,
          k === 1 ? rim : cloth,
          j * 0.091,
          y,
          0.06,
          0.127,
          0.14,
          0.119,
        );
      }
      rock(arm, leather, j * 0.092, -0.727, 0.114, 0.094, 0.127, 0.104);
      for (let k = 0; k < 2; k++) {
        let yy = 0.142 - k * 0.123;
        shape(
          arm,
          k === 1 ? cloth : ink,
          [
            [yy - 0.17, 0.208, 0.217, 0, j * 0.03],
            [yy - 0.104, 0.221, 0.223, 0, j * 0.03],
            [yy + 0.04, 0.145, 0.18, 0, j * 0.013],
            [yy + 0.08, 0.02, 0.026],
          ],
          8,
        );
        ray(
          arm,
          rim,
          [-j * 0.119, yy - 0.079, 0.162],
          [j * 0.082, yy - 0.141, 0.224],
          0.018,
        );
        ray(
          arm,
          rim,
          [j * 0.082, yy - 0.141, 0.224],
          [j * 0.24, yy - 0.066, 0.087],
          0.018,
        );
      }
      shard(arm, c, j * 0.09, 0.053, 0.215, 0.035, 0.076, 0.024, true);
      if (gear >= 4)
        for (let k = 0; k < 3; k++) {
          let m = shard(
            arm,
            k === 0 ? rim : cloth,
            j * (0.1 + 0.065 * k),
            0.13,
            0.02 - 0.076 * k,
            0.084,
            0.27 - k * 0.03,
            0.074,
          );
          m.rotation.z = -j * (0.46 + k * 0.19);
        }
      arm.rotation.z = j * 0.095;
    }
    shape(
      upper,
      leather,
      [
        [0.015, 0.31, 0.214],
        [0.12, 0.294, 0.207],
      ],
      12,
    );
    box(upper, rim, 0, 0.07, 0.222, 0.139, 0.108, 0.03);
    shard(upper, c, 0, 0.07, 0.251, 0.051, 0.05, 0.021, true);
    for (let i = 0; i < 7; i++) {
      let x = (i - 3) * 0.125,
        l = 1.43 + 0.12 * Math.cos(i * 3) - (i === 0 || i === 6 ? 0.165 : 0),
        z = -0.61 + 0.07 * Math.cos(i * 2);
      let v = [x * 0.73, 0.01, -0.016],
        u = [(x + 0.13) * 0.73, 0.01, -0.016],
        a = [x * 1.54, -l, z],
        b = [(x + 0.128) * 1.54, -l + 0.12, z - 0.03],
        q = [x * 1.2, -0.66, -0.24],
        t = [(x + 0.151) * 1.2, -0.66, -0.24];
      panel(cape, cloth, [v, u, t, q]);
      panel(cape, cloth, [q, t, b, a]);
      ray(cape, rim, a, b, 0.009);
      if (i === 0 || i === 6)
        ray(cape, c, i === 0 ? q : t, i === 0 ? a : b, 0.014, true);
    }
    for (let j of [-1, 1]) {
      ray(cape, rim, [0, -0.18, -0.16], [j * 0.2, -0.46, -0.29], 0.023);
      ray(cape, c, [j * 0.2, -0.46, -0.29], [0, -0.8, -0.41], 0.017, true);
    }
    shard(cape, c, 0, -0.446, -0.336, 0.09, 0.18, 0.055, true);
    for (let k = 0; k < 5; k++) {
      let t = tor(
        upper,
        k === 0 ? cloth : k === 3 ? 0x252741 : ink,
        0,
        0.777 + k * 0.032,
        0,
        0.266 - k * 0.014,
        0.063 - k * 0.006,
        48,
      );
      t.rotation.x = 1.36;
      t.rotation.y = k * 0.047;
      t.scale.x = 1.23;
      if (k === 3) {
        let s = tor(
          upper,
          0x987953,
          0,
          0.789 + k * 0.032,
          0,
          0.266 - k * 0.014 + 0.037,
          0.0024,
          64,
        );
        s.rotation.copy(t.rotation);
        s.scale.x = 1.23;
      }
    }
    shard(upper, rim, 0, 0.679, 0.297, 0.116, 0.171, 0.048);
    shard(upper, c, 0, 0.683, 0.333, 0.074, 0.131, 0.041, true);
    glow(upper, c, 0, 0.69, 0.37, 0.49, 0.46);
    const norm = (k) => ((look[k] ?? 50) - 50) / 50;
    const tall = 1 + 0.067 * norm("height"),
      tilt = norm("stance") * 0.087;
    root.scale.y = tall;
    upper.rotation.x = tilt;
    head.rotation.z = 0;
    head.position.y = 1.202;
    head.scale.set(
      (1 / wide) * (1 + 0.1 * norm("width")),
      1 + 0.1 * norm("length"),
      1,
    );
    cyl(
      upper,
      flesh,
      0,
      0.942,
      -0.014,
      male ? 0.128 : 0.108,
      male ? 0.142 : 0.12,
      0.243,
      24,
    );
    sculpt6(head, look, flesh, fur, c, cloth, rim);
    const weapon = group(arms[1], 0.094, -0.726, 0.115);
    weapon.rotation.z = -0.19;
    weapon.rotation.x = 0.24;
    if (weap === 1 || weap === 3) {
      let blade = weap === 3 ? 0xc4efff : steel;
      cyl(weapon, leather, 0, 0.025, 0, 0.033, 0.033, 0.42);
      shard(weapon, rim, 0, -0.195, 0, 0.055, 0.089, 0.051);
      shard(weapon, rim, 0, 0.211, 0, 0.22, 0.044, 0.045);
      shard(weapon, c, 0, 0.235, 0, 0.084, 0.139, 0.062, true);
      shape(
        weapon,
        blade,
        [
          [0.245, 0.046, 0.02],
          [0.47, 0.094, 0.037],
          [1.1, 0.064, 0.026],
          [1.36, 0.001, 0.001],
        ],
        4,
        weap === 3,
      );
      shard(
        weapon,
        weap === 3 ? 0x237fb9 : c,
        0,
        0.677,
        0.036,
        0.033,
        0.486,
        0.014,
        true,
      );
      weapon.rotation.z = -0.49;
      weapon.rotation.x = 0.09;
    } else {
      cyl(weapon, ink, 0, 0.236, 0, 0.03, 0.044, 2.02, 9);
      for (let y of [-0.72, -0.175, 0.158, 1, 1.12])
        cyl(weapon, rim, 0, y, 0, 0.046, 0.046, 0.063);
      if (weap === 2) {
        tor(weapon, rim, 0, 1.334, 0, 0.218, 0.024, 8);
        tor(weapon, c, 0, 1.334, 0, 0.192, 0.011, 8, true);
      }
      shard(
        weapon,
        c,
        0,
        1.32,
        0,
        weap === 2 ? 0.114 : 0.064,
        0.19,
        0.079,
        true,
      );
      glow(weapon, c, 0, 1.333, 0, 0.58);
    }
    if (gear === 6)
      for (let j of [-1, 1])
        for (let i = 0; i < 5; i++) {
          let a = j * (0.5 + i * 0.095);
          ray(
            upper,
            i % 2 ? cloth : rim,
            [j * 0.2, 0.36, -0.235],
            [a, 1.29 - i * 0.195, -0.52],
            0.099,
            false,
            0.002,
          );
        }

    if (look.relic7 === 1) {
      tor(head, 0xffbd42, 0, 0.12, -0.34, 0.398, 0.013, 48, true);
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
          true,
        ).rotation.z = -th;
      }
    } else if (look.relic7 === 2) {
      for (let side of [-1, 1])
        for (let j = 0; j < 5; j++) {
          let x = side * (0.67 + 0.074 * j),
            y = 0.21 + 0.164 * j;
          shard(upper, 0x402660, x, y, -0.31, 0.103, 0.48, 0.068).rotation.z =
            -side * (1.43 - j * 0.148);
          shard(
            upper,
            j % 2 ? 0xffb260 : 0xffe3aa,
            x,
            y + 0.03,
            -0.236,
            0.045,
            0.455,
            0.024,
            true,
          ).rotation.z = -side * (1.43 - j * 0.148);
        }
    }
    [head, arms[0], arms[1], cape, weapon, upper, root].forEach(merge);
    return {
      root,
      upper,
      arms,
      head,
      cape,
      weapon,
      pose(t, mode = 0) {
        let v = Math.sin(t * 1.86);
        upper.position.y = 1.03 + v * 0.008;
        head.rotation.y = 0.035 * Math.sin(t * 0.74);
        head.rotation.x = 0.019 * Math.sin(t * 1.2) - tilt * 0.7;
        cape.rotation.x = 0.052 * Math.sin(t * 1.68);
        arms[1].rotation.x = -0.15 + 0.044 * v;
        arms[0].rotation.x =
          mode === 2 || mode === 4
            ? -0.86 + 0.22 * Math.cos(t * 2.11)
            : mode === 3
              ? -1.13 + 0.48 * Math.sin(t * 3.3)
              : -0.078 + 0.046 * Math.cos(t * 1.66);
        arms[0].rotation.z = mode === 2 ? 0.31 : -0.07;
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
      col = gems[cfg.aura],
      tone = hero
        ? [
            0x43deff, 0xffc86f, 0x44eee3, 0xffa360, 0xbfacee, 0x6debaf,
            0xb8afff,
          ][stage]
        : col;
    let cam = new T.PerspectiveCamera(
      hero ? 39 : editor ? 37 : 33,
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
    add(-4, 6, 4, 0xfff5ef, creator ? 2 : 2.3);
    add(3, 3, -4, creator ? 0xa4c5ff : tone, creator ? 4.4 : 3.8);
    add(2, 1, 3, 0x88aaff, creator ? 0.69 : 1.3);
    scene.add(new T.HemisphereLight(0xc2dcff, 0x674769, 1.13));
    let island = group(scene),
      spin = [],
      fog = hero ? 0x143862 : 0x0a1934;
    scene.background = new T.Color(0x061025);
    scene.fog = new T.FogExp2(fog, hero ? 0.056 : 0.024);
    let rng = (stage + 4) * 2591;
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
      let design = pal || 0x1b2b4b;
      cyl(island, design, x, y + h * 0.47, z, w * 0.85, w, h, 7);
      cyl(island, steel, x, y + h, z, w * 1.13, w, 0.092, 7);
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
          true,
        );
    }
    function stoneCircle(r) {
      for (let i = 0; i < 20; i++) {
        let a = (TAU * i) / 20,
          k = cyl(
            island,
            0x1c3252,
            r * Math.cos(a),
            -0.042,
            r * Math.sin(a),
            0.125,
            0.134,
            0.104,
            6,
          );
        k.rotation.y = a;
      }
      for (let rad of [r - 0.11, r + 0.11])
        tor(island, tone, 0, 0.008, 0, rad, 0.009, 64, true).rotation.x =
          PI / 2;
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
            "varying vec3 v;uniform vec3 sun;void main(){vec3 d=normalize(v);float a=clamp(0.95-2.9*d.y,0.,1.);float n=pow(max(0.,dot(d,normalize(vec3(.2,.09,-1.)))),20.);vec3 c=mix(vec3(.013,.043,.145),vec3(.12,.31,.56),a)+sqrt(sun)*n*.42;gl_FragColor=vec4(c,1.);}",
        }),
      );
      scene.add(sky);
      for (let i = 0; i < 31; i++) {
        let x = (rand() - 0.5) * 40,
          hh = rand() * 4 + 1 + Math.abs(x) * 0.32,
          z = -8 - rand() * 17;
        let cliff = shard(
          island,
          i % 2 ? 0x183159 : 0x324867,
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
          rock(island, 0x142441, x, y - 1, z, 2, 1.88, 1.54);
          tower(x, y, z, 0.29 + 0.22 * rand(), 1.96 + rand() * 1.48);
          for (let k = 0; k < 3; k++)
            shard(
              island,
              0x1a568d,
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
          [0x102442, 0x152d46, 0x203251][i % 3],
          Math.cos(a) * r,
          -0.81 - rand() * 0.52,
          Math.sin(a) * r,
          0.4 + rand(),
          1,
          0.43 + rand(),
        );
        m.rotation.y = rand() * 3;
      }
      cyl(island, 0x253558, 0, -0.195, 0, 3.53, 3.75, 0.34, 14);
      for (let j = -3; j <= 3; j++) {
        let row = box(
          island,
          j % 2 ? 0x233252 : 0x1c2d46,
          0,
          -0.029,
          j * 0.66,
          5.47,
          0.04,
          0.639,
        );
        row.rotation.y = 0;
      }
      stoneCircle(1.79);
      hero3.root.position.set(-0.54, 0.02, 0.96);
      hero3.root.scale.setScalar(0.81);
      hero3.root.rotation.y = 2.52;
      if (stage === 0 || stage >= 5) {
        let gate = group(scene, 0.63, 1.74, -2.78);
        spin.push([gate, 0.045]);
        for (let j = 0; j < 4; j++) {
          let r = tor(
            gate,
            j % 2 ? tone : 0x658dd4,
            0,
            0,
            0,
            1.57 + j * 0.132,
            j % 2 ? 0.025 : 0.075,
            4,
            !!(j % 2),
          );
          r.rotation.z = 0;
        }
        tor(gate, tone, 0, 0, 0.01, 1.176, 0.016, 48, true);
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
            true,
          ).rotation.z = a + PI / 2;
        }
        for (let j of [-1, 1]) {
          tower(0.63 + j * 1.9, -0.4, -2.95, 0.255, 2.9);
          shard(gate, tone, j * 1.92, 0, 0, 0.064, 0.33, 0.09, true);
        }
        if (stage === 5) {
          ray(gate, white, [-0.54, 0, 0.36], [-0.21, -0.32, 0.36], 0.079, true);
          ray(
            gate,
            white,
            [-0.21, -0.32, 0.36],
            [0.56, 0.51, 0.36],
            0.079,
            true,
          );
        } else if (stage === 6) {
          for (let j of [-1, 1]) {
            let a = shard(
              gate,
              j < 0 ? tone : gold,
              j * 0.238,
              0.121,
              0.34,
              0.114,
              0.503,
              0.097,
              true,
            );
            a.rotation.z = -0.56 * j;
          }
          shard(gate, white, 0, -0.396, 0.33, 0.089, 0.28, 0.074, true);
        } else {
          shard(gate, col, 0, 0, 0, 0.42, 0.853, 0.35);
          shard(gate, white, 0, 0, 0.33, 0.074, 0.59, 0.064, true);
        }
        tor(gate, tone, 0, 0, 0.09, 0.89, 0.03, 4, true);
        glow(gate, tone, 0, 0, 0.54, 4.7, stage === 0 ? 0.95 : 0.46);
        glow(gate, ivory, 0, 0, 0.64, 1.4, stage === 0 ? 0.95 : 0.12);
        glow(gate, tone, 0, 0.03, 0.7, 0.32, 1, 23);
        merge(gate);
        beam(tone, 1.1, 1.76, -1, 12, 6);
      } else {
        let roof =
          context === "kampus"
            ? 0x254f9d
            : context === "pedagang"
              ? 0x9f3541
              : 0x1a665d;
        for (let x of [-2.45, 2.55]) {
          box(island, 0x273e65, x, 1.01, -4.5, 3.9, 2.7, 1.66);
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
              true,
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
          box(island, gold, 1.13 + j * 1.34, 2, -1.87, 0.25, 0.33, 0.25, true);
          glow(island, gold, 1.13 + j * 1.34, 2, -1.64, 0.9);
        }
        for (let i = 0; i < 9; i++) {
          let m = box(
            island,
            i % 2 === 0 ? roof : 0xe4ceac,
            -0.15 + i * 0.32,
            2.73,
            -1.84,
            0.315,
            0.105,
            1.56,
          );
          m.rotation.x = 0.16;
        }
        if (stage !== 3) {
          golem = avatar(scene, {
            ...cfg,
            aura: 2,
            body: 1,
            gear: 3,
            cut: 2,
            shade: 2,
            weap: 0,
          });
          golem.root.position.set(1.32, 0.02, -1.44);
          golem.root.rotation.y = -0.48;
          golem.root.scale.setScalar(0.77);
          golem.weapon.visible = false;
        }
        if (stage >= 3) {
          box(island, 0x77503a, 0.88, 0.793, -0.37, 2.31, 0.16, 1.13);
          for (let i of [-0.12, 1.86])
            for (let j of [-0.78, 0.071])
              box(island, leather, i, 0.39, j, 0.136, 0.8, 0.14);
          let page = group(scene, 0.778, 1.32, -0.401);
          spin.push([page, 0.14]);
          box(page, gold, 0, 0, 0, 0.731, 0.83, 0.055);
          box(page, 0xe5f6f3, 0, 0, 0.042, 0.67, 0.773, 0.025, true);
          let n = Number((roleId || "I01").slice(1)) || 1;
          if (n === 1) {
            shard(page, roof, 0, 0.091, 0.076, 0.247, 0.21, 0.035);
            box(page, ink, 0, -0.19, 0.074, 0.501, 0.046, 0.026);
          } else if (n === 6) {
            box(page, ink, 0, 0.02, 0.097, 0.63, 0.43, 0.135);
            box(page, ink, -0.14, 0.237, 0.079, 0.21, 0.103, 0.131);
            tor(page, gold, 0.044, 0.02, 0.18, 0.158, 0.028, 16, true);
            tor(page, steel, 0.044, 0.02, 0.19, 0.1, 0.016, 16);
            shard(page, col, 0.044, 0.02, 0.18, 0.067, 0.069, 0.08, true);
            box(page, white, -0.191, 0.146, 0.174, 0.081, 0.045, 0.021, true);
          } else if (n === 7) {
            box(page, 0xc24566, 0, 0.25, 0.09, 0.7, 0.157, 0.084);
            for (let j of [-1, 1])
              box(page, ink, 0.19 * j, 0.328, 0.117, 0.05, 0.16, 0.048);
            for (let k = 0; k < 9; k++)
              box(
                page,
                k === 4 ? 0xc24566 : roof,
                ((k % 3) - 1) * 0.184,
                0.07 - Math.floor(k / 3) * 0.156,
                0.096,
                0.108,
                0.083,
                0.053,
              );
          } else if (n === 3) {
            for (let i = 0; i < 3; i++) {
              let tag = group(page, 0, 0.242 - i * 0.24, 0.098);
              box(
                tag,
                [roof, 0x188976, 0xa75123][i],
                0,
                0,
                0,
                0.56,
                0.18,
                0.044,
              );
              box(tag, white, 0.058, 0, 0.025, 0.295, 0.029, 0.02, true);
              tor(tag, gold, -0.17, 0, 0.04, 0.034, 0.013, 10, true);
              merge(tag);
            }
          } else if (n === 4) {
            for (let i = 0; i < 3; i++) {
              let y = 0.238 - i * 0.24;
              rock(
                page,
                [0xcb5315, 0x428730, 0xb52c2f][i],
                -0.176,
                y,
                0.094,
                0.089,
                0.078,
                0.065,
              );
              box(page, ink, 0.082, y, 0.08, 0.249, 0.038, 0.027);
              box(page, gold, 0.16, y - 0.073, 0.08, 0.115, 0.024, 0.022);
            }
          } else {
            for (let i = 0; i < 5; i++) {
              box(
                page,
                ink,
                0.055,
                0.273 - 0.135 * i,
                0.076,
                0.403,
                0.035,
                0.024,
              );
              box(
                page,
                roof,
                -0.231,
                0.27 - 0.135 * i,
                0.075,
                0.074,
                0.071,
                0.027,
              );
            }
            if (n === 2)
              for (let j = 0; j < 3; j++)
                box(
                  page,
                  roof,
                  0.174 * j - 0.151,
                  -0.06 + 0.04 * j,
                  0.123,
                  0.092,
                  0.24 + 0.08 * j,
                  0.071,
                );
            if (n === 5)
              for (let j = 0; j < 2; j++) {
                box(
                  page,
                  j ? roof : 0xa55231,
                  0.167 * (j ? 1 : -1),
                  -0.19,
                  0.16,
                  0.271,
                  0.29,
                  0.22,
                );
                box(
                  page,
                  gold,
                  0.167 * (j ? 1 : -1),
                  -0.19,
                  0.29,
                  0.046,
                  0.291,
                  0.025,
                  true,
                );
              }
            if (n === 8) {
              tor(page, gold, -0.14, 0.062, 0.14, 0.113, 0.043, 14, true);
              box(page, ink, 0.097, 0.062, 0.134, 0.275, 0.064, 0.067);
              box(page, ink, 0.194, 0.009, 0.139, 0.067, 0.102, 0.067);
            }
          }
          if (stage === 4)
            for (let i = 0; i < 8; i++)
              cyl(
                island,
                gold,
                1.52,
                0.897 + i * 0.042,
                -0.25,
                0.145,
                0.145,
                0.036,
                12,
              );
          merge(page);
        } else {
          let signal = group(scene, 1.3, 2.34, -1.34);
          spin.push([signal, 0.16]);
          tor(signal, tone, 0, 0, 0, 0.32, 0.02, 4, true);
          shard(signal, white, 0, 0.064, 0, 0.054, 0.125, 0.04, true);
          shard(signal, white, 0, -0.113, 0, 0.042, 0.048, 0.04, true);
          glow(signal, tone, 0, 0, 0.04, 0.92, 0.75);
          merge(signal);
        }
        beam(tone, 0.96, 1.58, 0.36, 4, 5);
      }
      cam.position.set(0.18, 1.84, 6.14);
      cam.lookAt(0.18, 1.29, 0);
    } else {
      hero3.root.rotation.y = creator ? 0 : -0.13;
      cyl(island, 0x112038, 0, -0.152, 0, 1.09, 1.2, 0.27, 16);
      stoneCircle(0.94);
      for (let n = 0; n < 3; n++) {
        let disk = tor(
          island,
          n === 0 ? col : 0x27578b,
          0,
          1.69,
          -0.863,
          1.03 + n * 0.18,
          n === 0 ? 0.008 : 0.013,
          n === 1 ? 8 : 60,
          true,
        );
        disk.rotation.z = 0.37;
      }
      glow(scene, col, 0, 1.84, -1.02, 4.68, 0.65);
      for (let j = 0; j < 24; j++) {
        let a = (j * TAU) / 24;
        shard(
          island,
          col,
          1.107 * Math.cos(a),
          1.69 + Math.sin(a) * 1.107,
          -0.853,
          0.018,
          j % 3 ? 0.038 : 0.105,
          0.02,
          true,
        ).rotation.z = a - PI / 2;
      }
      beam(col, -0.42, 1.6, 0.78, 0.24, 3);
      add(0.6, -1.3, 3, 0xffd6b9, creator ? 0.45 : 1.13);
      let ht = hero3.root.scale.y;
      cam.position.set(0, editor ? 1.52 : 2.21, editor ? 4.85 : 2.79);
      cam.lookAt(0, (editor ? 1.26 : 1.875) * ht, 0);
      if (creator) {
        let cy = closeUp ? 2.175 * ht : 1.33 * ht;
        hero3.root.rotation.y = -0.34;
        island.visible = !closeUp;
        scene.children
          .filter((m) => m.isSprite)
          .forEach((m) => (m.visible = !closeUp));
        scene.background = new T.Color(0x061022);
        cam.position.set(
          0,
          cy + (closeUp ? 0.045 : 0.24),
          closeUp ? 1.92 : 5.2,
        );
        cam.lookAt(0, cy, 0);
        if (closeUp) {
          glow(scene, 0x246ca8, 0, cy, -1.12, 3.7, 0.68);
          glow(scene, 0x46b8e8, -0.68, cy - 0.18, -1.44, 3.5, 0.22);
        }
      }
    }
    merge(island);
    let spots = new T.BufferGeometry(),
      arr = [];
    for (let j = 0; j < 185; j++)
      arr.push((rand() - 0.5) * 13, rand() * 7 - 1, rand() * -6 + 0.9);
    spots.setAttribute("position", new T.Float32BufferAttribute(arr, 3));
    let specks = new T.Points(
      spots,
      new T.PointsMaterial({
        color: tone,
        transparent: true,
        size: 0.032,
        opacity: 0.87,
        blending: T.AdditiveBlending,
      }),
    );
    scene.add(specks);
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
      spinBy: (d) => {
        yaw += d;
        canvas.dataset.rot = yaw;
      },
      draw(t) {
        hero3.root.rotation.y = base + yaw + Math.sin(t * 0.48) * 0.072;
        hero3.pose(t, hero ? stage : 0);
        if (golem) golem.pose(t + 1.68, 2);
        specks.position.y = 0.48 * Math.sin(t * 0.34);
        specks.rotation.y = t * 0.031;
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
            (o.material.userData.unique ||
              !o.isMesh ||
              o.material.isShaderMaterial)
          )
            o.material.dispose();
        });
      },
    };
  }
  function software(v, ctx, w, h) {
    const T = THREE;
    let tris = [],
      mvp = new T.Matrix4(),
      tmp = new T.Vector3(),
      normal = new T.Vector3(),
      p = new T.Vector3(),
      q = new T.Vector3(),
      r = new T.Vector3(),
      base = new T.Color(),
      lamp = V(-0.4, 0.8, 1).normalize();
    ctx.fillStyle = "#061022";
    ctx.fillRect(0, 0, w, h);
    v.scene.updateMatrixWorld();
    v.cam.updateMatrixWorld();
    let vp = new T.Matrix4().multiplyMatrices(
      v.cam.projectionMatrix,
      v.cam.matrixWorldInverse,
    );
    v.scene.traverseVisible((o) => {
      if (!o.isMesh || o.material.isShaderMaterial) return;
      let g = o.geometry.index
          ? (o.userData.cpu ??= o.geometry.toNonIndexed())
          : o.geometry,
        a = g.attributes.position,
        c = g.attributes.color;
      if (!a || !c) return;
      mvp.multiplyMatrices(vp, o.matrixWorld);
      let xy = [];
      for (let i = 0; i < a.count; i += 3) {
        p.fromBufferAttribute(a, i);
        q.fromBufferAttribute(a, i + 1);
        r.fromBufferAttribute(a, i + 2);
        normal
          .subVectors(q, p)
          .cross(tmp.subVectors(r, p))
          .transformDirection(o.matrixWorld);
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
        base
          .fromBufferAttribute(c, i)
          .multiplyScalar(
            o.material.isMeshBasicMaterial
              ? 1
              : 0.48 + Math.abs(normal.dot(lamp)) * 0.69,
          );
        tris.push([
          p.z + q.z + r.z,
          base.getStyle(),
          (p.x + 1) * w * 0.5,
          (1 - p.y) * h * 0.5,
          (q.x + 1) * w * 0.5,
          (1 - q.y) * h * 0.5,
          (r.x + 1) * w * 0.5,
          (1 - r.y) * h * 0.5,
        ]);
      }
    });
    tris.sort((a, b) => b[0] - a[0]);
    for (let [, color, x, y, a, b, c, d] of tris) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(a, b);
      ctx.lineTo(c, d);
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = color;
      ctx.lineWidth = 0.45;
      ctx.fill();
      ctx.stroke();
    }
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
            ? 37
            : 33;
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

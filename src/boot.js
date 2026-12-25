(function initMonarchVFX() {
  const c = document.getElementById("lumBg");
  if (!c) return;
  const ctx = c.getContext?.("2d");
  if (!ctx) return;
  const reduced = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  )?.matches;
  const manaPalette = ["#c4a7ff", "#a283fb", "#72c8ff", "#f4f4fd"];
  const emberPalette = ["#ff7e47", "#ff9c59", "#e15570"];
  const spotSel =
    ".sysWin, .rpanel5, .lead5, .method5, #arrival5 fieldset span, #mentor8 .picks9 button, #mentor8 .lencana8 li, #mentor8 .entry8";
  let w = 0,
    h = 0,
    raf = 0,
    nextBolt = 2.0,
    orbTimer = 0;
  let ptrX = 0.5,
    ptrY = 0.35,
    curX = 0.5,
    curY = 0.35;
  const seeded = (i, mul, off) => ((i * mul + off) % 233280) / 233280;

  const wisps = Array.from({ length: 22 }, (_, i) => ({
    x: seeded(i, 6271, 31991),
    y: seeded(i, 4919, 87113),
    r: 36 + (i % 5) * 18,
    vy: 0.018 + (i % 4) * 0.008,
    sway: 0.012 + (i % 3) * 0.008,
    ph: i * 1.13,
    a: 0.055 + (i % 4) * 0.018,
    hue: i % 3 === 0 ? "118, 52, 232" : "86, 36, 186",
  }));

  const sparks = Array.from({ length: 52 }, (_, i) => ({
    x: seeded(i, 9301, 49297),
    y: seeded(i, 7331, 17293),
    r: 0.9 + (i % 5) * 0.34,
    a: 0.22 + ((i * 7) % 10) * 0.048,
    vx: ((i % 3) - 1) * 0.005 + 0.002,
    vy: -(0.014 + (i % 5) * 0.006),
    c: manaPalette[i % manaPalette.length],
    p: i * 0.72,
  }));

  const embers = Array.from({ length: 18 }, (_, i) => ({
    x: seeded(i, 8117, 13441),
    y: seeded(i, 5471, 61909),
    vx: 0.026 + (i % 4) * 0.011,
    vy: -(0.032 + (i % 3) * 0.014),
    len: 8 + (i % 4) * 4,
    a: 0.32 + (i % 5) * 0.09,
    c: emberPalette[i % emberPalette.length],
    p: i * 0.9,
  }));

  const bolts = [];
  const trails = [];
  const rings = [];

  function makePath(x1, y1, x2, y2, jag, depth, out) {
    if (depth <= 0) {
      out.push([x1, y1, x2, y2]);
      return;
    }
    const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * jag;
    const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * jag;
    makePath(x1, y1, mx, my, jag * 0.52, depth - 1, out);
    makePath(mx, my, x2, y2, jag * 0.52, depth - 1, out);
  }

  function makeStaticBolt(side, seed) {
    const segs = [];
    const pts = [];
    const xBase = side < 0 ? w * 0.055 : w * 0.945;
    const yStart = h * 0.08;
    const steps = 9;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sway =
        Math.sin(t * 11 + seed) * (18 + (i % 2) * 14) +
        Math.cos(t * 19 + seed) * 10;
      const dir = side < 0 ? 1 : -1;
      pts.push([xBase + dir * (t * w * 0.09 + Math.abs(sway) * 0.65), yStart + t * h * 0.52]);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      segs.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]]);
    }
    const mid = pts[4];
    segs.push([mid[0], mid[1], mid[0] + (side < 0 ? 34 : -34), mid[1] + 28]);
    segs.push([
      mid[0] + (side < 0 ? 34 : -34),
      mid[1] + 28,
      mid[0] + (side < 0 ? 52 : -52),
      mid[1] + 64,
    ]);
    return { segs, alpha: 0.55, life: 1, max: 1 };
  }

  function spawnBolt(sec) {
    const zone = Math.random();
    let x1, y1, x2, y2;
    if (zone < 0.42) {
      x1 = w * (0.01 + Math.random() * 0.14);
      y1 = h * (0.05 + Math.random() * 0.3);
      x2 = x1 + w * (0.03 + Math.random() * 0.11);
      y2 = y1 + h * (0.28 + Math.random() * 0.36);
    } else if (zone < 0.84) {
      x1 = w * (0.85 + Math.random() * 0.14);
      y1 = h * (0.05 + Math.random() * 0.3);
      x2 = x1 - w * (0.03 + Math.random() * 0.11);
      y2 = y1 + h * (0.28 + Math.random() * 0.36);
    } else {
      x1 = w * (0.1 + Math.random() * 0.8);
      y1 = h * 0.01;
      x2 = x1 + (Math.random() - 0.5) * w * 0.24;
      y2 = h * 0.19;
    }
    const segs = [];
    makePath(x1, y1, x2, y2, Math.min(w, h) * 0.065, 4, segs);
    if (segs.length > 4) {
      const fork = segs[Math.floor(segs.length * 0.4)];
      makePath(
        fork[0],
        fork[1],
        fork[0] + (Math.random() - 0.5) * 90,
        fork[1] + 55 + Math.random() * 65,
        24,
        2,
        segs,
      );
    }
    bolts.push({ segs, birth: sec, max: 0.28, alpha: 0.9 });
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    c.width = Math.max(1, Math.round(w * dpr));
    c.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  function drawWash(x, y, rad, rgba0, rgba1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, rgba0);
    g.addColorStop(1, rgba1);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function strokeBolt(segs, alpha) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (const s of segs) {
      ctx.moveTo(s[0], s[1]);
      ctx.lineTo(s[2], s[3]);
    }
    ctx.globalAlpha = alpha * 0.42;
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 6.5;
    ctx.stroke();
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = "#a283fb";
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#f4f4fd";
    ctx.lineWidth = 1.05;
    ctx.stroke();
    ctx.restore();
  }

  const draw = (ms = 0) => {
    const sec = ms * 0.001;
    ctx.clearRect(0, 0, w, h);
    curX += (ptrX - curX) * 0.06;
    curY += (ptrY - curY) * 0.06;

    // Blood Moon crimson horizon glow (top-center)
    const bmPulse = 0.165 + Math.sin(sec * 0.42) * 0.03;
    drawWash(
      w * 0.52,
      h * 0.02,
      Math.max(w, h) * 0.46,
      "rgba(188, 38, 86, " + bmPulse.toFixed(3) + ")",
      "rgba(9, 7, 18, 0)",
    );
    // Dual surging Shadow Monarch violet aura plumes
    const vL = 0.24 + Math.sin(sec * 0.55) * 0.045;
    drawWash(
      w * 0.14,
      h * 0.86,
      Math.max(w, h) * 0.48,
      "rgba(112, 42, 232, " + vL.toFixed(3) + ")",
      "rgba(9, 7, 18, 0)",
    );
    const vR = 0.22 + Math.cos(sec * 0.49) * 0.045;
    drawWash(
      w * 0.88,
      h * 0.72,
      Math.max(w, h) * 0.46,
      "rgba(94, 31, 200, " + vR.toFixed(3) + ")",
      "rgba(9, 7, 18, 0)",
    );
    // Pointer-tracking Jinwoo Sovereign ice-cyan aura
    drawWash(
      curX * w,
      curY * h,
      Math.max(w, h) * 0.3,
      "rgba(114, 200, 255, 0.13)",
      "rgba(9, 7, 18, 0)",
    );

    // Rising translucent Shadow-Mana wisps
    for (const m of wisps) {
      const y = (((m.y - sec * m.vy) % 1.24) + 1.24) % 1.24;
      const x = m.x + Math.sin(sec * 0.75 + m.ph) * m.sway;
      const fade = y > 0.85 ? (1.24 - y) / 0.39 : Math.min(1, y / 0.35);
      const wy = (y - 0.12) * h;
      const wx = x * w;
      const g = ctx.createRadialGradient(wx, wy, 0, wx, wy, m.r);
      g.addColorStop(
        0,
        "rgba(" + m.hue + ", " + (m.a * Math.max(0, fade)).toFixed(3) + ")",
      );
      g.addColorStop(1, "rgba(9, 7, 18, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(wx, wy, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Diagonal crimson/orange burning embers
    ctx.save();
    ctx.lineCap = "round";
    for (const e of embers) {
      const x = ((((e.x + e.vx * sec) % 1.1) + 1.1) % 1.1) - 0.05;
      const y = ((((e.y + e.vy * sec) % 1.1) + 1.1) % 1.1) - 0.05;
      const tw = reduced ? 0.9 : 0.65 + Math.sin(sec * 3.1 + e.p) * 0.35;
      ctx.globalAlpha = e.a * tw;
      ctx.strokeStyle = e.c;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(x * w, y * h);
      ctx.lineTo(x * w - e.len * 0.78, y * h + e.len * 0.9);
      ctx.stroke();
    }
    ctx.restore();

    // Electric lavender & ice-cyan mana sparks with soft halos
    for (const d of sparks) {
      const x = (((d.x + d.vx * sec) % 1) + 1) % 1;
      const y = (((d.y + d.vy * sec) % 1) + 1) % 1;
      const tw = reduced ? 1 : 0.68 + Math.sin(sec * 1.9 + d.p) * 0.32;
      const px = x * w,
        py = y * h;
      ctx.globalAlpha = d.a * tw * 0.36;
      ctx.fillStyle = d.c;
      ctx.beginPath();
      ctx.arc(px, py, d.r * 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = d.a * tw;
      ctx.beginPath();
      ctx.arc(px, py, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Peripheral cracking violet lightning arcs
    if (reduced) {
      strokeBolt(makeStaticBolt(-1, 1.4).segs, 0.52);
      strokeBolt(makeStaticBolt(1, 3.8).segs, 0.48);
    } else {
      if (sec >= nextBolt) {
        spawnBolt(sec);
        nextBolt = sec + 1.8 + Math.random() * 1.4;
      }
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        const age = sec - b.birth;
        if (age >= b.max) {
          bolts.splice(i, 1);
          continue;
        }
        const flicker = age < 0.08 ? 1 : Math.abs(Math.sin(age * 48));
        strokeBolt(b.segs, b.alpha * (1 - age / b.max) * flicker);
      }
    }

    // Cursor trail motes
    for (let i = trails.length - 1; i >= 0; i--) {
      const t = trails[i];
      t.x += t.vx;
      t.y += t.vy;
      t.life -= 0.032;
      if (t.life <= 0) {
        trails.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = t.life * 0.6;
      ctx.fillStyle = t.c;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r * t.life, 0, Math.PI * 2);
      ctx.fill();
    }

    // Click Monarch shockwave rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.rad += 4.6;
      r.life -= 0.042;
      if (r.life <= 0) {
        rings.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = r.life * 0.55;
      ctx.strokeStyle = r.c;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  resize();
  draw(0);
  window.addEventListener(
    "resize",
    () => {
      resize();
      if (reduced) draw(0);
    },
    { passive: true },
  );

  // Interactive pointer spotlight (--mx/--my), trail motes & click shockwaves
  let activeCard = null;
  if (window.matchMedia?.("(pointer: fine)")?.matches) {
    window.addEventListener(
      "pointermove",
      (e) => {
        ptrX = e.clientX / Math.max(1, w);
        ptrY = e.clientY / Math.max(1, h);
        const card = e.target?.closest?.(spotSel);
        if (card) {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", e.clientX - rect.left + "px");
          card.style.setProperty("--my", e.clientY - rect.top + "px");
          activeCard = card;
        } else if (activeCard) {
          activeCard = null;
        }
        if (!reduced && trails.length < 36) {
          trails.push({
            x: e.clientX,
            y: e.clientY,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -0.5 - Math.random() * 0.7,
            r: 1.8 + Math.random() * 1.8,
            life: 0.9,
            c: trails.length % 3 === 0 ? "#72c8ff" : "#c4a7ff",
          });
        }
      },
      { passive: true },
    );
  }
  window.addEventListener(
    "pointerdown",
    (e) => {
      if (reduced) return;
      rings.push({ x: e.clientX, y: e.clientY, rad: 6, life: 1, c: "#a283fb" });
      for (let i = 0; i < 8 && trails.length < 36; i++) {
        const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.3;
        trails.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(ang) * (1.2 + Math.random() * 1.4),
          vy: Math.sin(ang) * (1.2 + Math.random() * 1.4),
          r: 2.2,
          life: 0.85,
          c: i % 2 === 0 ? "#c4a7ff" : "#72c8ff",
        });
      }
      const orb = document.getElementById("lumOrb");
      if (orb) {
        orb.classList.remove("vfxBurst");
        void orb.offsetWidth;
        orb.classList.add("vfxBurst");
        clearTimeout(orbTimer);
        orbTimer = setTimeout(() => orb.classList.remove("vfxBurst"), 340);
      }
    },
    { passive: true },
  );

  if (reduced) return;
  const tick = (ms) => {
    if (!document.hidden) draw(ms);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (!document.hidden && !raf) {
      raf = requestAnimationFrame(tick);
    }
  });
})();

mode = "pribadi";
load();
if (!blocked) QH.auto9();
else draw();

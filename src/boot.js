(function initLuminesField() {
  const c = document.getElementById("lumBg");
  if (!c) return;
  const ctx = c.getContext?.("2d");
  if (!ctx) return;
  const colors = ["#9beeff", "#5ce1ff", "#4d88ff", "#5ef2c6"];
  const reduced = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  )?.matches;
  let w = 0,
    h = 0,
    raf = 0;
  const dots = Array.from({ length: 64 }, (_, i) => {
    const s = (i * 9301 + 49297) % 233280;
    const t = (i * 7331 + 17293) % 233280;
    return {
      x: s / 233280,
      y: t / 233280,
      r: 0.8 + (i % 5) * 0.32,
      a: 0.14 + ((i * 7) % 10) * 0.038,
      vx: ((i % 3) - 1) * 0.004 + 0.003,
      vy: -(0.008 + (i % 4) * 0.004),
      c: colors[i % colors.length],
      p: i * 0.7,
    };
  });
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    c.width = Math.max(1, Math.round(w * dpr));
    c.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const draw = (ms = 0) => {
    const sec = ms * 0.001;
    ctx.clearRect(0, 0, w, h);
    const pulseA = 0.13 + Math.sin(sec * 0.45) * 0.03;
    const g1 = ctx.createRadialGradient(
      w * 0.82,
      h * 0.14,
      0,
      w * 0.82,
      h * 0.14,
      Math.max(w, h) * 0.46,
    );
    g1.addColorStop(0, "rgba(23, 86, 178, " + pulseA.toFixed(3) + ")");
    g1.addColorStop(1, "rgba(3, 8, 19, 0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);
    const pulseB = 0.1 + Math.cos(sec * 0.38) * 0.025;
    const g2 = ctx.createRadialGradient(
      w * 0.16,
      h * 0.72,
      0,
      w * 0.16,
      h * 0.72,
      Math.max(w, h) * 0.42,
    );
    g2.addColorStop(0, "rgba(20, 128, 180, " + pulseB.toFixed(3) + ")");
    g2.addColorStop(1, "rgba(3, 8, 19, 0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
    for (const d of dots) {
      const x = (((d.x + d.vx * sec) % 1) + 1) % 1;
      const y = (((d.y + d.vy * sec) % 1) + 1) % 1;
      const tw = reduced ? 1 : 0.72 + Math.sin(sec * 1.4 + d.p) * 0.28;
      ctx.globalAlpha = d.a * tw;
      ctx.fillStyle = d.c;
      ctx.beginPath();
      ctx.arc(x * w, y * h, d.r, 0, Math.PI * 2);
      ctx.fill();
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

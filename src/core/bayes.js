"use strict";
const Bayes = (() => {
  const priors = [
    [1, 1],
    [1, 2],
    [2, 1],
  ];
  function check(x) {
    if (!Number.isSafeInteger(x) || x < 0 || x > 60)
      throw Error("Batas 0–60 peserta per ide.");
  }
  function choose(n, k) {
    let v = 1;
    for (let i = 1; i <= Math.min(k, n - k); i++) v = (v * (n - i + 1)) / i;
    return v;
  }
  function cdf(x, a, b) {
    let m = a + b - 1,
      sum = 0;
    for (let j = a; j <= m; j++)
      sum += choose(m, j) * x ** j * (1 - x) ** (m - j);
    return Math.min(1, Math.max(0, sum));
  }
  function quantile(q, a, b) {
    let lo = 0,
      hi = 1;
    for (let i = 0; i < 48; i++) {
      let mid = (lo + hi) / 2;
      if (cdf(mid, a, b) < q) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }
  function post(y, n, a0 = 1, b0 = 1) {
    const a = a0 + y,
      b = b0 + n,
      t = a + b;
    return {
      a,
      b,
      mu: a / t,
      q: 1 - cdf(0.5, a, b),
      lo: quantile(0.05, a, b),
      hi: quantile(0.95, a, b),
      variance: (a * b) / (t * t * (t + 1)),
    };
  }
  function decide(y, n, u = 0, conflicts = 0) {
    [y, n, u, conflicts].forEach(check);
    if (y + n + u > 60 || conflicts > u)
      throw Error("Jumlah atau konflik di luar batas.");
    const models = priors.map(([a, b]) => post(y, n, a, b)),
      base = models[0],
      total = y + n;
    let min = Math.min(...models.map((x) => x.q)),
      max = Math.max(...models.map((x) => x.q));
    const act = conflicts
      ? "CHECK"
      : total < 3
        ? "COLLECT"
        : min >= 0.8
          ? "TEST"
          : max <= 0.2
            ? "REVIEW"
            : total >= 12
              ? "PAUSE"
              : "COLLECT";
    const impact = base.variance / (base.a + base.b + 1);
    return {
      y,
      n,
      u,
      conflicts,
      total,
      base,
      models,
      min,
      max,
      act,
      impact,
      nextYes: 1 - cdf(0.5, base.a + 1, base.b),
      nextNo: 1 - cdf(0.5, base.a, base.b + 1),
    };
  }
  function aggregate(rows) {
    const people = new Map();
    for (const r of rows) {
      if (
        typeof r.person !== "string" ||
        !/^P(?:0[1-9]|[1-5][0-9]|60)$/.test(r.person) ||
        !["yes", "no", "unclear", "stop"].includes(r.answer)
      )
        throw Error("Periksa kode dan kategori.");
      if (!people.has(r.person)) people.set(r.person, new Set());
      people.get(r.person).add(r.answer);
    }
    let y = 0,
      n = 0,
      u = 0,
      conflicts = 0;
    for (let t of people.values()) {
      if (t.has("stop")) u++;
      else if (t.has("yes") && t.has("no")) {
        u++;
        conflicts++;
      } else if (t.has("yes")) y++;
      else if (t.has("no")) n++;
      else u++;
    }
    return decide(y, n, u, conflicts);
  }
  function adapt(data, ctx = {}) {
    let id = data.act,
      reason = "Pola laporan",
      minutes = {
        CHECK: 4,
        COLLECT: 5,
        TEST: ctx.duration ?? 15,
        REVIEW: 6,
        PAUSE: 0,
      }[id];
    if (ctx.stop) {
      id = "STOP";
      minutes = 0;
      reason = "Narasumber tidak bersedia";
    } else if (data.conflicts) {
      return {
        id: "CHECK",
        minutes: 0,
        reason: "Konflik menahan rekomendasi hingga sumber diperiksa",
      };
    } else if (ctx.blocked) {
      id = "RESOLVE";
      minutes = 0;
      reason = "Selesaikan tanggapan tawaran aktif dahulu";
    } else if (id === "COLLECT" && data.total + data.u >= 60) {
      id = "PAUSE";
      minutes = 0;
      reason = "Batas kode peserta tercapai";
    } else if (id === "TEST" && ctx.access !== true) {
      id = "VERIFY";
      minutes = 0;
      reason = "Izin uji belum dikonfirmasi";
    } else if (id === "TEST" && (ctx.cost ?? 0) > (ctx.budget ?? 0)) {
      id = "PLAN";
      minutes = 3;
      reason = "Biaya pembuatan melampaui batas";
    } else if (id === "COLLECT" && ctx.access !== true) {
      id = "INTRO";
      minutes = 3;
      reason = "Belum ada izin atau akses baru";
    }
    if (minutes > (ctx.time ?? 1440)) {
      id = ctx.time >= 2 ? "PREP" : "PAUSE";
      minutes = ctx.time >= 2 ? 2 : 0;
      reason = "Waktu belum cukup";
    }
    return { id, reason, minutes };
  }
  return { decide, post, aggregate, adapt, cdf, choose, priors };
})();
if (typeof module !== "undefined" && module.exports) module.exports = Bayes;

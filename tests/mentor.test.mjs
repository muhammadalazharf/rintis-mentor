import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { start } from "../scripts/serve.mjs";

test("Wawancara, avatar, konfirmasi usaha, dan data mingguan", async (t) => {
  const { server, url } = await start();
  t.after(() => server.close());
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" }),
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1280, height: 920 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.setDefaultTimeout(14000);
  await page.goto(url);
  const click = async (attr, id) =>
    page
      .locator("[" + attr + '="' + id + '"]:visible')
      .first()
      .click();
  const m = (id) => click("data-m", id);
  const next = () => click("data-step5", "next");
  const fill = (k, v) =>
    page.locator('[name="' + k + '"]:visible').fill(String(v));
  const choose = (k, v) =>
    page.locator('[name="' + k + '"][value="' + v + '"] + span').click();
  const send = () => page.locator("#mentor8 button[type=submit]").click();
  const locked = async () =>
    assert.equal(
      await page.locator(".focus8:visible,[data-m=report]:visible").count(),
      0,
    );
  await choose("akses", "kampus");
  await next();
  await locked();
  await fill("issue", "newbwbcbewcbowebcubewbweubcewb");
  await fill("activity", "Membuat poster dengan bantuan aplikasi desain");
  await next();
  assert((await page.innerText("#error5")).length > 0);
  await fill("issue", "Peserta sulit mencari lokasi acara kampus");
  await next();
  await choose("cara", "digital");
  await fill("biaya_rp", 100000);
  await choose("barrier", "none");
  await next();
  await fill("story", "Saya menggambar poster untuk panitia kampus.");
  await fill(
    "setback",
    "Saya memperjelas pintu masuk setelah membaca masukan panitia.",
  );
  await fill("drive", "Saya senang mencoba beberapa susunan gambar baru.");
  await next();
  for (let i = 0; i < 8; i++) {
    await page.selectOption('[name="sk' + i + '"]', String(i % 4));
    await page.selectOption('[name="int' + i + '"]', "2");
  }
  await next();
  await locked();
  await click("data-step5", "avatar");
  await click("data-step4", 3);
  await page.fill("#name4", "Perintis");
  await page.check("#seal4");
  await click("data-do4", "next");
  await page.waitForSelector("#avpreview");
  await locked();
  await m("stage:run");
  await fill("who", "Penyelenggara acara");
  await fill("thing", "Jasa poster digital");
  await fill("story", "Ingin menambah kapasitas layanan desain");
  await page.selectOption("[name=goal]", "expand");
  await send();
  const desk = () => page.evaluate(() => s.desk);
  assert.equal((await desk()).next, "measure");
  const week = async (days, late) => {
    await m("weeks");
    const end = new Date(Date.now() - days * 86400000 - 86400000)
      .toISOString()
      .slice(0, 10);
    for (const [k, v] of Object.entries({
      end,
      paid: 4,
      repeat: 1,
      done: 4,
      late,
      pending: 0,
      cap: 6,
      price: 30000,
      cost: 12000,
    }))
      await fill(k, v);
    await send();
  };
  await week(7, 0);
  await week(0, 1);
  assert.equal((await desk()).next, "process");
  await week(0, 0);
  assert.equal((await desk()).next, "expand");
  const teks = (sel) => page.locator(sel).innerText();
  const lencana = (n) => teks(".lencana8 li >> nth=" + n);
  assert.match(await teks("#poin8"), /30 poin/); // tiga input sehari dihitung sekali
  await page.click("summary:has-text('Ambil lencana')");
  const klaim = async (obs, act) => {
    await fill("obs", obs);
    await fill("act", act);
    await page.check("#claim8 [name=real]");
    await page.click("#claim8 button[type=submit]");
  };
  const sama = "Biaya cetak naik minggu ini di pemasok";
  await klaim(sama, sama);
  assert.match(await teks("#claim8 .e8"), /dua jawaban berbeda/);
  await klaim(sama, "Saya akan menghitung ulang harga satu poster");
  assert.match(await lencana(2), /Sudah didapat/);
  await page.reload();
  assert.match(await teks("#poin8"), /30 poin/);
  assert.match(await lencana(2), /Sudah didapat/);
  assert.equal((await desk()).weeks.length, 2);
  assert.deepEqual(errors, []);
});

test("Lencana butuh hasil nyata dan poin tidak muncul palsu", async (t) => {
  const { server, url } = await start();
  t.after(() => server.close());
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" }),
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.setDefaultTimeout(14000);
  await page.goto(url);
  const click = async (attr, id) =>
    page
      .locator("[" + attr + '="' + id + '"]:visible')
      .first()
      .click();
  const m = (id) => click("data-m", id);
  const next = () => click("data-step5", "next");
  const fill = (k, v) =>
    page.locator('[name="' + k + '"]:visible').fill(String(v));
  const choose = (k, v) =>
    page.locator('[name="' + k + '"][value="' + v + '"] + span').click();
  const send = () => page.locator("#mentor8 button[type=submit]").click();
  const locked = async () =>
    assert.equal(
      await page.locator(".focus8:visible,[data-m=report]:visible").count(),
      0,
    );
  await choose("akses", "kampus");
  await next();
  await locked();
  await fill("issue", "newbwbcbewcbowebcubewbweubcewb");
  await fill("activity", "Membuat poster dengan bantuan aplikasi desain");
  await next();
  assert((await page.innerText("#error5")).length > 0);
  await fill("issue", "Peserta sulit mencari lokasi acara kampus");
  await next();
  await choose("cara", "digital");
  await fill("biaya_rp", 100000);
  await choose("barrier", "none");
  await next();
  await fill("story", "Saya menggambar poster untuk panitia kampus.");
  await fill(
    "setback",
    "Saya memperjelas pintu masuk setelah membaca masukan panitia.",
  );
  await fill("drive", "Saya senang mencoba beberapa susunan gambar baru.");
  await next();
  for (let i = 0; i < 8; i++) {
    await page.selectOption('[name="sk' + i + '"]', String(i % 4));
    await page.selectOption('[name="int' + i + '"]', "2");
  }
  await next();
  await locked();
  await click("data-step5", "avatar");
  await click("data-step4", 3);
  await page.fill("#name4", "Perintis");
  await page.check("#seal4");
  await click("data-do4", "next");
  await page.waitForSelector("#avpreview");
  await locked();
  await m("stage:try");
  await fill("who", "Penyelenggara acara");
  await fill("thing", "Jasa poster digital");
  await fill("story", "Ingin mencoba layanan desain untuk panitia");
  await send();
  const teks = (sel) => page.locator(sel).first().innerText();
  const lapor = async (hasil, obs) => {
    await m("report");
    await page.selectOption("#mentor8 [name=result]", hasil);
    await fill("obs", obs);
    await send();
  };
  const hambatan = async (hasil, obs) => {
    if (!(await page.locator("#mentor8 select[name=result]").count()))
      await m("unblock");
    await page.selectOption("#mentor8 [name=result]", hasil);
    await fill("obs", obs);
    await send();
    await m("today");
  };
  await lapor("wait", "Belum ada satu orang pun yang memberi izin bicara");
  assert.match(await teks("#poin8"), /20 poin/);
  assert.equal(await page.locator("#claim8").count(), 0);
  await m("block");
  await page.selectOption("#mentor8 [name=result]", "time");
  await fill("obs", "Saya tidak punya waktu untuk mengerjakan hari ini");
  await send();
  await hambatan("again", "Hambatannya masih sama persis seperti kemarin");
  assert.match(await teks("#poin8"), /20 poin/);
  await hambatan("resume", "Sekarang ada waktu satu jam setiap sore");
  assert.match(await teks("#poin8"), /40 poin/);
  await lapor("listen", "Seorang panitia kini bersedia bercerita soal acara");
  await lapor("sample", "Peserta dua kali salah ruangan dan minta dibantu");
  assert.match(await teks(".lencana8 li >> nth=0"), /Bisa diambil/);
  await lapor("compare8", "Peserta mencoba poster dan meminta versi kedua");
  await page.reload();
  await m("skip");
  assert.doesNotMatch(await teks(".flash8"), /poin/);
  assert.match(await teks("#poin8"), /40 poin/);
  assert.deepEqual(errors, []);
});

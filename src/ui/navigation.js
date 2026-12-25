function render() {
  if (blocked) {
    hide();
    return;
  }
  paint8();
}
function show(t = 0) {
  if (starting4) return;
  if (!identified9()) return fresh5();
  if (!safe()) return;
  if (h.hidden) {
    capture();
    storeQ();
  }
  if (blocked) return;
  tab = t;
  h.hidden = false;
  document.body.classList.add("hud");
  render();
  window.scrollTo(0, 0);
  h.querySelector("h1")?.focus({ preventScroll: true });
}
function hide() {
  Worlds.clear();
  h.hidden = true;
  document.body.classList.remove("hud");
}
function close() {
  clearInterval(timer);
  if (box.open) box.close();
  active = null;
}
box.addEventListener("cancel", () => {
  clearInterval(timer);
  active = null;
});
function pop(tag, name, body, red = false) {
  box.classList.remove("ward3", "wide5");
  clearInterval(timer);
  box.classList.toggle("qwarn", red);
  box.innerHTML =
    '<div class="qinside"><div class="qrow"><span class="qey">' +
    tag +
    "</span>" +
    bt("close", ic("close"), "plain", "Tutup") +
    '</div><h2 id="qdtitle" tabindex="-1">' +
    name +
    "</h2>" +
    body +
    '<div class="qerror" id="qerror" role="alert"></div></div>';
  if (!box.open) box.showModal();
  box.scrollTop = 0;
  $("qdtitle").focus({ preventScroll: true });
}
const act = (...args) => '<div class="qoutline">' + args.join("") + "</div>";
const note = (v) => '<div class="qnote">' + v + "</div>";
function edit() {
  let d = data();
  pop(
    "Preferensi permainan",
    "Pengaturan",
    note(
      "Profil " +
        esc(playerName()) +
        " terkunci. Kamu bisa mengganti perlengkapan yang dimiliki.",
    ) +
      '<label><input type="checkbox" id="qquiet" style="width:auto;display:inline" ' +
      (d.quiet ? "checked" : "") +
      "> Matikan kemunculan quest mendadak</label>" +
      act(
        bt("saveavatar", "Simpan", "cta"),
        bt("ward", "Perlengkapan"),
        bt("members", "Pilih pemain"),
        bt("skill", "Aturan poin"),
      ),
  );
}
function plan() {
  let d = data(),
    date = new Date(d.plan?.at || Date.now() + 3600000);
  let local = new Date(+date - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
  pop(
    "Jadwal pemain",
    "Rencanakan quest",
    "<p>" +
      esc(impact().name) +
      '</p><label>Waktu mulai<input id="qdate" type="datetime-local" value="' +
      local +
      '"></label>' +
      note(
        "Jadwal muncul di dashboard. Tidak ada notifikasi di luar halaman atau penalti jika terlambat.",
      ) +
      act(
        bt("schedule", "Simpan jadwal", "cta"),
        d.plan ? bt("unschedule", "Hapus jadwal") : "",
      ),
  );
}
function beginMain(journal = false) {
  close();
  hide();
  draw();
  if (journal && s.p) {
    if (s.screen !== "journal") doAction("journal");
  } else if (s.screen === "home") doAction("start");
  else if (s.screen === "journal") doAction("resume");
}
function grant(id, name, sk, gain) {
  let learning = active?.why;
  if (!safe()) return;
  let d = data(),
    old = lv(),
    dup = done(id);
  if (!dup) d.log.push({ id, name, sk, gain, at: Date.now() });
  if (!dup) snapshot(name);
  if (id[0] === "r") d.active = null;
  storeQ();
  if (!h.hidden) render();
  chime();
  pop(
    "Laporan sistem",
    dup
      ? "Latihan selesai"
      : lv() > old
        ? "Level naik · LV. " + lv()
        : "Quest selesai",
    '<div class="qcenter">' +
      gem(false, "qflare") +
      "<b>" +
      esc(name) +
      '</b><h3 class="qgold">+' +
      (dup ? 0 : gain) +
      " poin</h3><p>" +
      (dup
        ? "Hadiah sudah diambil sebelumnya."
        : attr[sk] +
          " +" +
          (id[0] === "r" ? 3 : 1) +
          " · " +
          attributes[(id[0] === "r" ? [5, 4, 7, 6] : [4, 5, 4, 6])[+id[1]]] +
          " +" +
          (id[0] === "r" ? 2 : 1) +
          " · " +
          title()) +
      "</p></div>" +
      note(
        esc(learning || "") +
          " " +
          (notice ||
            "Hasil latihan tersimpan terpisah dari bukti pasar, pesanan, dan rank usaha."),
      ) +
      act(bt("back", "Dashboard", "cta"), bt("tab:3", "Lihat statistik")),
  );
}

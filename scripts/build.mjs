import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Script } from "node:vm";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const read = (file) => readFileSync(file, "utf8");
const src = (file) => read("src/" + file);
const order = JSON.parse(src("order.json"));
const join = (files) =>
  files.map((name) => "/* " + name + " */\n" + src(name)).join("\n");
const face = "node_modules/@vladmandic/face-api/";
const three = "node_modules/three/";
const models = ["tiny_face_detector_model", "face_landmark_68_model"].map(
  (name) => {
    const meta = JSON.parse(
      read(face + "model/" + name + "-weights_manifest.json"),
    )[0];
    return [
      meta.weights,
      readFileSync(face + "model/" + name + ".bin").toString("base64"),
    ];
  },
);
const vendor = [
  read(three + "build/three.min.js"),
  read(face + "dist/face-api.js"),
  "const modelPacks=" + JSON.stringify(models) + ";",
].join("\n;\n");
const app = [
  '"use strict";',
  join(order.core),
  "const QH=(()=>{",
  join(order.app),
  "return {show,hide,milestone,render,fresh5,pulse7,banner7,auto9};",
  "})();",
  src("boot.js"),
].join("\n");
new Script(app, { filename: "app.js" });
new Script(vendor, { filename: "vendor.js" });
mkdirSync("dist", { recursive: true });
const output = {
  "index.html": src("index.html"),
  "app.css": join(order.styles),
  "vendor.js": vendor,
  "app.js": app,
  "icon.svg": src("icon.svg"),
  "licenses.txt": [
    "Three.js",
    read(three + "LICENSE"),
    "@vladmandic/face-api",
    read(face + "LICENSE"),
  ].join("\n"),
};
for (const [file, data] of Object.entries(output))
  writeFileSync("dist/" + file, data);
console.log("RINTIS berhasil dibangun di dist/");

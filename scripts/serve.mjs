import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
const files = new Map([
  ["index.html", "text/html"],
  ["app.css", "text/css"],
  ["app.js", "text/javascript"],
  ["vendor.js", "text/javascript"],
  ["icon.svg", "image/svg+xml"],
  ["licenses.txt", "text/plain"],
]);
export async function start(port = 0) {
  const server = createServer(async (req, res) => {
    const file = req.url.split("?")[0].slice(1) || "index.html";
    if (!files.has(file)) {
      res.writeHead(404);
      res.end();
      return;
    }
    try {
      const data = await readFile(new URL("../dist/" + file, import.meta.url));
      res.writeHead(200, {
        "Content-Type": files.get(file) + "; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end(data);
    } catch {
      res.writeHead(500);
      res.end("Jalankan npm run build dahulu.");
    }
  });
  await new Promise((resolve, reject) =>
    server.once("error", reject).listen(port, "127.0.0.1", resolve),
  );
  return { server, url: "http://127.0.0.1:" + server.address().port };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log((await start(Number(process.env.PORT || 4173))).url);

// Bilgisayarda deneme: npm run dev → http://localhost:3000 (sayfa her yenilendiğinde oyun/ klasörünü atomik olarak günceller)
import http from "http"; import fs from "fs"; import path from "path"; import { execFileSync } from "child_process";
const kok = path.resolve(import.meta.dirname, ".."), W = path.join(kok, "www"), port = +(process.env.PORT || 3000);
const tur = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".glb": "model/gltf-binary", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".png": "image/png" };
let sonKur = 0;
const kur = (zorla = false) => {
  const simdi = Date.now();
  if (!zorla && simdi - sonKur < 1500) return;
  execFileSync(process.execPath, [path.join(kok, "arac/hazirla.mjs")], { stdio: "inherit" });
  sonKur = Date.now();
};
kur(true);
http.createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, "http://x").pathname), f = path.join(W, u === "/" ? "index.html" : u);
  if (!f.startsWith(W + path.sep)) return r.writeHead(403).end();
  if (f.endsWith("index.html")) try { kur(); } catch (e) { return r.writeHead(500).end(String(e)); }
  let st;
  try { st = fs.statSync(f); } catch (_) { return r.writeHead(404).end(); }
  if (st.isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { "Content-Type": tur[path.extname(f)] || "application/octet-stream", "Content-Length": st.size, "Cache-Control": "no-store" });
  if (q.method === "HEAD") return r.end();
  fs.createReadStream(f).pipe(r);
}).listen(port, "0.0.0.0", () => console.log("http://localhost:" + port));

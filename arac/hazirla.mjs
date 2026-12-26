// Tarayıcı oyunundan (oyun/) uygulama içi sürümü (www/) kurar: her şey yerel, internet gerekmez.
import fs from "fs"; import path from "path";
const kok = path.resolve(import.meta.dirname, ".."), S = path.join(kok, "oyun"), W = path.join(kok, "www"), N = path.join(kok, "node_modules");
fs.mkdirSync(path.join(W, "lib"), { recursive: true });

// Atomik kopyalama: değişmemiş dosyaya dokunmaz; değişeni geçici dosya üzerinden tek hamlede değiştirir (yarım/boş okuma yarışını önler)
function kopyala(src, dst) {
  const st = fs.statSync(src);
  try {
    const dt = fs.statSync(dst);
    if (dt.size === st.size && dt.mtimeMs >= st.mtimeMs) return;
  } catch (_) {}
  const tmp = `${dst}.tmp.${process.pid}`;
  fs.copyFileSync(src, tmp);
  fs.renameSync(tmp, dst);
}
function yaz(dst, icerik) {
  const buf = Buffer.isBuffer(icerik) ? icerik : Buffer.from(icerik, "utf8");
  try {
    if (fs.existsSync(dst) && fs.readFileSync(dst).equals(buf)) return;
  } catch (_) {}
  const tmp = `${dst}.tmp.${process.pid}`;
  fs.writeFileSync(tmp, buf);
  fs.renameSync(tmp, dst);
}

for (const f of ["dil.js", "ses.js", "matris.js", "engine.js", "ai.js", "comic.js", "figures.js", "world.js", "yuz.js", "game.js"]) kopyala(path.join(S, f), path.join(W, f));
const M = path.join(S, "mekan"), WM = path.join(W, "mekan");
if (fs.existsSync(M)) { fs.mkdirSync(WM, { recursive: true }); for (const f of fs.readdirSync(M)) if (/\.(jpg|jpeg|png)$/i.test(f)) kopyala(path.join(M, f), path.join(WM, f)); }
const lib = (a, b) => kopyala(path.join(N, a), path.join(W, "lib", b));
lib("three/build/three.min.js", "three.min.js"); lib("three/examples/js/loaders/GLTFLoader.js", "GLTFLoader.js"); lib("three/examples/js/utils/SkeletonUtils.js", "SkeletonUtils.js"); lib("meshoptimizer/meshopt_decoder.cjs", "meshopt_decoder.js");
const U = { latin: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD", "latin-ext": "U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB" };
let css = ""; for (const [id, ad, ws] of [["baloo-2", "Baloo 2", [600, 800]], ["nunito", "Nunito", [500, 700, 800]]]) for (const w of ws) for (const s in U) { const f = `${id}-${s}-${w}-normal.woff2`; lib(`@fontsource/${id}/files/${f}`, f); css += `@font-face{font-family:"${ad}";font-weight:${w};font-display:block;src:url(${f}) format("woff2");unicode-range:${U[s]}}\n`; }
yaz(path.join(W, "lib/yazi.css"), css);
let h = fs.readFileSync(path.join(S, "index.html"), "utf8");
const deg = (a, b) => { if (!(a instanceof RegExp ? a.test(h) : h.includes(a))) throw Error("bulunamadı: " + a); h = h.replace(a, b); };
deg(/<meta name="claude:search"[^>]*>\n/, "");
deg(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">');
deg(/<link rel="stylesheet" href="https:[^>]*>/, '<link rel="stylesheet" href="lib/yazi.css">\n<style>html,body{position:fixed;inset:0;overflow:hidden;overscroll-behavior:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}</style>');
deg(/<script src="https:[^"]*three\.min\.js"><\/script>/, '<script>window.createImageBitmap=undefined/* dokular her iOS sürümünde aynı yoldan yüklensin */</script>\n<script src="lib/three.min.js"></script>');
deg(/<script src="https:[^"]*GLTFLoader\.js"><\/script>/, '<script src="lib/GLTFLoader.js"></script>\n<script src="lib/meshopt_decoder.js"></script>');
deg(/<script src="https:[^"]*SkeletonUtils\.js"><\/script>/, '<script src="lib/SkeletonUtils.js"></script>');
if (/https?:\/\//.test(h)) throw Error("dış bağlantı kaldı");
yaz(path.join(W, "index.html"), h);
const ihtiyac = [...new Set(fs.readFileSync(path.join(S, "figures.js"), "utf8").match(/\w+_comic\.glb/g))], yok = ihtiyac.filter(f => !fs.existsSync(path.join(W, f)));
if (yok.length) console.warn(`uyarı: ${yok.length}/${ihtiyac.length} .glb model eksik (yedek figürler kullanılacak)`);
else console.log("www hazır:", ihtiyac.length, "model");

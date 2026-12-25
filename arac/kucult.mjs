// Modelleri telefon için küçültür: node arac/kucult.mjs <kaynak klasör> <hedef klasör> [oran] [ad...]
import { NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { weld, simplify, quantize, resample, prune, dedup, textureCompress, reorder } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp"; import fs from "fs"; import path from "path";
const [src, out, oran = ".5", ...ad] = process.argv.slice(2);
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
let a = 0, b = 0; const say = d => d.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + p.getIndices().getCount() / 3, 0);
for (const f of fs.readdirSync(src).filter(f => f.endsWith(".glb") && (!ad.length || ad.some(x => f.startsWith(x))))) {
  const d = await io.read(path.join(src, f)), t0 = say(d);
  await d.transform(dedup(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: +oran, error: .002 }), resample({ tolerance: 1e-4 }), prune({ keepAttributes: true }),
    quantize({ pattern: /^(NORMAL|TEXCOORD|WEIGHTS|JOINTS)/, quantizeNormal: 10, quantizeTexcoord: 14, quantizeWeight: 8 }),
    textureCompress({ encoder: sharp, targetFormat: "webp", resize: [1024, 1024], quality: 84 }), reorder({ encoder: MeshoptEncoder, target: "size" }));
  d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  await io.write(path.join(out, f), d);
  const x = fs.statSync(path.join(src, f)).size, y = fs.statSync(path.join(out, f)).size; a += x; b += y;
  console.log(f, (x / 1e6).toFixed(1), "→", (y / 1e6).toFixed(2), "MB", t0, "→", say(d), d.getRoot().listExtensionsRequired().map(e => e.extensionName).join());
}
console.log("toplam", (a / 1e6).toFixed(0), "→", (b / 1e6).toFixed(1), "MB");

/* Naak sahnesi: akşam vakti taş avlu. Taş döşeme tahta, fenerler, fıçılar, kasalar, taş duvarlar ve ışıklı ev. Tüm dokular burada üretilir. */
(function (root) {
  const T = root.THREE, small = Math.min(innerWidth, innerHeight) < 600;
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const perm = new Float32Array(65536); { const r = rnd(3); for (let i = 0; i < 65536; i++) perm[i] = r(); }
  const g2 = (x, y) => perm[(x & 255) << 8 | (y & 255)];
  function noise(x, y) { const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = g2(X, Y), b = g2(X + 1, Y), c = g2(X, Y + 1), d = g2(X + 1, Y + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  function fbm(x, y, o) { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); n += a; a *= .5; x = x * 2.03 + 11.7; y = y * 2.03 + 5.3; } return s / n; }
  // f(u,v) -> [r,g,b] 0-255
  function tex(n, f, srgb) {
    const c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"), im = x.createImageData(n, n), d = im.data;
    for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 4) { const p = f(i / n, j / n); d[k] = p[0]; d[k + 1] = p[1]; d[k + 2] = p[2]; d[k + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], cl = v => v < 0 ? 0 : v > 1 ? 1 : v;

  // birçok parçayı köşe renkli tek bir meshte toplar
  function bag() {
    const P = [], N = [], C = [], U = [], m = new T.Matrix4(), v = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix3(), c = new T.Color(), O = new T.Object3D();
    return {
      add(g, col, x, y, z, o = {}) { // o: rx ry rz, s, d (alt taraf koyuluğu)
        g = g.index ? g.toNonIndexed() : g; O.position.set(x, y, z); O.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); O.scale.set(...(Array.isArray(o.s) ? o.s : [o.s || 1, o.s || 1, o.s || 1])); O.updateMatrix(); m.copy(O.matrix); if (o.in) m.premultiply(o.in); nm.getNormalMatrix(m); c.copy(lin(col));
        const p = g.attributes.position, q = g.attributes.normal, vc = g.attributes.color; g.computeBoundingBox(); const b = g.boundingBox, H = b.max.y - b.min.y || 1;
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 - (o.d === undefined ? .45 : o.d) * (1 - (v.y - b.min.y) / H), a = vc ? vc.getX(i) : 1; U.push(v.x + v.z * .7, v.y + v.z * .3); v.applyMatrix4(m); n.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); C.push(c.r * k * a, c.g * k * a, c.b * k * a); }
      },
      mesh(mat) { const g = new T.BufferGeometry(); [["position", P, 3], ["normal", N, 3], ["color", C, 3], ["uv", U, 2]].forEach(([k, a, s]) => g.setAttribute(k, new T.Float32BufferAttribute(a, s))); const o = new T.Mesh(g, mat); o.castShadow = o.receiveShadow = true; return o; }
    };
  }
  function lump(seed, flat) { // yontulmuş kaya: iri düzlemler, hafif pürüz
    const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new T.Vector3(), r = rnd(seed), cut = Array.from({ length: 9 }, () => [new T.Vector3(r() - .5, r() - .35, r() - .5).normalize(), .62 + r() * .26]);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, d] of cut) { const k = v.dot(n); if (k > d) v.addScaledVector(n, (d - k) * .9); } p.setXYZ(i, v.x, v.y * (flat || .8), v.z); }
    g.computeVertexNormals(); return g;
  }

  function build(scene, gl, COL) {
    const R = rnd(21), rr = (a, b) => a + (b - a) * R(), S = new T.Group(); scene.add(S);
    const SKY = "#241d38"; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1; scene.background = new T.Color(SKY); scene.fog = new T.Fog(SKY, 16, 44);
    // ışık: sağdan sıcak, gökten mor
    const sun = new T.DirectionalLight(0xffffff, 1); sun.position.set(6.5, 10, 4.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 3; const amb = new T.AmbientLight(0xffffff, 0); scene.add(sun, amb);

    // taş dokusu: renk ve kabartma
    const n = small ? 512 : 1024, H = new Float32Array(n * n), per = (u, v, f, o) => { const a = fbm(u * f, v * f, o); return a; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n, v = j / n, a = per(u, v, 7, 5), q = fbm(u * 4 + 20, v * 4 + 3, 4), cr = 1 - cl(Math.abs(fbm(u * 5 + 50 + q, v * 5 + q, 4) - .5) / .012); H[j * n + i] = a * .7 + noise(u * 110, v * 110) * .1 - cr * .2 * cl((q - .56) * 9) - cl((noise(u * 34, v * 34) - .8) * 6) * .25; }
    const at = (i, j) => H[(j + n) % n * n + (i + n) % n], stone = tex(n, (u, v) => { const i = u * n | 0, j = v * n | 0, h = at(i, j), e = cl((at(i - 2, j - 2) - h) * 3 + .5), c = 168 + (h - .35) * 170 + (e - .5) * 70; return [c * 1.02, c * .99, c]; }, true);
    const bump = tex(n, (u, v) => { const i = u * n | 0, j = v * n | 0, k = n / 1024 * 7; return [128 + cl((at(i - 1, j) - at(i + 1, j)) * k * .5 + .5) * 254 - 127, 128 + cl((at(i, j + 1) - at(i, j - 1)) * k * .5 + .5) * 254 - 127, 235]; });
    const M = [], mk = p => { const m = new T.MeshStandardMaterial({ roughness: .82, metalness: 0, vertexColors: true, ...p }); M.push(m); return m; };
    const slabM = mk({ map: stone, normalMap: bump, normalScale: new T.Vector2(.9, .9), roughness: .7 }), propM = mk({ map: stone, roughness: .9 }), ironM = mk({ roughness: .5 });

    // döşeme: her karo pahlı ayrı taş. cut: köşesi kesik mi (dört köşe)
    const P = [], N = [], C = [], U = [], I = [], cA = new T.Color();
    function slab(x, z, w, d, y, col, cut, th = .12, bev = .045) {
      const o = [], hw = w / 2, hd = d / 2, a = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
      a.forEach(([sx, sz], i) => { const c = cut[i] ? .17 : .06, q = [[hw * sx, (hd - c) * sz], [(hw - c) * sx, hd * sz]]; if (sx * sz < 0) q.reverse(); if (cut[i]) o.push(...q.reverse().reverse()); else { const m = [(hw - c * .3) * sx, (hd - c * .3) * sz]; o.push(q[0], m, q[1]); } });
      // sıra: her köşede kenar yönü tutarlı olsun diye açıya göre diz
      o.sort((p, q) => Math.atan2(p[1] / hd, p[0] / hw) - Math.atan2(q[1] / hd, q[0] / hw));
      const L = o.length, b = P.length / 3, ou = R(), ov = R(), t = R() < .5, ring = [[1, -th, .3], [1, -bev * .6, .62], [1 - bev * 1.1, -.004, 1.32], [1 - bev * 2.6, 0, 1]]; cA.copy(lin(col));
      for (const [k, h, l] of ring) for (const [px, pz] of o) { const ln = Math.hypot(px, pz); P.push(x + px * k, y + h, z + pz * k); k < 1 - bev * 2 ? N.push(0, 1, 0) : k < 1 ? N.push(px / ln * .45, .9, pz / ln * .45) : N.push(px / ln * .85, h < -bev ? .1 : .5, pz / ln * .85); C.push(cA.r * l, cA.g * l, cA.b * l); const uu = px * k * .42, vv = pz * k * .42; U.push(ou + (t ? uu : vv), ov + (t ? vv : -uu)); }
      const m = P.length / 3; P.push(x, y, z); N.push(0, 1, 0); C.push(cA.r * .94, cA.g * .94, cA.b * .94); U.push(ou, ov);
      for (let k = 0; k < 3; k++) for (let i = 0; i < L; i++) { const j = (i + 1) % L, p = b + k * L; I.push(p + i, p + L + i, p + j, p + j, p + L + i, p + L + j); }
      for (let i = 0; i < L; i++) I.push(b + 3 * L + i, m, b + 3 * L + (i + 1) % L);
    }
    const hex = a => "#" + a.map(q => Math.round(Math.max(0, Math.min(255, q))).toString(16).padStart(2, "0")).join("");
    const stud = (i, j) => i > 0 && j > 0 && i < 8 && j < 8 && (i * 7 + j * 5 + i * j) % 4 === 0, GRATE = [[1, 3], [6, 4]];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      if (GRATE.some(g => g[0] === x && g[1] === y)) continue; const t = y / 7, k = ((x + y) % 2 ? .9 : 1.24) + rr(-.05, .05);
      slab(x - 3.5, y - 3.5, .965, .965, 0, hex(mix([166, 158, 194], [206, 176, 158], t).map(q => q * k)), [stud(x + 1, y + 1), stud(x + 1, y), stud(x, y), stud(x, y + 1)]);
    }
    for (let j = 1; j < 8; j++) for (let i = 1; i < 8; i++) if (stud(i, j)) { const b = P.length; slab(0, 0, .2, .2, 0, "#a79cb4", [0, 0, 0, 0], .1, .1); for (let k = b; k < P.length; k += 3) { const a = P[k], c = P[k + 2]; P[k] = i - 4 + (a - c) * .707; P[k + 2] = j - 4 + (a + c) * .707; } }
    // tahtanın çevresindeki kaba döşeme
    for (let z = -11.5; z < 11; z += 1.3) for (let x = -14; x < 14;) { const w = rr(.9, 1.9), cx = x + w / 2; x += w; if (Math.abs(cx) - w / 2 < 4.32 && Math.abs(z) < 4.95) continue; const d = Math.max(Math.abs(cx) - 4, Math.abs(z) - 4); if (R() < .05 + d * .028) continue; const k = rr(.62, .84) - d * .02; slab(cx, z, w - .06, 1.24, -.16 + rr(-.03, .02), hex(mix([132, 122, 166], [150, 122, 120], cl(z / 16 + .5)).map(q => q * k)), [R() < .2, R() < .2, R() < .2, R() < .2], .14, .06); }
    const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.Float32BufferAttribute(P, 3)); sg.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); sg.setAttribute("color", new T.Float32BufferAttribute(C, 3)); sg.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); sg.setIndex(I); slabM.side = T.DoubleSide;
    const floor = new T.Mesh(sg, slabM); floor.receiveShadow = true; S.add(floor);
    const flat = (w, d, y, c) => { const o = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: lin(c), roughness: 1 })); o.position.y = y; o.receiveShadow = true; M.push(o.material); S.add(o); }; flat(8.4, 8.4, -.085, "#3a3040"); flat(90, 90, -.27, "#3b3044");

    const B = bag(), F = bag(), box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, s = 14) => new T.CylinderGeometry(a, b, h, s), WOOD = ["#8a5a3a", "#7a4e35", "#9a6844", "#6d4530"], w4 = () => WOOD[R() * 4 | 0];
    for (const [x, y] of GRATE) { const X = x - 3.5, Z = y - 3.5; for (const s of [-1, 1]) { F.add(box(.96, .09, .1), "#8d889c", X, -.045, Z + s * .43); F.add(box(.1, .09, .78), "#8d889c", X + s * .43, -.045, Z); } for (let i = -3; i < 4; i++) F.add(box(.055, .07, .78), "#7a7589", X + i * .112, -.045, Z); for (const s of [-.14, .14]) F.add(box(.78, .06, .06), "#7a7589", X, -.05, Z + s); }
    // tahta kirişler (tahtayı çevreleyen kenar)
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const l = rr(1.7, 2.3); B.add(box(l, .16, .22), w4(), -3.2 + k * 2.13, -.06 + rr(-.015, .015), s * 4.24, { ry: rr(-.02, .02) }); B.add(box(.22, .16, l), w4(), s * 4.24, -.06 + rr(-.015, .015), -3.2 + k * 2.13, { ry: rr(-.02, .02) }); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) { B.add(cyl(.2, .22, .3, 10), "#7a4e35", x * 4.26, 0, z * 4.26); F.add(cyl(.225, .225, .06, 12), "#6d6878", x * 4.26, .08, z * 4.26); }
    const rocks = [1, 2, 3, 4].map(k => lump(k * 31)), ROCK = ["#a79dbd", "#968cad", "#b3a5b4", "#8b81a0"];
    const rock = (x, y, z, s, o) => B.add(rocks[R() * 4 | 0], ROCK[R() * 4 | 0], x, y, z, { s: [s, s * rr(.75, 1), s * rr(.8, 1.1)], ry: R() * 6.3, d: .55, ...o });
    // iki yanda örme taş duvar
    for (const s of [-1, 1]) for (let z = -7.4; z < 7.6; z += .62) for (let k = 0; k < 3; k++) if (k < 2 || R() < .75) rock(s * (6.25 + k * .12 + rr(-.1, .1)) , -.05 + k * .36, z + rr(-.15, .15) + k * .3, rr(.34, .46));
    for (let i = 0; i < 46; i++) { const a = R() * 6.28, d = rr(8, 13); rock(Math.cos(a) * d, -.1, Math.sin(a) * d * .8, rr(.25, .8)); }
    function barrel(x, z, s = 1, lay) { const m = new T.Matrix4().compose(new T.Vector3(x, lay ? .22 * s : -.16, z), new T.Quaternion().setFromEuler(new T.Euler(lay ? 1.57 : 0, 0, lay || 0)), new T.Vector3(s, s, s)), p = [[.3, 0], [.37, .2], [.4, .42], [.37, .64], [.3, .84], [.27, .84], [.27, .78], [0, .78]].map(q => new T.Vector2(...q)); B.add(new T.LatheGeometry(p, 14), w4(), 0, 0, 0, { in: m, d: .35 }); for (const [y, r] of [[.12, .355], [.3, .4], [.56, .4], [.73, .355]]) F.add(cyl(r, r, .05, 16), "#5f5a6b", 0, y, 0, { in: m, d: 0 }); }
    function crate(x, z, s, ry, y = -.16) { const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s)); B.add(box(.74, .74, .74), "#6d4530", 0, .4, 0, { in: m }); for (const a of [0, 1, 2, 3]) { const q = new T.Matrix4().makeRotationY(a * Math.PI / 2).premultiply(m), c = w4(); for (const h of [.06, .74]) B.add(box(.84, .12, .08), c, 0, h, .37, { in: q, d: .15 }); for (const e of [-.37, .37]) B.add(box(.1, .8, .08), c, e, .4, .372, { in: q, d: .3 }); B.add(box(.1, .86, .05), c, 0, .4, .375, { in: q, rz: .72, d: .2 }); } for (let i = -2; i < 3; i++) B.add(box(.15, .05, .84), w4(), i * .165, .8, 0, { in: m, d: .1 }); }
    barrel(-5.2, -3.2); barrel(-5.45, -2.35, .85); barrel(5.3, 1.9); barrel(5.15, -3.5, .95); barrel(5.55, -4.3, 1.05); barrel(-5.3, 4.4, .9, .5); crate(-5.35, -4.35, 1, .3); crate(-5.5, 1.1, .95, -.2); crate(-5.4, 1.15, .7, .5, .62); crate(5.35, 4.25, 1.05, .35); crate(5.55, 3.2, .75, -.3); crate(2.4, -5.6, .9, .2); crate(-2.9, -5.7, .8, -.3); barrel(1.4, -5.7, .85);
    for (const [x, z, a] of [[-4.9, .1, .1], [-5.1, -.8, -.25], [4.95, 0, .3], [1.2, 5.3, 1.45], [-2.2, 5.4, 1.7]]) B.add(box(.26, .07, rr(1.3, 1.9)), w4(), x, -.1, z, { ry: a });
    // bitkiler: iri yaprak kümeleri
    const leaf = new T.SphereGeometry(1, 7, 5); leaf.scale(.5, .16, 1);
    for (const [x, z, k] of [[-5.6, 3, 1], [-5.7, -5.2, 1.1], [5.75, -1.6, 1], [5.8, 5.2, 1.1], [-5.7, -1.4, .8], [5.7, .7, .8], [0, -6, 1], [-4.6, -5.8, .9], [4.3, -5.9, .9], [-3.9, 5.7, .8], [3.8, 5.6, .8]]) for (let i = 0; i < 26; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * .42 * k, h = (1 - d / .5) * .3; B.add(leaf, ["#5d7a4c", "#4c6b4a", "#7c8a4e", "#456158"][R() * 4 | 0], x + Math.cos(a) * d, h * k - .02, z + Math.sin(a) * d, { s: .17 * k, ry: -a + 1.57, rx: rr(-.2, .5), d: .1 }); }
    // sokak fenerleri: taş kaide, demir direk, cam fener
    const glows = [], lampAt = [[-5.35, -1.9], [5.35, -2.5], [5.4, 2.65], [-5.35, 3.75]];
    for (const [x, z] of lampAt) { rock(x, -.06, z, .3); F.add(cyl(.045, .07, 1.7, 8), "#4e485a", x, .75, z); F.add(cyl(.09, .09, .06, 10), "#6d6878", x, .3, z); F.add(cyl(.09, .09, .06, 10), "#6d6878", x, 1.5, z); F.add(cyl(.17, .1, .07, 6), "#4e485a", x, 1.62, z); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; F.add(box(.022, .34, .022), "#4e485a", x + Math.cos(a) * .15, 1.82, z + Math.sin(a) * .15); } F.add(new T.ConeGeometry(.25, .2, 6), "#5a5368", x, 2.08, z); F.add(new T.SphereGeometry(.045, 8, 6), "#6d6878", x, 2.2, z); glows.push([x, 1.8, z, 1.7]); }
    // sağda ışıklı ev, solda alçak kulübe
    function house(x, z, w, d, h, ry) { const m = new T.Matrix4().compose(new T.Vector3(x, -.2, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(1, 1, 1)); B.add(box(w, h, d), "#8a7060", 0, h / 2, 0, { in: m, d: .5 }); for (const s of [-1, 0, 1]) B.add(box(.2, h, .14), "#5d3d2c", s * (w / 2 - .08), h / 2, d / 2, { in: m }); for (const y of [.1, h * .55, h - .06]) B.add(box(w + .1, .18, .14), "#5d3d2c", 0, y, d / 2 + .01, { in: m, d: .1 });
      const a = .72, L = (d / 2 + .45) / Math.cos(a); for (const s of [-1, 1]) for (let r = 0; r < 6; r++) for (let i = 0; i < Math.round(w / .38) + 2; i++) { const t = (r + .5) / 6 * L; B.add(cyl(.22, .24, .07, 8), ["#6b4a6e", "#5c4063", "#7a5474", "#523a5c"][R() * 4 | 0], -w / 2 - .2 + i * .38 + (r % 2) * .19, h + (d / 2 + .45) * Math.tan(a) - .35 - t * Math.sin(a), s * t * Math.cos(a), { in: m, rx: s * a, d: .1 }); }
      const W2 = [[-w * .25, h * .32], [w * .25, h * .32]]; for (const [wx, wy] of W2) { F.add(box(.62, .72, .06), "#4a3024", wx, wy, d / 2 + .05, { in: m }); const o = new T.Mesh(new T.PlaneGeometry(.5, .6), lit); o.position.set(wx, wy, d / 2 + .09); o.position.applyMatrix4(m); o.rotation.y = ry; S.add(o); for (const e of [0]) { F.add(box(.05, .62, .03), "#4a3024", wx, wy, d / 2 + .1, { in: m }); F.add(box(.52, .05, .03), "#4a3024", wx, wy, d / 2 + .1, { in: m }); } const g = new T.Vector3(wx, wy, d / 2 + .3).applyMatrix4(m); glows.push([g.x, g.y, g.z, 1.9]); } }
    const lit = new T.MeshBasicMaterial({ color: lin("#ff9a2e"), toneMapped: false, fog: false });
    house(8.9, -.6, 4.6, 2.6, 2.1, -1.57); house(-9.2, -4, 4, 2.4, 1.9, 1.57); house(-9.3, 3.4, 3.4, 2.4, 1.7, 1.57); house(1.2, -10, 5, 2.4, 2, 0);
    for (const [x, z] of lampAt) { const o = new T.Mesh(cyl(.12, .1, .28, 6), lit); o.position.set(x, 1.82, z); S.add(o); }
    S.add(B.mesh(propM), F.mesh(ironM));

    // ışıma, sıcak ışık havuzları, uçuşan kıvılcımlar
    const cv = (n, f) => { const c = document.createElement("canvas"); c.width = c.height = n; f(c.getContext("2d")); return new T.CanvasTexture(c); }, rad = (st) => cv(128, x => { const g = x.createRadialGradient(64, 64, 1, 64, 64, 64); st.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    const add = { transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }, halo = rad([[0, "rgba(255,206,130,.95)"], [.15, "rgba(255,160,64,.5)"], [.5, "rgba(230,96,30,.13)"], [1, "rgba(200,60,20,0)"]]), hm = new T.SpriteMaterial({ map: halo, ...add }), pm = new T.MeshBasicMaterial({ map: halo, ...add, opacity: .42 }), pools = [];
    for (const [x, y, z, s] of glows) { const o = new T.Sprite(hm); o.position.set(x, y, z); o.scale.setScalar(s); S.add(o); } for (const [x, z] of lampAt) { const o = new T.Mesh(new T.PlaneGeometry(5, 5).rotateX(-Math.PI / 2), pm); o.position.set(x * .97, .013, z); o.renderOrder = -1; S.add(o); }
    const lights = lampAt.map(([x, z]) => { const l = new T.PointLight(lin("#ff9a3c"), 1, 5, 1.6); l.position.set(x, 1.7, z); S.add(l); return l; });
    const E = 46, ep = new Float32Array(E * 3), es = Array.from({ length: E }, () => [rr(-7, 7), R() * 4, rr(-6, 6), rr(.15, .5), R() * 6]), eg = new T.BufferGeometry(); eg.setAttribute("position", new T.BufferAttribute(ep, 3)); const em = new T.Points(eg, new T.PointsMaterial({ map: halo, size: .16, ...add })); em.frustumCulled = false; S.add(em);
    // tahta sınırı: yakın yarı mavi, uzak yarı kırmızı ışık çizgisi
    const line = cv(64, x => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.42, "rgba(255,255,255,.35)"); g.addColorStop(.5, "rgba(255,255,255,1)"); g.addColorStop(.58, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    for (const s of [-1, 1]) { const m = new T.MeshBasicMaterial({ map: line, color: lin(s > 0 ? "#6db4ff" : "#ff7058"), ...add }), q = (l, x, z, r) => { const o = new T.Mesh(new T.PlaneGeometry(l, .34).rotateX(-Math.PI / 2), m); o.position.set(x, .035, z); o.rotation.y = r; S.add(o); }; q(8.1, 0, s * 4.04, 0); for (const e of [-1, 1]) q(4, e * 4.04, s * 2.02, Math.PI / 2); }

    const cs = document.createElement("canvas"); cs.width = cs.height = 64; const cx = cs.getContext("2d"), gr = cx.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, "rgba(0,0,0,.62)"); gr.addColorStop(.55, "rgba(0,0,0,.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
    const blob = new T.MeshBasicMaterial({ map: new T.CanvasTexture(cs), transparent: true, depthWrite: false });
    // hayvanlar ton eşlemesiz çizilir, sahne de öyle
    sun.intensity = .78; sun.color.copy(lin("#ffe9d2")); amb.intensity = .52; amb.color.copy(lin("#d9d2ff"));
    for (const m of M) m.toneMapped = false;
    const k = 4.3, corners = [[-k, -k], [k, -k], [-k, k], [k, k]];
    return { corners, drawMap() {}, blob, tick: t => { es.forEach((e, i) => { ep[i * 3] = e[0] + Math.sin(t * .5 + e[4]) * .4; ep[i * 3 + 1] = (e[1] + t * e[3] * .5) % 4; ep[i * 3 + 2] = e[2] + Math.cos(t * .4 + e[4]) * .3; }); eg.attributes.position.needsUpdate = true; lights.forEach((l, i) => l.intensity = 1.1 * (1 + .12 * Math.sin(t * 7 + i * 2) * Math.sin(t * 3.1 + i))); } };
  }
  root.NaakWorld = { build };
})(window);

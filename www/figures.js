/* 1. aşama figürleri: basit, oyma taş gibi. Yalnız 3D model yüklenemezse görünür.
   Her hayvan tek bir mesh olarak birleştirilir (telefonda hızlı çalışsın diye). Yüzü +z yönüne bakar. */
(function (root) {
  const T = root.THREE;
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });

  function builder() {
    const parts = [];
    const push = (g, color, m) => {
      g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(m);
      const c = new T.Color(color).convertSRGBToLinear(), n = g.attributes.position.count, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
      parts.push([g.attributes.position.array, g.attributes.normal.array, a]);
    };
    const M = (p, s, r) => new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), new T.Vector3(...s));
    const b = {
      // elipsoit
      e: (c, p, s, r) => push(new T.SphereGeometry(1, 16, 12), c, M(p, s, r)),
      // koni: taban p noktasında, y yönünde uzar
      c: (c, p, rad, h, r) => push(new T.ConeGeometry(rad, h, 10).translate(0, h / 2, 0), c, M(p, [1, 1, 1], r)),
      // iki nokta arasında kalınlığı değişen boru
      l: (c, a, d, r0, r1) => {
        const A = new T.Vector3(...a), D = new T.Vector3(...d), v = D.clone().sub(A), len = v.length();
        const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
        push(new T.CylinderGeometry(r1, r0, len, 10).translate(0, len / 2, 0), c, new T.Matrix4().compose(A, q, new T.Vector3(1, 1, 1)));
        push(new T.SphereGeometry(r1, 10, 8), c, M(d, [1, 1, 1]));
      },
      // ayna: x ekseninde iki taraf
      two: f => { f(1); f(-1); },
      eyes: (x, y, z, r) => b.two(s => { b.e("#15110d", [s * x, y, z], [r, r, r]); b.e("#ffffff", [s * (x + r * .25), y + r * .4, z + r * .7], [r * .3, r * .3, r * .3]); }),
      tube: (c, pts, r0, r1) => pts.slice(1).forEach((p, i) => { const n = pts.length - 1, k = j => r0 + (r1 - r0) * j / n; b.l(c, pts[i], p, k(i), k(i + 1)); }),
      done: () => {
        const n = parts.reduce((s, p) => s + p[0].length, 0), g = new T.BufferGeometry();
        ["position", "normal", "color"].forEach((name, k) => {
          const a = new Float32Array(n); let o = 0; for (const p of parts) { a.set(p[k], o); o += p[k].length; }
          g.setAttribute(name, new T.BufferAttribute(a, 3));
        });
        return g;
      }
    };
    return b;
  }

  const legs = (b, c, foot, x, zf, zb, top, r0, r1) => b.two(s => {
    b.l(c, [s * x, top, zf], [s * x, .05, zf + .02], r0, r1); b.l(c, [s * x, top, zb], [s * x, .05, zb], r0 * 1.12, r1);
    b.e(foot, [s * x, .035, zf + .05], [r1 * 1.15, .035, r1 * 1.5]); b.e(foot, [s * x, .035, zb + .03], [r1 * 1.15, .035, r1 * 1.5]);
  });

  const MAKE = {
    fil(b) {
      const c = "#8b8f98", d = "#6f737d";
      b.e(c, [0, .5, -.06], [.26, .26, .34]); legs(b, c, d, .15, .14, -.26, .42, .095, .085);
      b.e(c, [0, .66, .28], [.17, .19, .17]);
      b.two(s => { b.e(d, [s * .23, .66, .2], [.17, .2, .035], [0, s * -.45, 0]); b.l("#f4ead2", [s * .09, .54, .4], [s * .11, .47, .58], .024, .009); });
      b.tube(c, [[0, .62, .42], [0, .47, .52], [0, .3, .54], [0, .17, .6]], .075, .035); b.eyes(.13, .71, .39, .02);
      b.tube(d, [[0, .55, -.38], [0, .35, -.45]], .02, .012);
    },
    gergedan(b) {
      const c = "#9a948a", d = "#7b756c";
      b.e(c, [0, .42, -.06], [.24, .23, .36]); b.e(d, [0, .5, .1], [.21, .19, .13]); legs(b, c, d, .14, .15, -.26, .36, .09, .078);
      b.e(c, [0, .41, .33], [.135, .14, .19], [.25, 0, 0]); b.e(d, [0, .35, .48], [.1, .09, .09]);
      b.c("#e6dcc4", [0, .4, .51], .05, .26, [.35, 0, 0]); b.c("#e6dcc4", [0, .49, .38], .036, .12, [.2, 0, 0]);
      b.two(s => b.c(d, [s * .09, .52, .22], .04, .12, [0, 0, s * -.35])); b.eyes(.115, .46, .38, .018);
    },
    ayi(b) {
      const c = "#ece8dc", d = "#cfcabb";
      b.e(c, [0, .43, -.08], [.24, .24, .33]); b.e(c, [0, .52, .08], [.2, .19, .18]); legs(b, c, d, .15, .14, -.25, .36, .1, .08);
      b.e(c, [0, .57, .3], [.15, .145, .14]); b.e("#dcd6c6", [0, .52, .43], [.075, .065, .09]); b.e("#1a120c", [0, .55, .51], [.032, .024, .02]);
      b.two(s => b.e(d, [s * .11, .7, .26], [.05, .05, .03])); b.eyes(.06, .61, .42, .019);
    },
    bozayi(b) {
      const c = "#6e4526", d = "#4c2e18";
      b.e(c, [0, .43, -.08], [.24, .24, .33]); b.e(c, [0, .52, .08], [.2, .19, .18]); legs(b, c, d, .15, .14, -.25, .36, .1, .08);
      b.e(c, [0, .57, .3], [.15, .145, .14]); b.e("#a67a4f", [0, .52, .43], [.075, .065, .09]); b.e("#1a120c", [0, .55, .51], [.032, .024, .02]);
      b.two(s => b.e(d, [s * .11, .7, .26], [.05, .05, .03])); b.eyes(.06, .61, .42, .019);
    },
    aslan(b) {
      const c = "#d9a14e", m = "#8a4a1e";
      b.e(c, [0, .42, -.1], [.17, .17, .32]); legs(b, c, "#c48c3e", .11, .12, -.3, .38, .062, .05);
      b.e(m, [0, .56, .16], [.24, .26, .17]); b.e(m, [0, .45, .08], [.19, .2, .16]);
      for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; b.c(m, [Math.cos(a) * .19, .57 + Math.sin(a) * .2, .17], .06, .12, [0, 0, a - 1.571]); }
      b.e(c, [0, .57, .3], [.125, .13, .11]); b.e("#f1d9a8", [0, .52, .4], [.066, .055, .06]); b.e("#3a1d12", [0, .55, .455], [.026, .02, .016]);
      b.two(s => b.e(c, [s * .13, .72, .25], [.042, .045, .025])); b.eyes(.052, .61, .385, .018);
      b.tube(c, [[0, .46, -.4], [0, .38, -.52], [0, .5, -.6]], .025, .017); b.e(m, [0, .53, -.61], [.045, .055, .045]);
    },
    kurt(b) {
      const c = "#747c86", d = "#474e58", l = "#d5d8da";
      b.e(c, [0, .44, -.1], [.14, .15, .3]); b.e(d, [0, .5, -.1], [.11, .11, .27]); b.e(l, [0, .47, .14], [.14, .17, .13]); legs(b, c, d, .09, .14, -.28, .4, .05, .036);
      b.e(c, [0, .63, .27], [.115, .11, .12]); b.l(l, [0, .6, .32], [0, .57, .48], .062, .036); b.e("#111", [0, .585, .52], [.024, .02, .018]);
      b.two(s => b.c(d, [s * .07, .7, .23], .045, .14, [-.1, 0, s * -.15])); b.eyes(.055, .66, .37, .016);
      b.tube(d, [[0, .47, -.36], [0, .38, -.5], [0, .27, -.58]], .05, .06); b.e(l, [0, .24, -.6], [.04, .05, .04]);
    },
    timsah(b) {
      const c = "#5b7a3a", d = "#3e5727";
      b.e(c, [0, .19, -.05], [.18, .12, .33]);
      b.two(s => { b.l(c, [s * .14, .17, .14], [s * .25, .04, .2], .05, .04); b.l(c, [s * .14, .17, -.24], [s * .25, .04, -.22], .055, .04); });
      b.e(c, [0, .23, .28], [.125, .085, .13]); b.e(c, [0, .24, .46], [.082, .04, .2]); b.e("#a8b67a", [0, .165, .45], [.078, .03, .19]);
      b.two(s => { for (let i = 0; i < 5; i++) b.c("#fff8e4", [s * .07, .215, .34 + i * .06], .011, .035, [3.14, 0, 0]); b.e(d, [s * .07, .31, .3], [.035, .035, .04]); }); b.eyes(.08, .325, .325, .017);
      b.tube(c, [[0, .19, -.32], [.05, .15, -.48], [.16, .1, -.6]], .11, .025);
      for (let i = 0; i < 6; i++) b.two(s => b.c(d, [s * .055, .285 - Math.abs(i - 2) * .008, .16 - i * .085], .028, .055));
    },
    cita(b) {
      const c = "#e3b565", k = "#2c1f14";
      b.e(c, [0, .47, -.1], [.115, .13, .32]); b.e("#f5e3bd", [0, .43, .12], [.1, .13, .13]); legs(b, c, c, .075, .15, -.3, .43, .04, .028);
      b.l(c, [0, .52, .17], [0, .66, .27], .07, .06); b.e(c, [0, .69, .31], [.095, .09, .095]); b.e("#f5e3bd", [0, .655, .4], [.045, .038, .04]); b.e(k, [0, .67, .437], [.018, .014, .012]);
      b.two(s => { b.e(c, [s * .07, .775, .28], [.03, .035, .02]); b.l(k, [s * .042, .7, .392], [s * .036, .645, .425], .008, .006); });
      b.eyes(.045, .71, .39, .015); b.tube(c, [[0, .52, -.38], [0, .42, -.52], [0, .5, -.66]], .026, .022); b.e(k, [0, .52, -.68], [.026, .03, .026]);
      for (let i = 0; i < 26; i++) { const a = (i * 2.4) % 3.14, z = -.36 + (i % 9) * .055; const w = Math.sqrt(Math.max(.1, 1 - ((z + .1) / .32) ** 2)); b.e(k, [Math.cos(a) * .113 * w, .47 + Math.sin(a) * .128 * w, z], [.013, .013, .013]); }
    },
    tilki(b) {
      const c = "#d8622a", w = "#f6ece0", k = "#2b1a14";
      b.e(c, [0, .36, -.08], [.12, .125, .25]); b.e(w, [0, .36, .12], [.1, .12, .1]); legs(b, k, k, .075, .11, -.22, .32, .036, .028);
      b.e(c, [0, .53, .24], [.12, .105, .11]); b.l(w, [0, .5, .29], [0, .475, .44], .055, .025); b.e(k, [0, .48, .47], [.02, .018, .016]);
      b.two(s => { b.c(c, [s * .075, .59, .21], .05, .16, [-.1, 0, s * -.2]); b.c(k, [s * .083, .68, .2], .022, .07, [-.1, 0, s * -.2]); }); b.eyes(.055, .56, .325, .016);
      b.e(c, [0, .4, -.42], [.085, .09, .2], [.5, 0, 0]); b.e(w, [0, .5, -.58], [.06, .065, .09], [.5, 0, 0]);
    },
    kanguru(b) {
      const c = "#b57a4c", l = "#ead0ab", d = "#7d5030";
      b.e(c, [0, .36, -.08], [.17, .2, .19], [.3, 0, 0]); b.e(c, [0, .58, .04], [.115, .19, .12], [.2, 0, 0]); b.e(l, [0, .5, .1], [.09, .2, .09], [.15, 0, 0]);
      b.two(s => { b.e(c, [s * .15, .26, -.02], [.07, .16, .12]); b.l(c, [s * .15, .16, -.08], [s * .15, .05, -.05], .045, .035); b.e(d, [s * .15, .04, .1], [.045, .04, .18]);
        b.l(c, [s * .1, .65, .1], [s * .13, .5, .24], .034, .026); b.e(d, [s * .13, .49, .26], [.032, .03, .035]); b.e(c, [s * .065, .98, .06], [.035, .12, .02], [0, 0, s * -.2]); });
      b.e(c, [0, .83, .12], [.085, .09, .1]); b.e(l, [0, .8, .21], [.05, .045, .065]); b.e("#1a120c", [0, .82, .27], [.02, .016, .014]); b.eyes(.055, .86, .19, .016);
      b.tube(c, [[0, .24, -.2], [0, .1, -.4], [0, .06, -.62]], .085, .03);
    },
    kartal(b) {
      const c = "#4e3320", w = "#fbf6ea", y = "#f0b323", d = "#36220f";
      b.e(c, [0, .46, 0], [.14, .22, .15], [.35, 0, 0]); b.e(w, [0, .72, .1], [.1, .11, .105]); b.e(w, [0, .63, .07], [.1, .09, .1]);
      b.l(y, [0, .72, .18], [0, .69, .28], .04, .024); b.c(y, [0, .7, .275], .024, .07, [3, 0, 0]); b.eyes(.06, .75, .17, .017);
      b.two(s => { b.e(c, [s * .3, .62, -.04], [.22, .035, .13], [0, s * .1, s * .45]); for (let i = 0; i < 4; i++) b.e(d, [s * (.42 + i * .045), .67 + i * .028, -.1 - (3 - i) * .025], [.045, .018, .15], [0, s * .5, s * .4]);
        b.l(y, [s * .06, .28, 0], [s * .07, .06, .03], .024, .018); for (let k = -1; k < 2; k++) b.l(y, [s * .07, .04, .03], [s * (.07 + k * .04), .02, .11], .014, .006); });
      b.e(w, [0, .32, -.2], [.09, .025, .14], [.5, 0, 0]);
    },
    baykus(b) {
      const c = "#8a6743", l = "#e9d6b3", d = "#5d4227", y = "#f2a71b";
      b.e(c, [0, .36, 0], [.18, .24, .165]); b.e(l, [0, .33, .06], [.135, .19, .125]); b.e(c, [0, .64, .02], [.175, .15, .15]);
      b.two(s => { b.e(l, [s * .075, .65, .11], [.085, .09, .055]); b.e(y, [s * .072, .66, .158], [.046, .046, .02]); b.e("#120d08", [s * .07, .66, .176], [.026, .026, .012]);
        b.c(d, [s * .1, .74, .04], .04, .13, [0, 0, s * -.4]); b.e(d, [s * .175, .36, -.02], [.05, .2, .12], [.15, 0, s * .1]); b.e(y, [s * .07, .09, .09], [.045, .03, .06]); b.l(y, [s * .07, .18, .02], [s * .07, .07, .05], .03, .025); });
      b.c(y, [0, .63, .17], .024, .065, [2.8, 0, 0]); b.e(d, [0, .16, -.15], [.09, .13, .03], [.35, 0, 0]);
      for (let r = 0; r < 3; r++) for (let i = -1; i < 2; i++) b.e(d, [i * .06 + (r % 2) * .02, .42 - r * .08, .175 - Math.abs(i) * .018], [.013, .018, .008]);
    },
    yarasa(b) {
      const c = "#54404f", w = "#7a4a5a", d = "#352733";
      b.e(c, [0, .52, 0], [.115, .16, .11]); b.e("#8a6d80", [0, .5, .05], [.08, .12, .075]); b.e(c, [0, .73, .04], [.105, .1, .1]);
      b.two(s => { b.c(d, [s * .065, .78, .02], .05, .19, [0, 0, s * -.25]); b.c(w, [s * .068, .79, .04], .028, .13, [0, 0, s * -.25]);
        b.l(d, [s * .09, .58, 0], [s * .3, .76, -.03], .024, .016); b.l(d, [s * .3, .76, -.03], [s * .54, .62, -.05], .016, .01);
        [[.3, .36], [.42, .4], [.54, .62]].forEach(p => b.l(d, [s * .3, .76, -.03], [s * p[0], p[1], -.03], .011, .006));
        b.e(w, [s * .2, .55, -.02], [.13, .17, .012], [0, 0, s * -.5]); b.e(w, [s * .36, .58, -.03], [.1, .17, .012], [0, 0, s * .15]); b.e(w, [s * .45, .62, -.04], [.08, .11, .012], [0, 0, s * .6]);
        b.c("#fff", [s * .025, .69, .135], .009, .035, [3.14, 0, 0]); b.l(d, [s * .05, .38, 0], [s * .05, .28, .02], .02, .013); });
      b.e(w, [0, .72, .13], [.035, .028, .025]); b.eyes(.045, .76, .12, .017); b.l(d, [0, .3, -.02], [0, .06, -.02], .012, .02);
    },
    kobra(b) {
      const c = "#6b6a2c", l = "#e2cf86", d = "#43421a", p = [];
      for (let i = 0; i <= 26; i++) { const a = i / 26 * 11, r = .3 - i * .006; p.push([Math.cos(a) * r, .07 + i * .0072, Math.sin(a) * r - .04]); }
      b.tube(c, p, .03, .085); b.tube(c, [p[26], [.02, .34, -.1], [0, .5, -.02], [0, .66, .02], [0, .78, .06]], .085, .06);
      b.e(c, [0, .68, .01], [.17, .19, .04], [-.1, 0, 0]); b.e(l, [0, .67, .035], [.1, .17, .035], [-.1, 0, 0]);
      for (let i = 0; i < 4; i++) b.e(d, [0, .56 + i * .065, .068 - i * .002], [.06, .009, .01]);
      b.e(c, [0, .84, .11], [.075, .055, .11]); b.eyes(.055, .865, .15, .015); b.l("#c4232b", [0, .82, .21], [0, .81, .28], .007, .005); b.two(s => b.l("#c4232b", [0, .81, .28], [s * .025, .815, .315], .005, .002));
    },
    akrep(b) {
      const c = "#a3431c", d = "#6b260d";
      b.e(c, [0, .15, .06], [.13, .085, .17]); for (let i = 0; i < 4; i++) b.e(i % 2 ? c : d, [0, .15, -.08 - i * .06], [.12 - i * .014, .08 - i * .006, .05]);
      b.two(s => { for (let i = 0; i < 4; i++) { const z = .14 - i * .09; b.l(d, [s * .1, .14, z], [s * .25, .2, z + .03 - i * .025], .02, .015); b.l(d, [s * .25, .2, z + .03 - i * .025], [s * .33, .02, z + .05 - i * .045], .015, .007); }
        b.l(c, [s * .09, .15, .18], [s * .22, .17, .3], .032, .03); b.e(c, [s * .23, .18, .39], [.06, .045, .09]); b.c(d, [s * .2, .18, .45], .026, .13, [1.45, 0, 0]); b.c(d, [s * .265, .18, .45], .022, .12, [1.6, 0, 0]); });
      const t = [[0, .16, -.3], [0, .24, -.43], [0, .4, -.49], [0, .56, -.44], [0, .65, -.32]]; t.forEach((q, i) => { b.e(i % 2 ? d : c, q, [.06 - i * .004, .06 - i * .004, .065]); }); b.tube(c, t, .045, .03);
      b.e(d, [0, .66, -.26], [.045, .04, .055]); b.c("#1c0d06", [0, .645, -.225], .022, .11, [2.1, 0, 0]); b.eyes(.04, .22, .17, .016);
    },
    kurbaga(b) {
      const c = "#1f6fd1", d = "#0f2f66", y = "#ffd23b";
      b.e(c, [0, .24, -.04], [.18, .15, .22], [-.35, 0, 0]); b.e(y, [0, .19, .06], [.14, .1, .16], [-.2, 0, 0]); b.e(c, [0, .34, .15], [.155, .1, .13]);
      b.two(s => { b.e(c, [s * .1, .42, .17], [.055, .055, .055]); b.e(y, [s * .115, .43, .205], [.034, .036, .026]); b.e("#0b0b0b", [s * .12, .43, .228], [.02, .026, .012]);
        b.e(d, [s * .19, .15, -.12], [.07, .09, .15], [-.3, s * .4, 0]); b.l(d, [s * .23, .08, -.2], [s * .27, .03, .04], .035, .022); b.l(d, [s * .13, .22, .12], [s * .2, .03, .22], .035, .022);
        for (let k = -1; k < 2; k++) { b.e(d, [s * (.2 + k * .04), .022, .27], [.018, .016, .025]); b.e(d, [s * (.27 + k * .035), .022, .09], [.017, .016, .024]); } });
      [[0, .4, -.02], [.08, .34, -.1], [-.07, .33, -.14], [.05, .27, -.21], [-.1, .38, .05]].forEach(p => b.e("#0b1c40", p, [.032, .02, .032]));
    }
  };

  const SCALE = { kurt: 1.08, tilki: 1.12, timsah: 1.08, kurbaga: 1.2, akrep: 1.12, baykus: 1.05 };
  const cache = {};
  const toon = root.NaakComic.mat({ vertexColors: true }, .5);
  const KIN = { kaplan: "cita", jaguar: "cita", leopar: "cita", puma: "cita", vasak: "kurt", sirtlan: "kurt", porsuk: "kurt", ceylan: "tilki", zebra: "gergedan", at: "gergedan", geyik: "gergedan", keci: "gergedan", tavsan: "tilki", deve: "gergedan", bizon: "gergedan", suaygiri: "gergedan", goril: "ayi", mors: "gergedan", manda: "gergedan", maymun: "tilki", sahin: "kartal", akbaba: "kartal", pelikan: "kartal", albatros: "kartal", tarantula: "akrep", ciyan: "akrep", ari: "akrep", cingirak: "kobra", mamba: "kobra", engerek: "kobra", komodo: "timsah" }; // kaba şekli olmayanlar akrabasınınkini kullanır
  function make(type) {
    if (!cache[type]) { const b = builder(); (MAKE[type] || MAKE[KIN[type]] || MAKE.aslan)(b); cache[type] = b.done(); const s = SCALE[type] || 1; cache[type].scale(s, s, s); }
    const m = new T.Mesh(cache[type], toon); m.add(new T.Mesh(cache[type], root.NaakComic.inkM)); m.castShadow = true; m.receiveShadow = true; return m;
  }

  /* 3D modeller. Yeni hayvan eklemek: GLB dosyasını REAL listesine yaz.
     bite: pençe yerine ısırır. Klipler: Idle, Walk, Attack, Roar (yetenek), Guard, Hit, Death, Spawn. */
  const REAL = { aslan: { hit: [.46, .85, 1.05], comic: { file: "aslan_comic.glb", scale: .5, dx: .07, dz: -.06, thin: (x, y, z) => z > 1.12 && y > 1.12 && y < 1.36 && Math.abs(x + .035) > .135 } },
    ayi: { roar: "Öfke", stand: true, hit: [.62, .95, 1.1], comic: { file: "ayi_comic.glb", scale: .5, dx: 0, dz: 0, thin: () => false } },
    kanguru: { roar: "Boks", hit: [.42, .85, .9], atk: { d: .84, w: [.02, .12, .3, .7, .92], b: .04, s: .06, hit: .625, fx: [[.1, "d"], [.205, "ckH"], [.365, "CkH"], [.625, "DKHv"], [.8, "dk"]] }, sp: { hit: .7, fx: [[.2, "d"], [.5, "d"]] }, comic: { file: "kanguru_comic.glb", scale: .5, dx: 0, dz: -.05, thin: (x, y, z) => { const u = .5 * (x - .294) + .866 * (z - .954), q = .866 * (x - .294) - .5 * (z - .954); return u > -.16 && y < 1.36 && y > 1.2 && Math.abs(q) > .085; } } },
    kobra: { roar: "Tıslama", bite: true, hit: [.7, .95, .9], atk: { d: 1.04, w: [.3, .34, .43, .72, .92], b: .1, s: .04, hit: .435, fx: [[.38, "d"], [.435, "bKHD"], [.52, "k"], [.6, "k"]] }, sp: { hit: .4, fx: [[.32, "wk"], [.5, "w"]] }, comic: { file: "kobra_comic.glb", scale: .5, dx: 0, dz: 0, thin: () => false } },
    akrep: { roar: "Felç", hit: [.7, .75, 1], atk: { d: .84, w: [.2, .22, .32, .78, .92], b: .06, s: .03, hit: .435, fx: [[.3, "Dkc"], [.435, "KH"], [.64, "CkD"]] }, sp: { d: .84, w: [.28, .3, .37, .82, .95], b: .06, s: .03, hit: .375, fx: [[.375, "DcKH"], [.5, "k"], [.62, "k"], [.74, "k"]] }, comic: { file: "akrep_comic.glb", scale: .5, dx: 0, dz: 0, thin: () => false } },
    baykus: { roar: "Sessiz uçuş", air: 1.25, hit: [.6, .8, .9], atk: { d: .8, w: [.24, .3, .455, .8, .95], b: .06, s: .04, hit: .46, fx: [[.46, "DcKH"], [.6, "bk"], [.71, "b"]] }, sp: { hit: .8, fx: [[.24, "d"], [.68, "d"], [.76, "dw"]] }, comic: { file: "baykus_comic.glb", scale: .6, dx: 0, dz: 0, thin: () => false } },
    yarasa: { roar: "Çığlık", air: 1.5, bite: true, hit: [.6, .8, .8], atk: { d: .62, w: [.22, .26, .385, .72, .9], b: .16, s: .05, hit: .4, fx: [[.4, "bKH"], [.5, "k"], [.6, "k"], [.69, "b"]] }, sp: { hit: .5, fx: [[.42, "wk"], [.6, "w"]] }, comic: { file: "yarasa_comic.glb", scale: .62, dx: 0, dz: .02, thin: () => false } },
    kartal: { roar: "Dalış", air: 1.7, run: true, toss: true, charge: true, hit: [.6, .85, .9], atk: { d: .92, w: [.2, .4, .5, .72, .92], b: .1, s: .08, hit: .45, fx: [[.24, "d"], [.45, "cKH"], [.6, "Ckv"], [.88, "d"]] }, comic: { file: "kartal_comic.glb", scale: .62, dx: 0, dz: 0, thin: () => false } },
    kaplan: { roar: "Pusu", hit: [.5, .85, 1.15], atk: { d: .92, w: [.02, .25, .43, .77, .94], b: .12, s: .05, hit: .445, fx: [[.27, "d"], [.445, "DCKH"], [.55, "k"], [.67, "bk"], [.92, "d"]] }, sp: { hit: .6, fx: [[.27, "d"], [.41, "d"], [.63, "wkd"]] }, comic: { file: "kaplan_comic.glb", scale: .5, dx: .06, dz: 0, thin: () => false } },
    jaguar: { roar: "Kafatası ısırığı", bite: true, hit: [.55, .75, 1.15], atk: { d: .98, w: [.02, .23, .42, .8, .95], b: .1, s: .05, hit: .445, fx: [[.27, "d"], [.445, "DbKH"], [.6, "k"], [.74, "k"], [.92, "d"]] }, sp: { hit: .8, fx: [[.3, "k"], [.45, "k"], [.63, "Kd"]] }, comic: { file: "jaguar_comic.glb", scale: .5, dx: .12, dz: 0, thin: () => false } },
    leopar: { roar: "Avı sürükleme", hit: [.5, .65, 1.15], atk: { d: .86, w: [.02, .1, .26, .8, .96], b: .08, s: .05, hit: .3, fx: [[.14, "d"], [.29, "ckH"], [.43, "Ck"], [.57, "cKD"], [.92, "d"]] }, sp: { d: .98, w: [.02, .14, .29, .46, .9], b: .1, s: .02, hit: .3, fx: [[.15, "d"], [.3, "DbKH"], [.47, "d"], [.6, "d"], [.73, "d"], [.86, "d"]] }, comic: { file: "leopar_comic.glb", scale: .56, dx: 0, dz: 0, thin: () => false } },
    puma: { roar: "Uzun atlayış", run: true, toss: true, charge: true, leap: .55, hit: [.5, .85, 1.15], atk: { d: .88, w: [.02, .2, .34, .78, .95], b: .12, s: .06, hit: .36, fx: [[.22, "d"], [.36, "DbkH"], [.46, "c"], [.54, "Ck"], [.62, "c"], [.69, "CkD"]] }, comic: { file: "puma_comic.glb", scale: .5, dx: .1, dz: 0, thin: () => false } },
    vasak: { roar: "Keskin göz", hit: [.45, .85, 1.0], atk: { d: .84, w: [.02, .22, .42, .7, .92], b: .12, s: .04, hit: .43, fx: [[.24, "d"], [.43, "CKHD"], [.56, "bk"], [.78, "d"], [.92, "d"]] }, sp: { hit: .85, fx: [[.8, "wk"]] }, comic: { file: "vasak_comic.glb", scale: .5, dx: .03, dz: .05, thin: () => false } },
    sirtlan: { roar: "Leşçi", bite: true, hit: [.45, .75, 1.1], atk: { d: .98, w: [.02, .22, .36, .74, .94], b: .1, s: .14, hit: .385, fx: [[.24, "d"], [.385, "bKHD"], [.48, "k"], [.58, "vk"], [.68, "k"], [.79, "d"]] }, sp: { hit: .7, fx: [[.42, "d"]] }, comic: { file: "sirtlan_comic.glb", scale: .52, dx: 0, dz: 0, thin: () => false } },
    porsuk: { roar: "Korkusuz", hit: [.55, .75, 1.1], atk: { d: .9, w: [.02, .16, .27, .83, .96], b: .08, s: .04, hit: .33, fx: [[.18, "d"], [.32, "cH"], [.37, "Ck"], [.42, "cD"], [.48, "Ck"], [.54, "c"], [.64, "bK"], [.74, "k"]] }, sp: { hit: .6, fx: [[.22, "dk"], [.36, "dk"], [.48, "w"]] }, comic: { file: "porsuk_comic.glb", scale: .5, dx: .08, dz: 0, thin: () => false } },
    ceylan: { roar: "Sekme", run: true, leap: .12, hit: [.4, .95, .85], atk: { d: .96, w: [.02, .2, .32, .64, .92], b: .1, s: .03, hit: .335, fx: [[.23, "d"], [.33, "ckH"], [.52, "CKl"], [.86, "d"]] }, sp: { hit: .7, fx: [[.27, "d"], [.54, "d"], [.81, "d"]] }, comic: { file: "ceylan_comic.glb", scale: .5, dx: .08, dz: -.05, thin: () => false } },
    zebra: { roar: "Şaşırtma", hit: [.45, .85, 1.1], atk: { d: 1.12, w: [.02, .05, .34, .62, .94], b: .02, s: .02, hit: .41, fx: [[.1, "d"], [.24, "d"], [.41, "DCKHl"], [.6, "dk"], [.84, "d"]] }, sp: { hit: .7, fx: [[.15, "d"], [.4, "d"], [.65, "d"]] }, comic: { file: "zebra_comic.glb", scale: .5, dx: .03, dz: 0, thin: () => false } },
    at: { roar: "Şahlanma", hit: [.45, .95, 1.1], atk: { d: 1.08, w: [.02, .2, .3, .78, .95], b: .12, s: .03, hit: .485, fx: [[.22, "d"], [.3, "pkD"], [.485, "cKH"], [.64, "CK"], [.84, "d"]] }, sp: { d: 1.1, w: [.02, .16, .34, .84, .97], b: .06, s: .02, hit: .7, fx: [[.18, "d"], [.36, "w"], [.7, "DCsKH"], [.72, "d"]] }, comic: { file: "at_comic.glb", scale: .5, dx: .12, dz: 0, thin: () => false } },
    geyik: { roar: "Boynuz kilidi", hit: [.45, .9, 1.1], atk: { d: 1.02, w: [.02, .22, .4, .74, .94], b: .1, s: .04, hit: .44, fx: [[.18, "d"], [.36, "d"], [.44, "DCKHl"], [.52, "Ck"], [.88, "d"]] }, sp: { d: .84, w: [.02, .17, .27, .86, .97], b: .08, s: .02, hit: .28, fx: [[.12, "d"], [.28, "DKH"], [.42, "kd"], [.55, "kD"], [.68, "kd"], [.81, "DK"]] }, comic: { file: "geyik_comic.glb", scale: 0.5, dx: 0.05, dz: 0.05, thin: () => false } },
    keci: { roar: "Toslama", hit: [.45, .9, 1.1], atk: { d: .96, w: [.02, .26, .42, .7, .92], b: .08, s: .04, hit: .465, fx: [[.12, "d"], [.465, "sDKH"], [.5, "Ck"], [.84, "d"]] }, sp: { hit: .7, fx: [[.3, "d"], [.46, "d"], [.68, "D"]] }, comic: { file: "keci_comic.glb", scale: 0.5, dx: 0.04, dz: 0.05, thin: () => false } },
    tavsan: { roar: "Yuva", burrow: true, hit: [.4, .95, .85], atk: { d: .84, w: [.02, .2, .34, .68, .9], b: .08, s: .02, hit: .41, fx: [[.2, "d"], [.41, "DKH"], [.54, "CKH"], [.65, "DCKHv"], [.84, "d"]] }, sp: { hit: .7, fx: [[.1, "d"], [.25, "d"], [.4, "D"], [.55, "D"], [.75, "D"]] }, comic: { file: "tavsan_comic.glb", scale: 0.5, dx: 0, dz: 0, thin: () => false } },
    deve: { roar: "Dayanıklılık", hit: [.45, .85, 1.15], atk: { d: 1.12, w: [.02, .2, .38, .74, .94], b: .06, s: .03, hit: .455, fx: [[.3, "d"], [.455, "sDCKH"], [.5, "k"], [.62, "dk"], [.9, "d"]] }, sp: { hit: .6, fx: [[.6, "w"]] }, comic: { file: "deve_comic.glb", scale: 0.5, dx: 0, dz: 0.05, thin: () => false } },
    bizon: { roar: "Sürü baskını", hit: [.4, .8, 1.1], atk: { d: 1.0, w: [.02, .2, .38, .8, .95], b: .1, s: .06, hit: .42, fx: [[.18, "d"], [.42, "DCKH"], [.48, "k"], [.61, "DCKHv"], [.88, "d"]] }, sp: { d: .98, w: [.02, .42, .52, .82, .95], b: .06, s: .1, hit: .515, fx: [[.1, "d"], [.2, "Dk"], [.3, "Dk"], [.515, "sDKHv"], [.62, "dk"], [.74, "d"]] }, comic: { file: "bizon_comic.glb", scale: 0.5, dx: 0, dz: 0, thin: () => false } },
    suaygiri: { roar: "Dev çene", bite: true, hit: [.5, .75, 1.15], atk: { d: 1.08, w: [.02, .2, .38, .72, .94], b: .1, s: .04, hit: .455, fx: [[.2, "d"], [.36, "d"], [.455, "DCKHl"], [.6, "bk"], [.88, "d"]] }, sp: { d: 1.0, w: [.02, .22, .38, .82, .96], b: .1, s: .03, hit: .54, fx: [[.12, "d"], [.36, "Dd"], [.53, "bKHD"], [.6, "k"], [.71, "bKD"], [.9, "d"]] }, comic: { file: "suaygiri_comic.glb", scale: 0.5, dx: 0, dz: 0, thin: () => false } },
    goril: { roar: "Göğüs yumruklama", hit: [.6, .95, 1.1], atk: { d: 1.0, w: [.02, .1, .24, .7, .92], b: .05, s: .04, hit: .5, fx: [[.24, "Dk"], [.32, "p"], [.5, "DCsKH"], [.56, "vk"], [.82, "d"]] }, sp: { hit: .74, fx: [[.18, "d"], [.29, "kw"], [.37, "k"], [.45, "kw"], [.53, "k"], [.6, "kw"], [.68, "k"], [.92, "d"]] }, comic: { file: "goril_comic.glb", scale: 0.52, dx: 0, dz: 0, thin: () => false } },
    mors: { roar: "Kalın yağ", hit: [.65, .75, 1.1], atk: { d: 1.02, w: [.02, .16, .42, .72, .94], b: .06, s: .03, hit: .455, fx: [[.18, "d"], [.455, "DCKH"], [.52, "bk"], [.6, "k"], [.88, "d"]] }, sp: { hit: .7, fx: [[.2, "d"], [.45, "k"], [.7, "d"]] }, comic: { file: "mors_comic.glb", scale: 0.52, dx: 0, dz: 0, thin: () => false } },
    manda: { roar: "Boynuz duvarı", hit: [.5, .85, 1.1], atk: { d: 1.04, w: [.02, .16, .3, .8, .95], b: .14, s: .04, hit: .33, fx: [[.14, "d"], [.32, "DCKH"], [.4, "pkD"], [.5, "kD"], [.6, "dk"], [.73, "CDKl"], [.9, "d"]] }, sp: { hit: .7, fx: [[.1, "d"], [.2, "d"], [.32, "d"], [.5, "dk"], [.68, "dk"]] }, comic: { file: "manda_comic.glb", scale: 0.5, dx: 0.06, dz: 0, thin: () => false } },
    maymun: { roar: "Taklit", hit: [.45, .75, 1.0], atk: { d: .82, w: [.02, .15, .29, .78, .94], b: .12, s: .03, hit: .335, fx: [[.18, "d"], [.33, "cKHD"], [.44, "ck"], [.545, "ck"], [.69, "CKHv"], [.88, "d"]] }, sp: { hit: .8, fx: [[.5, "d"], [.6, "d"], [.7, "d"], [.8, "d"]] }, comic: { file: "maymun_comic.glb", scale: 0.52, dx: 0.08, dz: -0.05, thin: () => false } },
    sahin: { roar: "Hız dalışı", air: 1.5, hit: [.6, .85, .8], atk: { d: .84, w: [.1, .14, .29, .74, .93], b: .06, s: .03, hit: .34, fx: [[.14, "d"], [.34, "cKHD"], [.48, "Ck"], [.65, "bk"], [.92, "d"]] }, sp: { d: .84, w: [.2, .24, .45, .53, .92], b: .04, s: .02, hit: .47, fx: [[.12, "d"], [.24, "s"], [.46, "DCKHv"], [.95, "d"]] }, comic: { file: "sahin_comic.glb", scale: 0.6, dx: 0, dz: -0.05, thin: () => false } },
    akbaba: { roar: "Çürük kokusu", air: 1, bite: true, hit: [.5, .75, 1.1], atk: { d: .96, w: [.12, .16, .35, .76, .94], b: .05, s: .03, hit: .38, fx: [[.15, "d"], [.36, "DbKH"], [.48, "pck"], [.59, "pk"], [.7, "pCkD"], [.92, "d"]] }, sp: { hit: .7, fx: [[.56, "wd"], [.72, "w"]] }, comic: { file: "akbaba_comic.glb", scale: 0.52, dx: 0, dz: 0, thin: () => false } },
    pelikan: { roar: "Yutma", air: 1.1, bite: true, hit: [.6, 1.0, 1.0], atk: { d: 1.0, w: [.02, .16, .36, .78, .95], b: .1, s: .02, hit: .39, fx: [[.2, "d"], [.38, "DbKH"], [.47, "k"], [.57, "k"], [.73, "Kv"], [.92, "d"]] }, sp: { d: 1.0, w: [.02, .1, .28, .4, .6], b: .02, s: .02, hit: .4, fx: [[.32, "dk"]] }, comic: { file: "pelikan_comic.glb", scale: 0.55, dx: 0, dz: 0.02, thin: () => false } },
    albatros: { roar: "Fırtına kanadı", air: 1.2, bite: true, hit: [.6, .7, .9], atk: { d: .84, w: [.02, .1, .34, .8, .95], b: .1, s: .02, hit: .37, fx: [[.14, "d"], [.24, "d"], [.36, "bKHD"], [.58, "bK"], [.66, "k"], [.92, "d"]] }, sp: { hit: .5, fx: [[.14, "d"], [.28, "wdS"], [.52, "wdS"], [.76, "wd"]] }, comic: { file: "albatros_comic.glb", scale: 0.7, dx: 0, dz: 0, thin: () => false } },
    komodo: { roar: "Kan zehirlenmesi", bite: true, hit: [.6, .55, 1.2], atk: { d: 1.0, w: [.02, .12, .28, .82, .95], b: .06, s: .02, hit: .34, fx: [[.14, "d"], [.24, "d"], [.33, "DCKHv"], [.46, "d"], [.58, "bKD"], [.68, "k"], [.75, "k"]] }, sp: { hit: .7, fx: [[.2, "d"], [.4, "w"], [.86, "dk"]] }, comic: { file: "komodo_comic.glb", scale: 0.5, dx: 0, dz: 0, thin: () => false } },
    tarantula: { roar: "Ağ", hit: [.85, .8, .8], atk: { d: .96, w: [.1, .2, .4, .74, .93], b: .06, s: .02, hit: .45, fx: [[.3, "d"], [.44, "DCKH"], [.58, "bk"], [.8, "d"]] }, sp: { d: 9, w: [.02, .1, .2, .9, .98], b: 0, s: 0, hit: .52, fx: [[.1, "d"], [.32, "e"], [.46, "ek"], [.6, "ek"], [.84, "d"]] }, comic: { file: "tarantula_comic.glb", scale: 0.5, dx: 0, dz: 0, thin: () => false } },
    cingirak: { roar: "Uyarı", bite: true, hit: [.75, .75, .85], atk: { d: 1.12, w: [.3, .34, .45, .72, .92], b: .06, s: .03, hit: .47, fx: [[.18, "d"], [.29, "d"], [.46, "bKHD"], [.56, "k"], [.64, "k"]] }, sp: { hit: .5, fx: [[.24, "w"], [.44, "w"], [.64, "w"]] }, comic: { file: "cingirak_comic.glb", scale: 0.5, dx: 0, dz: 0, thin: () => false } },
    mamba: { roar: "Çifte ısırık", bite: true, hit: [.75, .9, .8], atk: { d: 1.12, w: [.2, .24, .33, .74, .92], b: .08, s: .02, hit: .345, fx: [[.27, "d"], [.34, "bKHD"], [.55, "bKHD"], [.64, "k"]] }, sp: { hit: .4, fx: [[.18, "w"], [.38, "k"], [.6, "k"]] }, comic: { file: "mamba_comic.glb", scale: 0.5, dx: 0, dz: 0, thin: () => false } },
    engerek: { roar: "Yavaşlatan zehir", bite: true, hit: [.75, .8, .9], atk: { d: 1.2, w: [.26, .3, .43, .78, .94], b: .04, s: .1, hit: .455, fx: [[.3, "d"], [.45, "bKHD"], [.56, "bk"], [.66, "bk"], [.9, "d"]] }, sp: { hit: .5, fx: [[.24, "w"], [.5, "w"]] }, comic: { file: "engerek_comic.glb", scale: 0.5, dx: 0, dz: 0, thin: () => false } },
    ciyan: { roar: "Kıskaç", hit: [.8, .8, .9], atk: { d: 1.12, w: [.2, .24, .33, .7, .9], b: .06, s: .03, hit: .34, fx: [[.33, "DCKH"], [.46, "Ck"], [.6, "CKH"], [.88, "d"]] }, sp: { d: 1.16, w: [.16, .18, .28, .86, .97], b: .05, s: .02, hit: .3, fx: [[.29, "DbKH"], [.42, "k"], [.52, "kD"], [.62, "k"], [.72, "kD"], [.8, "k"]] }, comic: { file: "ciyan_comic.glb", scale: 0.5, dx: 0, dz: 0, thin: () => false } },
    ari: { roar: "Kovan alarmı", air: 1.6, hit: [.5, .9, .8], atk: { d: .72, w: [.2, .26, .38, .74, .92], b: .12, s: .04, hit: .4, fx: [[.4, "cKHD"], [.52, "ckH"], [.655, "CKv"]] }, sp: { hit: .7, fx: [[.2, "d"], [.4, "wd"], [.62, "wd"], [.8, "w"]] }, comic: { file: "ari_comic.glb", scale: 0.52, dx: 0, dz: 0, thin: () => false } },
    timsah: { roar: "Ölüm dönüşü", bite: true, hit: [.5, .5, 1.2], atk: { d: .98, w: [.18, .3, .45, .6, .8], b: .08, s: .16, hit: .465, fx: [[.3, "d"], [.465, "DbKH"], [.5, "p"], [.62, "d"]] },
      sp: { d: .98, w: [0, .08, .14, .84, .97], b: .05, s: .1, hit: .8, fx: [[.15, "Dbk"], [.2, "r"], [.32, "dk"], [.46, "dk"], [.6, "dk"], [.74, "DK"]] }, comic: { file: "timsah_comic.glb", scale: .5, dx: 0, dz: -.05, thin: () => false } },
    fil: { roar: "Yer sarsıntısı", club: true, quake: true, hit: [.7, 1.05, 1.2], comic: { file: "fil_comic.glb", scale: .59, dx: -.04, dz: .05, thin: () => false } },
    gergedan: { roar: "Hücum", run: true, toss: true, charge: true, hit: [.6, .9, 1.15], comic: { file: "gergedan_comic.glb", scale: .47, dx: 0, dz: -.03, thin: () => false } },
    bozayi: { roar: "Kış uykusu", ham: true, sleep: true, hit: [.64, 1, 1.1], comic: { file: "bozayi_comic.glb", scale: .5, dx: 0, dz: 0, thin: () => false } },
    tilki: { roar: "Kurnazlık", bite: true, trick: true, dive: true, hit: [.42, .72, 1], comic: { file: "tilki_comic.glb", scale: .41, dx: .1, dz: .02, thin: (x, y, z) => { const u = .208 * (x + .165) + .978 * (z - 1.185), s = .978 * (x + .165) - .208 * (z - 1.185); return u > -.2 && (y > 1.14 && y < 1.32 && Math.abs(s) > .1 || y > 1.42 && u > -.13); } } },
    cita: { roar: "Depar", run: true, grab: true, hit: [.42, .8, 1], comic: { file: "cita_comic.glb", scale: .46, dx: 0, dz: .05, thin: (x, y, z) => { const u = .602 * (x - .219) + .799 * (z - 1.123), s = .799 * (x - .219) - .602 * (z - 1.123); return u > -.2 && y > 1.19 && y < 1.32 && Math.abs(s) > .1; } } },
    kurt: { roar: "Uluma", bite: true, hit: [.42, .75, 1], comic: { file: "kurt_comic.glb", scale: .46, dx: -.03, dz: -.02, thin: (x, y, z) => { const u = -.407 * (x + .17) + .914 * (z - 1.28), s = .914 * (x + .17) + .407 * (z - 1.28); return u > -.2 && y > 1.08 && y < 1.22 && Math.abs(s) > .1; } } }
  }, loaded = {};
  const has = t => !!REAL[t], list = () => Object.keys(REAL).filter(has);
  const key = t => t, def = t => ({ ...REAL[t], ...REAL[t].comic });
  const loader = () => { const l = new T.GLTFLoader(); if (root.MeshoptDecoder) l.setMeshoptDecoder(root.MeshoptDecoder); return l; }; // sıkıştırılmış modeller mobil sürümde
  function load(type, progress) {
    const id = key(type), D = def(type); if (loaded[id]) return Promise.resolve();
    return new Promise((ok, no) => loader().load(D.file, g => {
      if (Math.min(innerWidth, innerHeight) < 600) g.scene.traverse(o => { const m = o.isMesh && o.material.map, i = m && m.image; if (!i || i.width <= 1024) return; const c = document.createElement("canvas"); c.width = c.height = 1024; c.getContext("2d").drawImage(i, 0, 0, 1024, 1024); const t = new T.CanvasTexture(c); t.flipY = m.flipY; t.encoding = m.encoding; t.wrapS = m.wrapS; t.wrapT = m.wrapT; o.material.map = t; i.close && i.close(); }); // telefonda yarı boy doku
      root.NaakComic.dress(g.scene, D.thin);
      loaded[id] = g; ok();
    }, e => progress && progress(e.loaded), no));
  }
  // kullanılmayan modelleri bellekten at
  function drop(keep) {
    for (const id in loaded) if (!keep.some(t => key(t) === id)) { loaded[id].scene.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); const m = o.material; if (m.map) { const i = m.map.image; m.map.dispose(); i && i.close && i.close(); m.dispose(); } }); delete loaded[id]; }
  }
  function makeReal(type) {
    const d = def(type), g = loaded[key(type)], o = new T.Group(), body = T.SkeletonUtils.clone(g.scene); body.scale.setScalar(d.scale); body.position.set(d.dx * d.scale, 0, -d.dz * d.scale); o.add(body);
    const hit = new T.Mesh(new T.BoxGeometry(...d.hit).translate(0, d.hit[1] / 2, 0)); hit.visible = false; o.add(hit);
    const mx = new T.AnimationMixer(body), act = {}; g.animations.forEach(c => act[c.name] = mx.clipAction(c));
    let now = null, base = "Idle", back = 0;
    const to = (n, fade, once, speed) => { const a = act[n]; if (a === now && !once) return a; a.reset(); a.setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity); a.clampWhenFinished = true; a.timeScale = speed || 1; a.setEffectiveWeight(1); if (now && now !== a) { a.crossFadeFrom(now, fade, false); } a.play(); now = a; return a; };
    mx.addEventListener("finished", e => { if (e.action === now && !back) to(base, .25); });
    to("Idle", 0).time = Math.random() * 5;
    return { o, hit, atk: d.atk, sp: d.sp, run: !!d.run, air: d.air, leap: d.leap, fly: d.fly, bite: !!d.bite, grab: !!d.grab, stand: !!d.stand, dive: !!d.dive, ham: !!d.ham, toss: !!d.toss, club: !!d.club, mixer: mx, len: n => act[n].getClip().duration, base: n => { if (n === base) return; const p = act[base]; base = n; if (now === p) to(n, .3); }, loop: (n, sp) => to(n, .18, false, sp), stop: () => to(base, .22), once: (n, sp, hold) => { back = hold ? 1 : 0; return to(n, .12, true, sp); } };
  }
  root.NaakFigures = { has, list, make, REAL, load, drop, makeReal, isReal: t => !!loaded[key(t)] };
})(window);

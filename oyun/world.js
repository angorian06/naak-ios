/* Naak sahneleri: 10 ultra foto-gerçekçi 3D mimari mekan (360° fotoğraf kubbesi, IBL, foto-normal PBR taş/ahşap, gerçek alev ve bulut sisi). */
(function (root) {
  const T = root.THREE, small = Math.min(innerWidth, innerHeight) < 600;
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  const VENUES = [
    {
      id: "harabe", sky: "#182b4c", sun: "#ffe2b8", sunI: .82, amb: "#7ea4dc", ambI: .56, hemi: ["#6e9ae0", "#222c44", .58],
      sunP: [7, 10, 5], tileLight: "#fffdf8", tileDark: "#d8dee6", plinth: "#d4ccc0", trim: "#c69e54", under: "#2b2f38",
      archCol: "#e6dfd4", slabCol: "#c8c2b8", moss: "#4d613b", flower: "#a86da4",
      rough: .28, gndRough: .68, metal: .06, envI: 1.15, lamp: "#ff9228", lampI: 1.55,
      abyss: "cloud", abyssCol: "#304a78", mistCol: "#a8c0e6", mistOp: .44,
      pKind: "warm", pMode: "rise", pSize: .13, pCount: 42
    },
    {
      id: "avlu", sky: "#1d2234", sun: "#ffe6c4", sunI: .84, amb: "#9eb2da", ambI: .54, hemi: ["#6e84b8", "#302826", .5],
      sunP: [6.5, 10, 4.5], tileLight: "#f6f0e8", tileDark: "#b8b4c4", plinth: "#888382", trim: "#b8904e", under: "#201e24",
      archCol: "#a8a29e", slabCol: "#8c888a", moss: "#455c38",
      rough: .3, gndRough: .54, metal: .08, envI: 1.1, lamp: "#ff9630", lampI: 1.45,
      abyss: "cloud", abyssCol: "#242d44", mistCol: "#8a9cc4", mistOp: .36,
      pKind: "warm", pMode: "rise", pSize: .13, pCount: 38
    },
    {
      id: "savana", sky: "#b86b3a", sun: "#ffedc0", sunI: 1.02, amb: "#f8c896", ambI: .5, hemi: ["#ffbe7a", "#6e3e22", .5],
      sunP: [9, 8.5, -4], tileLight: "#fff2dc", tileDark: "#d6a47c", plinth: "#966644", trim: "#c89648", under: "#4a2c1a",
      archCol: "#b47c54", slabCol: "#a67450", moss: "#8c7a38",
      rough: .42, gndRough: .82, metal: .04, envI: .78, lamp: "#ffa032", lampI: 1.1,
      abyss: "terrain", abyssCol: "#704224", mistCol: "#f0b47c", mistOp: .22,
      pKind: "warm", pMode: "drift", pSize: .12, pCount: 44
    },
    {
      id: "buzul", sky: "#142f46", sun: "#e8f8ff", sunI: .92, amb: "#88cce8", ambI: .56, hemi: ["#80e6dc", "#1a3c56", .54],
      sunP: [-6, 11, 5], tileLight: "#f0fbff", tileDark: "#9ad0ee", plinth: "#92bed4", trim: "#bcd8e8", under: "#163b52",
      archCol: "#c4e6f5", slabCol: "#acd4e6", moss: "#76b2c6",
      rough: .18, gndRough: .32, metal: .1, envI: 1.35, lamp: "#ffad42", lampI: 1.25,
      abyss: "water", abyssCol: "#0c2234", mistCol: "#b8e6ff", mistOp: .34,
      pKind: "snow", pMode: "fall", pSize: .15, pCount: 68
    },
    {
      id: "orman", sky: "#183022", sun: "#f4f2c2", sunI: .86, amb: "#7cb88c", ambI: .54, hemi: ["#a8d284", "#1c301a", .52],
      sunP: [5, 12, 5], tileLight: "#edf2de", tileDark: "#9eb492", plinth: "#727c62", trim: "#c29a48", under: "#182416",
      archCol: "#989a84", slabCol: "#7e8870", moss: "#3e642d",
      rough: .38, gndRough: .68, metal: .05, envI: .88, lamp: "#ffb440", lampI: 1.3,
      abyss: "water", abyssCol: "#11281e", mistCol: "#98c8a8", mistOp: .32,
      pKind: "cool", pMode: "bob", pSize: .14, pCount: 54
    },
    {
      id: "col", sky: "#c28048", sun: "#ffefc6", sunI: 1.02, amb: "#efc090", ambI: .5, hemi: ["#ffd89e", "#8a5a30", .5],
      sunP: [8, 9, 4], tileLight: "#fff4df", tileDark: "#deb27e", plinth: "#be9460", trim: "#d8a846", under: "#684624",
      archCol: "#dcba88", slabCol: "#cca472", moss: "#8c7442",
      rough: .4, gndRough: .82, metal: .04, envI: .82, lamp: "#ffa232", lampI: 1.1,
      abyss: "terrain", abyssCol: "#8a5c30", mistCol: "#f5cfa0", mistOp: .24,
      pKind: "warm", pMode: "drift", pSize: .12, pCount: 44
    },
    {
      id: "yanardag", sky: "#24100e", sun: "#ffcaa0", sunI: .84, amb: "#b86c5c", ambI: .48, hemi: ["#a0442e", "#ff4a12", .52],
      sunP: [-5, 9, 6], tileLight: "#d8cecc", tileDark: "#7e767a", plinth: "#3e383c", trim: "#cc6c34", under: "#ff4e12", underGlow: true,
      archCol: "#4c4448", slabCol: "#423c40", moss: "#6e3a28",
      rough: .32, gndRough: .58, metal: .12, envI: 1.0, lamp: "#ff6014", lampI: 1.6,
      abyss: "lava", abyssCol: "#ff480e", mistCol: "#ff7a38", mistOp: .34,
      pKind: "warm", pMode: "rise", pSize: .16, pCount: 70
    },
    {
      id: "tapinak", sky: "#2e2a4a", sun: "#ffe6ec", sunI: .86, amb: "#ceb6e4", ambI: .56, hemi: ["#a89cd6", "#342a40", .5],
      sunP: [6, 10, 5], tileLight: "#f8f2fa", tileDark: "#b4acc6", plinth: "#8a8494", trim: "#c89c4a", under: "#262232",
      archCol: "#a49ea8", slabCol: "#96909c", moss: "#4b643e",
      rough: .28, gndRough: .58, metal: .06, envI: 1.05, lamp: "#ffaa42", lampI: 1.35,
      abyss: "water", abyssCol: "#1a2034", mistCol: "#d8c4ea", mistOp: .3,
      pKind: "pink", pMode: "fall", pSize: .16, pCount: 62
    },
    {
      id: "bataklik", sky: "#152b30", sun: "#d2eedf", sunI: .8, amb: "#82b0aa", ambI: .54, hemi: ["#609296", "#122422", .5],
      sunP: [-6, 9, 4], tileLight: "#e4eee6", tileDark: "#92aea2", plinth: "#584e42", trim: "#967e56", under: "#102224",
      archCol: "#726658", slabCol: "#665c4e", moss: "#3c5c34",
      rough: .3, gndRough: .48, metal: .08, envI: 1.2, lamp: "#ffb044", lampI: 1.4,
      abyss: "water", abyssCol: "#0e2224", mistCol: "#92c4bc", mistOp: .36,
      pKind: "cool", pMode: "bob", pSize: .15, pCount: 58
    },
    {
      id: "kanyon", sky: "#b45634", sun: "#ffedc6", sunI: .98, amb: "#eca882", ambI: .52, hemi: ["#ffb480", "#6c2c1a", .5],
      sunP: [8, 9, -5], tileLight: "#ffead8", tileDark: "#d28c70", plinth: "#945038", trim: "#c28246", under: "#4a2014",
      archCol: "#be6848", slabCol: "#a85a3e", moss: "#6e6c3c",
      rough: .4, gndRough: .78, metal: .04, envI: .8, lamp: "#ffa032", lampI: 1.15,
      abyss: "cloud", abyssCol: "#6a3022", mistCol: "#e8a882", mistOp: .32,
      pKind: "warm", pMode: "drift", pSize: .13, pCount: 44
    }
  ];

  // Yüklenen fotoğraftan pürüzsüz (yumuşatılmış) Sobel normal haritası üretir — kumlanma / grain yapmaz
  function mapsFromImage(img, strength = 1.1) {
    try {
      const sz = small ? 256 : 512, c = document.createElement("canvas");
      c.width = c.height = sz;
      const x = c.getContext("2d");
      if (!x || !x.getImageData) return { norm: null };
      x.drawImage(img, 0, 0, sz, sz);
      const src = x.getImageData(0, 0, sz, sz).data;
      let lum = new Float32Array(sz * sz), tmp = new Float32Array(sz * sz);
      for (let i = 0, k = 0; i < lum.length; i++, k += 4) lum[i] = (src[k] * .299 + src[k + 1] * .587 + src[k + 2] * .114) / 255;
      // 2 geçişli yumuşatma: yüksek frekanslı piksel gürültüsünü temizler
      for (let pass = 0; pass < 2; pass++) {
        for (let j = 0; j < sz; j++) {
          const ju = ((j - 1 + sz) % sz) * sz, jc = j * sz, jd = ((j + 1) % sz) * sz;
          for (let i = 0; i < sz; i++) {
            const il = (i - 1 + sz) % sz, ir = (i + 1) % sz;
            tmp[jc + i] = (lum[ju + il] + 2 * lum[ju + i] + lum[ju + ir] + 2 * lum[jc + il] + 4 * lum[jc + i] + 2 * lum[jc + ir] + lum[jd + il] + 2 * lum[jd + i] + lum[jd + ir]) / 16;
          }
        }
        const sw = lum; lum = tmp; tmp = sw;
      }
      const outN = x.createImageData(sz, sz), dn = outN.data;
      const at = (i, j) => lum[((j + sz) % sz) * sz + ((i + sz) % sz)];
      for (let j = 0, k = 0; j < sz; j++) {
        for (let i = 0; i < sz; i++, k += 4) {
          const dx = (at(i - 1, j - 1) + 2 * at(i - 1, j) + at(i - 1, j + 1)) - (at(i + 1, j - 1) + 2 * at(i + 1, j) + at(i + 1, j + 1));
          const dy = (at(i - 1, j - 1) + 2 * at(i, j - 1) + at(i + 1, j - 1)) - (at(i - 1, j + 1) + 2 * at(i, j + 1) + at(i + 1, j + 1));
          let nx = dx * strength, ny = -dy * strength, nz = 1;
          const len = Math.hypot(nx, ny, nz) || 1;
          dn[k] = (nx / len * .5 + .5) * 255;
          dn[k + 1] = (ny / len * .5 + .5) * 255;
          dn[k + 2] = (nz / len * .5 + .5) * 255;
          dn[k + 3] = 255;
        }
      }
      x.putImageData(outN, 0, 0);
      const norm = new T.CanvasTexture(c);
      norm.wrapS = norm.wrapT = T.MirroredRepeatWrapping; norm.anisotropy = 8;
      return { norm };
    } catch (e) { return { norm: null }; }
  }

  // Dünya koordinatına göre gerilmesiz kutu/silindir/şekil birleştirici (foto-doku UV'li)
  function bag(uvScale = .42) {
    const P = [], N = [], C = [], U = [], m = new T.Matrix4(), v = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix3(), c = new T.Color(), O = new T.Object3D();
    return {
      add(g, col, x, y, z, o = {}) {
        g = g.index ? g.toNonIndexed() : g;
        O.position.set(x, y, z); O.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
        O.scale.set(...(Array.isArray(o.s) ? o.s : [o.s || 1, o.s || 1, o.s || 1]));
        O.updateMatrix(); m.copy(O.matrix); if (o.in) m.premultiply(o.in); nm.getNormalMatrix(m);
        c.copy(lin(col));
        const p = g.attributes.position, q = g.attributes.normal, gu = g.attributes.uv, vc = g.attributes.color;
        g.computeBoundingBox(); const b = g.boundingBox, H = b.max.y - b.min.y || 1;
        const us = o.us || uvScale, uo = o.uo || 0, vo = o.vo || 0;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i);
          const k = 1 - (o.d === undefined ? .28 : o.d) * (1 - (v.y - b.min.y) / H), a = vc ? vc.getX(i) : 1;
          v.applyMatrix4(m); n.fromBufferAttribute(q, i).applyMatrix3(nm).normalize();
          P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); C.push(c.r * k * a, c.g * k * a, c.b * k * a);
          if (o.keepUv && gu) {
            U.push(gu.getX(i) * (o.ur || 1) + uo, gu.getY(i) * (o.vr || 1) + vo);
          } else {
            // Triplanar tarzı doğal mimari UV: dikey yüzeylerde (y) sarkmaz, yatay taşlarda doğal hizalanır
            const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
            if (ay >= ax && ay >= az) U.push(v.x * us + uo, v.z * us + vo);
            else if (ax >= az) U.push(v.z * us + uo, v.y * us + vo);
            else U.push(v.x * us + uo, v.y * us + vo);
          }
        }
      },
      mesh(mat, cast = true) {
        if (!P.length) return null;
        const g = new T.BufferGeometry();
        [["position", P, 3], ["normal", N, 3], ["color", C, 3], ["uv", U, 2]].forEach(([k, a, s]) => g.setAttribute(k, new T.Float32BufferAttribute(a, s)));
        const o = new T.Mesh(g, mat); o.castShadow = cast; o.receiveShadow = true; return o;
      }
    };
  }

  function lump(seed, flat) {
    const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new T.Vector3(), r = rnd(seed), cut = Array.from({ length: 10 }, () => [new T.Vector3(r() - .5, r() - .35, r() - .5).normalize(), .64 + r() * .24]);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, d] of cut) { const k = v.dot(n); if (k > d) v.addScaledVector(n, (d - k) * .9); } p.setXYZ(i, v.x, v.y * (flat || .72), v.z); }
    g.computeVertexNormals(); return g;
  }

  // Yivli antik mermer sütun geometrisi (entasis + 16 klasik yiv)
  function flutedShaft(rTop, rBot, h, broken) {
    const segR = 32, segH = 8, g = new T.CylinderGeometry(rTop, rBot, h, segR, segH, false);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const t = (y + h / 2) / h;
      const ang = Math.atan2(z, x), rad = Math.hypot(x, z);
      if (rad > .02) {
        const flute = 1 - .065 * Math.pow(Math.abs(Math.sin(ang * 8)), .65);
        const entasis = 1 + .045 * Math.sin(t * Math.PI);
        const nr = rad * flute * entasis;
        x = Math.cos(ang) * nr; z = Math.sin(ang) * nr;
      }
      if (broken && t > .65) {
        const cut = ((t - .65) / .35) * (.22 * Math.sin(ang * 2 + .6) + .14 * Math.cos(ang * 3 - .4) - .12);
        y += cut * h * .55;
      }
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
  }

  // Yunan terakota amforası (LatheGeometry + çift kulp)
  const amphoraBody = (() => {
    const pts = [[0, 0], [.14, 0], [.17, .05], [.12, .11], [.23, .26], [.27, .44], [.23, .60], [.11, .72], [.095, .86], [.145, .93], [.125, .96], [.08, .92]].map(([x, y]) => new T.Vector2(x, y));
    return new T.LatheGeometry(pts, 18);
  })();
  // Dövme bronz ateş çanağı (LatheGeometry)
  const bowlGeo = (() => {
    const pts = [[0, 0], [.16, 0], [.22, .05], [.17, .10], [.36, .20], [.44, .32], [.47, .35], [.41, .35], [.36, .24], [.18, .15], [0, .14]].map(([x, y]) => new T.Vector2(x, y));
    return new T.LatheGeometry(pts, 20);
  })();
  // Klasik sütun kaidesi / başlığı (torus profili)
  const capGeo = (() => {
    const pts = [[.28, 0], [.32, .06], [.28, .12], [.38, .22], [.44, .28], [.44, .36], [0, .36]].map(([x, y]) => new T.Vector2(x, y));
    return new T.LatheGeometry(pts, 18);
  })();
  // Yaprak / çalı kümesi (doğal çapraz botanik yaprak demeti — top değil!)
  const sprigGeo = (() => {
    const P = [], N = [], U = [], I = [];
    const addLeaf = (ang, tilt, len, wid, y0) => {
      const b = P.length / 3, ca = Math.cos(ang), sa = Math.sin(ang);
      const pts = [[0, y0, 0], [-wid, y0 + len * .45, len * .35], [0, y0 + len * .78, len * .82], [wid, y0 + len * .45, len * .35]];
      for (const [lx, ly, lz] of pts) {
        const y = ly * Math.cos(tilt) - lz * Math.sin(tilt), z = ly * Math.sin(tilt) + lz * Math.cos(tilt);
        P.push(lx * ca - z * sa, y, lx * sa + z * ca);
        N.push(-sa * .3, .92, ca * .3);
      }
      U.push(.5, 0, 0, .5, .5, 1, 1, .5);
      I.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 2, b + 1, b, b + 3, b + 2);
    };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283 + (i % 2) * .22;
      addLeaf(a, .48 + (i % 3) * .18, .34 + (i % 2) * .14, .11, .02);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
    g.setIndex(I); g.computeVertexNormals();
    return g;
  })();

  function build(scene, gl, COL) {
    gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.06;
    const S = new T.Group(); scene.add(S);
    const sun = new T.DirectionalLight(0xffffff, .85); sun.position.set(7, 10, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 36 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 3;
    const amb = new T.AmbientLight(0xffffff, .54);
    const hemi = new T.HemisphereLight(0x88b4ee, 0x222a3c, .52);
    scene.add(sun, amb, hemi);
    scene.background = new T.Color("#182b4c"); scene.fog = new T.Fog("#182b4c", 22, 54);

    let pmrem = null;
    try { if (gl && gl.getContext && T.PMREMGenerator) { pmrem = new T.PMREMGenerator(gl); pmrem.compileEquirectangularShader(); } } catch (e) { pmrem = null; }

    const cv = (sz, f) => { const c = document.createElement("canvas"); c.width = c.height = sz; f(c.getContext("2d")); return new T.CanvasTexture(c); };
    const rad = st => cv(128, x => { const g = x.createRadialGradient(64, 64, 1, 64, 64, 64); st.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    const halos = {
      warm: rad([[0, "rgba(255,214,142,.95)"], [.18, "rgba(255,156,58,.48)"], [.55, "rgba(230,92,24,.12)"], [1, "rgba(200,60,20,0)"]]),
      cool: rad([[0, "rgba(185,255,245,.92)"], [.2, "rgba(110,230,220,.46)"], [.55, "rgba(60,180,190,.12)"], [1, "rgba(30,120,140,0)"]]),
      snow: rad([[0, "rgba(255,255,255,.95)"], [.35, "rgba(225,245,255,.55)"], [1, "rgba(200,235,255,0)"]]),
      pink: rad([[0, "rgba(255,220,236,.95)"], [.35, "rgba(250,164,198,.55)"], [1, "rgba(235,120,170,0)"]])
    };
    const lineTex = cv(64, x => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.43, "rgba(255,255,255,.28)"); g.addColorStop(.5, "rgba(255,255,255,.9)"); g.addColorStop(.57, "rgba(255,255,255,.28)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    const addOpt = { transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false };
    // İki takım taraf çizgileri (zarif ince parıltı)
    for (const s of [-1, 1]) {
      const m = new T.MeshBasicMaterial({ map: lineTex, color: lin(s > 0 ? "#6db4ff" : "#ff7058"), ...addOpt, opacity: .65 });
      const q = (l, x, z, r) => { const o = new T.Mesh(new T.PlaneGeometry(l, .22).rotateX(-Math.PI / 2), m); o.position.set(x, .028, z); o.rotation.y = r; S.add(o); };
      q(8.02, 0, s * 4.02, 0); for (const e of [-1, 1]) q(3.98, e * 4.02, s * 2.01, Math.PI / 2);
    }
    const cs = document.createElement("canvas"); cs.width = cs.height = 64; const cx = cs.getContext("2d"), gr = cx.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, "rgba(0,0,0,.62)"); gr.addColorStop(.55, "rgba(0,0,0,.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
    const blob = new T.MeshBasicMaterial({ map: new T.CanvasTexture(cs), transparent: true, depthWrite: false });

    const rocks = [1, 2, 3, 4].map(k => lump(k * 37));
    const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, s = 14) => new T.CylinderGeometry(a, b, h, s);
    const loader = typeof Image !== "undefined" ? new T.TextureLoader() : null;
    const maxAniso = (gl && gl.capabilities && gl.capabilities.getMaxAnisotropy) ? Math.min(16, gl.capabilities.getMaxAnisotropy()) : 8;
    const prepTex = (t, repeat = true) => {
      t.encoding = T.sRGBEncoding;
      if (repeat) t.wrapS = t.wrapT = T.MirroredRepeatWrapping;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.magFilter = T.LinearFilter;
      t.anisotropy = maxAniso;
      return t;
    };

    // Paylaşılan ultra-temiz fotoğraf dokuları: cilalı krem/gri mermer, pürüzsüz antik taş, temiz basamak taşı, yaşlı ahşap, gerçek alev, dağ sisi
    const shared = { marbleL: null, marbleD: null, stone: null, stoneN: null, slab: null, slabN: null, wood: null, woodN: null, fire: null, mist: null, cbs: [] };
    if (loader) {
      const fireShared = () => shared.cbs.forEach(f => f(shared));
      loader.load("mekan/_marble_l.jpg", t => { shared.marbleL = prepTex(t); fireShared(); });
      loader.load("mekan/_marble_d.jpg", t => { shared.marbleD = prepTex(t); fireShared(); });
      loader.load("mekan/_stone.jpg", t => {
        shared.stone = prepTex(t);
        if (t.image) shared.stoneN = mapsFromImage(t.image, .95).norm;
        fireShared();
      });
      loader.load("mekan/_slab.jpg", t => {
        shared.slab = prepTex(t);
        if (t.image) shared.slabN = mapsFromImage(t.image, 1.05).norm;
        fireShared();
      });
      loader.load("mekan/_wood.jpg", t => {
        shared.wood = prepTex(t);
        if (t.image) shared.woodN = mapsFromImage(t.image, 1.25).norm;
        fireShared();
      });
      loader.load("mekan/_fire.jpg", t => { shared.fire = prepTex(t, false); fireShared(); });
      loader.load("mekan/_mist.jpg", t => { shared.mist = prepTex(t, false); fireShared(); });
    }

    // Mekan başına önbellek
    const cache = new Map();
    function getAssets(id) {
      if (cache.has(id)) return cache.get(id);
      const entry = { sky: null, gnd: null, norm: null, env: null, cbs: [] };
      cache.set(id, entry);
      if (!loader) return entry;
      const fire = () => entry.cbs.forEach(f => f(entry));
      loader.load(`mekan/${id}_sky.jpg`, t => {
        t.encoding = T.sRGBEncoding;
        if (pmrem) {
          try { entry.env = pmrem.fromEquirectangular(t).texture; } catch (e) {}
        }
        t.wrapS = T.MirroredRepeatWrapping; t.wrapT = T.ClampToEdgeWrapping;
        t.repeat.set(2, 1); t.anisotropy = maxAniso;
        entry.sky = t;
        fire();
      });
      loader.load(`mekan/${id}_gnd.jpg`, t => {
        entry.gnd = prepTex(t);
        if (t.image) entry.norm = mapsFromImage(t.image, 1.0).norm;
        fire();
      });
      return entry;
    }

    let vGroup = null, vMats = [], vTick = () => {}, curId = "", token = 0;
    function disposeCurrent() {
      if (vGroup) {
        vGroup.traverse(o => { if (o.geometry && o.geometry !== amphoraBody && o.geometry !== bowlGeo && o.geometry !== capGeo && o.geometry !== sprigGeo) o.geometry.dispose(); });
        S.remove(vGroup);
        vGroup = null;
      }
      for (const m of vMats) m.dispose();
      vMats = [];
      vTick = () => {};
    }

    function setVenue(id) {
      const cfg = VENUES.find(v => v.id === id) || VENUES[0];
      if (curId === cfg.id && vGroup) return cfg.id;
      curId = cfg.id;
      const myToken = ++token;
      disposeCurrent();

      const G = new T.Group(); S.add(G); vGroup = G;
      scene.background.set(cfg.sky);
      scene.fog.color.set(cfg.sky);
      if (typeof document !== "undefined" && document.body) document.body.style.background = cfg.sky;
      sun.color.copy(lin(cfg.sun)); sun.intensity = cfg.sunI; sun.position.set(...cfg.sunP);
      amb.color.copy(lin(cfg.amb)); amb.intensity = cfg.ambI;
      hemi.color.copy(lin(cfg.hemi[0])); hemi.groundColor.copy(lin(cfg.hemi[1])); hemi.intensity = cfg.hemi[2];

      const seed = cfg.id.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 17);
      const R = rnd(seed), rr = (a, b) => a + (b - a) * R();

      // 1) 360° ultra foto-gerçekçi panoramik gökyüzü ve dağ/bulut kubbesi
      const skyMat = new T.MeshBasicMaterial({ color: lin("#ffffff"), side: T.BackSide, fog: false, depthWrite: false, toneMapped: false });
      vMats.push(skyMat);
      const dome = new T.Mesh(new T.SphereGeometry(58, 48, 28), skyMat);
      dome.position.y = -3.8;
      dome.renderOrder = -12;
      G.add(dome);

      // 2) Ultra-pürüzsüz cilalı mermer ve temiz mimari PBR materyalleri (SIFIR grain / gürültü!)
      const tileLMat = new T.MeshStandardMaterial({
        vertexColors: true, roughness: cfg.rough, metalness: cfg.metal,
        envMapIntensity: cfg.envI
      });
      const tileDMat = new T.MeshStandardMaterial({
        vertexColors: true, roughness: Math.min(.55, cfg.rough + .05), metalness: cfg.metal,
        envMapIntensity: cfg.envI
      });
      const stoneMat = new T.MeshStandardMaterial({
        vertexColors: true, roughness: Math.min(.84, cfg.gndRough + .06), metalness: .04,
        envMapIntensity: cfg.envI * .85, normalScale: new T.Vector2(.36, .36)
      });
      const slabOutMat = new T.MeshStandardMaterial({
        vertexColors: true, roughness: cfg.gndRough, metalness: cfg.metal,
        envMapIntensity: cfg.envI * .95, normalScale: new T.Vector2(.42, .42)
      });
      const woodMat = new T.MeshStandardMaterial({
        vertexColors: true, roughness: .78, metalness: .02,
        envMapIntensity: .7, normalScale: new T.Vector2(.48, .48)
      });
      const bronzeMat = new T.MeshStandardMaterial({
        vertexColors: true, roughness: .24, metalness: .86, envMapIntensity: 1.55
      });
      const clayMat = new T.MeshStandardMaterial({
        vertexColors: true, roughness: .68, metalness: .03,
        envMapIntensity: .75, normalScale: new T.Vector2(.28, .28)
      });
      const leafMat = new T.MeshStandardMaterial({
        vertexColors: true, roughness: .76, metalness: .02, side: T.DoubleSide, envMapIntensity: .6
      });
      vMats.push(tileLMat, tileDMat, stoneMat, slabOutMat, woodMat, bronzeMat, clayMat, leafMat);

      // 3) İpek gibi pürüzsüz 8x8 cilalı mermer satranç tahtası (açık krem mermer + koyu gri mermer ayrı materyaller!)
      const makeGrid = () => ({ P: [], N: [], C: [], U: [], I: [] });
      const gL = makeGrid(), gD = makeGrid(), cA = new T.Color();
      function tileSlab(dst, x, z, w, d, col) {
        const { P, N, C, U, I } = dst;
        const hw = w / 2, hd = d / 2, bev = .012, th = .085;
        const pts = [[hw, hd], [hw, -hd], [-hw, -hd], [-hw, hd]];
        const b = P.length / 3, ou = R() * .68, ov = R() * .68, tr = R() < .5;
        const vT = .97 + R() * .05;
        cA.copy(lin(col));
        const rings = [[1, -th, .52], [1, -bev, .86], [1 - bev * 1.6, 0, 1.01]];
        for (const [k, h, l] of rings) for (const [px, pz] of pts) {
          P.push(x + px * k, h, z + pz * k);
          k < 1 ? N.push(0, 1, 0) : N.push(Math.sign(px) * .55, .72, Math.sign(pz) * .55);
          C.push(cA.r * l * vT, cA.g * l * vT, cA.b * l * vT);
          // Geniş, zarif doğal mermer damarları için yumuşak ölçek (.26)
          const uu = (px * k + hw) * .26, vv = (pz * k + hd) * .26;
          U.push(ou + (tr ? uu : vv), ov + (tr ? vv : uu));
        }
        const m = P.length / 3;
        P.push(x, 0, z); N.push(0, 1, 0); C.push(cA.r * vT, cA.g * vT, cA.b * vT); U.push(ou + hw * .26, ov + hd * .26);
        for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4, p = b + k * 4;
          I.push(p + i, p + 4 + i, p + j, p + j, p + 4 + i, p + 4 + j);
        }
        for (let i = 0; i < 4; i++) I.push(b + 8 + i, m, b + 8 + (i + 1) % 4);
      }
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        const dark = (x + y) % 2 === 1;
        tileSlab(dark ? gD : gL, x - 3.5, y - 3.5, .988, .988, dark ? cfg.tileDark : cfg.tileLight);
      }
      for (const [dst, mat] of [[gL, tileLMat], [gD, tileDMat]]) {
        const sg = new T.BufferGeometry();
        sg.setAttribute("position", new T.Float32BufferAttribute(dst.P, 3));
        sg.setAttribute("normal", new T.Float32BufferAttribute(dst.N, 3));
        sg.setAttribute("color", new T.Float32BufferAttribute(dst.C, 3));
        sg.setAttribute("uv", new T.Float32BufferAttribute(dst.U, 2));
        sg.setIndex(dst.I);
        const mesh = new T.Mesh(sg, mat); mesh.receiveShadow = true; G.add(mesh);
      }

      // Tahta alt derz yüzeyi
      const underMat = cfg.underGlow
        ? new T.MeshBasicMaterial({ color: lin(cfg.under), toneMapped: false })
        : new T.MeshStandardMaterial({ color: lin(cfg.under), roughness: .92 });
      vMats.push(underMat);
      const under = new T.Mesh(new T.PlaneGeometry(8.2, 8.2).rotateX(-Math.PI / 2), underMat);
      under.position.y = -.035; under.receiveShadow = !cfg.underGlow; G.add(under);

      // Mimari parçalar için birleştiriciler
      const ST = bag(.34), SL = bag(.28), WD = bag(.42), BR = bag(.5), CL = bag(.5), LF = bag(1);

      // İnce dövme bronz çerçeve şeridi + 4 köşe madalyonu (referans görseldeki gibi zarif!)
      for (const s of [-1, 1]) {
        BR.add(box(8.24, .05, .09), cfg.trim, 0, .005, s * 4.07, { d: .12 });
        BR.add(box(.09, .05, 8.06), cfg.trim, s * 4.07, .005, 0, { d: .12 });
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        BR.add(cyl(.15, .17, .065, 18), cfg.trim, sx * 4.09, .01, sz * 4.09, { d: .12 });
        BR.add(cyl(.09, .09, .08, 14), cfg.trim, sx * 4.09, .015, sz * 4.09, { d: .05 });
      }
      // Yontma taş tahta kaidesi (kalın, yekpare taş blok görünümü)
      ST.add(box(8.66, .42, 8.66), cfg.plinth, 0, -.235, 0, { d: .36 });
      ST.add(box(9.06, .22, 9.06), cfg.plinth, 0, -.52, 0, { d: .45 });

      // 4) Tahtanın altındaki uçurum / bulut denizi / ayna su / lav veya doğal arazi
      const mistPlanes = [];
      let lavaMat = null;
      if (cfg.abyss === "terrain") {
        // Savana ve Çöl: yumuşak kenar erimesi olan heykelsi doğal arazi
        const gndMat = new T.MeshStandardMaterial({
          color: lin("#ffffff"), roughness: cfg.gndRough, metalness: .02,
          envMapIntensity: cfg.envI * .65, normalScale: new T.Vector2(.38, .38),
          transparent: true, fog: false
        });
        gndMat.onBeforeCompile = sh => {
          sh.vertexShader = "varying vec2 vXZ;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvXZ = position.xz;");
          sh.fragmentShader = "varying vec2 vXZ;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", "gl_FragColor.a *= 1.0 - smoothstep(15.0, 33.0, length(vXZ));\n#include <dithering_fragment>");
        };
        vMats.push(gndMat);
        const gGeo = new T.PlaneGeometry(72, 72, 38, 38).rotateX(-Math.PI / 2);
        const gp = gGeo.attributes.position, gu = gGeo.attributes.uv;
        for (let i = 0; i < gp.count; i++) {
          const x = gp.getX(i), z = gp.getZ(i), r = Math.hypot(x, z);
          gu.setXY(i, x * .14, z * .14);
          if (r > 5.6) {
            const t = Math.min(1, (r - 5.6) / 15);
            gp.setY(i, (Math.sin(x * .22 + seed) * Math.cos(z * .2 + seed * .5) * .72 + Math.sin((x + z) * .38) * .25) * t * t);
          }
        }
        gGeo.computeVertexNormals();
        const gMesh = new T.Mesh(gGeo, gndMat); gMesh.position.y = -.46; gMesh.receiveShadow = true; G.add(gMesh);
        // applyAssets içinde gndMat'e de doku bağlayacağız
        G.userData.gndMat = gndMat;
      } else {
        // Bulut denizi, ayna su veya parlayan lav yüzeyi (basamak taşlarının aralıklarından görünür!)
        const abMat = cfg.abyss === "lava"
          ? (lavaMat = new T.MeshBasicMaterial({ color: lin("#ff4c10"), toneMapped: false, transparent: true, opacity: .94 }))
          : cfg.abyss === "water"
            ? new T.MeshStandardMaterial({ color: lin(cfg.abyssCol), roughness: .09, metalness: .82, envMapIntensity: 1.55, transparent: true, opacity: .92 })
            : new T.MeshStandardMaterial({ color: lin(cfg.abyssCol), roughness: .75, metalness: .18, envMapIntensity: .95, transparent: true, opacity: .72 });
        if (cfg.abyss !== "lava") {
          abMat.onBeforeCompile = sh => {
            sh.vertexShader = "varying vec2 vXZ;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvXZ = position.xz;");
            sh.fragmentShader = "varying vec2 vXZ;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", "gl_FragColor.a *= 1.0 - smoothstep(14.0, 28.0, length(vXZ));\n#include <dithering_fragment>");
          };
        }
        vMats.push(abMat);
        const ab = new T.Mesh(new T.PlaneGeometry(58, 58).rotateX(-Math.PI / 2), abMat);
        ab.position.y = cfg.abyss === "cloud" ? -1.85 : cfg.abyss === "lava" ? -.88 : -.56;
        ab.receiveShadow = cfg.abyss !== "lava";
        G.add(ab);
        if (cfg.abyss === "lava") G.userData.lavaBase = ab;
      }

      // Katmanlı hareketli bulut/sis örtüsü (referans görseldeki taşların arasındaki sis gibi!)
      const mistMat = new T.MeshBasicMaterial({
        color: lin(cfg.mistCol), transparent: true, opacity: cfg.mistOp,
        blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide
      });
      vMats.push(mistMat);
      G.userData.mistMat = mistMat;
      const mistN = cfg.abyss === "cloud" ? 20 : 12;
      for (let i = 0; i < mistN; i++) {
        const ang = (i / mistN) * 6.283 + rr(-.3, .3);
        const rad0 = rr(4.8, 13.5);
        const sz = rr(5.5, 11.5);
        const m = new T.Mesh(new T.PlaneGeometry(sz, sz).rotateX(-Math.PI / 2), mistMat);
        const y0 = cfg.abyss === "cloud" ? rr(-1.35, -.42) : rr(-.52, -.28);
        m.position.set(Math.cos(ang) * rad0, y0, Math.sin(ang) * rad0);
        m.rotation.y = R() * 6.28;
        m.renderOrder = -2;
        G.add(m);
        mistPlanes.push([m, m.position.x, m.position.z, rr(.12, .32), R() * 6.28]);
      }

      // 5) Tahtayı çevreleyen heykelsi kalın basamak taşları / ahşap iskeleler / bazalt sütunlar
      function addSteppingStones(isTimber) {
        // Ön, arka, sol ve sağda organik boşluklarla dizilmiş kalın yontma taş blokları (referans görsel!)
        const slabs = [
          // Ön avlu (kamera ön planı — boşluklardan bulut/su görünür!)
          [-3.1, 5.45, 2.2, 1.55, -.28, .04], [-.5, 5.5, 2.15, 1.5, -.26, -.03], [2.4, 5.65, 2.25, 1.6, -.29, .05],
          [-4.2, 7.2, 2.35, 1.65, -.33, -.08], [-1.3, 7.35, 2.1, 1.55, -.31, .06], [1.75, 7.5, 2.4, 1.65, -.32, -.05], [4.55, 6.7, 2.1, 1.6, -.35, .1],
          [-2.6, 9.25, 2.5, 1.75, -.38, .09], [.75, 9.4, 2.3, 1.7, -.37, -.07], [3.85, 8.95, 2.2, 1.65, -.4, .06],
          // Sağ ve sol yan teraslar
          [-5.6, -2.5, 1.8, 2.35, -.28, .04], [-5.75, .3, 1.9, 2.2, -.30, -.05], [-5.65, 3.1, 1.85, 2.1, -.29, .06],
          [5.6, -2.4, 1.85, 2.3, -.28, -.05], [5.75, .45, 1.95, 2.25, -.30, .04], [5.6, 3.25, 1.8, 2.15, -.29, -.06],
          [-7.5, -.9, 2.1, 2.4, -.36, .08], [7.55, -.7, 2.1, 2.35, -.35, -.09],
          // Arka teras (sütunların ve tapınağın oturduğu kaya/taş zemin)
          [-4.2, -5.85, 2.8, 2.3, -.24, .02], [-1.1, -5.95, 2.75, 2.25, -.24, -.02], [2.05, -5.9, 2.8, 2.3, -.24, .03], [5.1, -5.75, 2.6, 2.2, -.25, -.03],
          [-6.4, -5.2, 2.4, 2.4, -.12, .05], [6.5, -5.1, 2.2, 2.2, -.26, -.05]
        ];
        for (const [x, z, w, d, y, ry] of slabs) {
          const h = isTimber ? .22 : rr(.36, .52);
          const col = cfg.slabCol;
          if (isTimber) {
            WD.add(box(w, h, d), col, x, y - h / 2 + .18, z, { ry, d: .32 });
          } else {
            SL.add(box(w, h, d), col, x, y - h / 2 + .2, z, { ry, d: .38 });
          }
          // Bazı taş kenarlarına minik doğal yosun / ot tutamları
          if (R() < .55) {
            LF.add(sprigGeo, cfg.moss, x + rr(-w * .4, w * .4), y + .19, z + rr(-d * .4, d * .4), { s: rr(.48, .82), ry: R() * 6.28, d: .3 });
          }
        }
        // Harabe'de ön planda mor kır çiçeği tutamları (referans görseldeki gibi!)
        if (cfg.flower) {
          for (const [fx, fz] of [[-2.1, 8.4], [1.9, 8.6], [3.5, 9.5], [-4.5, 6.4]]) {
            LF.add(sprigGeo, cfg.moss, fx, -.14, fz, { s: .85, ry: R() * 6.28, d: .25 });
            LF.add(sprigGeo, cfg.flower, fx + .06, -.02, fz - .04, { s: .62, ry: R() * 6.28, d: .15 });
          }
        }
      }

      // 6) Klasik Mimari Yardımcıları
      function addColumn(x, y, z, h, r, broken) {
        ST.add(box(r * 2.8, .22, r * 2.8), cfg.archCol, x, y + .11, z, { d: .3 });
        ST.add(capGeo, cfg.archCol, x, y + .22, z, { s: [r / .28, .65, r / .28], d: .26 });
        const sh = flutedShaft(r * .88, r, h, broken);
        ST.add(sh, cfg.archCol, x, y + .42 + h / 2, z, { d: .28 });
        sh.dispose();
        if (!broken) {
          ST.add(capGeo, cfg.archCol, x, y + .42 + h, z, { s: [r / .28, .9, r / .28], d: .22 });
          ST.add(box(r * 2.9, .18, r * 2.9), cfg.archCol, x, y + .42 + h + .38, z, { d: .25 });
        }
      }
      function addArchitrave(x1, z1, x2, z2, y, w, h) {
        const len = Math.hypot(x2 - x1, z2 - z1) + 1.15;
        const ang = Math.atan2(x2 - x1, z2 - z1);
        const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
        ST.add(box(w, h, len), cfg.archCol, mx, y, mz, { ry: ang, d: .28 });
        ST.add(box(w * 1.22, h * .28, len + .24), cfg.archCol, mx, y + h * .58, mz, { ry: ang, d: .2 });
        // Kirişten sarkan doğal sarmaşık dalları
        for (let i = 0; i < 6; i++) {
          const t = (i + .5) / 6;
          const ix = x1 + (x2 - x1) * t + rr(-.25, .25), iz = z1 + (z2 - z1) * t + rr(-.25, .25);
          LF.add(sprigGeo, cfg.moss, ix, y + h * .4, iz, { s: rr(.9, 1.35), rx: Math.PI * .78, ry: R() * 6.28, d: .35 });
        }
      }
      function addAmphora(x, y, z, s = 1, ry = 0) {
        CL.add(amphoraBody, "#a65434", x, y, z, { s, ry, d: .32 });
        // İki kulp
        for (const k of [-1, 1]) {
          CL.add(new T.TorusGeometry(.11 * s, .022 * s, 8, 12, Math.PI), "#984a2d", x + Math.cos(ry) * k * .14 * s, y + .72 * s, z - Math.sin(ry) * k * .14 * s, { ry, rz: k * -1.45, d: .3 });
        }
      }
      function addGnarledTree(x, y, z, s, leafCol, flatCanopy) {
        // Bükülmüş çok dallı gerçekçi ağaç gövdesi (_wood.jpg) + doğal yaprak kümeleri (asla top/koni değil!)
        const h = 2.4 * s;
        WD.add(cyl(.18 * s, .32 * s, h * .55, 9), "#5c4d3e", x, y + h * .25, z, { rx: .08, rz: -.1, d: .4 });
        const branches = [
          [-.55, .95, .2, .52, -.45], [.6, 1.0, -.15, -.48, .4], [0, 1.15, -.5, .35, .12], [-.25, 1.05, .55, -.38, -.35]
        ];
        for (const [bx, by, bz, rx, rz] of branches) {
          WD.add(cyl(.07 * s, .15 * s, h * .55, 7), "#56483a", x + bx * s * .55, y + h * .5 + by * s * .25, z + bz * s * .55, { rx, rz, d: .38 });
          const cx = x + bx * s * 1.15, cy = y + h * .72 + by * s * .35, cz = z + bz * s * 1.15;
          for (let j = 0; j < 7; j++) {
            const a = (j / 7) * 6.283 + R();
            const r0 = rr(.15, flatCanopy ? 1.1 : .68) * s;
            LF.add(sprigGeo, leafCol, cx + Math.cos(a) * r0, cy + rr(-.15, .28) * s, cz + Math.sin(a) * r0, { s: rr(1.05, 1.65) * s, ry: a, rx: rr(-.35, .35), d: .32 });
          }
        }
      }

      // 7) 4 köşe taş kaide + dövme bronz ateş çanağı + GERÇEK FOTOĞRAF ALEVİ (_fire.jpg)
      const fireMeshes = [], pointLights = [], pools = [];
      const fireMat = new T.MeshBasicMaterial({
        color: lin("#ffffff"), transparent: true, blending: T.AdditiveBlending,
        depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide
      });
      vMats.push(fireMat);
      G.userData.fireMat = fireMat;
      const fireGeo = new T.PlaneGeometry(1.15, 1.45);
      const emberMat = new T.MeshBasicMaterial({ color: lin(cfg.lamp), toneMapped: false, fog: false });
      vMats.push(emberMat);

      function addBrazier(x, y, z, sc = 1) {
        // Yivli taş kaide
        ST.add(box(.86 * sc, .16 * sc, .86 * sc), cfg.archCol, x, y + .08 * sc, z, { d: .32 });
        const ped = flutedShaft(.27 * sc, .32 * sc, .72 * sc, false);
        ST.add(ped, cfg.archCol, x, y + .16 * sc + .36 * sc, z, { d: .3 }); ped.dispose();
        ST.add(box(.82 * sc, .12 * sc, .82 * sc), cfg.archCol, x, y + .94 * sc, z, { d: .24 });
        // Dövme bronz ateş çanağı (LatheGeometry)
        BR.add(bowlGeo, "#6e5638", x, y + 1.0 * sc, z, { s: sc * 1.12, d: .18 });
        // Kor yatağı
        const emb = new T.Mesh(new T.CylinderGeometry(.32 * sc, .24 * sc, .08 * sc, 12), emberMat);
        emb.position.set(x, y + 1.24 * sc, z); G.add(emb);
        // Çapraz 2 gerçek fotoğraf alevi (_fire.jpg, AdditiveBlending)
        const fy = y + 1.22 * sc + .56 * sc;
        for (const ang of [.4, 1.97]) {
          const fm = new T.Mesh(fireGeo, fireMat);
          fm.position.set(x, fy, z); fm.rotation.y = ang; fm.scale.setScalar(sc);
          fm.renderOrder = 3; G.add(fm);
          fireMeshes.push([fm, sc, R() * 6.28]);
        }
        // Sıcak ateş ışığı ve taş zemin üzerindeki sıcak parıltı havuzu
        const l = new T.PointLight(lin(cfg.lamp), cfg.lampI, 8.8, 1.6);
        l.position.set(x, y + 1.85 * sc, z); G.add(l);
        pointLights.push([l, cfg.lampI]);
        pools.push([x * .9, .022, z * .9]);
      }

      const brazierCoords = [[-4.85, -4.85], [4.85, -4.85], [-4.85, 4.85], [4.85, 4.85]];
      for (const [bx, bz] of brazierCoords) addBrazier(bx, -.28, bz, .92);

      // 8) Her mekanın kendine özgü ultra-detaylı 3D kahraman mimarisi
      if (cfg.id === "harabe") {
        // KULLANICININ REFERANS GÖRSELİ: Olimpos mavi-saat antik mermer tapınağı!
        addSteppingStones(false);
        // Arka sağda 4 yivli İyon sütunlu görkemli mermer revak + sarmaşıklı baştaban kirişi
        const cols = [[-.8, -6.1], [1.65, -6.1], [4.1, -6.1], [6.45, -6.0]];
        for (const [cx0, cz0] of cols) addColumn(cx0, -.12, cz0, 4.25, .40, false);
        addArchitrave(-.8, -6.1, 6.45, -6.0, 4.92, 1.05, .64);
        // Arka solda yükseltilmiş kaya çıkıntısı + tekil uzun sütun + kırık sütun + kıvrımlı zeytin ağacı
        SL.add(rocks[0], cfg.slabCol, -6.6, -.35, -5.6, { s: [2.6, 1.15, 2.2], ry: .4, d: .4 });
        addColumn(-5.55, .15, -5.75, 3.65, .36, false);
        addColumn(-6.2, -.22, -2.5, 1.45, .34, true);
        addGnarledTree(-7.6, .35, -6.3, 1.25, "#596a4a", false);
        // Terakota Yunan amforaları (sol ve sağda doğal yerleşim)
        addAmphora(-5.25, -.22, -3.55, 1.08, .3);
        addAmphora(-5.8, -.22, -1.3, .92, 1.2);
        addAmphora(5.55, -.22, 1.35, 1.1, -.6);
        addAmphora(5.15, -.22, -3.4, .88, 2.1);
        // Ön sol kenarda zeytin dalı silüeti
        addGnarledTree(-6.2, -.45, 7.6, .78, "#566746", false);
      } else if (cfg.id === "avlu") {
        addSteppingStones(false);
        // Gotik taş kale kemerli revak + mazgallı korkuluk duvarı
        for (const cx0 of [-4.6, -1.55, 1.55, 4.6]) {
          ST.add(box(.95, 4.1, .95), cfg.archCol, cx0, 1.85, -6.15, { d: .34 });
          ST.add(box(1.18, .28, 1.18), cfg.archCol, cx0, 3.92, -6.15, { d: .22 });
        }
        addArchitrave(-4.6, -6.15, 4.6, -6.15, 4.35, 1.05, .68);
        // Mazgal dişleri
        for (let x = -4.6; x <= 4.6; x += 1.54) ST.add(box(.82, .56, .72), cfg.archCol, x, 5.0, -6.15, { d: .26 });
        // Kemer köşeleri + yan sur ayakları + küpler
        for (const s of [-1, 1]) {
          ST.add(box(1.2, 2.1, 1.2), cfg.archCol, s * 6.3, .8, -2.6, { d: .36 });
          addAmphora(s * 5.35, -.22, -1.2, .95, s * .8);
        }
      } else if (cfg.id === "savana") {
        addSteppingStones(false);
        // Kızıl granit kopje kayalıkları + 2 görkemli kıvrımlı şemsiye akasya ağacı
        for (const [rx, rz, sx, sy, sz] of [[-5.8, -6.2, 2.8, 1.5, 2.2], [-3.2, -7.4, 2.1, 1.1, 1.8], [5.8, -5.9, 2.6, 1.4, 2.3], [7.2, -1.8, 1.9, .95, 1.7], [-6.8, 2.2, 1.8, .85, 1.6]]) {
          SL.add(rocks[Math.abs(Math.round(rx + rz)) % 4], cfg.archCol, rx, sy * .35 - .4, rz, { s: [sx, sy, sz], ry: R() * 6.28, d: .4 });
        }
        addGnarledTree(-6.2, -.2, -6.0, 1.48, "#6f7d3a", true);
        addGnarledTree(6.2, -.2, -5.8, 1.38, "#7b863e", true);
        // Kuru savana ot öbekleri
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * 6.283 + rr(-.15, .15), d = rr(6.2, 11.2);
          LF.add(sprigGeo, "#b89a4e", Math.cos(a) * d, -.44, Math.sin(a) * d, { s: rr(.9, 1.4), ry: R() * 6.28, d: .25 });
        }
      } else if (cfg.id === "buzul") {
        addSteppingStones(false);
        // Kristalize dikey buzul kuleleri ve kırık buz kütleleri
        for (const [x, z, h, r, tilt] of [
          [-5.2, -6.5, 4.6, 1.15, .12], [-2.1, -7.2, 3.8, .95, -.1], [1.4, -6.9, 5.1, 1.25, .08],
          [4.8, -6.2, 4.2, 1.05, -.14], [-6.8, -1.8, 2.9, .9, .18], [6.9, -1.4, 3.2, .95, -.16]
        ]) {
          SL.add(cyl(r * .38, r, h, 6), cfg.archCol, x, h / 2 - .55, z, { rx: tilt, rz: -tilt * .7, ry: R() * 3, d: .32 });
        }
      } else if (cfg.id === "orman") {
        addSteppingStones(false);
        // Yosunlu Maya tapınak basamaklı ön cephesi + taş dikilitaşlar + tropikal sarmaşıklar
        ST.add(box(9.4, 1.2, 2.6), cfg.archCol, 0, .3, -7.1, { d: .38 });
        ST.add(box(7.2, 1.25, 2.0), cfg.archCol, 0, 1.5, -7.3, { d: .35 });
        ST.add(box(4.8, 1.35, 1.6), cfg.archCol, 0, 2.75, -7.45, { d: .3 });
        ST.add(box(2.2, 1.1, 2.8), cfg.archCol, 0, .4, -6.1, { d: .32 });
        for (const sx of [-5.8, 5.8]) {
          ST.add(box(1.1, 3.3, 1.1), cfg.archCol, sx, 1.4, -5.6, { d: .36 });
          addGnarledTree(sx * 1.18, -.2, -4.6, 1.35, "#365f2a", false);
        }
        // Tapınak basamaklarında yosun ve eğrelti otları
        for (let i = 0; i < 14; i++) LF.add(sprigGeo, "#3d6b2d", rr(-5, 5), rr(.6, 3.3), rr(-6.2, -5.8), { s: rr(.8, 1.35), ry: R() * 6.28, d: .3 });
      } else if (cfg.id === "col") {
        addSteppingStones(false);
        // Antik Mısır / çöl kumtaşı revakları + iki sivri dikilitaş (obelisk) + çöl küpleri
        for (const sx of [-4.6, 4.6]) {
          ST.add(cyl(.44, .76, 4.8, 4), cfg.archCol, sx, 2.0, -6.2, { ry: Math.PI / 4, d: .32 });
          ST.add(cyl(0, .44, .75, 4), cfg.trim, sx, 4.78, -6.2, { ry: Math.PI / 4, d: .15 });
        }
        addColumn(-1.8, -.2, -6.3, 3.6, .38, false);
        addColumn(1.8, -.2, -6.3, 3.6, .38, false);
        addArchitrave(-1.8, -6.3, 1.8, -6.3, 4.18, .98, .58);
        addColumn(-6.2, -.25, -1.8, 1.75, .36, true);
        addAmphora(5.5, -.22, -1.6, 1.1, .5);
        addAmphora(-5.3, -.22, 1.5, .95, 1.7);
      } else if (cfg.id === "yanardag") {
        // Altıgen volkanik bazalt sütun terasları + yükselen bazalt kuleleri (altında lav denizi!)
        const hexPads = [
          [-3.1, 5.4, 1.4], [-.5, 5.6, 1.35], [2.3, 5.5, 1.4], [-4.2, 7.4, 1.5], [1.1, 7.6, 1.45], [4.1, 7.1, 1.35],
          [-5.6, -2.2, 1.3], [-5.7, .8, 1.35], [-5.5, 3.3, 1.25], [5.6, -2.1, 1.3], [5.7, .9, 1.35], [5.5, 3.4, 1.25],
          [-4.2, -5.8, 1.6], [-1.3, -6.0, 1.55], [1.6, -6.0, 1.55], [4.4, -5.8, 1.6]
        ];
        for (const [x, z, r] of hexPads) SL.add(cyl(r, r * 1.06, 1.2, 6), cfg.slabCol, x, -.72, z, { ry: R() * 1.04, d: .42 });
        // Arkada dramatik altıgen bazalt organları
        for (let i = 0; i < 16; i++) {
          const x = -6.8 + i * .92 + rr(-.15, .15), z = -6.4 - Math.abs(Math.sin(i * .7)) * 1.8;
          const h = 1.8 + ((i * 7) % 5) * .85;
          ST.add(cyl(.56, .64, h, 6), cfg.archCol, x, h / 2 - .85, z, { ry: .52, d: .45 });
        }
      } else if (cfg.id === "tapinak") {
        addSteppingStones(false);
        // Kyoto vermilion ahşap Torii kapısı + taş fenerler (Tōrō) + çiçek açmış kiraz dalları
        const toriiCol = "#a82a20";
        for (const sx of [-2.45, 2.45]) {
          ST.add(cyl(.44, .54, .65, 10), "#46424a", sx, .08, -6.2, { d: .35 });
          WD.add(cyl(.28, .33, 4.7, 14), toriiCol, sx, 2.65, -6.2, { d: .28 });
        }
        WD.add(box(7.3, .42, .56), toriiCol, 0, 5.05, -6.2, { d: .22 });
        WD.add(box(7.8, .22, .68), "#2c2832", 0, 5.34, -6.2, { d: .18 });
        WD.add(box(6.1, .28, .36), toriiCol, 0, 4.05, -6.2, { d: .25 });
        WD.add(box(.48, .85, .34), "#2c2832", 0, 4.55, -6.2, { d: .2 });
        // İki yanda çiçek açmış kiraz (sakura) ağaçları
        addGnarledTree(-6.2, -.2, -5.5, 1.38, "#f0a2bc", false);
        addGnarledTree(6.2, -.2, -5.5, 1.38, "#f4b0c6", false);
      } else if (cfg.id === "bataklik") {
        addSteppingStones(true);
        // Yaşlı selvi iskele kazıkları, ahşap korkuluk direkleri ve su üstü selvi ağaçları
        for (const [px, pz, h] of [[-5.2, -5.6, 2.4], [-2.0, -6.2, 2.1], [2.0, -6.2, 2.2], [5.2, -5.6, 2.4], [-6.5, 2.8, 1.7], [6.5, 2.8, 1.8]]) {
          WD.add(cyl(.22, .26, h, 10), cfg.archCol, px, h / 2 - .55, pz, { rx: rr(-.06, .06), rz: rr(-.06, .06), d: .38 });
        }
        WD.add(box(10.6, .16, .16), cfg.archCol, 0, 1.05, -6.0, { d: .3 });
        addGnarledTree(-6.6, -.4, -5.4, 1.45, "#425e3c", false);
        addGnarledTree(6.7, -.4, -5.2, 1.4, "#3c5838", false);
        // Su üstünde nilüfer yaprakları
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * 6.283 + .3, d = rr(5.5, 10.5);
          LF.add(new T.CylinderGeometry(.38, .38, .03, 12), "#3a6236", Math.cos(a) * d, -.53, Math.sin(a) * d, { d: .2 });
        }
      } else if (cfg.id === "kanyon") {
        addSteppingStones(false);
        // Katmanlı Kızıl Kanyon doğal kaya kemeri + anıtsal kumtaşı kuleleri
        ST.add(box(2.3, 4.4, 2.2), cfg.archCol, -4.6, 1.8, -6.5, { ry: .12, d: .38 });
        ST.add(box(2.4, 4.6, 2.2), cfg.archCol, 4.6, 1.9, -6.4, { ry: -.1, d: .38 });
        ST.add(box(11.4, 1.25, 2.1), cfg.archCol, 0, 4.35, -6.45, { d: .3 });
        ST.add(box(9.6, .68, 1.8), cfg.slabCol, 0, 5.2, -6.45, { d: .25 });
        for (const [rx, rz, sx, sy] of [[-7.2, -2.5, 2.2, 2.2], [7.2, -2.2, 2.3, 2.5], [-6.8, -6.4, 2.4, 3.2], [6.8, -6.2, 2.5, 3.4]]) {
          SL.add(rocks[Math.abs(Math.round(rx * 3)) % 4], cfg.archCol, rx, sy * .4 - .35, rz, { s: [sx, sy, sx * .9], ry: R() * 6.28, d: .4 });
        }
      }

      // Birleştirilmiş 3D mimari ağları sahneye ekle
      const mST = ST.mesh(stoneMat), mSL = SL.mesh(slabOutMat), mWD = WD.mesh(woodMat), mBR = BR.mesh(bronzeMat), mCL = CL.mesh(clayMat), mLF = LF.mesh(leafMat, false);
      for (const m of [mST, mSL, mWD, mBR, mCL, mLF]) if (m) G.add(m);

      // Ateş çanaklarının taş zemin üzerindeki sıcak ışık havuzları
      const poolMat = new T.MeshBasicMaterial({ map: halos.warm, ...addOpt, opacity: .34 });
      vMats.push(poolMat);
      for (const [x, y, z] of pools) {
        const o = new T.Mesh(new T.PlaneGeometry(5.2, 5.2).rotateX(-Math.PI / 2), poolMat);
        o.position.set(x, y, z); o.renderOrder = -1; G.add(o);
      }

      // 9) Paylaşılan ve mekana özel fotoğrafları PBR materyallerine bağla
      const applyShared = sh => {
        if (myToken !== token) return;
        if (sh.marbleL) { tileLMat.map = sh.marbleL; tileLMat.needsUpdate = true; }
        if (sh.marbleD) { tileDMat.map = sh.marbleD; tileDMat.needsUpdate = true; }
        if (sh.stone) {
          stoneMat.map = sh.stone; clayMat.map = sh.stone;
          if (sh.stoneN) { stoneMat.normalMap = sh.stoneN; clayMat.normalMap = sh.stoneN; }
          stoneMat.needsUpdate = clayMat.needsUpdate = true;
        }
        if (sh.slab) {
          slabOutMat.map = sh.slab;
          if (sh.slabN) slabOutMat.normalMap = sh.slabN;
          slabOutMat.needsUpdate = true;
        }
        if (sh.wood) {
          woodMat.map = sh.wood;
          if (sh.woodN) woodMat.normalMap = sh.woodN;
          woodMat.needsUpdate = true;
        }
        if (sh.fire) { fireMat.map = sh.fire; fireMat.needsUpdate = true; }
        if (sh.mist) { mistMat.map = sh.mist; mistMat.needsUpdate = true; }
      };
      shared.cbs.push(applyShared);
      applyShared(shared);

      const applyAssets = a => {
        if (myToken !== token) return;
        if (a.sky) { skyMat.map = a.sky; skyMat.needsUpdate = true; }
        if (a.env) scene.environment = a.env;
        if (a.gnd && G.userData.gndMat) {
          G.userData.gndMat.map = a.gnd;
          if (a.norm) G.userData.gndMat.normalMap = a.norm;
          G.userData.gndMat.needsUpdate = true;
        }
      };
      const assets = getAssets(cfg.id);
      assets.cbs.push(applyAssets);
      applyAssets(assets);

      // 10) İnce atmosferik parçacıklar (kıvılcım, kar, sakura yaprağı, ateş böceği, gün batımı tozu)
      const pCount = cfg.pCount, pMode = cfg.pMode;
      const ep = new Float32Array(pCount * 3), es = Array.from({ length: pCount }, () => [rr(-8, 8), R() * 4.5, rr(-7.5, 7.5), rr(.18, .5), R() * 6.28]);
      const eg = new T.BufferGeometry(); eg.setAttribute("position", new T.BufferAttribute(ep, 3));
      const pMat = new T.PointsMaterial({ map: halos[cfg.pKind] || halos.warm, size: cfg.pSize, ...addOpt }); vMats.push(pMat);
      const em = new T.Points(eg, pMat); em.frustumCulled = false; G.add(em);

      vTick = t => {
        for (let i = 0; i < pCount; i++) {
          const e = es[i];
          if (pMode === "fall") {
            ep[i * 3] = e[0] + Math.sin(t * .65 + e[4]) * .65;
            ep[i * 3 + 1] = 4.5 - ((e[1] + t * e[3] * .7) % 4.5);
            ep[i * 3 + 2] = e[2] + Math.cos(t * .5 + e[4]) * .5;
          } else if (pMode === "drift") {
            ep[i * 3] = ((e[0] + 8 + t * e[3] * .85) % 16) - 8;
            ep[i * 3 + 1] = .4 + (e[1] + Math.sin(t * .75 + e[4]) * .35 + 3.6) % 3.6;
            ep[i * 3 + 2] = e[2] + Math.cos(t * .4 + e[4]) * .4;
          } else if (pMode === "bob") {
            ep[i * 3] = e[0] + Math.sin(t * .55 + e[4]) * .7;
            ep[i * 3 + 1] = .45 + (e[1] % 2.6) + Math.sin(t * 1.3 + e[4]) * .32;
            ep[i * 3 + 2] = e[2] + Math.cos(t * .5 + e[4]) * .7;
          } else {
            ep[i * 3] = e[0] + Math.sin(t * .5 + e[4]) * .4;
            ep[i * 3 + 1] = (e[1] + t * e[3] * .52) % 4.5;
            ep[i * 3 + 2] = e[2] + Math.cos(t * .4 + e[4]) * .3;
          }
        }
        eg.attributes.position.needsUpdate = true;
        // Canlı titreşen ateş alevleri ve sıcak ışık havuzu
        fireMeshes.forEach(([fm, sc, ph]) => {
          const flick = 1 + .11 * Math.sin(t * 9.5 + ph) + .06 * Math.sin(t * 17.3 + ph * 2);
          fm.scale.set(sc * (1 + .05 * Math.sin(t * 7.2 + ph)), sc * flick, sc);
        });
        pointLights.forEach(([l, baseI], i) => {
          l.intensity = baseI * (1 + .12 * Math.sin(t * 7.1 + i * 2.1) * Math.sin(t * 3.7 + i));
        });
        // Yavaşça süzülen dağ bulutları / sis katmanları
        mistPlanes.forEach(([m, x0, z0, sp, ph]) => {
          m.position.x = x0 + Math.sin(t * sp + ph) * .85;
          m.position.z = z0 + Math.cos(t * sp * .8 + ph) * .65;
        });
        if (lavaMat) lavaMat.opacity = .88 + .1 * Math.sin(t * 2.2);
      };
      return cfg.id;
    }

    setVenue("harabe");
    const k = 4.3, corners = [[-k, -k], [k, -k], [-k, k], [k, k]];
    return { corners, drawMap() {}, blob, setVenue, venue: () => curId, venues: VENUES, tick: t => vTick(t) };
  }
  root.NaakWorld = { build, VENUES };
})(window);

/* Naak eşleşme matrisi: biyolojik özelliklerden saldırı, savunma ve yetenek katsayıları üretir. */
(function (root) {
  // kg: yaklaşık yetişkin ağırlığı | zirh 0-10 deri/kabuk/yağ | cev 0-10 çeviklik | sil: silah | del 0-10 delicilik | zd 0-1 zehir direnci | f: uçar, y: yere yakın küçük, t: toynaklı
  const B = {
    fil:[5000,8,1,"ezme",8,0,""], gergedan:[2000,9,3,"boynuz",9,0,"t"], ayi:[450,6,4,"pence",8,.1,""], bozayi:[300,6,4,"pence",7,.1,""], deve:[500,4,4,"tekme",5,0,"t"],
    bizon:[800,6,4,"boynuz",7,0,"t"], suaygiri:[1500,8,3,"isirik",10,0,""], goril:[160,4,6,"yumruk",6,0,""], mors:[1100,8,1,"boynuz",7,0,""], manda:[700,7,4,"boynuz",8,0,"t"],
    aslan:[190,4,7,"isirik",8,0,""], kurt:[45,3,8,"isirik",6,0,""], timsah:[400,8,3,"isirik",10,.3,""], kaplan:[200,4,8,"isirik",9,0,""], jaguar:[90,4,8,"isirik",10,0,""],
    leopar:[60,3,9,"isirik",7,0,""], puma:[65,3,9,"pence",7,0,""], vasak:[20,2,9,"pence",5,0,""], sirtlan:[60,4,6,"isirik",9,.1,""], porsuk:[11,8,7,"pence",6,.8,""],
    cita:[50,2,10,"isirik",5,0,""], tilki:[6,1,9,"isirik",3,.1,""], kanguru:[60,2,8,"tekme",6,0,""], ceylan:[25,1,10,"boynuz",4,0,"t"], zebra:[300,3,8,"tekme",5,0,"t"],
    at:[500,3,7,"tekme",7,0,"t"], geyik:[180,3,8,"boynuz",6,0,"t"], keci:[90,3,9,"boynuz",6,0,"t"], tavsan:[4,1,10,"tekme",1,0,""], maymun:[12,1,9,"isirik",4,0,""],
    kartal:[5,1,9,"pence",6,0,"f"], baykus:[2.5,1,9,"pence",5,0,"f"], yarasa:[.04,0,10,"isirik",3,0,"f"], sahin:[1,1,10,"pence",5,0,"f"], akbaba:[8,2,6,"gaga",6,.3,"f"],
    pelikan:[7,1,6,"gaga",3,0,"f"], albatros:[9,1,7,"gaga",4,0,"f"],
    kobra:[6,2,7,"zehir",5,.8,"y"], akrep:[.03,5,6,"zehir",4,.6,"y"], komodo:[70,6,5,"zehir",8,.8,""], tarantula:[.08,1,6,"zehir",4,.4,"y"], cingirak:[2,2,7,"zehir",6,.7,"y"],
    mamba:[1.6,2,9,"zehir",4,.7,"y"], engerek:[1.5,2,7,"zehir",6,.7,"y"], ciyan:[.05,4,7,"zehir",4,.4,"y"], ari:[.004,2,10,"zehir",2,.3,"fy"], kurbaga:[.003,0,7,"zehir",1,.7,"y"]
  };
  const KEYS = Object.keys(B), P = {}; for (const k of KEYS) { const [kg, zirh, cev, sil, del, zd, tag] = B[k]; P[k] = { kg, zirh, cev, sil, del, zd, f: tag.includes("f"), y: tag.includes("y"), t: tag.includes("t") }; }
  // Doğada bilinen özel ilişkiler: saldıran, hedefler, katsayı, neden
  const REL = [
    ["aslan","zebra bizon manda geyik ceylan deve at",1.2,"Doğal avı"],["kaplan","geyik manda maymun bizon at keci",1.2,"Doğal avı"],["leopar","ceylan maymun keci geyik tilki porsuk",1.22,"Doğal avı"],
    ["jaguar","timsah",1.45,"Kafatası ısırığıyla timsahgil avlar"],["jaguar","geyik maymun",1.2,"Doğal avı"],["puma","geyik keci tavsan tilki at",1.22,"Doğal avı"],["vasak","tavsan",1.35,"Asıl avı tavşan"],["vasak","tilki geyik keci",1.12,"Fırsat bulunca avlar"],
    ["kurt","geyik keci bizon at tavsan",1.2,"Doğal avı"],["sirtlan","zebra ceylan manda geyik",1.2,"Doğal avı"],["cita","ceylan tavsan geyik",1.28,"Hızla yakaladığı av"],["cita","fil gergedan suaygiri bizon manda mors",.85,"İnce yapısıyla iri hayvana saldırmaz"],
    ["ayi","mors",1.2,"Kutupta mors avlar"],["bozayi","geyik bizon ari",1.15,"Avı ve bal alışkanlığı"],["timsah","zebra manda ceylan geyik at suaygiri",1.12,"Su kenarı avı"],["timsah","suaygiri",.75,"Su aygırına diş geçiremez"],
    ["suaygiri","timsah",1.3,"Nehirde timsahı kovar, ikiye biçer"],["fil","aslan kaplan gergedan",1.1,"Doğada geri püskürtür"],["manda","aslan kaplan",1.2,"Avcısını boynuzlayan tek av"],["bizon","kurt",1.15,"Sürüye karşı boynuzunu kullanır"],
    ["porsuk","kobra mamba cingirak engerek akrep tarantula ciyan ari",1.35,"Zehirli hayvan avcısı"],["tilki","tavsan",1.35,"Asıl avı tavşan"],["tilki","sahin baykus pelikan akrep",1.12,"Fırsatçı avı"],["zebra","aslan sirtlan cita",1.15,"Çiftesi avcının çenesini kırar"],["at","kobra cingirak engerek mamba",1.15,"Toynakla ezer"],
    ["geyik","kobra cingirak engerek mamba kurt",1.12,"Ön toynağıyla ezer"],["keci","kobra cingirak engerek mamba",1.12,"Ön toynağıyla ezer"],["maymun","akrep tarantula ciyan ari",1.2,"Böcek ayıklamakta usta"],["kanguru","tilki kurt",1.12,"Köpekgillere tekmeyle karşı koyar"],
    ["kartal","tavsan tilki kobra cingirak engerek mamba keci",1.3,"Yılan ve küçük memeli avcısı"],["baykus","tavsan yarasa sahin akrep tarantula ciyan",1.32,"Gece avı"],["sahin","yarasa baykus pelikan",1.35,"Havada kuş avlar"],["akbaba","tavsan tilki",1.05,"Zayıf avı bitirir"],["pelikan","kurbaga",1.5,"Tek lokmada yutar"],["albatros","kurbaga",1.2,"Küçük avı yutar"],
    ["yarasa","at zebra manda bizon deve geyik keci",1.25,"Asıl konağı iri memeliler"],["yarasa","akrep ari tarantula ciyan kurbaga kobra cingirak engerek mamba",.8,"Emecek uygun kan yok"],
    ["kobra","cingirak mamba engerek",1.75,"Yılan yiyen yılan"],["komodo","manda geyik keci at",1.3,"Isırıp kanamasını bekler"],["ari","fil",1.12,"Filler arı sürüsünden kaçar"],["ari","zebra",.65,"Çizgiler ısıran böceğin konmasını zorlaştırır"],["ari","tarantula ciyan",1.3,"Örümcek avcısı akrabaları var"],
    ["ciyan","tarantula akrep yarasa kurbaga",1.3,"Doğal avı"],["tarantula","ari akrep kurbaga ciyan",1.2,"Doğal avı"],["akrep","tarantula ciyan",1.2,"Doğal avı"],["mamba","tavsan yarasa",1.15,"Doğal avı"],["cingirak","tavsan",1.25,"Isı algısıyla kemirgen avlar"],["engerek","tavsan",1.25,"Pusuda küçük memeli bekler"]
  ];
  const rel = {}; for (const [a, l, m, w] of REL) for (const d of l.split(" ")) { const o = (rel[a] ||= {})[d]; rel[a][d] = o ? [o[0] * m, o[1] + ", " + w.toLowerCase()] : [m, w]; }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lg = Math.log10;
  // Ham katsayı ve nedenleri. o: yetenek için silah özelliklerini değiştiren seçenekler
  function raw(a, d, o = {}) {
    const A = { ...P[a], ...o }, D = P[d], w = []; let m = 1; const add = (t, x) => { m *= x; if (Math.abs(x - 1) >= .04) w.push([t, x]); };
    const r = clamp(lg(A.kg / D.kg), -3, 2);
    if (A.sil === "zehir") {
      add(D.kg > 60 ? "İri gövdede zehir seyrelir" : "Küçük gövdede zehir hızlı yayılır", clamp(Math.pow(10, -.05 * lg(D.kg / 60)), .85, 1.25));
      add("Deri kalınlığı", 1 - .035 * Math.max(0, D.zirh - A.del)); add("Zehre dayanıklı", 1 - .7 * D.zd);
      
      add("Kaçması", 1 - .02 * Math.max(0, D.cev - A.cev));
    } else {
      add(r < 0 ? "Hedef daha iri" : "Hedef daha küçük", Math.pow(10, (o.boy ?? .19) * (r < 0 ? r : r * .95)));
      const z = D.zirh - A.del, kunt = A.sil === "tekme" || A.sil === "yumruk" || A.sil === "ezme";
      add(z > 0 ? "Kalın deriyi delemez" : "Silahı deriyi rahat deler", 1 - (kunt ? .07 : .055) * Math.max(0, z) + .02 * Math.max(0, -z));
      if (!o.kacmaz) add("Hedef çok çevik", 1 - (o.kac || .036) * Math.max(0, D.cev - A.cev));
      if (D.f && !A.f) add("Uçana yetişmek zor", .88);
      if (D.y && !D.f && A.sil === "boynuz") add("Yerdeki küçük hedefi boynuz ıskalar", .85);
      if (D.y && !D.f && (A.sil === "tekme" || A.sil === "ezme")) add("Yerdeki küçüğü ezer", 1.15);
    }
    if (rel[a]?.[d] && !o.iliskisiz) add(rel[a][d][1], rel[a][d][0]);
    return { m, w };
  }
  // Satır ve sütunu kısmen dengeler: gerçekçi sıralama kalır, hiçbir hayvan bütün tabloda ezilmez
  const R = {}, M = {}, G = {}, SB = 0, CB = 0;
  for (const a of KEYS) { R[a] = {}; for (const d of KEYS) R[a][d] = raw(a, d).m; }
  const gm = f => Math.exp(KEYS.reduce((s, k) => s + Math.log(f(k)), 0) / KEYS.length), row = {}, col = {};
  for (const a of KEYS) row[a] = Math.pow(gm(d => R[a][d]), -SB);
  for (const d of KEYS) col[d] = Math.pow(gm(a => R[a][d]), -CB);
  const all = Math.exp(KEYS.reduce((s, a) => s + KEYS.reduce((q, d) => q + Math.log(R[a][d] * row[a] * col[d]), 0), 0) / KEYS.length ** 2);
  const r2 = x => Math.round(x * 100) / 100, bal = (a, d) => row[a] * col[d] / all;
  for (const a of KEYS) { M[a] = {}; for (const d of KEYS) M[a][d] = r2(clamp(R[a][d] * bal(a, d), .08, 2.2)); }
  // Zehir: ısırığın kendisi hafif (b), zehir n tur sürer, her tur d (g: her tur artış)
  const Z = { kobra: { b: 8, n: 5, d: 19 }, mamba: { b: 8, n: 3, d: 31 }, komodo: { b: 24, n: 5, d: 5, g: 3.3 }, engerek: { b: 8, n: 4, d: 16 }, cingirak: { b: 8, n: 4, d: 16 }, akrep: { b: 5, n: 3, d: 14 }, tarantula: { b: 5, n: 3, d: 11 }, ciyan: { b: 5, n: 3, d: 14 }, ari: { b: 4, n: 3, d: 13 }, kurbaga: { b: 2, n: 3, d: 14 } };
  const BS = {}; for (const a in Z) { BS[a] = {}; for (const d of KEYS) BS[a][d] = r2(clamp(raw(a, d, { sil: "isirik", del: a === "komodo" ? 8 : 3, iliskisiz: 1, boy: .1 }).m, .3, 1.8)); }
  const zehir = (a, d, k = 1) => { const z = Z[a]; return { n: z.n, d: Math.max(1, Math.round(z.d * k * M[a][d])), g: Math.round((z.g || 0) * M[a][d]) }; };
  // Savun duruşu: hedef d, saldıran a'nın hasarının yüzde kaçını keser
  for (const a of KEYS) { G[a] = {}; for (const d of KEYS) { const A = P[a], D = P[d], r = clamp(lg(D.kg / A.kg), -3, 3);
    G[a][d] = r2(clamp(A.sil === "zehir" ? .4 + .035 * (D.zirh - A.del) + .2 * D.zd + .015 * (D.cev - A.cev) : .5 + (["tekme","yumruk","gaga"].includes(A.sil) ? .07 : .045) * (D.zirh - A.del) + .045 * r + (D.cev > A.cev ? .025 : .008) * (D.cev - A.cev), .2, .8)); } }
  // Yetenek darbeleri: kendi silahı ve kuralıyla ayrı matris
  const AB = {
    fil: { sil: "ezme", kacmaz: 1, x: (D) => D.f ? .3 : D.y ? 1.1 : 1 }, gergedan: { del: 10, kac: .045 }, bizon: {}, suaygiri: {}, at: { x: D => D.y ? 1.25 : 1 }, geyik: {},
    timsah: { x: D => D.kg > 900 ? .75 : 1 }, leopar: { kacmaz: 1 }, puma: { kacmaz: 1, x: D => D.t ? 1.1 : 1 }, kartal: { kacmaz: 1, x: D => D.kg <= 10 ? 1.2 : 1 }, sahin: { kacmaz: 1, x: D => D.f ? 1.25 : 1 },
    akrep: {}, tarantula: {}, ciyan: {}, albatros: { sil: "ezme", del: 4, kacmaz: 1, x: D => D.f ? 1.2 : D.kg < 10 ? 1.15 : 1 }
  };
  const Q = {}; for (const a in AB) { Q[a] = {}; const { x, ...o } = AB[a]; for (const d of KEYS) Q[a][d] = r2(clamp(raw(a, d, o).m * (x ? x(P[d]) : 1) * bal(a, d), .08, 2.4)); }
  // Etki gücü: 1 tam, .5 yarım, 0 yok
  const E = {
    aslan: d => P[d].kg >= 700 || P[d].y || d === "timsah" || d === "komodo" ? .5 : 1,       // kükreme
    timsah: d => P[d].kg > 900 ? .5 : 1, geyik: d => P[d].kg > 900 || P[d].kg < 20 || P[d].f ? 0 : 1, bizon: d => P[d].kg > 1600 ? 0 : 1, leopar: d => P[d].kg > 200 ? 0 : 1,
    tarantula: d => P[d].kg > 900 ? 0 : P[d].kg > 100 ? .5 : 1, ciyan: d => P[d].kg > 100 ? .5 : 1, akrep: d => d === "porsuk" ? 0 : P[d].kg > 900 ? 0 : 1,
    albatros: d => P[d].kg > 300 ? 0 : P[d].kg > 50 ? .5 : 1, engerek: d => P[d].kg > 900 || d === "porsuk" ? 0 : 1, yarasa: d => P[d].y || d === "komodo" ? 0 : 1, jaguar: d => P[d].kg > 1000 ? 0 : 1, kanguru: d => P[d].kg > 900 ? 0 : 1, pelikan: d => P[d].kg <= 15 ? 1 : 0, zebra: d => d === "cingirak" || d === "yarasa" || d === "vasak" ? 0 : 1,
    kurbaga: d => ["isirik", "pence", "gaga", "zehir"].includes(P[d].sil) ? 1 : .5, sirtlan: d => P[d].kg < 1 ? .25 : P[d].kg < 50 ? .6 : P[d].kg < 700 ? 1 : 1.5
  };
  const EK = {}; for (const a in E) { EK[a] = {}; for (const d of KEYS) EK[a][d] = E[a](d); }
  const why = (a, d) => raw(a, d).w;
  root.NaakM = { Z, BS, zehir, P, M, G, Q, E: EK, KEYS, why, rel, bal };
  if (typeof module !== "undefined") module.exports = root.NaakM;
})(typeof globalThis !== "undefined" ? globalThis : window);

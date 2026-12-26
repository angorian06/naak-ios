/* Naak kural motoru. Görüntüden bağımsızdır, şans içermez:
   aynı başlangıç ve aynı hamle listesi her cihazda aynı sonucu verir. */
(function (root) {
  const MX = root.NaakM || require("./matris.js");
  const N = 8, MAX_ROUND = 30, TEAM = 8, CLASS_CAP = 3, BUDGET = 24;

  const CLASSES = {
    dev:     { name: "Dev", move: 1 },
    yirtici: { name: "Yırtıcı", move: 2 },
    cevik:   { name: "Çevik", move: 3 },
    ucan:    { name: "Uçan", move: 3 },
    zehirli: { name: "Zehirli", move: 2 }
  };

  // kind: passive | self | target | tile (hareket yerine) | ally (hareket yerine) | free (eylemi harcamaz)
  const ANIMALS = {
    fil:      { name: "Fil", cls: "dev", puan: 8, hp: 152, atk: 39, kind: "self", cd: 3, ability: "Yer sarsıntısı", desc: "Çevresindeki tüm rakiplere hasar verir. Uçanlara az işler." },
    gergedan: { name: "Gergedan", cls: "dev", puan: 6, hp: 145, atk: 39, kind: "target", cd: 3, ability: "Hücum", desc: "Düz hatta 3 kareye kadar koşup çarpar, %40 fazla hasar verir." },
    ayi:      { name: "Kutup ayısı", cls: "dev", puan: 4, hp: 133, atk: 40, kind: "passive", ability: "Öfke", desc: "Canı azaldıkça saldırısı artar, en fazla %60." },
    bozayi:   { name: "Boz ayı", cls: "dev", puan: 4, hp: 130, atk: 40, kind: "self", cd: 3, ability: "Kış uykusu", desc: "Olduğu yerde uyur: canının %25'ini geri kazanır ve zehirden arınır." },
    deve:     { name: "Deve", cls: "dev", puan: 3, hp: 138, atk: 30, kind: "passive", ability: "Dayanıklılık", desc: "Her turunun başında 6 can kazanır." },
    bizon:    { name: "Bizon", cls: "dev", puan: 4, hp: 138, atk: 36, kind: "target", cd: 3, ability: "Sürü baskını", desc: "Hedefi bir kare geri iter. Arkası kapalıysa %40 fazla hasar verir. Fil ve gergedanı itemez." },
    suaygiri: { name: "Su aygırı", cls: "dev", puan: 6, hp: 140, atk: 39, kind: "target", cd: 3, ability: "Dev çene", desc: "Hedefin canı ne kadar azsa o kadar çok hasar verir, en fazla iki katı." },
    goril:    { name: "Goril", cls: "dev", puan: 3, hp: 128, atk: 41, kind: "self", cd: 3, ability: "Göğüs yumruklama", desc: "Yanındaki dostların saldırısını bu tur ve sonraki tur %25 artırır." },
    mors:     { name: "Mors", cls: "dev", puan: 4, hp: 143, atk: 30, kind: "passive", ability: "Kalın yağ", desc: "Her darbeden %20 daha az hasar alır." },
    manda:    { name: "Manda", cls: "dev", puan: 4, hp: 134, atk: 35, kind: "passive", ability: "Boynuz duvarı", desc: "Savunurken ona yakından vuran hasar alır. Hafif hayvan daha çok yanar." },
    aslan:    { name: "Aslan", cls: "yirtici", puan: 3, hp: 121, atk: 42, kind: "self", cd: 3, ability: "Kükreme", desc: "2 kare içindeki rakiplerin saldırısını 1 tur %35 düşürür. Devlerde, sürüngenlerde ve böceklerde yarım işler." },
    kurt:     { name: "Kurt", cls: "yirtici", puan: 3, hp: 113, atk: 32, kind: "passive", ability: "Sürü", desc: "Hedefin yanındaki her dost için %15 fazla hasar verir." },
    timsah:   { name: "Timsah", cls: "yirtici", puan: 4, hp: 127, atk: 37, kind: "target", cd: 4, ability: "Ölüm dönüşü", desc: "Hedefi 2 tur kilitler ve her tur hasar verir. Bir tona yakın devleri 1 tur tutar. Bu sürede kendisi de yürüyemez." },
    kaplan:   { name: "Kaplan", cls: "yirtici", puan: 4, hp: 116, atk: 40, kind: "passive", ability: "Pusu", desc: "Henüz yara almamış rakibe %30 fazla hasar verir." },
    jaguar:   { name: "Jaguar", cls: "yirtici", puan: 3, hp: 120, atk: 44, kind: "passive", ability: "Kafatası ısırığı", desc: "Isırığı savunmayı yok sayar. En iri devlerde işlemez." },
    leopar:   { name: "Leopar", cls: "yirtici", puan: 3, hp: 112, atk: 36, kind: "target", cd: 3, ability: "Avı sürükleme", desc: "Düz hatta 2-3 kare uzaktaki rakibi ısırır ve yanına sürükler. 200 kilodan ağırı sürükleyemez." },
    puma:     { name: "Puma", cls: "yirtici", puan: 3, hp: 116, atk: 38, kind: "target", cd: 3, ability: "Uzun atlayış", desc: "2-3 kare uzaktaki rakibin yanına her engelin üstünden atlar ve vurur." },
    vasak:    { name: "Vaşak", cls: "yirtici", puan: 2, hp: 107, atk: 34, kind: "passive", ability: "Keskin göz", desc: "Gizlenen rakibi görür ve zebranın çizgilerine aldanmaz." },
    sirtlan:  { name: "Sırtlan", cls: "yirtici", puan: 3, hp: 117, atk: 37, kind: "passive", ability: "Leşçi", desc: "Bir rakip öldüğünde büyüklüğüne göre 5 ile 30 arası can kazanır." },
    porsuk:   { name: "Bal porsuğu", cls: "yirtici", puan: 2, hp: 111, atk: 33, kind: "passive", ability: "Korkusuz", desc: "Zehirlenmez, zayıflamaz, kilitlenmez." },
    cita:     { name: "Çita", cls: "cevik", puan: 2, hp: 118, atk: 37, kind: "tile", cd: 3, ability: "Depar", desc: "Tek hamlede 5 kareye kadar koşar, ardından saldırabilir." },
    tilki:    { name: "Tilki", cls: "cevik", puan: 2, hp: 91, atk: 25, kind: "ally", cd: 2, ability: "Kurnazlık", desc: "Bir dostuyla yer değiştirir, ardından saldırabilir." },
    kanguru:  { name: "Kanguru", cls: "cevik", puan: 3, hp: 114, atk: 32, kind: "passive", ability: "Çift tekme", desc: "İki kez vurur. İkinci tekme savunmayı yok sayar. Devlerde işlemez." },
    ceylan:   { name: "Ceylan", cls: "cevik", puan: 2, hp: 104, atk: 22, kind: "passive", ability: "Sekme", desc: "Vurduktan sonra rakiplerden bir kare uzağa seker." },
    zebra:    { name: "Zebra", cls: "cevik", puan: 3, hp: 129, atk: 28, kind: "passive", ability: "Şaşırtan çizgiler", desc: "Ona yapılan ilk saldırı ıskalar. Çıngıraklı yılan, yarasa ve vaşak aldanmaz." },
    at:       { name: "At", cls: "cevik", puan: 4, hp: 133, atk: 29, kind: "target", cd: 3, ability: "Şahlanma", desc: "Şaha kalkıp hedefe ve onun yanındaki bir rakibe birden vurur." },
    geyik:    { name: "Geyik", cls: "cevik", puan: 3, hp: 129, atk: 31, kind: "target", cd: 3, ability: "Boynuz kilidi", desc: "Vurur ve hedefi boynuzlarına kilitler: sonraki turunda yürüyemez. Kuşları, çok küçükleri ve en iri devleri kilitleyemez." },
    keci:     { name: "Dağ keçisi", cls: "cevik", puan: 3, hp: 119, atk: 27, kind: "passive", ability: "Toslama", desc: "Önce yürüyüp sonra vurursa %20 fazla hasar verir." },
    tavsan:   { name: "Tavşan", cls: "cevik", puan: 2, hp: 90, atk: 18, kind: "tile", cd: 4, ability: "Yuva", desc: "Yeraltından 4 kareye kadar gider, rakibin sonraki turunda hedef alınamaz." },
    maymun:   { name: "Maymun", cls: "cevik", puan: 2, hp: 96, atk: 25, kind: "copy", cd: 3, ability: "Taklit", desc: "Maçta en son kullanılan yeteneği kendisi kullanır." },
    kartal:   { name: "Kartal", cls: "ucan", puan: 2, hp: 89, atk: 35, kind: "target", cd: 3, ability: "Dalış", desc: "Düz hatta 2-4 kare uzağa dalar. Mesafe arttıkça hasarı artar." },
    baykus:   { name: "Baykuş", cls: "ucan", puan: 2, hp: 80, atk: 29, kind: "free", cd: 3, ability: "Sessiz uçuş", desc: "Rakibin sonraki turunda hedef alınamaz. Aynı turda saldırabilir." },
    yarasa:   { name: "Yarasa", cls: "ucan", puan: 2, hp: 53, atk: 10, kind: "passive", ability: "Kan emme", desc: "Isırdığı rakip 3 tur kanar, akan kan kadar can kazanır. Böcek ve sürüngenlerde işlemez." },
    sahin:    { name: "Şahin", cls: "ucan", puan: 2, hp: 68, atk: 27, kind: "target", cd: 3, ability: "Hız dalışı", desc: "2-3 kare uzaktaki rakibe vurur ve yerine geri döner." },
    akbaba:   { name: "Akbaba", cls: "ucan", puan: 2, hp: 96, atk: 27, kind: "passive", ability: "Çürük kokusu", desc: "Ölen her hayvan için saldırısı %7 artar, en fazla %50." },
    pelikan:  { name: "Pelikan", cls: "ucan", puan: 2, hp: 98, atk: 22, kind: "carry", cd: 2, ability: "Yutma", desc: "Yanındaki, 15 kiloya kadar bir dostu ağzına alıp 3 kareye kadar uzağa bırakır, ardından saldırabilir." },
    albatros: { name: "Albatros", cls: "ucan", puan: 2, hp: 95, atk: 25, kind: "self", cd: 3, ability: "Fırtına kanadı", desc: "Çevresindeki rakiplere hasar verir ve onları 2 kareye kadar iter. Ağırları az iter ya da itemez." },
    kobra:    { name: "Kral kobra", cls: "zehirli", puan: 2, hp: 85, atk: 8, kind: "passive", ability: "Güçlü zehir", desc: "Zehri 5 tur sürer ve ağırdır." },
    akrep:    { name: "Akrep", cls: "zehirli", puan: 2, hp: 62, atk: 5, kind: "target", cd: 2, ability: "Felç", desc: "%30 fazla ısırık hasarı verir ve hedefin yeteneğini 1 tur kilitler. En iri devlerde işlemez." },
    komodo:   { name: "Komodo ejderi", cls: "zehirli", puan: 4, hp: 114, atk: 24, kind: "passive", ability: "Kan zehirlenmesi", desc: "Zehri 5 tur sürer ve her tur ağırlaşır." },
    tarantula:{ name: "Tarantula", cls: "zehirli", puan: 2, hp: 50, atk: 5, kind: "target", cd: 3, ability: "Ağ", desc: "3 kareye kadar uzaktaki rakibe ağ atar: hedef sonraki turunda yürüyemez. İri hayvan yalnız yavaşlar, devler etkilenmez." },
    cingirak: { name: "Çıngıraklı yılan", cls: "zehirli", puan: 2, hp: 77, atk: 8, kind: "passive", ability: "Uyarı", desc: "Rakibin her turunda yanına ilk gelene önce o vurur." },
    mamba:    { name: "Kara mamba", cls: "zehirli", puan: 2, hp: 73, atk: 8, kind: "passive", ability: "Çifte ısırık", desc: "İki kez ısırır. Zehri 3 tur sürer ve en ağırıdır." },
    engerek:  { name: "Engerek", cls: "zehirli", puan: 2, hp: 72, atk: 8, kind: "passive", ability: "Yavaşlatan zehir", desc: "Isırdığı rakip sonraki turunda yalnız 1 kare yürüyebilir. En iri devlerde işlemez." },
    ciyan:    { name: "Çıyan", cls: "zehirli", puan: 2, hp: 62, atk: 5, kind: "target", cd: 3, ability: "Kıskaç", desc: "Hedefe 2 tur yapışır: hedef yürüyemez ve zehirlenir. İri hayvanı 1 tur tutar." },
    ari:      { name: "Eşek arısı", cls: "zehirli", puan: 2, hp: 55, atk: 4, kind: "passive", ability: "Kovan alarmı", desc: "Yanındaki her zehirli dost için %20 fazla hasar verir." }
  };
  for (const k in ANIMALS) ANIMALS[k].move = CLASSES[ANIMALS[k].cls].move;

  const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  const DIRS = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const at = (S, x, y) => S.units.find(u => u.hp > 0 && u.x === x && u.y === y);
  const get = (S, id) => S.units[id];
  const terrain = (S, x, y) => S.map[y * N + x];   // "" | "c" çalı | "k" kaya
  const abilityOn = u => !u.lock;
  // maymun: en son kullanılan yeteneği taklit eder
  const acts = (S, u) => u.type === "maymun" ? S.last : u.type;
  const kindOf = (S, u) => u.type === "maymun" ? (S.last ? ANIMALS[S.last].kind : "passive") : ANIMALS[u.type].kind;

  // Tahta boş: kaya ve çalı yok
  const makeMap = () => Array(N * N).fill("");

  // Taraf 0 altta (y 7 ve 6), taraf 1 üstte (y 0 ve 1). Dizilişte ilk 4 ön sıraya gelir.
  function defaultSpots(owner, team) {
    const tough = { dev: 0, yirtici: 1, zehirli: 2, cevik: 3, ucan: 4 };
    const order = team.map((t, i) => i).sort((a, b) => tough[ANIMALS[team[a]].cls] - tough[ANIMALS[team[b]].cls] || a - b);
    const front = [3, 4, 2, 5], back = [2, 5, 3, 4], spots = [];
    order.forEach((idx, r) => {
      const x = (r < 4 ? front : back)[r % 4], y = r < 4 ? 6 : 7;
      spots[idx] = owner ? { x: N - 1 - x, y: N - 1 - y } : { x, y };
    });
    return spots;
  }

  function create(teams, map, spots, first) {
    const units = [];
    teams.forEach((team, o) => team.forEach((type, i) => {
      const p = (spots && spots[o] ? spots[o] : defaultSpots(o, team))[i], a = ANIMALS[type];
      units.push({ id: units.length, type, owner: o, x: p.x, y: p.y, hp: a.hp, max: a.hp, cd: 0,
        poison: null, bleed: null, held: null, weak: 0, lock: 0, defend: false, hide: false, dodge: type === "zebra", slow: 0, rage: 0, moved: false, acted: false, used: false });
    }));
    return { units, map, turn: first || 0, first: first || 0, round: 1, slots: 1, winner: null, reason: "", last: null, quiet: 0 };
  }

  const clone = S => ({ ...S, units: S.units.map(u => ({ ...u })) });
  const touched = S => S.units.filter(u => u.owner === S.turn && (u.moved || u.acted || u.used));
  const holding = (S, u) => S.units.some(v => v.hp > 0 && v.held && v.held.by === u.id);
  const rooted = (S, u) => !!u.held || holding(S, u);

  function canUse(S, u) {
    if (S.winner !== null || !u || u.hp <= 0 || u.owner !== S.turn || u.acted) return false;
    return u.moved || u.used || touched(S).length < S.slots;
  }

  function reach(S, u, steps) {
    const fly = ANIMALS[u.type].cls === "ucan", out = [];
    const occ = new Uint8Array(N * N);
    for (const v of S.units) if (v.hp > 0) occ[v.y * N + v.x] = 1;
    if (fly) {
      for (let y = u.y - steps; y <= u.y + steps; y++) for (let x = u.x - steps; x <= u.x + steps; x++)
        if (inside(x, y) && !occ[y * N + x] && S.map[y * N + x] !== "k") out.push({ x, y });
      return out;
    }
    const goat = u.type === "keci" && abilityOn(u), seen = new Uint8Array(N * N); seen[u.y * N + u.x] = 1;
    let ring = [{ x: u.x, y: u.y }];
    for (let s = 0; s < steps; s++) {
      const next = [];
      for (const p of ring) for (const [dx, dy] of DIRS) {
        const x = p.x + dx, y = p.y + dy, i = y * N + x;
        if (!inside(x, y) || seen[i] || occ[i] || S.map[i] === "k" && !goat) continue;
        seen[i] = 1; const q = { x, y }; next.push(q); if (S.map[i] !== "k") out.push(q);
      }
      ring = next;
    }
    return out;
  }
  const moves = (S, u) => !canUse(S, u) || u.moved || rooted(S, u) ? [] : reach(S, u, u.slow ? 1 : ANIMALS[u.type].move);

  function visible(S, u, t) {
    if (t.hp <= 0 || t.owner === u.owner) return false;
    if (u.type === "vasak" && abilityOn(u)) return true;
    if (t.hide) return false;
    return !(terrain(S, t.x, t.y) === "c" && dist(u, t) > 1);
  }
  const attackTargets = (S, u) => canUse(S, u) ? S.units.filter(t => (dist(u, t) === 1 || u.type === "vasak" && abilityOn(u) && dist(u, t) === 2 && terrain(S, t.x, t.y) === "c") && visible(S, u, t)) : [];
  // puma: hedefin yanındaki, kendisine en yakın boş kare
  function landing(S, u, t) {
    let best = null, bd = 99;
    for (const [dx, dy] of DIRS) { const p = { x: t.x + dx, y: t.y + dy }; if (!inside(p.x, p.y) || at(S, p.x, p.y) || terrain(S, p.x, p.y) === "k") continue; const d = (p.x - u.x) ** 2 + (p.y - u.y) ** 2; if (d < bd) { bd = d; best = p; } }
    return best && dist(u, best) <= 3 ? best : null;
  }

  function line(u, t) {
    const dx = t.x - u.x, dy = t.y - u.y;
    if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return null;
    return { sx: Math.sign(dx), sy: Math.sign(dy), d: Math.max(Math.abs(dx), Math.abs(dy)) };
  }

  // Yeteneğin kullanılabileceği yerler: {unit} veya {x,y}. "self/free" için tek eleman.
  function abilityOptions(S, u) {
    const T = acts(S, u);
    if (!canUse(S, u) || kindOf(S, u) === "passive" || u.cd > 0 || !abilityOn(u)) return [];
    const foes = () => S.units.filter(t => visible(S, u, t));
    switch (T) {
      case "fil": case "albatros": return foes().some(t => dist(u, t) === 1) ? [{}] : [];
      case "aslan": return S.units.some(t => t.hp > 0 && t.owner !== u.owner && !t.hide && dist(u, t) <= 2) ? [{}] : [];
      case "bozayi": return u.hp < u.max ? [{}] : [];
      case "baykus": return u.hide ? [] : [{}];
      case "gergedan": case "kartal": {
        if (rooted(S, u) || u.moved) return [];
        return foes().filter(t => {
          const l = line(u, t); if (!l || l.d < 2 || l.d > 4) return false;
          for (let i = 1; i < l.d; i++) {
            const x = u.x + l.sx * i, y = u.y + l.sy * i, block = at(S, x, y) || terrain(S, x, y) === "k";
            if (block && (T === "gergedan" || i === l.d - 1)) return false;
          }
          return true;
        }).map(t => ({ unit: t.id }));
      }
      case "tavsan": {
        if (u.moved || rooted(S, u)) return []; const out = [];
        for (let y = u.y - 4; y <= u.y + 4; y++) for (let x = u.x - 4; x <= u.x + 4; x++) if (inside(x, y) && !at(S, x, y) && terrain(S, x, y) !== "k") out.push({ x, y });
        return out;
      }
      case "geyik": return holding(S, u) ? [] : foes().filter(t => dist(u, t) === 1 && !t.held).map(t => ({ unit: t.id }));
      case "goril": return S.units.some(t => t.hp > 0 && t.owner === u.owner && t !== u && dist(u, t) === 1 && !t.rage) ? [{}] : [];
      case "sahin": return rooted(S, u) ? [] : foes().filter(t => dist(u, t) >= 2 && dist(u, t) <= 3).map(t => ({ unit: t.id }));
      case "tarantula": return foes().filter(t => dist(u, t) <= 3 && !t.held).map(t => ({ unit: t.id }));
      case "pelikan": {
        if (u.moved || rooted(S, u)) return []; const out = [], tiles = reach(S, { type: "kartal", x: u.x, y: u.y }, 3);
        for (const t of S.units) if (t.hp > 0 && t !== u && t.owner === u.owner && dist(u, t) === 1 && !rooted(S, t) && MX.E.pelikan[t.type]) for (const q of tiles) if (dist(q, t) > 1) out.push({ unit: t.id, x: q.x, y: q.y });
        return out;
      }
      case "suaygiri": case "bizon": case "at": return foes().filter(t => dist(u, t) === 1).map(t => ({ unit: t.id }));
      case "leopar": return rooted(S, u) ? [] : foes().filter(t => {
        const l = line(u, t); if (!l || l.d < 2 || l.d > 3 || rooted(S, t)) return false;
        for (let i = 1; i < l.d; i++) if (at(S, u.x + l.sx * i, u.y + l.sy * i) || terrain(S, u.x + l.sx * i, u.y + l.sy * i) === "k") return false;
        return true;
      }).map(t => ({ unit: t.id }));
      case "puma": return rooted(S, u) || u.moved ? [] : foes().filter(t => dist(u, t) >= 2 && dist(u, t) <= 3 && landing(S, u, t)).map(t => ({ unit: t.id }));
      case "ciyan": case "timsah": return holding(S, u) ? [] : foes().filter(t => dist(u, t) === 1 && !t.held).map(t => ({ unit: t.id }));
      case "akrep": return foes().filter(t => dist(u, t) === 1).map(t => ({ unit: t.id }));
      case "cita": return u.moved || rooted(S, u) ? [] : reach(S, u, 5);
      case "tilki": return u.moved || rooted(S, u) ? [] :
        S.units.filter(t => t.hp > 0 && t.owner === u.owner && t !== u && !rooted(S, t)).map(t => ({ unit: t.id }));
    }
    return [];
  }

  function hit(S, u, t, k, pierce, mul) {
    if (MX.Z[u.type]) mul = MX.BS[u.type][t.type];
    let d = ANIMALS[u.type].atk * k * (mul || MX.M[u.type][t.type]);
    if (u.weak) d *= 1 - 0.35 * (u.weakK || 1);
    if (u.rage) d *= 1.25;
    if (t.type === "mors" && abilityOn(t)) d *= 0.8;
    if (abilityOn(u)) {
      if (u.type === "kaplan" && t.hp === t.max) d *= 1.3;
      if (u.type === "keci" && u.moved) d *= 1.2;
      if (u.type === "akbaba") d *= 1 + Math.min(0.5, 0.07 * S.units.filter(v => v.hp <= 0).length);
      if (u.type === "ari") d *= 1 + 0.2 * S.units.filter(v => v.hp > 0 && v !== u && v.owner === u.owner && ANIMALS[v.type].cls === "zehirli" && dist(u, v) === 1).length;
      if (u.type === "ayi") d *= 1 + 0.6 * (1 - u.hp / u.max);
      if (u.type === "kurt") d *= 1 + 0.15 * S.units.filter(v => v.hp > 0 && v !== u && v.owner === u.owner && dist(v, t) === 1).length;
    }
    if (!pierce) {
      if (t.defend) d *= 1 - MX.G[u.type][t.type];
      if (terrain(S, t.x, t.y) === "c" && !(u.type === "vasak" && abilityOn(u))) d *= 0.8;
    }
    return Math.max(1, Math.round(d));
  }
  // Ekranda gösterilen hasar ile uygulanan hasar aynı işlevden gelir
  const misses = (t, u) => t.dodge && abilityOn(t) && (!u || MX.E.zebra[u.type]);
  const immune = t => t.type === "porsuk" && abilityOn(t);
  // at: hedefin yanında, ata da bitişik ikinci rakip (canı en az olan)
  const second = (S, u, t) => S.units.filter(v => v !== t && dist(u, v) === 1 && dist(t, v) === 1 && visible(S, u, v)).sort((a, b) => a.hp - b.hp || a.id - b.id)[0];
  // bizon: hedefin itileceği kare (kapalıysa null)
  const behind = (S, u, t) => { const l = line(u, t), x = t.x + l.sx, y = t.y + l.sy; return inside(x, y) && !at(S, x, y) && terrain(S, x, y) !== "k" && !rooted(S, t) ? { x, y } : null; };
  const eff = (T, t) => MX.E[T] ? MX.E[T][t.type] : 1;   // etki gücü: 1 tam, .5 yarım, 0 yok
  function damage(S, u, t, mode) {
    if (misses(t, u)) return 0;
    if (mode === "ability") {
      const T = acts(S, u), q = u.type === T ? MX.Q[T] && MX.Q[T][t.type] : 0;
      if (T === "fil") return hit(S, u, t, 0.85, false, q);
      if (T === "gergedan") return hit(S, u, t, 1.4, false, q);
      if (T === "kartal") return hit(S, u, t, 1 + 0.15 * dist(u, t), false, q);
      if (T === "at") return hit(S, u, t, 1, false, q);
      if (T === "geyik") return hit(S, u, t, 0.9, false, q);
      if (T === "bizon") return hit(S, u, t, behind(S, u, t) || !eff(T, t) ? 1 : 1.4, false, q);
      if (T === "leopar") return hit(S, u, t, 0.8, false, q);
      if (T === "puma") return hit(S, u, t, 1.25, false, q);
      if (T === "timsah") return hit(S, u, t, 0.7, false, q);
      if (T === "akrep") return hit(S, u, t, 1.3, false, q);
      if (T === "suaygiri") return hit(S, u, t, 1.05 + 0.95 * (1 - t.hp / t.max), false, q);
      if (T === "sahin") return hit(S, u, t, 1, false, q);
      if (T === "tarantula") return hit(S, u, t, 0.7, false, q);
      if (T === "ciyan") return hit(S, u, t, 0.8, false, q);
      if (T === "albatros") return hit(S, u, t, 0.55, false, q);
      return 0;
    }
    if (u.type === "kanguru" && abilityOn(u)) return hit(S, u, t, 0.55) + hit(S, u, t, 0.55, !!eff("kanguru", t));
    if (u.type === "mamba" && abilityOn(u)) return hit(S, u, t, 0.55) * 2;
    if (u.type === "jaguar" && abilityOn(u)) return hit(S, u, t, 1, !!eff("jaguar", t));
    return hit(S, u, t, 1);
  }

  // vuruştan sonraki turlarda gelecek zehir ya da kanama toplamı (ekran için)
  function after(S, u, t) {
    if (misses(t, u) || immune(t) && u.type !== "yarasa") return 0;
    if (u.type === "yarasa") return abilityOn(u) && MX.E.yarasa[t.type] ? 30 : 0;
    if (!MX.Z[u.type]) return 0;
    const z = MX.zehir(u.type, t.type, (abilityOn(u) ? 1 : 0.6) * (t.defend ? 1 - MX.G[u.type][t.type] : 1));
    return z.n * z.d + z.g * z.n * (z.n - 1) / 2;
  }
  function hurt(S, t, d, ev, why, from) {
    d = Math.min(d, t.hp); t.hp -= d; S.quiet = 0;
    ev.push({ t: "hurt", id: t.id, d, hp: t.hp, why, from });
    if (t.hp <= 0) {
      ev.push({ t: "die", id: t.id });
      t.held = t.poison = t.bleed = null;
      for (const v of S.units) if (v.held && v.held.by === t.id) v.held = null;
      for (const v of S.units) if (v.type === "sirtlan" && v.hp > 0 && v.owner !== t.owner && v.hp < v.max && abilityOn(v)) {
        const h = Math.min(v.max - v.hp, Math.round(20 * MX.E.sirtlan[t.type])); v.hp += h; ev.push({ t: "heal", id: v.id, d: h, hp: v.hp, feast: 1 });
      }
    }
    return d;
  }
  function poison(t, n, d, ev, g) {
    if (t.hp <= 0 || immune(t)) return;
    const p = t.poison;
    t.poison = { n: Math.max(n, p ? p.n : 0), d: Math.max(d, p ? p.d : 0), g: Math.max(g || 0, p && p.g || 0) };
    ev.push({ t: "status", id: t.id, text: "Zehirlendi" });
  }
  // ceylan: vurduktan sonra rakiplere en uzak komşu kareye
  function retreat(S, u, ev) {
    if (u.type !== "ceylan" || u.hp <= 0 || !abilityOn(u) || rooted(S, u)) return;
    const foes = S.units.filter(v => v.hp > 0 && v.owner !== u.owner), far = p => Math.min(9, ...foes.map(v => dist(p, v))) * 100 + foes.reduce((q, v) => q + dist(p, v), 0);
    let best = null, bv = far(u); for (const p of reach(S, u, 1)) { const v = far(p); if (v > bv) { bv = v; best = p; } }
    if (best && foes.length) { ev.push({ t: "move", id: u.id, x: best.x, y: best.y, hop: 1 }); u.x = best.x; u.y = best.y; }
  }
  function strike(S, u, t, d, ev) {
    if (misses(t, u)) { t.dodge = false; ev.push({ t: "miss", id: t.id, from: u.id }); return 0; }
    const done = hurt(S, t, d, ev, "hit", u.id);
    if (abilityOn(u) && u.type === "yarasa" && MX.E.yarasa[t.type]) {
      if (t.hp > 0) t.bleed = { by: u.id, n: 3, d: 10 };
    }
    if (ANIMALS[u.type].cls === "zehirli") {
      const on = abilityOn(u), q = u.type, z = MX.zehir(q, t.type, (on ? 1 : 0.6) * (t.defend ? 1 - MX.G[q][t.type] : 1));
      poison(t, z.n, z.d, ev, z.g);
      if (on && q === "engerek" && t.hp > 0 && !immune(t) && eff(q, t)) { t.slow = 1; ev.push({ t: "status", id: t.id, text: "Yavaşladı" }); }
    }
    if (t.type === "manda" && t.defend && abilityOn(t) && t.hp > 0 && u.hp > 0 && dist(u, t) === 1) hurt(S, u, Math.round(ANIMALS.manda.atk * 0.55 * MX.M.manda[u.type]), ev, "horn", t.id);
    return done;
  }

  function finish(S, ev) {
    if (S.winner !== null) return true;
    const alive = o => S.units.some(u => u.owner === o && u.hp > 0);
    if (!alive(0) || !alive(1)) { S.winner = alive(0) ? 0 : 1; S.reason = "Rakibin tüm hayvanları yenildi."; }
    if (S.winner !== null) ev.push({ t: "end", winner: S.winner });
    return S.winner !== null;
  }
  const lifeShare = (S, o) => {
    const us = S.units.filter(u => u.owner === o);
    return us.reduce((s, u) => s + u.hp, 0) / us.reduce((s, u) => s + u.max, 0);
  };

  function endTurn(S, ev) {
    for (const u of S.units) if (u.owner === S.turn) {
      u.moved = u.acted = u.used = false;
      if (u.weak) u.weak--; if (u.slow) u.slow--; if (u.rage) u.rage--; if (u.lock) u.lock--;
      if (u.held && --(u.held = { ...u.held }).n <= 0) u.held = null;
    }
    S.turn = 1 - S.turn; S.slots = 2; S.quiet = (S.quiet || 0) + 1;   // darbesiz geçen tur sayısı
    if (S.turn === S.first) {
      S.round++;
      if (S.round > MAX_ROUND) {
        S.round = MAX_ROUND;
        const a = lifeShare(S, 0), b = lifeShare(S, 1);
        S.winner = Math.abs(a - b) < 1e-9 ? -1 : a > b ? 0 : 1;
        S.reason = "30 tur doldu, toplam can yüzdesine bakıldı.";
        ev.push({ t: "end", winner: S.winner }); return;
      }
    }
    ev.push({ t: "turn", owner: S.turn, round: S.round });
    for (const u of S.units) if (u.owner === S.turn && u.hp > 0) {
      u.defend = u.hide = u.warned = false; if (u.cd) u.cd--;
      if (u.held && u.held.d) hurt(S, u, u.held.d, ev, "held");
      if (u.hp > 0 && u.type === "deve" && u.hp < u.max && abilityOn(u)) { const h = Math.min(6, u.max - u.hp); u.hp += h; ev.push({ t: "heal", id: u.id, d: h, hp: u.hp }); }
      if (u.hp > 0 && u.bleed) {
        const b = u.bleed, v = S.units[b.by]; u.bleed = b.n > 1 ? { ...b, n: b.n - 1 } : null; hurt(S, u, b.d, ev, "bleed");
        if (v.hp > 0 && v.hp < v.max) { const h = Math.min(v.max - v.hp, b.d); v.hp += h; ev.push({ t: "heal", id: v.id, d: h, hp: v.hp }); }
      }
      if (u.hp > 0 && u.poison) {
        const p = u.poison; u.poison = p.n > 1 ? { n: p.n - 1, d: p.d + (p.g || 0), g: p.g } : null;
        hurt(S, u, p.d, ev, "poison");
      }
    }
    finish(S, ev);
  }

  /* Hamleler: {k:"move",id,x,y} {k:"attack",id,to} {k:"ability",id,to?|x?,y?} {k:"defend",id} {k:"end"}
     Geçersiz hamlede null döner ve durum değişmez (online modda sunucu da bunu kullanacak). */
  function apply(S, a) {
    if (S.winner !== null) return null;
    const ev = [];
    if (a.k === "end") { endTurn(S, ev); return ev; }
    const u = get(S, a.id);
    if (!canUse(S, u)) return null;
    const from = { x: u.x, y: u.y };
    if (a.k === "move") {
      if (!moves(S, u).some(p => p.x === a.x && p.y === a.y)) return null;
      ev.push({ t: "move", id: u.id, x: a.x, y: a.y }); u.x = a.x; u.y = a.y; u.moved = true;
    } else if (a.k === "attack") {
      const t = get(S, a.to); if (!t || !attackTargets(S, u).includes(t)) return null;
      const d = damage(S, u, t, "attack"); ev.push({ t: "attack", id: u.id, to: t.id }); u.acted = true;
      strike(S, u, t, d, ev); retreat(S, u, ev);
    } else if (a.k === "defend") {
      u.defend = true; u.acted = true; ev.push({ t: "defend", id: u.id });
    } else if (a.k === "ability") {
      const op = abilityOptions(S, u).find(o => o.unit !== undefined ? o.unit === a.to && (o.x === undefined || o.x === a.x && o.y === a.y) : o.x !== undefined ? o.x === a.x && o.y === a.y : true);
      if (!op) return null;
      const t = op.unit !== undefined ? get(S, op.unit) : null, kind = kindOf(S, u), T = acts(S, u);
      ev.push({ t: "ability", id: u.id, to: t ? t.id : null, ab: T, name: u.type === "maymun" ? "Taklit: " + ANIMALS[T].ability : ANIMALS[T].ability });
      if (u.type !== "maymun") S.last = u.type;
      u.cd = ANIMALS[u.type].cd + 1;
      if (kind === "tile" || kind === "ally" || kind === "carry") u.moved = true; else if (kind !== "free") u.acted = true;
      switch (T) {
        case "goril":
          for (const v of S.units) if (v.hp > 0 && v.owner === u.owner && v !== u && dist(u, v) === 1) { v.rage = 2; ev.push({ t: "status", id: v.id, text: "Güçlendi" }); }
          break;
        case "suaygiri": case "sahin": strike(S, u, t, damage(S, u, t, "ability"), ev); break;
        case "tarantula": case "ciyan": {
          const d = damage(S, u, t, "ability"), ok = strike(S, u, t, d, ev), web = T === "tarantula";
          if (ok && t.hp > 0 && !immune(t)) { const f = eff(T, t); if (web && f < 1) { if (f) { t.slow = 1; ev.push({ t: "status", id: t.id, text: "Yavaşladı" }); } } else { t.held = { by: web ? -1 : u.id, n: web || f < 1 ? 1 : 2, d: 0 }; ev.push({ t: "status", id: t.id, text: web ? "Ağa takıldı" : "Kilitlendi" }); } if (T === "ciyan" && u.type !== T) poison(t, 2, 10, ev); }
          break;
        }
        case "albatros": {
          const list = S.units.filter(v => dist(u, v) === 1 && visible(S, u, v)).map(v => [v, damage(S, u, v, "ability")]);
          for (const [v, d] of list) {
            const ok = strike(S, u, v, d, ev); if (!ok || v.hp <= 0) continue; const l = line(u, v); let p = null;
            for (let i = 0; i < 2 * eff(T, v); i++) { const q = behind(S, u, v); if (!q) break; v.x = q.x; v.y = q.y; p = q; }
            if (p) ev.push({ t: "pull", id: v.id, x: p.x, y: p.y, push: 1 });
          }
          break;
        }
        case "pelikan": ev.push({ t: "carry", id: u.id, to: t.id, x: a.x, y: a.y }); t.x = a.x; t.y = a.y; break;
        case "fil": {
          const list = S.units.filter(v => dist(u, v) === 1 && visible(S, u, v)).map(v => [v, damage(S, u, v, "ability")]);
          for (const [v, d] of list) strike(S, u, v, d, ev);
          break;
        }
        case "aslan":
          for (const v of S.units) if (v.hp > 0 && v.owner !== u.owner && !v.hide && !immune(v) && dist(u, v) <= 2) { v.weak = 1; v.weakK = eff(T, v); ev.push({ t: "status", id: v.id, text: "Zayıfladı" }); }
          break;
        case "bozayi": {
          const h = Math.min(u.max - u.hp, Math.round(u.max * 0.25)); u.hp += h; u.poison = null;
          ev.push({ t: "heal", id: u.id, d: h, hp: u.hp }); break;
        }
        case "baykus": u.hide = true; ev.push({ t: "status", id: u.id, text: "Gizlendi" }); u.used = true; break;
        case "gergedan": case "kartal": {
          const d = damage(S, u, t, "ability"), l = line(u, t);
          u.x = t.x - l.sx; u.y = t.y - l.sy; ev.push({ t: "dash", id: u.id, x: u.x, y: u.y });
          strike(S, u, t, d, ev); break;
        }
        case "tavsan": u.acted = true; u.hide = true; ev.push({ t: "move", id: u.id, x: a.x, y: a.y, under: 1 }); u.x = a.x; u.y = a.y; ev.push({ t: "status", id: u.id, text: "Gizlendi" }); break;
        case "geyik": {
          const d = damage(S, u, t, "ability"), ok = strike(S, u, t, d, ev);
          if (ok && t.hp > 0 && !immune(t)) { if (eff(T, t)) t.held = { by: u.id, n: 1, d: 0 }; else break; ev.push({ t: "status", id: t.id, text: "Kilitlendi" }); }
          break;
        }
        case "bizon": {
          const d = damage(S, u, t, "ability"), p = behind(S, u, t), ok = strike(S, u, t, d, ev);
          if (ok && t.hp > 0 && p && eff(T, t)) { t.x = p.x; t.y = p.y; ev.push({ t: "pull", id: t.id, x: p.x, y: p.y, push: 1 }); }
          break;
        }
        case "at": {
          const w = second(S, u, t), d = damage(S, u, t, "ability"), e = w && damage(S, u, w, "ability"); strike(S, u, t, d, ev); if (w) strike(S, u, w, e, ev); break;
        }
        case "puma": {
          const d = damage(S, u, t, "ability"), p = landing(S, u, t); u.x = p.x; u.y = p.y; ev.push({ t: "dash", id: u.id, x: p.x, y: p.y });
          strike(S, u, t, d, ev); break;
        }
        case "leopar": {
          const d = damage(S, u, t, "ability"), l = line(u, t), ok = strike(S, u, t, d, ev);
          if (ok && t.hp > 0 && eff(T, t)) { t.x = u.x + l.sx; t.y = u.y + l.sy; ev.push({ t: "pull", id: t.id, x: t.x, y: t.y }); }
          break;
        }
        case "timsah": {
          const d = damage(S, u, t, "ability"), ok = strike(S, u, t, d, ev);
          if (ok && t.hp > 0 && !immune(t)) { t.held = { by: u.id, n: eff(T, t) < 1 ? 1 : 2, d: Math.round(ANIMALS.timsah.atk * 0.4 * MX.Q.timsah[t.type]) }; ev.push({ t: "status", id: t.id, text: "Kilitlendi" }); }
          break;
        }
        case "akrep": {
          const d = damage(S, u, t, "ability"), ok = strike(S, u, t, d, ev);
          if (ok && t.hp > 0 && !immune(t) && eff(T, t)) { t.lock = 1; ev.push({ t: "status", id: t.id, text: "Yeteneği kilitli" }); }
          break;
        }
        case "cita": ev.push({ t: "move", id: u.id, x: a.x, y: a.y }); u.x = a.x; u.y = a.y; break;
        case "tilki": {
          const p = { x: u.x, y: u.y }; u.x = t.x; u.y = t.y; t.x = p.x; t.y = p.y;
          ev.push({ t: "swap", id: u.id, to: t.id, x: u.x, y: u.y, tx: t.x, ty: t.y }); break;
        }
      }
    } else return null;
    if ((u.x !== from.x || u.y !== from.y) && u.hp > 0) for (const r of S.units) // çıngıraklı yılan: yanına ilk gelene önce o vurur
      if (r.type === "cingirak" && r.hp > 0 && u.hp > 0 && r.owner !== u.owner && !r.warned && abilityOn(r) && dist(r, u) === 1 && dist(r, from) > 1 && visible(S, r, u)) { r.warned = true; ev.push({ t: "attack", id: r.id, to: u.id, warn: 1 }); strike(S, r, u, misses(u, r) ? 0 : hit(S, r, u, 0.6), ev); }
    if (u.hp <= 0) u.acted = true;
    if (finish(S, ev)) return ev;
    const used = touched(S), can = S.units.filter(v => v.owner === S.turn && v.hp > 0).length;
    if (used.length >= Math.min(S.slots, can) && used.every(v => v.acted)) endTurn(S, ev);
    return ev;
  }

  const cost = team => team.reduce((s, k) => s + ANIMALS[k].puan, 0);
  function validTeam(team) {
    if (!Array.isArray(team) || team.length !== TEAM || new Set(team).size !== TEAM) return false;
    const c = {}; for (const t of team) { if (!ANIMALS[t]) return false; const k = ANIMALS[t].cls; if ((c[k] = (c[k] || 0) + 1) > CLASS_CAP) return false; }
    return cost(team) <= BUDGET;
  }
  function randomTeam(rnd) { // puan sınırını dolduran rastgele takım
    for (;;) { const t = rt(rnd), c = cost(t); if (c >= BUDGET - 1 && validTeam(t)) return t; }
  }
  function rt(rnd) {
    const ids = Object.keys(ANIMALS);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    return ids.slice(0, TEAM);
  }

  root.Naak = { N, MAX_ROUND, TEAM, CLASS_CAP, CLASSES, ANIMALS, makeMap, defaultSpots, create, clone, touched, canUse, rooted,
    moves, kindOf, attackTargets, abilityOptions, damage, after, cost, BUDGET, apply, validTeam, randomTeam, dist, terrain, at, lifeShare, reach, inside };
  if (typeof module !== "undefined") module.exports = root.Naak;
})(typeof globalThis !== "undefined" ? globalThis : window);

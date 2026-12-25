/* Naak bilgisayar rakibi. Oyuncunun gördüğünden fazlasını bilmez, aynı kurallarla oynar. */
(function (root) {
  const K = root.Naak || require("./engine.js"), { ANIMALS } = K;

  const rush = [false, false];
  // Bir tarafın gözünden durum puanı
  function score(S, me, careful) {
    if (S.winner !== null) return S.winner === me ? 1e5 : S.winner === -1 ? 0 : -1e5;
    const bold = rush[me]; if (bold) careful = 0;   // uzun süre kimse vurmadıysa beklemeyi bırakır
    let s = 0;
    const live = S.units.filter(u => u.hp > 0);
    for (const u of live) {
      const pend = (u.poison ? u.poison.n * u.poison.d + (u.poison.g || 0) * u.poison.n * (u.poison.n - 1) / 2 : 0) + (u.held ? u.held.n * u.held.d : 0) + (u.bleed ? u.bleed.n * u.bleed.d : 0);
      let v = 45 + Math.max(4, u.hp - pend * 0.8) * 0.9;
      if (u.weak) v -= 8; if (u.lock) v -= 5; if (u.held) v -= 5; if (u.hide) v += 7; if (u.defend && !bold) v += 3; if (u.dodge) v += 14; if (u.slow) v -= 4; if (u.rage) v += 6;
      let near = 9;
      for (const e of live) if (e.owner !== u.owner) near = Math.min(near, K.dist(u, e));
      if (u.owner === me) v -= near * (bold ? 9 : 1.6);
      s += u.owner === me ? v : -v;
    }
    if (careful) {   // rakibin sonraki turda verebileceği en büyük iki darbe
      const th = [];
      for (const e of live) if (e.owner !== me) {
        let best = 0;
        for (const t of live) if (t.owner === me && !t.hide && K.dist(e, t) <= (K.rooted(S, e) ? 1 : ANIMALS[e.type].move + 1)) {
          const d = K.damage(S, e, t, "attack"); best = Math.max(best, d >= t.hp ? t.hp + 45 : d);
        }
        th.push(best);
      }
      th.sort((a, b) => b - a); s -= careful * ((th[0] || 0) + (th[1] || 0));
    }
    return s;
  }

  // Tek hayvanın yapabileceği tüm (hareket + eylem) dizileri
  function plans(S, me, careful) {
    const out = [];
    const add = (T, acts) => out.push({ acts, S: T, v: score(T, me, careful) });
    const act = (B, id, pre) => {
      if (B.turn !== me || B.winner !== null) return;
      const u = B.units[id];
      const run = a => { const T = K.clone(B); if (K.apply(T, a)) add(T, [...pre, a]); };
      for (const t of K.attackTargets(B, u)) run({ k: "attack", id, to: t.id });
      const kind = K.kindOf(B, u);
      if (kind === "self" || kind === "target") for (const o of K.abilityOptions(B, u)) run({ k: "ability", id, to: o.unit });
      if (!u.acted) run({ k: "defend", id });
    };
    for (const u of S.units) {
      if (!K.canUse(S, u)) continue;
      act(S, u.id, []);
      const kind = K.kindOf(S, u);
      const pres = K.moves(S, u).map(p => ({ k: "move", id: u.id, x: p.x, y: p.y }));
      if (kind === "tile") for (const o of K.abilityOptions(S, u)) pres.push({ k: "ability", id: u.id, x: o.x, y: o.y });
      if (kind === "ally") for (const o of K.abilityOptions(S, u)) pres.push({ k: "ability", id: u.id, to: o.unit });
      if (kind === "carry") { // dostunu yalnız rakibe yakın karelere bırakmayı dener
        const foes = S.units.filter(e => e.hp > 0 && e.owner !== me), c = K.abilityOptions(S, u).filter(o => foes.some(e => K.dist(e, o) === 1));
        for (const o of c.slice(0, 10)) pres.push({ k: "ability", id: u.id, to: o.unit, x: o.x, y: o.y });
      }
      for (const a of pres) {
        const B = K.clone(S); if (!K.apply(B, a)) continue;
        if (B.turn !== me || B.winner !== null || B.units[u.id].acted) { add(B, [a]); continue; }
        act(B, u.id, [a]);
        if (kind === "free") {
          const f = { k: "ability", id: u.id }, C = K.clone(B);
          if (K.apply(C, f)) act(C, u.id, [a, f]);
        }
      }
      if (kind === "free") { const f = { k: "ability", id: u.id }, C = K.clone(S); if (K.apply(C, f)) act(C, u.id, [f]); }
    }
    return out.sort((a, b) => b.v - a.v);
  }

  function greedyTurn(S, me) {
    let T = S;
    for (let i = 0; i < 2 && T.turn === me && T.winner === null; i++) { const p = plans(T, me, 0)[0]; if (!p) break; T = p.S; }
    return T;
  }

  // Bu tur için hamle listesi döndürür
  function think(S, level, rnd) {
    const me = S.turn; rush[me] = (S.quiet || 0) >= 4; rush[1 - me] = false;
    const one = (T, careful, loose) => {
      const p = plans(T, me, careful); if (!p.length) return null;
      return loose ? p[Math.floor(rnd() * rnd() * Math.min(p.length, Math.ceil(p.length * loose)))] : p[0];
    };
    if (level !== "zor") {
      const easy = level === "kolay", acts = []; let T = S;
      while (T.turn === me && T.winner === null && K.touched(T).length < T.slots) {
        const p = one(T, easy ? 0 : 0.35, easy ? 0.45 : 0); if (!p) break; acts.push(...p.acts); T = p.S;
      }
      if (T.turn === me && T.winner === null) acts.push({ k: "end" });
      return acts;
    }
    let cand = [];
    for (const p of plans(S, me, 0.5).slice(0, 12)) {
      if (p.S.turn !== me || p.S.winner !== null) { cand.push(p); continue; }
      for (const q of plans(p.S, me, 0.5).slice(0, 3)) cand.push({ acts: [...p.acts, ...q.acts], S: q.S, v: q.v });
    }
    cand = cand.sort((a, b) => b.v - a.v).slice(0, 10);
    let best = null;
    for (const c of cand) {
      const end = c.S.winner === null && c.S.turn !== me ? greedyTurn(c.S, 1 - me) : c.S;
      const v = score(end, me, 0) + c.v * 0.05;
      if (!best || v > best.v) best = { v, acts: c.acts, S: c.S };
    }
    if (!best) return [{ k: "end" }];
    return best.S.turn === me && best.S.winner === null ? [...best.acts, { k: "end" }] : best.acts;
  }

  root.NaakAI = { think };
  if (typeof module !== "undefined") module.exports = root.NaakAI;
})(typeof globalThis !== "undefined" ? globalThis : window);

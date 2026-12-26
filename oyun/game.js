/* Naak sahne ve arayüz. Kurallar engine.js içinde; burası yalnızca gösterir ve hamle gönderir. */
{
const $ = id => document.getElementById(id), K = Naak, A = K.ANIMALS, C = K.CLASSES, D = NaakDil, Snd = window.NaakSes;
const T = window.THREE, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const COL = ["#2f6fe0", "#d9432a"];
const PIP = { poison: ["#58b32c", "Zehirli"], held: ["#8b5a2b", "Kilitli"], weak: ["#9b59d0", "Zayıf"], lock: ["#f3b43a", "Yeteneği kapalı"], defend: ["#ffffff", "Savunmada"], hide: ["#1c2a24", "Gizli"], dodge: ["#8fd0ff", "İlk saldırı ıskalar"], slow: ["#6f8f3a", "Yavaş"], rage: ["#ff7a3c", "Güçlü"], bleed: ["#c4201b", "Kanıyor"] };
let G = { stage: "home", mode: "ai", level: "orta", teams: [[], []], spots: [null, null], map: null, S: null, who: 0, venue: "harabe" };
let sel = null, carry = null, abil = false, busy = false, undo = null, run = 0, spot = null;
const VKEY = "naak-mekan", VIDS = (NaakWorld.VENUES || []).map(v => v.id), VOPTS = ["rand", ...VIDS];
let vPref = (() => { try { const s = localStorage.getItem(VKEY); return VOPTS.includes(s) ? s : "rand"; } catch (e) { return "rand"; } })();
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- sahne ---------- */
let gl;
try { gl = new T.WebGLRenderer({ canvas: $("cv"), antialias: true, alpha: true }); }
catch (e) { D.applyDom(); $("lead").textContent = D.t("webglErr"); $("menu").hidden = true; throw e; }
gl.outputEncoding = T.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
const lin = c => new T.Color(c).convertSRGBToLinear();
const std = (c, r = .8) => new T.MeshStandardMaterial({ color: lin(c), roughness: r });
const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 120), world = new T.Group(), fx = new T.Group();
const efx = new T.Group(); scene.add(world, fx, efx);
const px = x => x - 3.5, env = NaakWorld.build(scene, gl, COL), drawMap = env.drawMap;

/* ---------- kamera ---------- */
const view = { yaw: .6, pitch: .82, zoom: 1, side: 0, fx: 0, fy: 0, fz: 0, sx: 0, sy: 0, near: 1, top: 70, bot: 190 };
let W = 1, H = 1, base = 14, quality = 2, slowN = 0;
function fit() {
  const b0 = base;
  W = innerWidth; H = innerHeight; gl.setPixelRatio(Math.min(devicePixelRatio || 1, quality)); gl.setSize(W, H, false); cam.aspect = W / H; frame(); if (G.stage === "look" && openLook.on) base = b0;
}
function frame() {
  const home = G.stage === "home" || G.stage === "pick", look = G.stage === "look";
  const side = home && W >= 860 && W > H * 1.1, sx = side ? W * .17 : 0; // geniş ekranda menü solda, tahta sağda
  view.top = side ? 20 : home ? 130 : 62; view.bot = side ? 20 : home ? Math.min(H * .56, $("menu").offsetHeight + 40) : $("panel").offsetHeight + 16;
  if (H < 560 && !side) { view.top = 60; view.bot = Math.min(view.bot, H * .45); }
  cam.fov = look ? 32 : 40;   // oyunda geniş açı: tahta öne doğru genişler
  cam.setViewOffset(W, H, -sx, (view.bot - view.top) / 2, W, H); cam.updateProjectionMatrix();
  const hy = Math.max(.3, 1 - (view.top + view.bot) / H), v = new T.Vector3(); let lo = 7, hi = 60;
  for (let i = 0; i < 18; i++) { // tahtanın dört köşesi görünecek en kısa uzaklık
    const mid = (lo + hi) / 2; place(mid, 0, 0); let ok = true;
    const off = (view.bot - view.top) / H;
    for (const [x, z] of env.corners) for (const y of [-.3, .5]) { v.set(x, y, z).project(cam); if (Math.abs(v.x - 2 * sx / W) > (side ? .74 : .97) || Math.abs(v.y - off) > hy) ok = false; }
    ok ? hi = mid : lo = mid;
  }
  base = hi; scene.fog.near = look ? 14 : base * 1.45; scene.fog.far = look ? 42 : base * 3.1;
}
function place(d, x, z) {
  const y = view.yaw + view.side, p = view.pitch;
  cam.position.set(x + Math.sin(y) * Math.cos(p) * d, view.fy + Math.sin(p) * d, z + Math.cos(y) * Math.cos(p) * d); cam.lookAt(x, view.fy, z); cam.updateMatrixWorld();
}
function aim() { const wide = innerWidth > innerHeight; view.yaw = 0; view.pitch = wide ? .84 : .98; view.zoom = 1; }

/* ---------- hayvanlar ---------- */
let V = [];
const discGeo = new T.CylinderGeometry(.4, .43, .07, 28), ringGeo = new T.TorusGeometry(.43, .022, 10, 48).rotateX(Math.PI / 2), padGeo = new T.CircleGeometry(.43, 48).rotateX(-Math.PI / 2), padMat = COL.map(c => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: .5, depthWrite: false, toneMapped: false })), blobGeo = new T.PlaneGeometry(.8, 1.15).rotateX(-Math.PI / 2);
function addUnit(u, i) {
  const real = NaakFigures.isReal(u.type) ? NaakFigures.makeReal(u.type) : null, g = new T.Group(), fig = real ? real.o : NaakFigures.make(u.type), rot = u.owner ? 0 : Math.PI;
  const mat = NaakComic.mat({ color: lin(COL[u.owner]) }, .4);
  if (real) { const ring = new T.Mesh(ringGeo, mat), b = new T.Mesh(blobGeo, env.blob), pad = new T.Mesh(padGeo, padMat[u.owner]); pad.position.y = .004; g.add(pad); ring.position.y = .012; ring.scale.y = .5; b.position.y = .006; b.renderOrder = 1; fig.add(b); g.add(ring); }
  else { const disc = new T.Mesh(discGeo, mat); disc.position.y = .035; disc.receiveShadow = disc.castShadow = true; fig.position.y = .07; g.add(disc); }
  fig.rotation.y = rot; g.add(fig); g.position.set(px(u.x), 0, px(u.y)); world.add(g);
  const el = document.createElement("div"); el.className = "lab"; el.style.setProperty("--who", COL[u.owner]); el.innerHTML = '<div class="hp"><i></i></div><div class="pips"></div>'; $("labs").append(el);
  V[i] = { g, fig, real, hit: real ? real.hit : fig, el, bar: el.querySelector("i"), pips: el.querySelector(".pips"), rot, ph: i * 1.7, dead: u.hp <= 0, hp: u.hp, big: A[u.type].cls === "dev" };
  g.visible = !V[i].dead;
}
function buildUnits(list) { for (const v of V) if (v) { v.el.remove(); if (v.real) v.fig.traverse(o => o.skeleton && o.skeleton.dispose()); } world.clear(); V = []; list.forEach(addUnit); syncLabels(); }
function syncLabels() {
  const S = G.S; V.forEach((v, i) => {
    const u = S && S.units[i]; if (!u) { v.bar.style.width = "100%"; return; }
    v.bar.style.width = 100 * v.hp / u.max + "%";
    v.pips.innerHTML = Object.keys(PIP).filter(k => u[k]).map(k => `<i style="background:${PIP[k][0]}"></i>`).join("");
    v.ghost = u.hide; if (v.real) v.real.base(u.defend ? "Guard" : "Idle");
  });
}

/* ---------- işaretler ---------- */
const markGeo = { dot: new T.CylinderGeometry(.17, .17, .02, 24), ring: new T.RingGeometry(.4, .48, 36).rotateX(-Math.PI / 2), sq: new T.PlaneGeometry(.94, .94).rotateX(-Math.PI / 2), fr: new T.RingGeometry(.585, .66, 4).rotateZ(Math.PI / 4).rotateX(-Math.PI / 2) };
const mm = (c, o) => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: o, depthWrite: false });
const MARK = { move: mm("#ffc21f", 1), hit: mm("#e0261a", .6), sel: mm("#35ff48", .22), selE: mm("#35ff48", 1), free: mm("#ffffff", .85), foe: mm("#e0261a", .75), zone: mm("#ffd040", .34), edge: mm("#ffc21f", .95) };
function mark(kind, x, y) {
  const add = (g, m, h) => { const o = new T.Mesh(markGeo[g], m); o.position.set(px(x), h, px(y)); fx.add(o); };
  if (kind === "move") { add("sq", MARK.zone, .008); add("fr", MARK.edge, .01); add("dot", MARK.move, .02); } else if (kind === "foe") add("dot", MARK.foe, .02);
  else if (kind === "free") add("ring", MARK.free, .02); else { add("sq", MARK[kind], .012); if (kind === "sel") add("fr", MARK.selE, .016); }
}
const mine = () => G.stage === "play" && G.S.winner === null && !busy && (G.mode === "local" || G.S.turn === 0);
const why = [];   // seçili hayvanın hedefleri: [hedef, hasar, sonraki zehir]
const stat = k => { const z = NaakM.Z[k]; return z ? D.t("biteStat", A[k].atk, z.n, z.d) : D.t("atkStat", A[k].atk); };
function reason(u, [t, d, z]) { // en belirleyici neden
  const w = NaakM.why(u.type, t.type).sort((a, b) => Math.abs(Math.log(b[1])) - Math.abs(Math.log(a[1])))[0];
  return `<strong>${D.animal(t.type).name}:</strong> ${D.t("dmg", d)}${z ? ` + ${z} ${D.t(u.type === "yarasa" ? "bleedWord" : "poisonWord")}` : ""}${w ? ". " + D.why(w[0]) : ""}${t.defend ? D.t("defendingNote") : ""}`;
}
function refresh() {
  why.length = 0;
  fx.clear(); document.querySelectorAll(".pre").forEach(e => e.remove());
  if (G.stage === "place") { for (let x = 0; x < 8; x++) for (const y of G.who ? [0, 1] : [6, 7]) mark(spot && spot.x === x && spot.y === y ? "sel" : "zone", x, y); return panel(); }
  if (G.stage !== "play") return;
  const S = G.S, u = sel !== null && S.units[sel];
  const pre = (t, d) => { const z = K.after(S, u, t); why.push([t, d, z]); const e = document.createElement("span"); e.className = d >= t.hp ? "pre k" : "pre"; e.textContent = d >= t.hp ? D.t("kills") : "−" + d; if (z && d < t.hp) { const q = document.createElement("i"); q.textContent = "+" + z; e.append(q); } V[t.id].el.append(e); mark("hit", t.x, t.y); };
  if (mine()) for (const v of S.units) if (v.hp > 0 && K.canUse(S, v)) mark("free", v.x, v.y);
  if (u && u.hp > 0) {
    mark("sel", u.x, u.y);
    if (u.owner === S.turn && mine()) {
      if (abil) for (const o of K.abilityOptions(S, u)) {
        if (o.unit !== undefined && o.x !== undefined && carry === null) { const t = S.units[o.unit]; if (!t.z0) { t.z0 = 1; mark("zone", t.x, t.y); } continue; }
        if (o.x !== undefined && o.unit !== undefined && o.unit !== carry) continue;
        if (o.x !== undefined) mark("move", o.x, o.y); else if (o.unit !== undefined) { const t = S.units[o.unit]; t.owner === u.owner ? mark("zone", t.x, t.y) : pre(t, K.damage(S, u, t, "ability")); }
      }
      if (abil) for (const t of S.units) delete t.z0; else { for (const p of K.moves(S, u)) mark("move", p.x, p.y); for (const t of K.attackTargets(S, u)) pre(t, K.damage(S, u, t, "attack")); }
    } else if (u.owner !== S.turn && !K.rooted(S, u)) for (const p of K.reach(S, u, A[u.type].move)) mark("foe", p.x, p.y);
  }
  panel();
}

/* ---------- alt panel ---------- */
const name = o => G.mode === "ai" ? (o ? D.t("aiName") : D.t("youName")) : (o ? D.t("redName") : D.t("blueName"));
function btn(text, f, cls, off) { const b = document.createElement("button"); b.textContent = text; b.className = cls || ""; b.disabled = !!off; b.onclick = f; return b; }
let abTipTimer = 0;
function showAbTip(det, autoMs) {
  const el = $("abtip"); if (!el || !det) return;
  clearTimeout(abTipTimer);
  el.innerHTML = `<div class="abt"><strong>${det.title}</strong>${det.note ? `<span>${det.note}</span>` : ""}</div><p>${det.desc}</p>`;
  el.hidden = false;
  if (autoMs) abTipTimer = setTimeout(hideAbTip, autoMs);
}
function hideAbTip() {
  clearTimeout(abTipTimer);
  const el = $("abtip"); if (el) el.hidden = true;
}
function abilityDetails(S, u, own, op) {
  if (!u) return null;
  const a = D.animal(u.type), copy = a.kind === "copy" && S && S.last ? D.animal(S.last) : null;
  const title = copy ? D.t("copyPrefix") + copy.ability : a.ability;
  const desc = copy ? copy.desc : a.desc;
  let note = "";
  if (a.kind === "passive") note = D.t("abilityPassive");
  else if (u.lock) note = D.t("abilityLocked");
  else if (u.cd > 0) note = D.t("abilityCdWait", u.cd);
  else if (own && op && !op.length) note = D.t("abilityNoTarget");
  else if (own && op && op.length) note = D.t("abilityReady");
  return { title, desc, note };
}
function panel() {
  const I = $("info"), B = $("acts"), w = $("who"); I.className = ""; B.className = ""; B.replaceChildren(); I.style.minHeight = "";
  hideAbTip();
  const say = t => { I.className = "txt"; I.textContent = t; };
  if (G.stage === "place") {
    w.style.setProperty("--who", COL[G.who]); w.innerHTML = `${D.t("placeTitle")}<small>${name(G.who)}</small>`;
    say(spot ? D.t("placePickTarget") : D.t("placePickUnit")); B.className = "two";
    B.append(btn(D.t("reset"), () => { G.spots[G.who] = null; startPlace(G.who); }), btn(D.t("ready"), placed, "go")); return;
  }
  const S = G.S; if (!S) return; const u = sel !== null && S.units[sel], me = mine(), left = Math.max(0, S.slots - K.touched(S).length);
  w.style.setProperty("--who", COL[S.turn]); w.innerHTML = `${G.mode === "ai" && !S.turn ? D.t("yourTurn") : D.t("turnOf", name(S.turn))}<small>${D.t("roundLeft", S.round, K.MAX_ROUND, left)}</small>`;
  const own = u && u.hp > 0 && u.owner === S.turn && me && K.canUse(S, u), a = u && D.animal(u.type), op = own ? K.abilityOptions(S, u) : [];
  const det = u && u.hp > 0 ? abilityDetails(S, u, own, op) : null;
  if (u && u.hp > 0) {
    const st = Object.keys(PIP).filter(k => u[k]).map(k => D.pip(k, PIP[k][1])).join(", ");
    I.style.setProperty("--who", COL[u.owner]);
    I.innerHTML = `<img alt="" src="${thumbs[u.type]}"><div><b>${a.name}</b> <span class="s">${D.cls(a.cls)}, ${D.t("hpInline", u.hp, u.max)}, ${stat(u.type)}</span><p class="ab${abil ? " on" : ""}"><strong>${det.title}:</strong> ${det.desc}</p>${why.length ? `<p class="why">${why.slice(0, 3).map(q => reason(u, q)).join("<br>")}</p>` : ""}${st ? `<p class="z">${st}</p>` : ""}</div>`;
  } else say(!me ? (G.mode === "ai" && S.turn ? D.t("aiPlaying") : "") : left ? D.t("pickWhiteRing") : D.t("actOrEnd"));
  const label = !own ? D.t("ability") : a.kind === "passive" ? D.t("alwaysOn") : u.cd > 0 ? D.t("abilityCd", a.ability, u.cd) : det.title;
  let held = false, holdT = 0;
  const abBtn = btn(label, () => {
    if (held) { held = false; return; }
    hideAbTip();
    if (op[0] && op[0].x === undefined && op[0].unit === undefined) return act({ k: "ability", id: u.id });
    abil = !abil; carry = null;
    if (abil && op[0].unit !== undefined && op[0].x !== undefined) { const us = [...new Set(op.map(o => o.unit))]; if (us.length === 1) carry = us[0]; }
    refresh();
  }, abil ? "on" : "", !op.length);
  const abWrap = document.createElement("span"); abWrap.className = "abwrap"; abWrap.append(abBtn);
  if (det) {
    abWrap.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") showAbTip(det); });
    abWrap.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") hideAbTip(); });
    abWrap.addEventListener("focusin", () => showAbTip(det));
    abWrap.addEventListener("focusout", hideAbTip);
    abWrap.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse") return;
      held = false; clearTimeout(holdT);
      if (abBtn.disabled) { showAbTip(det, 3200); return; }
      holdT = setTimeout(() => { held = true; showAbTip(det); }, 220);
    });
    const endHold = e => {
      if (e.pointerType === "mouse") return;
      clearTimeout(holdT);
      if (held) { hideAbTip(); setTimeout(() => { held = false; }, 60); }
    };
    abWrap.addEventListener("pointerup", endHold);
    abWrap.addEventListener("pointercancel", endHold);
    abWrap.addEventListener("contextmenu", e => e.preventDefault());
  }
  B.append(
    abWrap,
    btn(D.t("defend"), () => act({ k: "defend", id: u.id }), "", !own),
    btn(D.t("undo"), () => { G.S = undo.S; sel = undo.sel; undo = null; abil = false; buildUnits(G.S.units); save(); refresh(); }, "", !undo || !me),
    btn(D.t("endTurn"), () => act({ k: "end" }), "go", !me));
}

/* ---------- animasyon ---------- */
const tweens = new Set(), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
let slow = 1;
const tween = (ms, f) => new Promise(r => { if (document.hidden) { f(1); return r(); } tweens.add({ t: 0, ms: calm ? ms * .4 : ms, f, r }); });
function pop(v, text, color) {
  const e = document.createElement("div"); e.className = "pop"; e.textContent = text; e.style.color = color || "#fff"; $("labs").append(e);
  const p = v.g.position.clone(), up = (v.pops = (v.pops || 0) + 1) - 1; p.y += 1.05; tween(1100, t => { const s = toScreen(p); e.style.transform = `translate(${s.x}px,${s.y - 14 - up * 24 - t * 20}px) translate(-50%,-50%)`; e.style.opacity = t > .7 ? (1 - t) / .3 : 1; if (t >= 1) { e.remove(); v.pops = Math.max(0, v.pops - 1); } });
}
const face = (v, x, z) => { const dx = x - v.g.position.x, dz = z - v.g.position.z; if (dx || dz) v.rot = Math.atan2(dx, dz); };
function go(v, x, y, hop, ms, run) {
  const a = v.g.position.clone(), X = px(x), Z = px(y), d = Math.max(Math.abs(X - a.x), Math.abs(Z - a.z)); face(v, X, Z);
  if (v.real) { const air = v.real.air; run ? v.real.loop("Run", 1) : v.real.loop("Walk", air || 2.4); ms = run ? 240 + d * (air ? 190 : 250) : air ? 320 + d * 400 : 260 + d * 720; if (air) dust(a, 9); if (run && !air) { let l = 0; dust(a, 16); tween(ms, t => { if (!v.real.leap && t - l > .3 / d) { l = t; dust(v.g.position, 5); } }).then(() => { dust(v.g.position, 14); shake(.03); }); } }
  return tween(ms || 170 + d * 110, t => { const e = v.real ? (t < .15 ? t * t / .255 : t > .85 ? 1 - (1 - t) ** 2 / .255 : (t - .075) / .85) : ease(t); v.g.position.set(a.x + (X - a.x) * e, v.real ? (run && v.real.leap ? v.real.leap * Math.sin(Math.PI * t) * Math.min(1.3, d / 2 + .3) : 0) : hop > 0 ? Math.sin(Math.PI * t) * hop : Math.abs(Math.sin(Math.PI * t * d)) * .16, a.z + (Z - a.z) * e); if (t >= 1 && v.real) v.real.stop(); });
}
// genel vuruş: figures.js'teki tarife göre yaklaşır, efektleri sırayla çalar. t yoksa olduğu yerde oynar.
// d kendine toz, D hedefe toz, k/K sarsıntı, c/C pençe, b ısırık, l havaya, v yana, s/S şok, w dalga, p geri çek, r yuvarla, z gaga
function strike(v, t, sp, clip) {
  const a = v.g.position.clone(), b = t ? t.g.position.clone() : a.clone(), X = b.x - a.x, Z = b.z - a.z, far = Math.hypot(X, Z) || 1, ms = v.real.len(clip) * 1000, reach = t ? Math.max(sp.m || .04, far - sp.d) / far : 0, bk = t ? sp.b || 0 : 0, W = sp.w || [0, 0, 0, 1, 1];
  if (t) { face(v, b.x, b.z); if (t.real) face(t, a.x, a.z); }
  const side = Z * (cam.position.x - a.x) - X * (cam.position.z - a.z) < 0 ? -1 : 1, sl = q => { slow = q; setTimeout(() => { if (slow === q) slow = 1; }, 140); };
  const F = { d: () => dust(v.g.position, 10), D: () => t && dust(b, 13), k: () => shake(.05), K: () => { shake(.1); sl(5); }, c: () => t && claw(t, 1, -.6), C: () => t && (claw(t, 1, .9), claw(t, -1, -.9)), b: () => t && bite(t), l: () => t && lift(t), v: () => t && shove(t, side), s: () => shock(b), S: () => shock(v.g.position), w: () => wave(v), H: () => t && knock(t, X / far, Z / far),
    p: () => t && !t.dead && tween(ms * .22, q => { const w = Math.sin(Math.PI * q) * .16; if (!t.held) t.g.position.set(b.x - X / far * w, 0, b.z - Z / far * w); }),
    e: () => t && web(v, t),
    r: () => t && tween(ms * .56, q => { t.fig.rotation.z = Math.PI * 2 * Math.round(sp.turn || 1) * ease(q); t.fig.position.y = Math.sin(Math.PI * q) * .3; if (q >= 1) t.fig.rotation.z = t.fig.position.y = 0; }) };
  v.real.once(clip); let ok, n = 0, done = false, end; v.strk = new Promise(r => end = r); const w = new Promise(r => ok = r);
  tween(ms, k => {
    const [t0, t1, t2, t3, t4] = W, c = q => ease(Math.max(0, Math.min(1, q))), e = !t ? 0 : k < t1 ? -bk * c((k - t0) / (t1 - t0 || 1)) : k < t2 ? -bk + (reach + bk) * c((k - t1) / (t2 - t1)) : k < t3 ? reach : reach * (1 - c((k - t3) / (t4 - t3))), sd = side * (sp.s || 0) / far * (k < t1 ? 0 : k < t2 ? c((k - t1) / (t2 - t1)) : 1 - c((k - t3) / (t4 - t3)));
    if (t) v.g.position.set(a.x + X * e + Z * sd, 0, a.z + Z * e - X * sd);
    if (sp.up) v.lift = v.fig.position.y = sp.up * Math.sin(Math.PI * Math.max(0, Math.min(1, (k - (sp.ua || t1)) / ((sp.ub || t4) - (sp.ua || t1)))));
    while (n < sp.fx.length && k >= sp.fx[n][0]) for (const q of sp.fx[n++][1]) F[q] && F[q]();
    if (!done && k >= sp.hit) { done = true; ok(); }
  }).then(() => { v.g.position.copy(a); if (sp.up) v.lift = v.fig.position.y = 0; ok(); end(); v.strk = null; }); return w;
}
function lunge(v, t) {
  if (v.real && v.real.atk) return strike(v, t, v.real.atk, "Attack");
  const a = v.g.position.clone(), b = t.g.position, dx = (b.x - a.x) * .45, dz = (b.z - a.z) * .45; face(v, b.x, b.z); if (t.real) face(t, a.x, a.z);
  if (v.real) {
    const ms = v.real.len("Attack") * 1000, far = Math.hypot(b.x - a.x, b.z - a.z) || 1, gr = v.real.grab, sm = v.real.stand, dv = v.real.dive, hm = v.real.ham, ts = v.real.toss, cb = v.real.club, reach = (cb ? Math.max(.04, far - .96) : ts ? Math.max(.06, far - .92) : hm ? Math.max(.1, far - .88) : sm ? Math.max(.04, far - .94) : gr ? Math.max(.12, far - .84) : Math.max(.42, far - .5)) / far, X = b.x - a.x, Z = b.z - a.z; v.real.once("Attack");
    let ok; const w = new Promise(r => ok = r); let n = 0;
    const T0 = t.g.position.clone(); let hold = false; const side = Z * (cam.position.x - a.x) - X * (cam.position.z - a.z) < 0 ? -1 : 1;
    const beats = sm ? [[.16, () => dust(a, 10)], [.36, () => shake(.04)], [.55, () => { claw(t, 1, -.9); shake(.13); slow = 6; setTimeout(() => { if (slow === 6) slow = 1; }, 160); knock(t, X / far, Z / far); ok(); }], [.81, () => { shock(v.g.position); dust(v.g.position, 18); shake(.09); }]] : cb ? [[.4, () => dust(a, 10)], [.485, () => { shake(.12); slow = 5; setTimeout(() => { if (slow === 5) slow = 1; }, 140); dust(T0, 12); claw(t, 1, 0); shove(t, side); knock(t, X / far, Z / far); ok(); }], [.93, () => dust(v.g.position, 9)]] : ts ? [[.06, () => dust(a, 7)], [.13, () => dust(a, 7)], [.3, () => dust(a, 10)], [.45, () => { shake(.05); dust(T0, 10); }], [.52, () => { shake(.11); slow = 5; setTimeout(() => { if (slow === 5) slow = 1; }, 140); claw(t, 1, 1.57); lift(t); knock(t, X / far, Z / far); ok(); }], [.92, () => dust(v.g.position, 9)]] : hm ? [[.07, () => dust(a, 7)], [.145, () => dust(a, 7)], [.36, () => dust(a, 10)], [.455, () => { shake(.06); dust(T0, 10); tween(260, q => { const w = Math.sin(Math.PI * q) * .1; t.g.position.set(T0.x + X / far * w, 0, T0.z + Z / far * w); }); }], [.668, () => { t.g.position.copy(T0); claw(t, 1, 1.35); claw(t, -1, -1.35); shock(T0); dust(T0, 18); shake(.14); slow = 6; setTimeout(() => { if (slow === 6) slow = 1; }, 160); knock(t, X / far, Z / far); ok(); }], [.94, () => { dust(v.g.position, 12); shake(.03); }]] : dv ? [[.365, () => dust(a, 10)], [.545, () => { bite(t); shake(.08); dust(T0, 12); slow = 5; setTimeout(() => { if (slow === 5) slow = 1; }, 130); knock(t, X / far, Z / far); ok(); }], [.635, () => shake(.04)], [.92, () => dust(v.g.position, 8)]] : gr ? [[.26, () => dust(a, 12)], [.45, () => { hold = true; shake(.05); dust(t.g.position, 10); }], [.555, () => { hold = false; t.g.position.copy(T0); bite(t); shake(.09); slow = 5; setTimeout(() => { if (slow === 5) slow = 1; }, 130); knock(t, X / far, Z / far); ok(); }], [.86, () => { dust(v.g.position, 14); shake(.03); }]] : [[.3, () => dust(a, 10)], [.47, () => { v.real.bite ? bite(t) : claw(t, 1); shake(.09); slow = 5; setTimeout(() => { if (slow === 5) slow = 1; }, 130); knock(t, X / far, Z / far); ok(); }], [.555, () => { if (!v.real.bite) claw(t, -1); shake(.06); }], [.6, () => { dust(v.g.position, 16); shake(.07); }]];
    tween(ms, k => {
      if (sm) v.lift = .42 * ease(Math.max(0, Math.min(1, (k - .17) / .15))) * (1 - ease(Math.max(0, Math.min(1, (k - .67) / .13))));
      if (hold) { const q = Math.sin(k * 190) * .035; t.g.position.set(T0.x - X / far * .06 - Z / far * q, 0, T0.z - Z / far * .06 + X / far * q); }
      const e = sm ? (k < .1 ? 0 : k < .32 ? reach * ease((k - .1) / .22) : k < .66 ? reach : reach * (1 - ease(Math.min(1, (k - .66) / .15)))) : cb ? (k < .2 ? -.1 * ease(k / .2) : k < .46 ? -.1 + (reach + .1) * ease((k - .2) / .26) : k < .78 ? reach : reach * (1 - ease(Math.min(1, (k - .78) / .17)))) : ts ? (k < .14 ? 0 : k < .28 ? -.12 * ease((k - .14) / .14) : k < .46 ? -.12 + (reach + .12) * ease((k - .28) / .18) : k < .78 ? reach : reach * (1 - ease(Math.min(1, (k - .78) / .17)))) : hm ? (k < .2 ? 0 : k < .345 ? -.12 * ease((k - .2) / .145) : k < .462 ? -.12 + (reach + .12) * ease((k - .345) / .117) : k < .85 ? reach : reach * (1 - ease(Math.min(1, (k - .85) / .115)))) : dv ? (k < .2 ? 0 : k < .36 ? -.1 * ease((k - .2) / .16) : k < .54 ? -.1 + (reach + .1) * ease((k - .36) / .18) : k < .74 ? reach : reach * (1 - ease(Math.min(1, (k - .74) / .18)))) : gr ? (k < .25 ? -.16 * ease(k / .25) : k < .42 ? -.16 + (reach + .16) * ease((k - .25) / .17) : k < .74 ? reach : reach * (1 - ease(Math.min(1, (k - .74) / .18)))) : k < .27 ? -.16 * ease(k / .27) : k < .47 ? -.16 + (reach + .16) * ease((k - .27) / .2) : k < .76 ? reach : reach * (1 - ease(Math.min(1, (k - .76) / .16)));
      const sd = gr ? side * .24 / far * (k < .25 ? 0 : k < .42 ? ease((k - .25) / .17) : k < .74 ? 1 : 1 - ease(Math.min(1, (k - .74) / .18))) : sm ? side * .12 / far * (k < .1 ? 0 : k < .32 ? ease((k - .1) / .22) : k < .66 ? 1 : 1 - ease(Math.min(1, (k - .66) / .15))) : cb ? side * .24 / far * (k < .2 ? 0 : k < .46 ? ease((k - .2) / .26) : k < .78 ? 1 : 1 - ease(Math.min(1, (k - .78) / .17))) : ts ? side * .16 / far * (k < .28 ? 0 : k < .46 ? ease((k - .28) / .18) : k < .78 ? 1 : 1 - ease(Math.min(1, (k - .78) / .17))) : hm ? side * .27 / far * (k < .345 ? 0 : k < .462 ? ease((k - .345) / .117) : k < .85 ? 1 : 1 - ease(Math.min(1, (k - .85) / .115))) : dv ? side / far * (k < .14 ? 0 : k < .24 ? -.16 * ease((k - .14) / .1) : k < .36 ? -.16 : k < .54 ? -.16 + .3 * ease((k - .36) / .18) : k < .74 ? .14 : .14 * (1 - ease(Math.min(1, (k - .74) / .18)))) : 0; v.g.position.set(a.x + X * e + Z * sd, 0, a.z + Z * e - X * sd); while (n < beats.length && k >= beats[n][0]) beats[n++][1]();
    }).then(() => v.g.position.copy(a)); return w;
  }
  let hit; const at = new Promise(r => hit = r);
  tween(380, k => { const e = k < .25 ? -k * .7 : k < .5 ? (k - .25) * 4.7 - .175 : (1 - k) * 2; v.g.position.set(a.x + dx * e, 0, a.z + dz * e); if (k >= .48) hit(); }).then(() => v.g.position.copy(a));
  return at;
}
const id0a = ev => (ev.find(e => e.t === "ability") || {}).id;
async function show(ev, id0) {
  const S = G.S, last = ev.some(e => e.t === "end") && ev.filter(e => e.t === "die").pop();
  for (const e of ev) {
    if (id0 !== run) return; const v = V[e.id], u = e.id !== undefined && S.units[e.id], fly = u && A[u.type].cls === "ucan";
    if (e.t === "move" && e.under) { Snd && Snd.step(); v.g.visible = false; smoke(v.g.position, 10, .6, 700); const a = v.g.position.clone(), X = px(e.x), Z = px(e.y), D = Math.hypot(X - a.x, Z - a.z); let l = 0; await tween(300 + D * 190, t => { v.g.position.set(a.x + (X - a.x) * t, 0, a.z + (Z - a.z) * t); if (t - l > .1) { l = t; dust(v.g.position, 5); } }); v.g.position.set(X, 0, Z); smoke(v.g.position, 12, .7, 900); shake(.03); await wait(160); v.g.visible = true; if (v.real) { v.real.once("Spawn"); await wait(700); } }
    else if (e.t === "move") { Snd && Snd.step(); if (e.hop) { await v.strk; v.sprint = !!(v.real && v.real.leap); const r0 = v.rot; await go(v, e.x, e.y, .6, 0, v.sprint); v.sprint = false; dust(v.g.position, 10); v.rot = r0; continue; } await go(v, e.x, e.y, fly ? .9 : 0, 0, v.sprint); v.sprint = false; }
    else if (e.t === "swap" && v.real && NaakFigures.REAL[u.type].trick && !calm) { Snd && Snd.step(); await vanish(v, V[e.to], e); }
    else if (e.t === "swap") { Snd && Snd.step(); await Promise.all([go(v, e.x, e.y, .8, 480), go(V[e.to], e.tx, e.ty, .3, 480)]); }
    else if (e.t === "pull") { const a = v.g.position.clone(), X = px(e.x), Z = px(e.y), by = V[id0a(ev)]; if (by) face(v, by.g.position.x, by.g.position.z); if (v.held) { await v.held; v.held = null; } let l = 0; await tween(e.push ? 380 : v.real ? 1000 : 500, t => { const q = e.push ? 1 - (1 - t) ** 2 : ease(t) + Math.sin(t * Math.PI * 6) * .03 * (1 - t); v.g.position.set(a.x + (X - a.x) * q, 0, a.z + (Z - a.z) * q); if (t - l > .2) { l = t; dust(v.g.position, 5); } if (t >= 1) v.g.position.set(X, 0, Z); }); }
    else if (e.t === "dash" && v.real && NaakFigures.REAL[u.type].charge) {
      Snd && Snd.step(); face(v, px(e.x), px(e.y)); await go(v, e.x, e.y, 0, 0, true); const T1 = v.foe; shake(.12); v.real.base("Idle"); v.real.once("Toss");
      if (T1) { face(v, T1.g.position.x, T1.g.position.z); await wait(190); dust(T1.g.position, 14); claw(T1, 1, 1.57); lift(T1); }
    }
    else if (e.t === "dash") { Snd && Snd.step(); await go(v, e.x, e.y, fly ? 1.5 : 0, fly ? 460 : 300); const h = u.type === "maymun" && ev.find(q => (q.t === "hurt" || q.t === "miss") && q.id !== e.id); if (h) await lunge(v, V[h.id]); }
    else if (e.t === "attack") await lunge(v, V[e.to]);
    else if (e.t === "ability") {
      Snd && Snd.ability(); pop(v, e.ab ? (u.type === "maymun" ? D.t("copyPrefix") + D.animal(e.ab).ability : D.animal(e.ab).ability) : e.name, "#ffd980"); const k = A[u.type].kind;
      if (k === "copy") { // taklit: önce soytarılık, sonra kopyalanan iş
        const w = e.to != null ? V[e.to] : null; if (w) face(v, w.g.position.x, w.g.position.z); if (v.real) { v.real.once("Roar"); await wait(v.real.len("Roar") * 1000 * .78); } else await wait(300);
        if (ev.some(q => q.t === "hurt" || q.t === "miss")) { if (w && !ev.some(q => q.t === "dash")) await lunge(v, w); else if (!w) { shake(.14); shock(v.g.position); dust(v.g.position, 22); wave(v); await wait(140); } }
        if (ev.some(q => q.under)) dust(v.g.position, 14); continue; }
      if (v.real && NaakFigures.REAL[u.type].burrow) { v.real.once("Roar"); const L = v.real.len("Roar") * 1000; for (const q of [.12, .3, .48]) tween(L * q, () => {}).then(() => { if (id0 === run) dust(v.g.position, 9); }); await wait(L * .82); }
      else if (v.real && v.real.sp && k !== "tile") await strike(v, e.to !== undefined ? V[e.to] : null, v.real.sp, "Roar");
      else if (u.type === "timsah" || u.type === "akrep") await lunge(v, V[e.to]);
      else if (k === "tile" && v.real && NaakFigures.REAL[u.type].run) { v.sprint = true; await wait(260); }
      else if (v.real && NaakFigures.REAL[u.type].quake) { const L = v.real.len("Roar") * 1000; v.real.once("Roar"); await tween(L * .56, () => {}); shake(.2); shock(v.g.position); dust(v.g.position, 26); wave(v); await wait(120); }
      else if (v.real && NaakFigures.REAL[u.type].charge) { v.foe = V[e.to]; if (v.foe) face(v, v.foe.g.position.x, v.foe.g.position.z); v.real.once("Roar"); dust(v.g.position, 8); await wait(1250); }
      else if (v.real && NaakFigures.REAL[u.type].sleep) { const L = v.real.len("Roar") * 1000; v.real.once("Roar"); for (const q of [0, 1, 2]) tween(L * .4 + q * L * .13, () => {}).then(() => { if (id0 === run) zzz(v); }); await wait(L * .8); }
      else if (v.real && NaakFigures.REAL[u.type].trick) { v.real.once("Roar"); await wait(1250); }
      else if (v.real) { v.real.once("Roar"); await wait(620 * slow); wave(v); await wait(700); } else if (k === "self") await tween(480, t => { v.g.position.y = Math.sin(Math.PI * t) * .35; v.fig.scale.setScalar(1 + Math.sin(Math.PI * t) * .18); }); else await wait(180);
    }
    else if (e.t === "carry") { // pelikan: yutar, uçuşla yeni kareye bırakır
      Snd && Snd.step(); const w = V[e.to], X = px(e.x), Z = px(e.y), a = v.g.position.clone(), b = w.g.position.clone(); smoke(b, 10, .6, 700); w.g.visible = false; await wait(250); face(v, X, Z);
      const o = new T.Sprite(new T.SpriteMaterial({ map: puffTex, color: "#fff4dc", transparent: true, depthWrite: false })); o.scale.setScalar(.5); efx.add(o); await tween(520, t => o.position.set(a.x + (X - a.x) * t, .6 + Math.sin(Math.PI * t) * .7, a.z + (Z - a.z) * t)); efx.remove(o); o.material.dispose();
      w.g.position.set(X, 0, Z); smoke(w.g.position, 12, .7, 900); await wait(120); w.g.visible = true; if (w.real) { w.real.once("Spawn"); await wait(500); }
    }
    else if (e.t === "defend") { Snd && Snd.defend(); pop(v, D.t("defendPop")); if (v.real) { v.real.base("Guard"); v.real.once("Brace"); const ms = v.real.len("Brace") * 1000; await tween(ms * .62, () => {}); dust(v.g.position, 14); shake(.03); await tween(ms * .3, () => {}); } else await tween(240, t => v.fig.scale.set(1 + .1 * Math.sin(Math.PI * t), 1 - .15 * Math.sin(Math.PI * t), 1 + .1 * Math.sin(Math.PI * t))); }
    else if (e.t === "miss") { Snd && Snd.miss(); pop(v, D.t("missPop"), "#d8f0ff"); if (v.real) { v.real.once("Roar"); dust(v.g.position, 12); } const p = v.g.position.clone(), by = V[e.from], dx = by ? p.z - by.g.position.z : .4, dz = by ? by.g.position.x - p.x : 0, L = Math.hypot(dx, dz) || 1; await tween(720, t => { const w = Math.sin(Math.PI * t) * .32; v.g.position.set(p.x + dx / L * w, 0, p.z + dz / L * w); if (t >= 1) v.g.position.copy(p); }); }
    else if (e.t === "heal") { Snd && Snd.heal(); if (e.feast && v.real && !v.dead) v.real.once("Roar"); v.hp = e.hp; pop(v, "+" + e.d, "#a9f08a"); }
    else if (e.t === "status") pop(v, D.status(e.text), "#e6d2ff");
    else if (e.t === "hurt") {
      v.hp = e.hp; const final = last && last.id === e.id && e.hp <= 0;
      if (final && !calm) { slow = 2.4; const x = v.g.position.x, z = v.g.position.z, n = view.near; tween(300, t => { view.fx = x * ease(t); view.fz = z * ease(t); view.near = n + (.42 - n) * ease(t); }); }
      pop(v, "−" + e.d, e.why === "poison" ? "#b6f07a" : e.why === "bleed" ? "#ff6a5e" : "#ffb3a6"); v.bar.style.width = 100 * v.hp / u.max + "%";
      const hitBy = e.why === "hit" && e.from !== undefined ? V[e.from] : null;
      if (Snd) { if (e.why === "poison") Snd.poison(); else if (hitBy && hitBy.real && hitBy.real.bite) Snd.bite(); else Snd.hit(e.d, v.big); }
      if (hitBy) { if (!u.defend) impact(v, v.real ? 1.15 : .9); shake(e.d >= 40 ? .1 : .07); if (slow === 1) { slow = 6; setTimeout(() => { if (slow === 6) slow = 1; }, 110); }
        if (!v.held && !(u.defend && v.real)) { const dx = v.g.position.x - hitBy.g.position.x, dz = v.g.position.z - hitBy.g.position.z, L = Math.hypot(dx, dz) || 1; knock(v, dx / L, dz / L); } }
      if (v.real && e.hp <= 0) { const D = v.real.len("Death") * 1000; v.real.once("Death", 1, true); dieFx(v, (ms, f) => tween(ms, () => {}).then(() => id0 === run && f())); v.dying = tween(D + 350, () => {}); if (final && !calm) tween(420, () => {}).then(() => { if (id0 === run) slow = 1.15; }); }
      if (v.real && e.hp > 0) { if (u.defend && hitBy) { v.real.once("Block"); dust(v.g.position, 10); tween(v.real.len("Block") * 400, () => {}).then(() => { if (id0 !== run || v.dead) return; v.real.bite ? bite(hitBy) : claw(hitBy, 1, .05); shake(.05); knock(hitBy, (hitBy.g.position.x - v.g.position.x) * .6, (hitBy.g.position.z - v.g.position.z) * .6); }); } else { v.real.once("Hit"); if (hitBy) dust(v.g.position, 12); } }
      if (v.held) { await v.held; v.held = null; } else { const x = v.g.position.x; await tween(260, t => { v.g.position.x = x + Math.sin(t * 25) * (v.real ? .02 : .06) * (1 - t); }); v.g.position.x = x; }
    }
    else if (e.t === "die") { Snd && Snd.die(); v.dead = true; if (v.real) { await v.dying; if (id0 !== run) return; smoke(v.g.position, 16, .9, 1100); await tween(220, () => {}); } else await tween(520, t => { const k = ease(t); v.fig.rotation.z = k * 1.5; v.g.scale.setScalar(1 - .75 * k); v.g.position.y = -.25 * k; }); v.g.visible = false; }
    else if (e.t === "turn") {
      syncLabels(); if (e.owner === 0) Snd && Snd.turn(); if (G.mode === "local") { const a = view.side, b = e.owner * Math.PI; await wait(350); await tween(750, t => view.side = a + (b - a) * ease(t)); }
    }
  }
}

/* etkiler: toz, pençe izi, sarsıntı, geri itilme */
const puffTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
function dust(p, n) {
  if (calm) return; const x0 = p.x, z0 = p.z;
  for (let i = 0; i < n; i++) {
    const m = new T.SpriteMaterial({ map: puffTex, color: "#c9b48a", transparent: true, depthWrite: false }), o = new T.Sprite(m), a = Math.random() * 6.283, r = .2 + Math.random() * .2, sp = .3 + Math.random() * .55, up = .1 + Math.random() * .3, sz = .16 + Math.random() * .24;
    o.scale.setScalar(.001); efx.add(o); tween(600 + Math.random() * 500, t => { const e = 1 - (1 - t) ** 2; o.position.set(x0 + Math.cos(a) * (r + sp * e), Math.max(.05 + up * e, sz * (.5 + 1.5 * e) * .46), z0 + Math.sin(a) * (r + sp * e)); o.scale.setScalar(sz * (.5 + 1.5 * e)); m.opacity = .55 * (1 - t); if (t >= 1) { efx.remove(o); m.dispose(); } });
  }
}
const clawGeo = (() => { const p = [], n = 14; for (const k of [-1.5, -.5, .5, 1.5]) for (let i = 0; i < n; i++) { const f = u => { const w = .02 * Math.sin(Math.PI * u) * (1.2 - Math.abs(k) * .25), x = (u - .5) * .8, y = k * .1 + .16 * Math.sin(Math.PI * u) - Math.abs(k) * .01; return [x, y - w, y + w]; }, A = f(i / n), B = f((i + 1) / n); p.push(A[0], A[1], 0, B[0], B[1], 0, B[0], B[2], 0, A[0], A[1], 0, B[0], B[2], 0, A[0], A[2], 0); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); return g; })();
function claw(v, s, tilt) {
  const m = new T.MeshBasicMaterial({ color: "#fff3d6", transparent: true, side: T.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false }), o = new T.Mesh(clawGeo, m); o.renderOrder = 9; o.position.copy(v.g.position); o.position.y = .45; o.quaternion.copy(cam.quaternion); o.rotateZ(tilt === undefined ? s * -.6 : tilt); if (s < 0) o.scale.x = -1; const sx = o.scale.x; o.scale.setScalar(.001); efx.add(o);
  tween(330, t => { const e = Math.min(1, t * 3); o.scale.set(sx * (.3 + .9 * e), .8 + .5 * e, 1); m.opacity = t < .3 ? 1 : (1 - t) / .7; if (t >= 1) { efx.remove(o); m.dispose(); } });
}
// örümcek ağı: hedefe uçar, üstünde açılır
const webTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), P = (i, r) => [128 + Math.cos(i / 10 * 6.283) * r, 128 + Math.sin(i / 10 * 6.283) * r];
  for (const [w, s] of [[7, "#14110f"], [3.4, "#ffffff"]]) { x.lineWidth = w; x.strokeStyle = s; x.lineCap = "round"; x.beginPath(); for (let i = 0; i < 10; i++) { x.moveTo(128, 128); x.lineTo(...P(i, 118)); for (const r of [34, 62, 88, 110]) { const m = P(i + .5, r * .84); x.moveTo(...P(i, r)); x.quadraticCurveTo(...m, ...P(i + 1, r)); } } x.stroke(); } const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; })();
function web(v, w) {
  const m = new T.SpriteMaterial({ map: webTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), o = new T.Sprite(m), a = v.g.position.clone(), b = w.g.position.clone(); o.renderOrder = 9; m.rotation = Math.random() * 6; o.scale.setScalar(.001); efx.add(o);
  tween(260, t => { o.position.set(a.x + (b.x - a.x) * t, .45 + .25 * Math.sin(Math.PI * t), a.z + (b.z - a.z) * t); o.scale.setScalar(.2 + .35 * t); }).then(() => { dust(b, 6); tween(1100, t => { const q = Math.min(1, t * 6); o.position.set(b.x, .45, b.z); o.scale.setScalar(.55 + .65 * q - .15 * t); m.opacity = t > .6 ? (1 - t) / .4 : 1; if (t >= 1) { efx.remove(o); m.dispose(); } }); });
}
// ısırma izi: iki sıra diş kapanır
const jawTex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d"), H = [44, 58, 104, 62, 50, 50, 62, 104, 58, 44]; x.lineJoin = "round"; x.lineWidth = 9; x.strokeStyle = "#14110f"; x.fillStyle = "#fffaf0";
  H.forEach((h, i) => { const X = 10 + i * 23.6, y = 6 + 16 * Math.sin(i / 9 * Math.PI); x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + 6, y + h * .5, X + 12, y + h); x.quadraticCurveTo(X + 19, y + h * .5, X + 24, y); x.closePath(); x.stroke(); x.fill(); }); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; })(), jawGeo = new T.PlaneGeometry(.8, .4);
function bite(v) {
  const m = new T.MeshBasicMaterial({ map: jawTex, transparent: true, side: T.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false }), g = new T.Group(), a = new T.Mesh(jawGeo, m), b = new T.Mesh(jawGeo, m); b.rotation.x = Math.PI; a.renderOrder = b.renderOrder = 9; g.add(a, b); g.position.copy(v.g.position); g.position.y = .48; g.quaternion.copy(cam.quaternion); efx.add(g);
  tween(420, t => { const e = t < .3 ? 1 - (t / .3) ** 2 : 0; a.position.y = .1 + .26 * e; b.position.y = -.1 - .26 * e; g.scale.setScalar(1 + (t > .3 ? .12 * Math.sin(Math.min(1, (t - .3) * 4) * Math.PI) : 0)); m.opacity = t < .12 ? t / .12 : t > .6 ? (1 - t) / .4 : 1; if (t >= 1) { efx.remove(g); m.dispose(); } });
}
function shake(k) { if (!calm) tween(320, t => { view.sx = t < 1 ? Math.sin(t * 47) * k * (1 - t) : 0; view.sy = t < 1 ? Math.cos(t * 39) * k * .7 * (1 - t) : 0; }); }
function knock(v, x, z) { const p = v.g.position.clone(); v.held = tween(520, t => { const e = t < .2 ? ease(t / .2) : 1 - ease((t - .2) / .8); v.g.position.set(p.x + x * (v.real ? .26 : .2) * e, .1 * Math.sin(Math.PI * Math.min(1, t * 2.2)) * (v.real ? 0 : 1), p.z + z * .2 * e); }).then(() => { if (!v.dead) v.g.position.copy(p); }); return v.held; }
// duman bulutu: konturlu toplar
const ballGeo = new T.IcosahedronGeometry(1, 2), smokeMat = ["#eef2f2", "#d3dbdd", "#b3bdc1"].map(c => NaakComic.mat({ color: lin(c) }, .6)), hullMat = new T.MeshBasicMaterial({ color: "#14110f", side: T.BackSide, toneMapped: false });
function smoke(p, n, size, ms) {
  if (calm) return; const x0 = p.x, z0 = p.z;
  for (let i = 0; i < n; i++) {
    let o; const a = i * 2.4 + Math.random() * .5, r0 = Math.sqrt((i + .5) / n), h = (1 - r0) * .75 + Math.random() * .25, sz = size * (.17 + Math.random() * .12) * (1.25 - r0 * .5), late = Math.random() * .12, sp = .16 + Math.random() * .3;
    o = new T.Group(); { const b = new T.Mesh(ballGeo, smokeMat[i % 3]), k = new T.Mesh(ballGeo, hullMat); k.scale.setScalar(1 + .022 / Math.max(.05, sz)); o.add(b, k); }
    efx.add(o); o.visible = false;
    tween(ms * (.75 + Math.random() * .3), q => {
      const t = Math.max(0, (q - late) / (1 - late)); if (q >= 1) { efx.remove(o); return; } o.visible = t > 0; const e = 1 - (1 - t) ** 3, g = t < .22 ? ease(t / .22) : 1 - ease((t - .22) / .78);
      o.position.set(x0 + Math.cos(a + e * .5) * size * (r0 * .5 + sp * e), size * (.12 + h * .55 + .35 * e * (.4 + h)), z0 + Math.sin(a + e * .5) * size * (r0 * .5 + sp * e)); o.rotation.y = a;
      o.scale.setScalar(Math.max(.001, sz * g));
    });
  }
}
// ortaya çıkış: önce duman patlar, hayvan dumanın içinden yürüyerek çıkar
function appear(v, delay) {
  if (calm) { v.g.visible = true; return; } v.g.visible = false; const id = run;
  tween(delay || 1, () => {}).then(() => { if (id !== run) return; smoke(v.g.position, v.real ? 26 : 7, v.real ? 1.15 : .8, v.real ? 1500 : 800); if (v.real) shake(.035);
    return tween(v.real ? 330 : 170, () => {}); }).then(() => { if (id !== run) return; v.g.visible = true; if (v.real) v.real.once("Spawn"); return tween(v.real ? 420 : 260, t => v.g.scale.setScalar(.55 + .45 * ease(t))); });
}
// hortumla yana savurma
function shove(v, s) { tween(480, t => { v.fig.rotation.z = Math.sin(Math.PI * t) * .3 * s; if (t >= 1) v.fig.rotation.z = 0; }); }
// boynuzla havaya savurma
function lift(v) { tween(520, t => { v.fig.position.y = Math.sin(Math.PI * t) * .34; if (t >= 1) { v.fig.position.y = 0; dust(v.g.position, 14); shake(.05); } }); }
// uyku: başının üstünden süzülen Z harfleri
const zTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.font = "900 104px 'Baloo 2',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.lineWidth = 16; x.strokeStyle = "#14110f"; x.fillStyle = "#fffaf0"; x.strokeText("Z", 64, 68); x.fillText("Z", 64, 68); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; })();
function zzz(v) {
  const m = new T.SpriteMaterial({ map: zTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), o = new T.Sprite(m), p = v.g.position, r = v.fig.rotation.y; o.renderOrder = 9; o.scale.setScalar(.001); efx.add(o);
  tween(1100, t => { o.position.set(p.x + Math.sin(r) * .45 + Math.sin(t * 5) * .06, .45 + .6 * t, p.z + Math.cos(r) * .45); o.scale.setScalar(.12 + .16 * t); m.opacity = t < .15 ? t / .15 : t > .6 ? (1 - t) / .4 : 1; if (t >= 1) { efx.remove(o); m.dispose(); } });
}
// tilkinin kurnazlığı: ikisi de dumanda kaybolur, birbirinin yerinde ortaya çıkar
async function vanish(v, w, e) {
  const two = [v, w]; two.forEach(o => smoke(o.g.position, 20, .95, 1500)); shake(.03); await wait(260); two.forEach(o => { o.g.visible = false; });
  v.g.position.set(px(e.x), 0, px(e.y)); w.g.position.set(px(e.tx), 0, px(e.ty)); await wait(260);
  two.forEach(o => { o.g.visible = true; if (o.real) o.real.once("Spawn"); }); await tween(300, t => two.forEach(o => o.g.scale.setScalar(.6 + .4 * ease(t)))); await wait(450);
}
// darbe patlaması: sivri uçlu yıldız
const starTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), star = (R0, R1, f) => { x.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = i % 2 ? R1 : R0 * (.78 + .22 * Math.sin(i * 5.1)); x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.closePath(); x.fillStyle = f; x.fill(); }; star(126, 66, "#14110f"); star(114, 58, "#ffd23b"); star(82, 40, "#fff8e0"); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; })();
function impact(v, k) {
  const m = new T.SpriteMaterial({ map: starTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 1 }), o = new T.Sprite(m); o.position.copy(v.g.position); o.position.y = .5; o.renderOrder = 8; m.rotation = Math.random() * 6; o.scale.setScalar(.001); efx.add(o);
  tween(300, t => { const e = Math.min(1, t * 4); o.scale.setScalar((k || 1) * (.25 + .75 * e) * (1 + .15 * t)); if (t > .55) m.opacity = (1 - t) / .45; if (t >= 1) { efx.remove(o); m.dispose(); } });
}
// ölüm darbesi: kameraya bakan şok halkası ve uçuşan kıymıklar
const ringTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 84, 128, 128, 126); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.72, "rgba(255,255,255,.35)"); g.addColorStop(.93, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.strokeStyle = "rgba(60,70,75,.5)"; x.lineWidth = 2; x.beginPath(); x.arc(128, 128, 123, 0, 7); x.stroke(); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, r = 92 + Math.sin(i * 7) * 14; x.beginPath(); x.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x.lineTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); x.stroke(); } return new T.CanvasTexture(c); })();
const chipGeo = new T.BoxGeometry(.022, .022, .12), chipMat = NaakComic.mat({ color: lin("#8a5f42") }, .4);
function shock(p) {
  if (calm) return; const m = new T.SpriteMaterial({ map: ringTex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }), o = new T.Sprite(m); o.position.copy(p); o.position.y = .5; o.renderOrder = 7; o.scale.setScalar(.001); efx.add(o);
  tween(480, t => { o.scale.setScalar(.25 + 2.5 * ease(t)); m.opacity = 1 - t * t; if (t >= 1) { efx.remove(o); m.dispose(); } });
  for (let i = 0; i < 26; i++) {
    const q = new T.Group(), b = new T.Mesh(chipGeo, chipMat), k = new T.Mesh(chipGeo, hullMat); k.scale.set(1.5, 1.5, 1.12); q.add(b, k); const a = Math.random() * 6.283, sp = .5 + Math.random() * 1.1, up = 1.1 + Math.random() * 1.5, x0 = p.x, z0 = p.z, s = .35 + Math.random() * .6, w = 6 + Math.random() * 10, life = 1100 + Math.random() * 500; q.scale.setScalar(s); efx.add(q);
    tween(life, t => { const T1 = t * life / 1000, y = .25 + up * T1 - 1.7 * T1 * T1, rest = y < .02; q.position.set(x0 + Math.cos(a) * sp * T1, Math.max(.02, y), z0 + Math.sin(a) * sp * T1); if (!rest) q.rotation.set(T1 * w, a + T1 * w * .6, 0); if (t > .8) q.scale.setScalar(s * (1 - t) / .2); if (t >= 1) efx.remove(q); });
  }
}
// ölümün zamanlaması: darbe, kayma tozu, çöküş, yere vuruş
function dieFx(v, on) { const D = v.real.len("Death") * 1000, p = v.g.position; shock(p); dust(p, 8); on(D * .12, () => dust(p, 10)); on(D * .41, () => { dust(p, 14); shake(.035); }); on(D * .545, () => { dust(p, 20); shake(.055); }); return D; }
function wave(v) { // kükreme dalgası
  const m = new T.MeshBasicMaterial({ color: lin("#ffe9bd"), transparent: true, depthWrite: false }), o = new T.Mesh(new T.RingGeometry(.9, 1, 64).rotateX(-Math.PI / 2), m); o.position.copy(v.g.position); o.position.y = .03; efx.add(o);
  tween(800, t => { o.scale.setScalar(.3 + 2.3 * ease(t)); m.opacity = .7 * (1 - t); if (t >= 1) efx.remove(o); });
}

/* ---------- hamle ve sıra ---------- */
async function act(a) {
  const before = K.clone(G.S), keep = sel, ev = K.apply(G.S, a); if (!ev) return false;
  const id = run, soft = !ev.some(e => !["move", "swap", "ability", "carry"].includes(e.t)); undo = soft ? { S: before, sel: keep } : null;
  busy = true; abil = false; save(); refresh(); await show(ev, id); if (id !== run) return false;
  busy = false; syncLabels();
  if (G.S.winner !== null) { finish(); return true; }
  if (sel !== null) { const u = G.S.units[sel]; if (u.hp <= 0 || u.owner !== G.S.turn || !K.canUse(G.S, u)) sel = null; }
  refresh(); if (a.ai === undefined) aiTurn(); return true;
}
async function aiTurn() {
  if (G.mode !== "ai" || G.S.turn !== 1 || G.S.winner !== null) return;
  const id = run; sel = null; undo = null; refresh(); await wait(450); if (id !== run) return;
  for (const a of NaakAI.think(G.S, G.level, Math.random)) { if (!(await act({ ...a, ai: 1 }))) return; if (G.S.winner !== null) return; await wait(260); if (id !== run) return; }
  refresh();
}
function tap(x, y, uid) {
  if (G.stage === "place") {
    if (!K.inside(x, y) || !(G.who ? y < 2 : y > 5)) return; const P = G.spots[G.who], at = p => P.findIndex(q => q.x === p.x && q.y === p.y);
    if (!spot) { if (at({ x, y }) >= 0) { spot = { x, y }; Snd && Snd.tap(); } } else {
      const i = at(spot), j = at({ x, y }), o = G.who * 8; if (j >= 0) P[j] = { ...spot }; P[i] = { x, y }; spot = null;
      [i, j].forEach(k => k >= 0 && V[o + k].g.position.set(px(P[k].x), 0, px(P[k].y))); Snd && Snd.step();
    } return refresh();
  }
  if (!mine()) { if (G.stage === "play" && uid !== undefined) { sel = uid; Snd && Snd.tap(); refresh(); } return; }
  const S = G.S, u = sel !== null && S.units[sel], t = uid !== undefined ? S.units[uid] : K.at(S, x, y);
  if (u && K.canUse(S, u)) {
    if (abil && A[S.last && u.type === "maymun" ? S.last : u.type].kind === "carry") { const op = K.abilityOptions(S, u); if (t && op.some(o => o.unit === t.id)) { carry = t.id; Snd && Snd.tap(); return refresh(); } const o = op.find(o => o.unit === carry && o.x === x && o.y === y); if (o) return act({ k: "ability", id: u.id, to: o.unit, x, y }); abil = false; carry = null; }
    if (abil) { const o = K.abilityOptions(S, u).find(o => o.unit !== undefined ? t && o.unit === t.id : o.x === x && o.y === y); if (o) return act({ k: "ability", id: u.id, to: o.unit, x: o.x, y: o.y }); abil = false; }
    if (t && K.attackTargets(S, u).includes(t)) return act({ k: "attack", id: u.id, to: t.id });
    if (!t && K.moves(S, u).some(p => p.x === x && p.y === y)) return act({ k: "move", id: u.id, x, y });
  }
  const next = t && t.id !== sel ? t.id : null; if (next !== null) Snd && Snd.tap(); sel = next; abil = false; refresh();
}

/* ---------- dokunma ---------- */
const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), ptr = new Map(); let moved = 0, pinch = 0;
function pick(e) {
  ray.setFromCamera(new T.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), cam); const p = new T.Vector3(), hit = ray.ray.intersectPlane(plane, p);
  const x = hit ? Math.round(p.x + 3.5) : -1, y = hit ? Math.round(p.z + 3.5) : -1;
  if (G.stage === "play") {
    const S = G.S, u = sel !== null && S.units[sel], h = ray.intersectObjects(V.filter(v => !v.dead).map(v => v.hit))[0], id = h && V.findIndex(v => v.hit === h.object);
    const goal = u && mine() && !K.at(S, x, y) && (abil ? K.abilityOptions(S, u) : K.moves(S, u)).some(o => o.x === x && o.y === y);
    if (h && !(goal && !K.attackTargets(S, u).some(t => t.id === id))) return tap(S.units[id].x, S.units[id].y, id);
    if (!K.inside(x, y)) { sel = null; abil = false; return refresh(); }
  }
  tap(x, y);
}
const cv = $("cv");
cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (_) {} ptr.set(e.pointerId, e); if (ptr.size === 1) moved = 0; pinch = 0; };
cv.onpointermove = e => {
  const o = ptr.get(e.pointerId); if (!o) return; const dx = e.clientX - o.clientX, dy = e.clientY - o.clientY; ptr.set(e.pointerId, e);
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) view.zoom = Math.min(1.25, Math.max(.4, view.zoom * pinch / d)); pinch = d; moved = 99; return; }
  moved += Math.abs(dx) + Math.abs(dy); if (moved > 8) { view.yaw -= dx * .006; view.pitch = Math.min(1.45, Math.max(G.stage === "look" ? .08 : .35, view.pitch + dy * .005)); }
};
cv.onpointerup = e => { const one = ptr.size === 1; ptr.delete(e.pointerId); if (one && moved <= 8 && (G.stage === "play" || G.stage === "place")) pick(e); };
cv.onpointercancel = e => ptr.delete(e.pointerId);
cv.addEventListener("wheel", e => { e.preventDefault(); view.zoom = Math.min(1.25, Math.max(.4, view.zoom * Math.exp(e.deltaY * .001))); }, { passive: false });

/* ---------- ekranlar ---------- */
function stage(s) {
  G.stage = s; run++; tweens.clear(); efx.clear(); slow = 1; view.sx = view.sy = 0; busy = false; sel = null; abil = false; undo = null; spot = null; view.near = 1; view.fx = view.fy = view.fz = 0; hideAbTip();
  document.querySelectorAll(".pop").forEach(e => e.remove());
  $("home").hidden = s !== "home"; $("look").hidden = s !== "look"; $("pick").hidden = s !== "pick"; $("hud").hidden = s !== "place" && s !== "play"; $("labs").hidden = s === "home" || s === "pick" || s === "look"; $("end").hidden = true; fx.clear();
}
function home() {
  stage("home"); const wide = innerWidth > innerHeight; view.yaw = .44; view.pitch = wide ? .58 : .68; view.zoom = 1; view.side = 0; const s = load(); $("resume").hidden = !(s && s.S && s.S.winner === null);
  const show = [["ayi", "aslan", "fil", "kurt", "aslan", "kobra", "kartal", "fil"], ["kartal", "fil", "kobra", "kurt", "kartal", "ayi", "kobra", "aslan"]];
  let sd = 5; G.map = K.makeMap(() => (sd = sd * 16807 % 2147483647) / 2147483647); G.S = null; drawMap(G.map); levels(); need(show[0], () => { if (G.stage === "home") { buildUnits(K.create(show, G.map).units); frame(); } }, true); frame();
}
// gerekli modelleri yükler, gereksizleri atar, sonra devam eder
let needId = 0, waiting = 0;
async function need(types, then, quiet) {
  types = [...new Set(types)]; const id = ++needId, L = types.filter(k => NaakFigures.has(k) && !NaakFigures.isReal(k)), o = $("yuk"), got = {}; $("yuk").hidden = quiet || !L.length;
  if (L.length) { waiting++; const say = () => { if (id === needId) o.firstElementChild.textContent = D.t("loadingCount", L.filter(k => NaakFigures.isReal(k)).length, L.length); }; say(); await Promise.allSettled(L.map(k => NaakFigures.load(k).then(say))); waiting--; if (id !== needId) return; o.hidden = true; }
  then(); NaakFigures.drop(types);
}
function openLook() { if (!NaakFigures.has(openLook.type)) openLook.type = "aslan"; need([openLook.type], showLook); }
function showLook() { // görsel onay ekranı
  const ty = openLook.type; openLook.on = 0; stage("look"); $("who2").innerHTML = NaakFigures.list().map(k => `<button data-k="${k}" class="${k === ty ? "on" : ""}" aria-pressed="${k === ty}">${D.animal(k).name}</button>`).join(""); document.querySelector("#clips [data-c=Roar]").textContent = D.roar(ty); { const w = $("who2"), b = w.querySelector(".on"); w.scrollLeft = b.offsetLeft - w.clientWidth / 2; } G.S = null; drawMap(Array(64).fill("")); buildUnits([{ type: ty, owner: 1, x: 3.5, y: 3.5, hp: 1, max: 1 }]);
  const wide = innerWidth > innerHeight; view.side = 0; view.yaw = .75; view.pitch = .2; view.zoom = 1; view.fy = .3; fit(); base = (wide ? 3.9 : 5.6) * (ty === "goril" ? 1.45 : 1); openLook.on = 1; V[0].real && appear(V[0]);
}
$("who2").onclick = e => { const k = e.target.dataset.k; if (k && k !== openLook.type) { openLook.type = k; openLook(); } };
$("clips").onclick = e => { const k = e.target.dataset.c, v = V[0]; if (!k || !v || !v.real) return; const r = v.real, p = v.g.position; openLook.n = (openLook.n || 0) + 1; const n = openLook.n, on = (ms, f) => later(ms, () => n === openLook.n && f()); r.base(k === "Guard" || k === "Block" ? "Guard" : "Idle"); v.g.visible = true; v.g.scale.setScalar(1); efx.clear();
  if (k === "Idle") r.stop(); else if (k === "Walk") r.loop("Walk", 1.15); else if (k === "Spawn") appear(v);
  else if (k === "Guard") { r.once("Brace"); on(530, () => { dust(p, 14); shake(.025); }); }
  else if (k === "Block") { r.once("Block"); dust(p, 10); shake(.06); }
  else if (k === "Hit") { r.once("Hit"); impact(v, 1.25); dust(p, 12); shake(.08); slow = 6; setTimeout(() => { if (slow === 6) slow = 1; }, 110); }
  else if (k === "Death") { r.once(k, 1, true); shake(.07); const D = dieFx(v, on); on(D + 900, () => { smoke(p, 16, .9, 1100); on(220, () => { v.g.visible = false; }); on(1500, () => appear(v)); }); }
  else if (k === "Attack" && r.atk || k === "Roar" && r.sp) { const sp = k === "Attack" ? r.atk : r.sp, L = r.len(k) * 1000, M = { d: () => dust(p, 9), D: () => dust(p, 9), k: () => shake(.03), K: () => shake(.06), s: () => shock(p), S: () => shock(p), w: () => wave(v) }; r.once(k); for (const [t, q] of sp.fx) on(L * t, () => { for (const c of q) M[c] && M[c](); }); }
  else if (k === "Roar" && NaakFigures.REAL[openLook.type].quake) { const L = r.len(k) * 1000; r.once(k); on(L * .56, () => { shock(p); dust(p, 22); shake(.12); }); }
  else if (k === "Attack" && r.club) { const L = r.len(k) * 1000; r.once(k); on(L * .4, () => dust(p, 8)); on(L * .485, () => shake(.06)); on(L * .93, () => dust(p, 9)); }
  else if (k === "Attack" && r.toss) { const L = r.len(k) * 1000; r.once(k); on(L * .06, () => dust(p, 6)); on(L * .13, () => dust(p, 6)); on(L * .52, () => shake(.06)); on(L * .92, () => dust(p, 9)); }
  else if (k === "Attack" && r.ham) { const L = r.len(k) * 1000; r.once(k); on(L * .07, () => dust(p, 6)); on(L * .145, () => dust(p, 6)); on(L * .455, () => shake(.04)); on(L * .668, () => { shock(p); dust(p, 18); shake(.09); }); }
  else if (k === "Roar" && NaakFigures.REAL[openLook.type].sleep) { const L = r.len(k) * 1000; r.once(k); for (const q of [0, 1, 2]) on(L * (.4 + q * .13), () => zzz(v)); }
  else if (k === "Attack" && r.dive) { const L = r.len(k) * 1000; r.once(k); on(L * .365, () => dust(p, 10)); on(L * .545, () => { dust(p, 12); shake(.05); }); }
  else if (k === "Attack" && r.stand) { const L = r.len(k) * 1000; r.once(k); on(L * .36, () => shake(.03)); on(L * .55, () => shake(.06)); on(L * .81, () => { shock(p); dust(p, 18); shake(.08); }); }
  else if (k === "Attack" && r.grab) { const L = r.len(k) * 1000; r.once(k); on(L * .26, () => dust(p, 10)); on(L * .45, () => shake(.04)); on(L * .555, () => shake(.06)); on(L * .86, () => dust(p, 14)); }
  else if (k === "Attack") { const L = r.len(k) * 1000; r.once(k); on(L * .3, () => dust(p, 10)); on(L * .47, () => shake(.05)); on(L * .6, () => { dust(p, 16); shake(.05); }); }
  else r.once(k);
  if (k === "Roar" && r.run) on(r.len(k) * 1000 - 120, () => { r.loop("Run", 1); on(1500, () => r.stop()); }); };
const later = (ms, f) => { const id = run; tween(ms, () => {}).then(() => id === run && f()); };
function dress() { Object.assign(thumbs, window.NAAK_YUZ || {}); shoot(Object.keys(A).filter(k => !thumbs[k])); fit(); }
function redraw() { if (G.stage === "home") home(); else if (G.stage === "look") openLook(); else if (G.stage === "pick") roster(); else if (G.stage === "play") need(all(), () => { if (G.stage === "play") { buildUnits(G.S.units); refresh(); } }); else if (G.stage === "place") need(all(), () => startPlace(G.who)); }
$("lookb").onclick = openLook; $("lookx").onclick = home;
function levels() { $("lvl").querySelectorAll("button").forEach(b => { b.className = b.dataset.l === G.level ? "on" : ""; b.setAttribute("aria-pressed", b.dataset.l === G.level); }); }
function openPick(who) {
  stage("pick"); G.who = who; $("pick").style.setProperty("--who", COL[who]); $("pick").scrollTop = 0;
  $("ptitle").textContent = G.mode === "ai" ? D.t("pickTitleAi") : D.t("pickTitleLocal", name(who)); roster();
}
function roster() {
  const t = G.teams[G.who], n = c => t.filter(k => A[k].cls === c).length, sum = K.cost(t), full = k => t.length >= 8 || n(A[k].cls) >= 3 || sum + A[k].puan + 2 * (7 - t.length) > K.BUDGET;
  $("roster").innerHTML = Object.keys(C).map(c => `<div class="cls"><h3>${D.cls(c)}</h3><p>${D.t("moves", C[c].move)}</p><div class="cards">` +
    Object.keys(A).filter(k => A[k].cls === c).map(k => { const ak = D.animal(k); return `<button class="card" id="c-${k}" data-k="${k}" aria-pressed="${t.includes(k)}" ${!t.includes(k) && full(k) ? "disabled" : ""}><img alt="" src="${thumbs[k]}"><span><b>${ak.name} <u>${D.t("pts", ak.puan)}</u></b><span class="st">${D.t("hpLabel", ak.hp)}, ${stat(k)}</span><em>${ak.ability}:</em> ${ak.desc}</span></button>`; }).join("") + "</div></div>").join("");
  $("pcount").textContent = D.t("pcount", t.length, sum, K.BUDGET); $("pnext").disabled = !K.validTeam(t); $("pnext").textContent = G.mode === "local" && !G.who ? D.t("pnextLocal") : D.t("pnext");
}
$("roster").onclick = e => { const b = e.target.closest(".card"); if (!b) return; const t = G.teams[G.who], i = t.indexOf(b.dataset.k); i >= 0 ? t.splice(i, 1) : t.push(b.dataset.k); roster(); $(b.id).focus({ preventScroll: true }); };
$("prand").onclick = () => { G.teams[G.who] = K.randomTeam(Math.random); roster(); };
$("pback").onclick = () => G.who ? openPick(0) : home();
$("pnext").onclick = () => { if (G.mode === "local" && !G.who) return openPick(1); if (G.mode === "ai") G.teams[1] = K.randomTeam(Math.random); prepare(); };
const all = () => G.S ? G.S.units.map(u => u.type) : [...G.teams[0], ...G.teams[1]];
function prepare() { G.S = null; need(all(), prepare2); }
function pickMatchVenue() {
  if (vPref !== "rand") return vPref;
  const pool = VIDS.filter(id => id !== env.venue());
  return pool[Math.floor(Math.random() * pool.length)] || VIDS[0];
}
function applyVenue(id) {
  G.venue = env.setVenue(id);
  syncVenue();
}
function prepare2() { G.map = K.makeMap(Math.random); G.spots = [null, null]; G.S = null; applyVenue(pickMatchVenue()); aim(); startPlace(0); }
function startPlace(who) {
  stage("place"); G.who = who; view.side = who * Math.PI; for (const o of [0, 1]) G.spots[o] = G.spots[o] || K.defaultSpots(o, G.teams[o]);
  G.S = null; drawMap(G.map); buildUnits(K.create(G.teams, G.map, G.spots).units); refresh(); fit(); spawn();
}
function spawn() { V.forEach((v, i) => appear(v, 30 + i * 55)); }
function placed() { if (G.mode === "local" && !G.who) return startPlace(1); begin(K.create(G.teams, G.map, G.spots, Math.random() < .5 ? 0 : 1)); }
function begin(S) {
  stage("play"); G.S = S; view.side = G.mode === "local" ? S.turn * Math.PI : 0; drawMap(S.map); buildUnits(S.units); save(); refresh(); fit(); aiTurn();
}
function finish() {
  const S = G.S, w = S.winner; refresh();
  setTimeout(() => { slow = 1; if (G.S !== S) return;
    if (Snd) { if (w === 0) Snd.win(); else if (w === 1) Snd.lose(); else Snd.turn(); }
    $("etitle").textContent = w < 0 ? D.t("draw") : G.mode === "ai" ? (w ? D.t("aiWon") : D.t("youWon")) : D.t("sideWon", name(w));
    $("etext").textContent = D.t("endSummary", D.endReason(S.reason, G.mode === "ai" && w === 1), S.round, name(0), S.units.filter(u => !u.owner && u.hp > 0).length, name(1), S.units.filter(u => u.owner && u.hp > 0).length); $("end").hidden = false; $("again").focus(); }, 700);
}
function syncSound() {
  const on = !Snd || Snd.on();
  const m = $("msnd"), h = $("hsnd");
  if (m) { m.textContent = D.t(on ? "soundOn" : "soundOff"); m.className = on ? "on" : ""; m.setAttribute("aria-pressed", on); m.setAttribute("aria-label", D.t("soundAria")); }
  if (h) {
    h.setAttribute("aria-pressed", on); h.setAttribute("aria-label", D.t("soundAria"));
    h.querySelectorAll(".son").forEach(e => e.toggleAttribute("hidden", !on));
    h.querySelectorAll(".soff").forEach(e => e.toggleAttribute("hidden", on));
  }
}
function swHtml(id) {
  if (!id || id === "rand") return '<span class="sw rnd"></span>';
  return `<img class="sw" alt="" src="mekan/${id}_thm.jpg">`;
}
function syncVenue() {
  const b = $("vopen"), cur = vPref === "rand" ? env.venue() : vPref;
  if (b) b.innerHTML = `${swHtml(vPref === "rand" ? "rand" : cur)}<span>${D.t("venueLabel")}: ${D.venue(vPref)}</span>`;
  const list = $("vlist");
  if (list) {
    list.innerHTML = VOPTS.map(id => `<button type="button" data-v="${id}" class="${id === vPref ? "on" : ""}${id === "rand" ? " wide" : ""}" aria-pressed="${id === vPref}">${swHtml(id)}<span>${D.venue(id)}</span></button>`).join("");
  }
}
function setVenuePref(id) {
  vPref = VOPTS.includes(id) ? id : "rand";
  try { localStorage.setItem(VKEY, vPref); } catch (e) {}
  applyVenue(vPref === "rand" ? pickMatchVenue() : vPref);
}
$("vsai").onclick = () => { G.mode = "ai"; openPick(0); };
$("lvl").onclick = e => { if (e.target.dataset.l) { G.level = e.target.dataset.l; levels(); } };
$("vprev").onclick = () => { const i = (VOPTS.indexOf(vPref) - 1 + VOPTS.length) % VOPTS.length; setVenuePref(VOPTS[i]); };
$("vnext").onclick = () => { const i = (VOPTS.indexOf(vPref) + 1) % VOPTS.length; setVenuePref(VOPTS[i]); };
$("vopen").onclick = () => { syncVenue(); $("vpick").hidden = false; $("vclose").focus(); };
$("vclose").onclick = () => { $("vpick").hidden = true; };
$("vpick").onclick = e => { if (e.target === $("vpick")) $("vpick").hidden = true; };
$("vlist").onclick = e => { const b = e.target.closest("button[data-v]"); if (!b) return; setVenuePref(b.dataset.v); };
$("lang").onclick = e => { const l = e.target.dataset.lang; if (!l || l === D.lang()) return; D.set(l); renderKey(); levels(); syncSound(); syncVenue(); if (G.stage === "pick") openPick(G.who); else if (G.stage === "look") showLook(); else if (G.stage === "play" || G.stage === "place") refresh(); };
$("msnd").onclick = $("hsnd").onclick = () => { Snd && Snd.toggle(); syncSound(); };
document.addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.disabled && b.id !== "msnd" && b.id !== "hsnd") Snd && Snd.tap(); });
$("resume").onclick = () => restore(load());
$("quit").onclick = home; $("ehome").onclick = home; $("newt").onclick = () => openPick(0); $("again").onclick = prepare;
$("how").onclick = $("hhow").onclick = () => { $("help").hidden = false; $("hclose").focus(); }; $("hclose").onclick = () => $("help").hidden = true;
function openLegal(kind) {
  const isPriv = kind === "privacy";
  $("ltitle").textContent = D.t(isPriv ? "privacy" : "support");
  const lines = D.t(isPriv ? "privacyBody" : "supportBody");
  $("lbody").innerHTML = lines.map(s => `<p>${s}</p>`).join("") + `<p><strong>${D.t("contactLabel")}</strong> <a href="mailto:parfumaxapp@gmail.com">parfumaxapp@gmail.com</a></p>`;
  $("legal").hidden = false; $("lclose").focus(); Snd && Snd.tap();
}
$("bpriv").onclick = e => { e.preventDefault(); openLegal("privacy"); };
$("bsup").onclick = e => { e.preventDefault(); openLegal("support"); };
$("lclose").onclick = () => { $("legal").hidden = true; };
$("legal").onclick = e => { if (e.target === $("legal")) $("legal").hidden = true; };
addEventListener("keydown", e => { if (e.key === "Escape") { if (!$("vpick").hidden) $("vpick").hidden = true; else if (!$("legal").hidden) $("legal").hidden = true; else if (!$("help").hidden) $("help").hidden = true; else if (G.stage === "play") { sel = null; abil = false; refresh(); } } });
function renderKey() { $("key").innerHTML = Object.entries(PIP).map(([k, p]) => `<span><i style="background:${p[0]};box-shadow:0 0 0 1px #0005"></i>${D.pip(k, p[1])}</span>`).join(""); }
D.applyDom(); renderKey(); syncSound(); applyVenue(vPref === "rand" ? VIDS[0] : vPref);

/* ---------- kayıt ---------- */
const pack = () => ({ mode: G.mode, level: G.level, teams: G.teams, map: G.map, venue: G.venue, S: G.stage === "play" ? G.S : null });
function save() { try { localStorage.setItem("naak-mac-3", JSON.stringify(pack())); } catch (e) {} }
function load() { try { const s = localStorage.getItem("naak-mac-3"); return s && s.includes('"kurbaga"') ? null : JSON.parse(s); } catch (e) { return null; } }
function restore(s) { Object.assign(G, { mode: s.mode, level: s.level, teams: s.teams, map: s.S.map }); if (s.venue) applyVenue(s.venue); aim(); need(s.S.units.map(u => u.type), () => begin(s.S)); }

/* ---------- küçük resimler ve döngü ---------- */
const thumbs = {};
function shoot(list) {
  const sc = new T.Scene(), c = new T.PerspectiveCamera(26, 1, .1, 20), l = new T.DirectionalLight(lin("#ffe9c8"), 1.5); l.position.set(-2, 4, 4); l.intensity = .66; l.color.set("#fff"); sc.add(l, new T.AmbientLight(0xffffff, .46)); NaakComic.uW.value = .008; NaakComic.uC.value = 3;
  gl.setPixelRatio(1); gl.setSize(224, 224, false);
  for (const k of list) {
    if (NaakFigures.isReal(k)) { const o = NaakFigures.makeReal(k), f = o.o; f.rotation.y = .75; sc.add(f); o.mixer.update(0); c.position.set(.14, .8, 3.1); c.lookAt(.14, .4, 0); gl.render(sc, c); thumbs[k] = $("cv").toDataURL("image/png"); sc.remove(f); continue; }
    const f = NaakFigures.make(k); f.rotation.y = .6; sc.add(f); f.geometry.computeBoundingSphere(); const b = f.geometry.boundingSphere, y = b.center.y; c.position.set(0, y + .75, b.radius * 3.7); c.lookAt(0, y, 0); gl.render(sc, c); thumbs[k] = $("cv").toDataURL("image/png"); sc.remove(f); }
}
const tmp = new T.Vector3();
function toScreen(p) { tmp.copy(p).project(cam); return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H }; }
let prev = performance.now(), sway = 0;
function tick(now) {
  const dt = Math.min(60, now - prev); prev = now;
  for (const t of [...tweens]) { t.t += dt / slow; const k = Math.min(1, t.t / t.ms); t.f(k); if (k >= 1) { tweens.delete(t); t.r(); } }
  if (G.stage === "home" && !calm) sway += dt * .00012;
  const yaw = view.yaw; if (G.stage === "home") view.yaw += Math.sin(sway) * .22; place(base * view.zoom * view.near, view.fx, view.fz); view.yaw = yaw;
  if (!calm) V.forEach(v => { if (v.real || v.dead || busy && v.fig.scale.x > 1.05) return; const b = Math.sin(now * (v.big ? .0017 : .0028) + v.ph); v.fig.scale.set(1 + b * .012, 1 + b * .02, 1 + b * .012); });
  V.forEach(v => { if (v.real && v.g.visible) v.real.mixer.update(calm && G.stage !== "look" ? 0 : dt / 1000 / slow); let d = (v.rot - v.fig.rotation.y) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (Math.abs(d) > .001) v.fig.rotation.y += d * Math.min(1, dt * .014); });
  { const d = base * view.zoom * view.near; NaakComic.uW.value = Math.min(.016, d * .0013); NaakComic.uC.value = 4.2 * gl.getPixelRatio(); }
  env.tick(calm ? 0 : now / 1000);
  if (!$("labs").hidden) V.forEach(v => { v.el.hidden = v.dead; if (v.dead) return; tmp.copy(v.g.position); tmp.y += 1.02 + (v.lift || 0); const s = toScreen(tmp.clone()); v.el.style.transform = `translate(${s.x}px,${s.y}px)`; v.el.style.opacity = v.ghost ? .5 : 1; });
  if (view.sx || view.sy) { cam.translateX(view.sx); cam.translateY(view.sy); cam.updateMatrixWorld(); }
  gl.render(scene, cam);
}
const loop = n => { tick(n); if (!window.NAAK_STOP) requestAnimationFrame(loop); if (document.hidden) { slowN = 0; return; }
  const d = n - loop.p; loop.p = n; if (d > 34 && d < 400) slowN++; else if (slowN) slowN -= .5; // akıcı değilse çözünürlüğü düşür
  if (slowN > 45 && gl.getPixelRatio() > .9) { slowN = 0; quality = Math.max(.85, gl.getPixelRatio() * .75); fit(); } };
addEventListener("resize", fit);
window.NAAK_TEST = { gl, view, redraw, get G() { return G; }, toScreen: (x, y) => toScreen(new T.Vector3(px(x), 0, px(y))), tick, act, refresh, select: i => { sel = i; refresh(); }, get busy() { return busy; }, get ready() { return !waiting; }, thumbs, shoot };
const start = d => { dress(); d && d.S && d.S.winner === null ? restore(d) : home(); fit(); requestAnimationFrame(loop); };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(pack);
hot && hot.ready ? hot.ready(start) : start(hot && hot.data);
}

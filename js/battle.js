/* The talk at the gate. Turn by turn, no clock: the human shows what comes next, you choose.
   Pure rules, no pictures, so that tests can play it thousands of times. */
(function (root) {
"use strict";
const S = root.Story || require("./story.js"), { STYLE, SPECIES, GATES } = S;
const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const edge = (a, b) => (STYLE[a].beats === b ? 1.6 : STYLE[b].beats === a ? 0.6 : 1);
const stats = (key, lvl) => { const r = SPECIES[key].r; return { hp: Math.round((30 + r * 3 + (SPECIES[key].style === "bonk" ? 5 : 0)) * (1 + 0.17 * (lvl - 1))), atk: (8 + r * 0.6 + (SPECIES[key].style === "chaos" ? 0.8 : 0)) * (1 + 0.14 * (lvl - 1)) }; };

/* tries: talks already lost at this gate. The human remembers them and starts a little less serious. */
function start(gate, team, lvl, treats, seed, tries = 0) {
  const g = GATES[gate], B = { gate, g, lvl, ease: 1 - Math.min(0.35, 0.05 * tries), R: rng(seed), treats: Math.min(3, treats), used: 0, round: 0, joy: 0, fort: 0, soft: 1, boost: 1, phase: 0, over: null, log: [], on: 0,
    team: team.map((key) => { const s = stats(key, lvl); return { key, sp: SPECIES[key], hp: s.hp, max: s.hp, atk: s.atk, lock: 0 }; }) };
  foe(B); return B;
}
function foe(B) { const g = B.g, two = B.phase === 1; B.moods = two ? g.moods2 : g.moods; B.max = B.hp = Math.round((two ? g.hp2 : g.hp) * B.ease); B.mi = 0; B.mood = B.moods[0]; B.boost = 1; B.asleep = 0; B.wind = false; B.last = null; plan(B); }
function plan(B) {                         // choose the next thing the human does, and show it
  const p = B.g.plan; if (B.wind) { B.wind = false; B.next = { k: "boom", say: B.g.big[1] }; return; }
  const o = Object.keys(p).filter((k) => k !== B.last && !(k === "tea" && B.hp > B.max * 0.75) && !(k === "form" && alive(B).length < 2) && !(k === "rant" && B.boost > 1.5) || k === "hit"); let t = B.R() * o.reduce((a, k) => a + p[k], 0), k = o[0]; for (const x of o) { t -= p[x]; if (t <= 0) { k = x; break; } }
  B.last = k; B.next = { k, say: k === "hit" ? B.g.hit[Math.floor(B.R() * B.g.hit.length)] : k === "big" ? B.g.big[0] : B.g[k] }; }
const alive = (B) => B.team.filter((f) => f.hp > 0), me = (B) => B.team[B.on];
/* what would this do? used for the numbers on the buttons, and by the test players */
function power(B, i) { const f = me(B), st = i === 0 ? f.sp.style : f.sp.second; return f.atk * (i === 0 ? 1 : 0.85) * edge(st, B.mood) * (B.next.k === "guard" ? 0.35 : 1); }
function threat(B, f = me(B)) { const k = B.next.k; if (k !== "hit" && k !== "boom") return 0; return B.g.atk * B.boost * B.soft * (k === "boom" ? 2.7 : 1) * (edge(B.mood, f.sp.style) > 1 ? 1.35 : edge(B.mood, f.sp.style) < 1 ? 0.75 : 1) * (B.fort > 0 ? 0.5 : 1); }
function options(B) { const f = me(B), o = []; if (B.over) return o; if (f.hp > 0) { o.push({ t: "move", i: 0, off: f.lock > 0 }, { t: "move", i: 1 }, { t: "block" }, { t: "joy", off: B.joy < 4 }, { t: "treat", off: B.treats < 1 || f.hp >= f.max }); } B.team.forEach((x, i) => { if (i !== B.on && x.hp > 0) o.push({ t: "swap", i }); }); return o.filter((x) => !x.off); }

function act(B, a) {
  if (B.over || !options(B).some((o) => o.t === a.t && (o.i === undefined || o.i === a.i))) return null;
  const ev = [], f0 = me(B), free = f0.hp <= 0; let guard = 1, blocked = false; B.round++;
  const hurt = (d, how) => { d = Math.max(1, Math.round(d)); B.hp = Math.max(0, B.hp - d); ev.push({ t: "laugh", d, ...how }); };
  if (a.t === "swap") { B.on = a.i; guard = 0.4; ev.push({ t: "swap", key: me(B).key }); if (free) { B.log = ev; return ev; } }
  const f = me(B);
  if (a.t === "move") { const st = a.i === 0 ? f.sp.style : f.sp.second, x = edge(st, B.mood); ev.push({ t: "move", key: f.key, i: a.i, style: st, x }); hurt(power(B, a.i) * (0.92 + B.R() * 0.16), { x }); if (x > 1) { B.joy = Math.min(4, B.joy + 1); if (B.next.k === "tea" || B.next.k === "rant") { ev.push({ t: "stop", k: B.next.k }); B.next = { k: "none" }; } } }
  if (a.t === "block") { guard = 0.2; blocked = true; ev.push({ t: "block", key: f.key }); }
  if (a.t === "treat") { B.treats--; B.used++; const h = Math.min(f.max - f.hp, Math.round(f.max * 0.55)); f.hp += h; ev.push({ t: "treat", key: f.key, h }); }
  if (a.t === "joy") { B.joy = 0; const k = f.sp.joy; ev.push({ t: "joy", key: f.key, k });
    if (k === "hug") for (const x of alive(B)) x.hp = Math.min(x.max, x.hp + Math.round(x.max * 0.4)); if (k === "wow") hurt(f.atk * 2.9, { x: 2 }); if (k === "nap") { B.next = { k: "none" }; B.wind = false; hurt(f.atk * 1.3, { x: 1 }); } if (k === "fort") { B.fort = 3; hurt(f.atk * 0.9, { x: 1 }); } if (k === "tickle") { B.soft = Math.max(0.5, B.soft * 0.75); hurt(f.atk * 1.4, { x: 1 }); } }
  if (B.hp <= 0) { if (B.g.moods2 && B.phase === 0) { B.phase = 1; for (const x of alive(B)) x.hp = Math.min(x.max, x.hp + Math.round(x.max * 0.25)); foe(B); ev.push({ t: "phase" }); } else { B.over = "win"; ev.push({ t: "win" }); } B.log = ev; return ev; }
  // the human's turn
  const n = B.next; if (n.k !== "none") ev.push({ t: "human", k: n.k, say: n.say });
  if (n.k === "hit" || n.k === "boom") { const d = Math.max(1, Math.round(threat(B) * guard * (0.92 + B.R() * 0.16))); f.hp = Math.max(0, f.hp - d); if (B.fort > 0) B.fort--; ev.push({ t: "tired", key: f.key, d, blocked: guard < 1 }); if (blocked) { B.joy = Math.min(4, B.joy + (n.k === "boom" ? 2 : 1)); if (n.k === "boom") { const h = Math.round(B.max * 0.07); B.hp = Math.max(1, B.hp - h); ev.push({ t: "blush", d: h }); } } }
  if (n.k === "big") B.wind = true;
  if (n.k === "tea") { const h = Math.round(B.max * 0.14); B.hp = Math.min(B.max, B.hp + h); ev.push({ t: "tea", d: h }); }
  if (n.k === "rant") { B.boost *= 1.22; ev.push({ t: "rant" }); }
  if (f.lock > 0) f.lock--; if (n.k === "form") { f.lock = 3; ev.push({ t: "form", key: f.key }); }
  if (f.hp <= 0) { ev.push({ t: "nap", key: f.key }); if (!alive(B).length) { B.over = "lose"; ev.push({ t: "lose" }); B.log = ev; return ev; } }
  if (n.k !== "big") { B.mi++; const m = B.moods[Math.floor(B.mi / 2) % B.moods.length]; if (m !== B.mood) { B.mood = m; ev.push({ t: "mood", m }); } }
  plan(B); B.log = ev; return ev;
}
root.Battle = { start, act, options, power, threat, edge, stats, alive, me, rng };
if (typeof module !== "undefined") module.exports = root.Battle;
})(typeof window !== "undefined" ? window : globalThis);

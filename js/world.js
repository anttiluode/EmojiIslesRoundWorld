/* The planet and everybody on it. Pure rules, no pictures: tests can walk it without a screen.
   A place is a direction from the middle of the planet (n) and a height above sea level. */
(function (root) {
"use strict";
const S = root.Story || require("./story.js"), B = root.Battle || require("./battle.js"), { SPECIES, GATES, HATS } = S;
const R = 62, SEA = 0, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const V = { dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  flat: (t, n) => V.norm(V.add(t, n, -V.dot(t, n))), dist: (a, b) => Math.acos(clamp(V.dot(a, b), -1, 1)) * R,
  step: (n, t, d) => { const a = d / R; return V.norm([n[0] * Math.cos(a) + t[0] * Math.sin(a), n[1] * Math.cos(a) + t[1] * Math.sin(a), n[2] * Math.cos(a) + t[2] * Math.sin(a)]); },
  toward: (n, m) => { const t = V.add(m, n, -V.dot(m, n)); return Math.hypot(...t) < 1e-7 ? V.any(n) : V.norm(t); }, any: (n) => V.flat(Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], n), turn: (t, n, a) => { const c = V.cross(n, t); return V.flat(V.add([t[0] * Math.cos(a), t[1] * Math.cos(a), t[2] * Math.cos(a)], c, Math.sin(a)), n); } };
const at = (co, lon) => { const a = co * Math.PI / 180, b = lon * Math.PI / 180; return [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; };
const HOME = at(8, 0), GN = [at(38, 20), at(74, 80), at(88, 150), at(92, 222), at(158, 300), at(76, 300)], CENTRE = [["meadow", at(14, 10)], ["forest", GN[1]], ["candy", GN[2]], ["dunes", GN[3]], ["frost", at(168, 300)], ["rainbow", GN[5]]];

function noise(seed) { const h = (x, y, z) => { let a = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995) ^ seed; a = Math.imul(a ^ (a >>> 13), 1274126177); return ((a ^ (a >>> 16)) >>> 0) / 4294967296; }, f = (t) => t * t * (3 - 2 * t);
  const n = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = f(x - i), v = f(y - j), w = f(z - k), m = (a, b, t) => a + (b - a) * t; return m(m(m(h(i, j, k), h(i + 1, j, k), u), m(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), m(m(h(i, j, k + 1), h(i + 1, j, k + 1), u), m(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w); };
  return (p, s, o) => { let a = 0, k = 0.5, t = 0; for (let i = 0; i < o; i++) { a += n(p[0] * s + 31.7 * i, p[1] * s + 11.3 * i, p[2] * s + 57.1 * i) * k; t += k; k *= 0.5; s *= 2.03; } return a / t; }; }

function create(seed = 7, saved) {
  const nz = noise(seed), rnd = B.rng(seed * 31 + 5), W = { seed, R, V, HOME, time: 0, ev: [] };
  const land = W.land = (n) => { let best = 9, k = "meadow"; for (const [id, c] of CENTRE) { const d = Math.acos(clamp(V.dot(n, c), -1, 1)) + (nz([n[0] + c[0] * 3, n[1], n[2]], 3, 2) - 0.5) * 0.35 - (id === "meadow" ? 0.08 : 0); if (d < best) { best = d; k = id; } } return k; };
  const cache = new Map(); const height = W.height = (n) => { let h = (nz(n, 2.1, 5) - 0.42) * 26 + (nz(n, 7, 3) - 0.5) * 4; h = h > 0 ? h : h * 0.8; h = clamp(h, -3.2, 9); for (const c of [HOME, ...GN]) { const d = V.dist(n, c); if (d < 20) h += (1.5 - h) * (1 - ss(7, 20, d)); } return h; };
  const floor = (n) => Math.max(height(n), SEA - 0.55);
  const spotIn = (id, dry = true) => { for (let i = 0; i < 4000; i++) { const z = rnd() * 2 - 1, a = rnd() * 6.283, q = Math.sqrt(1 - z * z), n = [q * Math.cos(a), z, q * Math.sin(a)]; if ((!id || land(n) === id) && (!dry || height(n) > 0.4) && [HOME, ...GN].every((c) => V.dist(n, c) > 9)) return n; } return HOME; };
  // ---- things that stand still
  const DECO = { meadow: [["🌳", 1.0, 26], ["🌷", 0.45, 46], ["🌼", 0.4, 46]], forest: [["🌲", 1.25, 120], ["🌳", 1.15, 46], ["🍄", 0.5, 30]], candy: [["🍭", 1.05, 50], ["🧁", 0.8, 22], ["🍩", 0.7, 20], ["🍬", 0.5, 24]], dunes: [["🌵", 0.9, 34], ["🌴", 1.3, 30], ["🐚", 0.4, 18]], frost: [["🎄", 1.1, 44], ["⛄", 0.85, 16], ["🧊", 0.6, 22]], rainbow: [["🌸", 0.6, 40], ["🌺", 0.55, 30], ["🌈", 1.7, 9], ["🍀", 0.45, 24]] }, SOLID = { "🌳": 0.6, "🌲": 0.6, "🍭": 0.45, "🌵": 0.5, "🌴": 0.4, "🎄": 0.6, "🧁": 0.7, "⛄": 0.6 };
  W.deco = []; for (const id in DECO) for (const [e, s, c] of DECO[id]) for (let i = 0; i < c; i++) { const n = spotIn(id); W.deco.push({ e, n, s: s * (0.8 + rnd() * 0.5), a: rnd() * 6.28, h: height(n), solid: SOLID[e] || 0 }); }
  const solid = W.deco.filter((d) => d.solid);
  // ---- things to pick up
  W.items = []; const put = (k, e, n, up = 0.8) => W.items.push({ id: W.items.length, k, e, n, h: floor(n) + up, got: false }); for (const id in DECO) { for (let i = 0; i < 26; i++) put("coin", "🪙", spotIn(id)); for (let i = 0; i < 9; i++) put("treat", ["🍎", "🍓", "🍪"][i % 3], spotIn(id)); for (let i = 0; i < 5; i++) put("star", "⭐", spotIn(id), 1.6 + rnd() * 1.6); for (let i = 0; i < 2; i++) put("gift", "🎁", spotIn(id)); }
  for (let i = 0; i < 4; i++) put("treat", "🍎", V.step(HOME, V.turn(V.any(HOME), HOME, i * 1.5), 6 + i));
  // ---- creatures: every kind lives somewhere, common ones in threes
  W.beasts = []; for (const key in SPECIES) { const sp = SPECIES[key]; for (let i = 0; i < [0, 3, 2, 1, 1][sp.r]; i++) { let n = spotIn(sp.home); if (sp.home === "meadow" && i === 0) n = V.step(HOME, V.toward(HOME, GN[0]), 9 + W.beasts.length * 1.2); if (sp.home === "meadow" && i === 0) n = V.step(n, V.turn(V.any(n), n, W.beasts.length * 2), 4); W.beasts.push({ key, sp, n, home: n, f: V.any(n), h: floor(n), y: 0, vy: 0, t: rnd() * 3, go: null, trust: 0, hops: 0, cool: 0, met: false, seen: 0 }); } }
  W.gates = GATES.map((g, i) => ({ g, i, n: GN[i], h: floor(GN[i]), f: V.toward(GN[i], i ? GN[i - 1] : HOME), open: false, tries: 0 }));
  W.wizard = { n: V.step(HOME, V.turn(V.any(HOME), HOME, 2), 4.5) }; W.wizard.h = floor(W.wizard.n);

  // ---- you
  const P = W.P = { n: V.step(HOME, V.any(HOME), 1), c: null, f: null, y: 0, vy: 0, ground: true, speed: 0, swim: false }; P.c = P.f = V.toward(P.n, W.wizard.n); P.h = floor(P.n);
  W.me = { lvl: 1, xp: 0, coins: 0, treats: 2, friends: [], team: [], gifts: [], hats: [], hat: null, stars: 0, gate: 0, met: false, party: false, done: false };
  W.need = () => 16 + 11 * W.me.lvl; const say = (t, o) => W.ev.push({ t, ...o });
  const xp = W.xp = (n) => { const m = W.me; m.xp += n; while (m.xp >= W.need()) { m.xp -= W.need(); m.lvl++; say("level", { lvl: m.lvl }); } };
  const has = W.has = (id) => W.me.gifts.includes(id);
  function befriend(b) { const m = W.me; b.met = true; b.trust = 1; if (m.friends.includes(b.key)) return; m.friends.push(b.key); if (m.team.length < 3) m.team.push(b.key); say("friend", { key: b.key }); xp([0, 12, 18, 28, 45][b.sp.r]); }
  /* what is within reach right now */
  W.near = () => { const d = (n) => V.dist(P.n, n); if (d(W.wizard.n) < 3.4) return { k: "wizard" }; for (const g of W.gates) if (d(g.n) < 5.5) return { k: "gate", g }; let b = null, bd = 6.5; for (const x of W.beasts) { if (x.met || x.cool > 0) continue; const q = d(x.n); if (q < bd) { bd = q; b = x; } } return b ? { k: "beast", b, d: bd, known: W.me.friends.includes(b.key) } : null; };
  W.feed = () => { const q = W.near(); if (!q || q.k !== "beast" || q.known || q.b.sp.way !== "treat" || W.me.treats < 1) return false; W.me.treats--; q.b.trust += 1 / [0, 1, 2, 3, 4][q.b.sp.r] + 1e-6; say("munch", { b: q.b }); if (q.b.trust >= 1) befriend(q.b); return true; };
  W.answer = (b, i) => { const z = S.QUIZ[b.key]; if (i === z.ok) { befriend(b); return true; } b.cool = 6; return false; };
  W.hello = (b) => { if (!W.me.friends.includes(b.key) || b.met) return false; b.met = true; W.me.coins += 2; say("hello", { b }); return true; };
  W.canTalk = (i) => (i > W.me.gate ? "locked" : i < W.me.gate ? "again" : W.me.team.length < 1 ? "alone" : "talk");
  W.won = (i, used) => { const g = W.gates[i], m = W.me; m.treats = Math.max(0, m.treats - used); if (g.open) return; g.open = true; m.gate = i + 1; m.gifts.push(g.g.gift.id); m.coins += 15 + i * 5; xp(24 + i * 9); say("open", { i }); };
  W.lost = (i, used) => { W.gates[i].tries++; W.me.treats = Math.max(0, W.me.treats - used); xp(8 + i * 4); };
  W.buy = (what) => { const m = W.me; if (what === "treat" && m.coins >= 4) { m.coins -= 4; m.treats++; return true; } if (what === "hat" && m.coins >= 15) { const l = HATS.filter((h) => !m.hats.includes(h)); if (!l.length) return false; m.coins -= 15; m.hats.push(l[0]); m.hat = l[0]; say("hat", { e: l[0] }); return true; } return false; };

  /* one step of time. input: x right, y forward (-1..1), jump held, look: turn of the camera */
  W.step = (dt, i) => {
    W.time += dt; const m = W.me; if (i.look) P.c = V.turn(P.c, P.n, i.look); P.c = V.flat(P.c, P.n); const r = V.cross(P.c, P.n), L = Math.min(1, Math.hypot(i.x || 0, i.y || 0)); let sp = 0;
    if (L > 0.05) { const t = V.flat(V.add([r[0] * i.x, r[1] * i.x, r[2] * i.x], P.c, i.y), P.n); P.f = t; sp = (has("skates") ? 9.6 : 7) * L * (P.swim && !has("goggles") ? 0.55 : 1); let to = V.step(P.n, t, sp * dt);
      for (const d of solid) { if (V.dot(d.n, to) < 0.9985 || P.h + P.y > d.h + d.s * 2.6) continue; const q = V.dist(to, d.n), k = d.solid * d.s + 0.45; if (q < k && q > 1e-4) to = V.step(d.n, V.toward(d.n, to), k); }
      for (const g of W.gates) { const q = V.dist(to, g.n); if (q < 2.3 && q > 1e-4) to = V.step(g.n, V.toward(g.n, to), 2.3); }
      const w = V.dist(to, W.wizard.n); if (w < 1.3 && w > 1e-4) to = V.step(W.wizard.n, V.toward(W.wizard.n, to), 1.3); P.n = to; P.c = V.flat(P.c, to); P.f = V.flat(P.f, to); }
    P.speed = sp; const gh = floor(P.n), dh = gh - P.h; P.swim = height(P.n) < SEA - 0.5 && P.y < 0.2; if (P.ground) P.h += dh * Math.min(1, dt * 14); else { P.y -= dh; P.h = gh; }
    if (i.jump && P.ground && !P.was) { P.vy = 8.2; P.ground = false; say("jump"); for (const b of W.beasts) if (!b.met && b.sp.way === "hop" && V.dist(b.n, P.n) < 6.5) { if (!m.friends.includes(b.key)) { b.hops++; b.trust = b.hops / (2 + b.sp.r); b.vy = 6; b.y = Math.max(b.y, 0.01); b.last = W.time; if (b.trust >= 0.999) befriend(b); } break; } } P.was = !!i.jump;
    if (!P.ground) { P.vy -= 20 * dt; if (i.jump && has("balloons") && P.y < 16) P.vy = Math.min(4.5, P.vy + 34 * dt); else if (i.jump && has("umbrella") && P.vy < -1.6) P.vy = -1.6; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; P.ground = true; P.h = gh; say("land"); } }
    P.glide = !P.ground && i.jump && ((has("umbrella") && P.vy <= -1.5) || has("balloons"));
    const reach = has("magnet") ? 5.5 : 1.5; for (const q of W.items) { if (q.got) { if (q.back && W.time > q.back) q.got = false; continue; } if (V.dot(q.n, P.n) < 0.995) continue; const d = Math.hypot(V.dist(q.n, P.n), P.h + P.y + 0.6 - q.h); if (d > (q.k === "coin" || q.k === "treat" ? reach : 1.8)) continue; q.got = true;
      if (q.k === "coin") { m.coins++; q.back = W.time + 240; } if (q.k === "treat") { m.treats++; q.back = W.time + 90; } if (q.k === "star") { m.stars++; xp(7); } if (q.k === "gift") { const l = HATS.filter((h) => !m.hats.includes(h)); if (l.length) { m.hats.push(l[0]); m.hat = l[0]; say("hat", { e: l[0] }); } else m.coins += 10; xp(5); } say("got", { k: q.k, e: q.e, n: q.n, h: q.h }); }
    for (const b of W.beasts) beast(b, dt);
    if (m.gate >= 6 && !m.party && V.dist(P.n, HOME) < 12) { m.party = true; say("party"); }
  };
  function beast(b, dt) {
    if (b.cool > 0) b.cool -= dt; const d = V.dist(b.n, P.n), way = b.sp.way, open = !b.met && b.cool <= 0 && !W.me.friends.includes(b.key), fly = b.sp.move === "fly" ? 1.3 : 0; let sp = 0;
    if (d > 45) return; b.seen = d;
    if (open && way === "still" && d < 6.5) { if (P.speed < 0.3 && P.ground) b.trust += dt / (1.4 + b.sp.r * 0.8); else b.trust = Math.max(0, b.trust - dt * 0.5); b.f = V.toward(b.n, P.n); if (b.trust >= 1) befriend(b); }
    else if (open && way === "chase" && d < 7.5) { b.run = 5; if (d < 4.2 && P.speed > 1) b.trust += dt / (2.2 + b.sp.r * 0.8); if (b.trust >= 1) befriend(b); const away = V.toward(b.n, P.n).map((x) => -x); b.go = null; if (!b.side || Math.floor(W.time / 1.6) !== b.sk) { b.sk = Math.floor(W.time / 1.6); b.side = (Math.sin(b.sk * 12.9 + b.home[0] * 99) * 0.9); } b.f = V.turn(away, b.n, b.side); if (height(V.step(b.n, b.f, 3)) < 0) b.f = V.turn(b.f, b.n, 1.7); sp = b.key === "snail" ? 1.4 : b.key === "turtle" ? 2.4 : 6.1; }
    else if (open && (way === "treat" || way === "quiz" || way === "hop") && d < 6.5) { b.f = V.toward(b.n, P.n); if (way === "hop" && b.hops && W.time - b.last > 6) { b.hops = 0; b.trust = 0; } }
    else { if (way === "still" || way === "chase") b.trust = Math.max(0, b.trust - dt * 0.12) * (b.met ? 0 : 1); b.t -= dt; if (b.t < 0) { b.t = 2 + rnd() * 4; b.go = rnd() < 0.6 ? V.step(b.home, V.turn(V.any(b.home), b.home, rnd() * 6.28), rnd() * 7) : null; } if (b.go) { if (V.dist(b.n, b.go) < 0.4) b.go = null; else { b.f = V.toward(b.n, b.go); sp = b.key === "snail" ? 0.4 : 1.6; } } }
    if (sp) { const to = V.step(b.n, b.f, sp * dt); if (height(to) > -0.3 || fly || height(b.n) < -0.3) b.n = to; b.f = V.flat(b.f, b.n); }
    b.v = sp; if (b.y > 0 || b.vy > 0) { b.vy -= 20 * dt; b.y = Math.max(0, b.y + b.vy * dt); if (!b.y) b.vy = 0; } else if (sp && b.sp.move === "hop") { b.vy = 4; b.y = 0.01; } b.h = floor(b.n) + fly; }
  W.save = () => JSON.stringify({ v: 1, seed, me: W.me, p: P.n, got: W.items.filter((q) => q.got && !q.back).map((q) => q.id), open: W.gates.map((g) => g.open), tries: W.gates.map((g) => g.tries) });
  if (saved) { const d = JSON.parse(saved); Object.assign(W.me, d.me); P.n = V.norm(d.p); P.c = P.f = V.any(P.n); P.h = floor(P.n); for (const id of d.got) W.items[id].got = true; d.open.forEach((o, k) => (W.gates[k].open = o)); (d.tries || []).forEach((t, k) => (W.gates[k].tries = t)); for (const b of W.beasts) if (W.me.friends.includes(b.key) && !W.beasts.some((x) => x.key === b.key && x.met)) b.met = true; }
  W.floor = floor; return W;
}
root.World = { create, R, V }; if (typeof module !== "undefined") module.exports = root.World;
})(typeof window !== "undefined" ? window : globalThis);

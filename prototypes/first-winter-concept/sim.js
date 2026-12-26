// PROTOTYPE - NOT FOR PRODUCTION
// Question: does giving land a purpose, under uncertain weather and with too few hands, feel like strategy?
// Rules only: no drawing, no clock. Works in the browser (window.Sim) and in Node (require).
(function (root) {
const N = 64, SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
const KINDS = {
  hall:     { name: 'Hall', w: 3, h: 3, timber: 0, work: 0 },
  cottage:  { name: 'Cottage', w: 2, h: 2, timber: 12, work: 8 },
  granary:  { name: 'Granary', w: 2, h: 2, timber: 16, work: 10 },
  store:    { name: 'Storehouse', w: 3, h: 2, timber: 14, work: 8 },
  byre:     { name: 'Byre', w: 3, h: 2, timber: 14, work: 9 },
  smoke:    { name: 'Smokehouse', w: 1, h: 2, timber: 8, work: 5 },
  camp:     { name: "Woodcutters' camp", w: 2, h: 2, timber: 4, work: 2 },
  gather:   { name: "Gatherers' hut", w: 1, h: 2, timber: 3, work: 2 },
  fish:     { name: 'Fishing hut', w: 1, h: 2, timber: 4, work: 2 },
  farm:     { name: 'Farmstead', w: 3, h: 2, timber: 14, work: 7 },
};
// Settlement forms. Only scores differ, never costs.
const FORMS = {
  row:       { label: 'a village along the road', front: .5, track: 5, close: .5, gap: 1 },
  green:     { label: 'homes around a green', front: .3, track: 0, close: 0, gap: 1, ring: 4.2 },
  cluster:   { label: 'homes huddled by the hall', front: .3, track: 0, close: 3, gap: 0 },
  scattered: { label: 'farms spread across the land', front: .2, track: 0, close: .3, gap: 7 },
};
const NAMES = 'Alder,Birch,Cooper,Dunn,Fuller,Garth,Hale,Ingram,Kemp,Lorne,Marsh,Nash,Oakes,Pike,Reeve,Sutter,Thorne,Wick,Yarrow,Ashby,Barrow,Croft,Drake,Elwin'.split(',');
const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const I = (x, y) => y * N + x, inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function rnd(G, s) {
  let t = (G.r[s] = (G.r[s] + 0x6D2B79F5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const int = (G, s, a, b) => a + Math.floor(rnd(G, s) * (b - a + 1));

/* ---------- world ---------- */
function noise(G, cell) {
  const m = Math.ceil(N / cell) + 2, g = Array.from({ length: m * m }, () => rnd(G, 'land'));
  return (x, y) => {
    const a = x / cell, b = y / cell, i = a | 0, j = b | 0; let u = a - i, v = b - j;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (g[j * m + i] * (1 - u) + g[j * m + i + 1] * u) * (1 - v) + (g[(j + 1) * m + i] * (1 - u) + g[(j + 1) * m + i + 1] * u) * v;
  };
}
function makeLand(G) {
  const a = noise(G, 15), b = noise(G, 6), c = noise(G, 11), C = N / 2;
  const off = (rnd(G, 'land') < .5 ? -1 : 1) * int(G, 'land', 11, 16), ph = rnd(G, 'land') * 6, along = rnd(G, 'land') < .5;
  G.water = Array(N * N).fill(0); G.tree = Array(N * N).fill(0); G.fert = Array(N * N).fill(0);
  G.path = Array(N * N).fill(0); G.use = Array(N * N).fill(0); G.height = Array(N * N).fill(0); G.area = Array(N * N).fill(0);
  const hill = noise(G, 13);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const [t, o] = along ? [x, y] : [y, x], i = I(x, y);
    const mid = C + off + 4 * Math.sin(t / 9 + ph) + 1.5 * Math.sin(t / 4 + ph * 2);
    if (Math.abs(o - mid) < 1.5) G.water[i] = 1;
    const hgt = clamp((Math.abs(o - mid) - 1) / 27 + (hill(x, y) - .5) * .5, 0, 1); G.height[i] = Math.round(hgt * 1000) / 1000;
    G.fert[i] = Math.round(clamp(.92 - .5 * hgt + .3 * (c(x, y) - .5), .3, 1) * 1000) / 1000;
    if (!G.water[i] && .6 * a(x, y) + .4 * b(x, y) > .55 && Math.hypot(x - C, y - C) > 7) G.tree[i] = 1;
  }
  G.along = along;
}
function count(G, test, r = 20) {
  let n = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - N / 2, y - N / 2) < r && test(I(x, y))) n++; return n;
}

/* ---------- walking ---------- */
// Cheapest walk. toll: how much each tile costs; people reuse paths, so lanes join.
function walkCost(G, i, build) {
  if (G.use[i] > 0) return Infinity;
  if (G.water[i] === 1) return build ? 14 : Infinity;
  return G.path[i] ? .5 : G.use[i] < 0 ? 4 : G.tree[i] === 1 ? 1.6 : 1 + (build ? .25 * G.fert[i] : 0);
}
function spread(G, from, build, goal = -1) {
  const d = new Float64Array(N * N).fill(Infinity), prev = new Int32Array(N * N).fill(-1), q = [[0, from]];
  d[from] = 0;
  const push = e => { let k = q.push(e) - 1; while (k) { const p = (k - 1) >> 1; if (q[p][0] <= e[0]) break; q[k] = q[p]; k = p; } q[k] = e; };
  const pop = () => { const top = q[0], e = q.pop(); if (q.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= q.length) break; if (c + 1 < q.length && q[c + 1][0] < q[c][0]) c++; if (q[c][0] >= e[0]) break; q[k] = q[c]; k = c; } q[k] = e; } return top; };
  while (q.length) {
    const [c, i] = pop(); if (i === goal) break; if (c > d[i]) continue;
    const x = i % N, y = (i / N) | 0;
    for (const [dx, dy] of D4) {
      if (!inside(x + dx, y + dy)) continue;
      const j = I(x + dx, y + dy), e = c + walkCost(G, j, build);
      if (e < d[j]) { d[j] = e; prev[j] = i; push([e, j]); }
    }
  }
  return { d, prev };
}
function route(G, a, b) {
  const { d, prev } = spread(G, a, false, b); if (d[b] === Infinity) return null;
  const r = []; for (let i = b; i !== -1; i = prev[i]) r.push(i); return r.reverse();
}
function wear(G, a, b, kind = 1, build = false) {
  const { d, prev } = spread(G, a, build, b); if (d[b] === Infinity) return false;
  for (let i = b; i !== -1; i = prev[i]) { if (G.use[i] < 0) continue; if (G.water[i]) G.water[i] = 2; if (!G.path[i]) G.path[i] = kind; G.tree[i] = 0; }
  return true;
}

/* ---------- buildings and sites ---------- */
function rim(x, y, w, h) { // tiles that touch a side, with that side: 0 north 1 east 2 south 3 west
  const r = []; for (let i = 0; i < w; i++) r.push([x + i, y - 1, 0], [x + i, y + h, 2]);
  for (let j = 0; j < h; j++) r.push([x + w, y + j, 1], [x - 1, y + j, 3]);
  return r.filter(t => inside(t[0], t[1]));
}
function putBuilding(G, kind, s, done) {
  const K = KINDS[kind], b = { id: G.nextId++, kind, x: s.x, y: s.y, w: s.w, h: s.h, work: done ? 0 : K.work, total: K.work };
  for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const t = I(b.x + i, b.y + j); G.use[t] = b.id; G.tree[t] = 0; }
  const hall = G.buildings[0], tx = hall ? hall.x + 1 : b.x + 1, ty = hall ? hall.y + 1 : b.y + 9;
  const near = hall ? spread(G, hall.door, false).d : null;
  const c = rim(b.x, b.y, b.w, b.h).filter(([x, y]) => !G.use[I(x, y)] && !G.water[I(x, y)] && (!near || near[I(x, y)] < Infinity));
  c.sort((p, q) => (G.path[I(q[0], q[1])] ? 1 : 0) - (G.path[I(p[0], p[1])] ? 1 : 0) || Math.hypot(p[0] - tx, p[1] - ty) - Math.hypot(q[0] - tx, q[1] - ty));
  const [dx, dy, side] = c[0]; b.door = I(dx, dy); b.side = side;
  G.buildings.push(b);
  if (hall) wear(G, b.door, hall.door);
  G.version++; return b;
}
function treesNear(G, x, y, r) {
  let n = 0; for (let j = Math.max(0, y - r); j <= Math.min(N - 1, y + r); j++) for (let i = Math.max(0, x - r); i <= Math.min(N - 1, x + r); i++) if (G.tree[I(i, j)] === 1) n++; return n;
}
function findSite(G, kind, area = 0) {
  const K = KINDS[kind], F = FORMS[G.form], hall = G.buildings[0], hx = hall.x + 1.5, hy = hall.y + 1.5, out = [];
  const homes = G.buildings.filter(b => b.kind === 'cottage'), reach = spread(G, hall.door, false).d;
  const same = G.buildings.filter(b => b.kind === kind), village = kind === 'cottage' || kind === 'granary' || kind === 'store' || kind === 'farm' || kind === 'byre' || kind === 'smoke';
  for (const [w, h] of K.w === K.h ? [[K.w, K.h]] : [[K.w, K.h], [K.h, K.w]])
    for (let y = 2; y < N - h - 2; y++) next: for (let x = 2; x < N - w - 2; x++) {
      const cx = x + w / 2, cy = y + h / 2, dh = Math.hypot(cx - hx, cy - hy); if (dh > (area ? 28 : 20)) continue; if (area && G.area[I(cx | 0, cy | 0)] !== area) continue;
      let f = 0, trees = 0;
      for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
        const t = I(x + i, y + j), core = i >= 0 && j >= 0 && i < w && j < h;
        if (G.use[t] > 0) continue next;                       // a gap of one tile keeps lanes open
        if (core) { if (G.use[t] || G.path[t] || G.water[t]) continue next; if (G.tree[t] === 1) trees++; f += G.fert[t]; }
      }
      if (village && trees) continue;
      const R = rim(x, y, w, h); if (!R.some(t => reach[I(t[0], t[1])] < Infinity && !G.use[I(t[0], t[1])])) continue;
      const front = R.some(t => G.path[I(t[0], t[1])]), track = R.some(t => G.path[I(t[0], t[1])] === 2);
      let s = kind === 'cottage' || kind === 'granary' ? -2 * f / (w * h) : 0;
      if (village) {
        s += F.front * front + F.track * track - .12 * F.close * dh;
        const gd = Math.hypot(cx - G.green[0], cy - G.green[1]);
        if (F.ring) { if (gd < 3.4) continue; if (kind === 'cottage') s -= 2.2 * Math.abs(gd - F.ring - 1); else s -= .3 * dh; }
        if (kind === 'cottage' && homes.length) {
          const m = Math.min(...homes.map(b => Math.hypot(cx - b.x - 1, cy - b.y - 1)));
          s -= .35 * Math.abs(m - 2 - F.gap);
        }
        if (kind !== 'cottage') s -= .1 * dh;
      } else {
        for (const b of same) { const m = Math.hypot(cx - b.x, cy - b.y); if (m < 8) s -= (8 - m) * .8; }
        if (kind === 'fish') { if (!R.some(t => G.water[I(t[0], t[1])] === 1)) continue; s -= .15 * dh; }
        else { const n = treesNear(G, cx | 0, cy | 0, 6); if (n < 5) continue; s += .06 * Math.min(n, 70) - .16 * dh - .5 * trees; }
      }
      out.push({ s, x, y, w, h });
    }
  if (!out.length) return null;
  out.sort((p, q) => q.s - p.s);
  const best = out[0].s, pick = out.slice(0, 12).filter(c => c.s > best - 1), W = pick.map(c => Math.exp(2 * (c.s - best)));
  let r = rnd(G, 'site') * W.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pick.length; i++) if ((r -= W[i]) <= 0) return pick[i];
  return pick[0];
}
// The site is drawn once per kind and place, and kept until used, so cancelling cannot fish for a better one.
function site(G, kind, area = 0) {
  const key = kind + area, c = G.sites[key];
  if (c && c.version === G.version) return c.at;
  const free = i => !G.use[i] && !G.path[i];
  if (c && c.at && (c.at.tiles ? c.at.tiles.every(free) : [...Array(c.at.w * c.at.h).keys()].every(k => free(I(c.at.x + k % c.at.w, c.at.y + (k / c.at.w | 0)))))) { c.version = G.version; return c.at; }
  const at = kind === 'field' ? findField(G, area) : findSite(G, kind, area);
  G.sites[key] = { version: G.version, at }; return at;
}
// A field grows outward from a good spot, inside its stretch of land, following the soil.
function findField(G, area) {
  const ok = i => G.area[i] === area && !G.use[i] && !G.path[i] && !G.water[i], T = []; for (let i = 0; i < N * N; i++) if (ok(i)) T.push(i);
  let done = null;
  for (let k = 0; k < 14 && T.length >= 64; k++) {
    const st = T[int(G, 'site', 0, T.length - 1)], cx = st % N, cy = (st / N) | 0, seen = new Set([st]), q = [[0, st]], tiles = [];
    while (q.length && tiles.length < 64) {
      let m = 0; for (let e = 1; e < q.length; e++) if (q[e][0] < q[m][0]) m = e;
      const i = q.splice(m, 1)[0][1]; tiles.push(i); const x = i % N, y = (i / N) | 0;
      for (const [dx, dy] of D4) { const a = x + dx, b = y + dy, j = I(a, b); if (a > 1 && b > 1 && a < N - 2 && b < N - 2 && !seen.has(j) && ok(j) && !rim(a, b, 1, 1).some(t => G.use[I(t[0], t[1])] > 0)) { seen.add(j); q.push([Math.max(Math.abs(a - cx), Math.abs(b - cy)) - 2 * G.fert[j] + (G.tree[j] === 1 ? 3 : 0), j]); } }
    }
    if (tiles.length < 64) continue;
    const forest = tiles.filter(i => G.tree[i] === 1).length, far = Math.max(...tiles.map(i => Math.max(Math.abs(i % N - cx), Math.abs((i / N | 0) - cy)))), sc = forest + far * 3;
    if (!done || sc < done.sc) done = { sc, tiles, forest, x: cx, y: cy, w: 1, h: 1 };
  }
  return done;
}

/* ---------- stretches of land ---------- */
// Six or so named stretches, drawn from the lie of the land: near each other, alike in height and forest.
const AREA_NAMES = { wood: ['Crow Wood', 'Oldmother Wood', 'Hart Wood', 'Ashen Wood', 'Wolfden', 'Kingsholt'], low: ['Heron Flat', 'Long Meadow', 'Mill Water', 'Sallow Bottom', 'Otter Mead', 'Reed End'], mid: ['Hall Acre', 'Southing', 'Barrow Side', 'Thorn Slope', 'Lark Field', 'Fairlea'], high: ['Stony Rise', 'Windy Knoll', 'Gallows Hill', 'High Moor', 'Sheepcote Hill', 'Bleak Down'] };
const level = h => h < .3 ? 'low' : h < .58 ? 'mid' : 'high';
function makeAreas(G) {
  const hall = G.buildings[0], hx = hall.x + 1.5, hy = hall.y + 1.5, reach = spread(G, hall.door, false).d, P = [];
  for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) { const i = I(x, y), d = Math.hypot(x - hx, y - hy); if (d < 6 || d > 25 || G.water[i] || reach[i] === Infinity) continue;
    P.push({ i, x, y, t: treesNear(G, x, y, 2) / 25 * 13, h: G.height[i] * 26 }); }
  let S = []; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + rnd(G, 'land'), q = P.reduce((b, p) => { const d = Math.hypot(p.x - hx - 15 * Math.cos(a), p.y - hy - 15 * Math.sin(a)); return d < b[0] ? [d, p] : b; }, [1e9, null])[1]; S.push({ ...q }); }
  const D = (p, q) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.t - q.t) ** 2 + (p.h - q.h) ** 2;
  for (let n = 0; n < 12; n++) { for (const p of P) { p.k = 0; for (let k = 1; k < S.length; k++) if (D(p, S[k]) < D(p, S[p.k])) p.k = k; }
    const small = S.map((_, k) => P.filter(p => p.k === k).length); if (n > 5 && n < 10) { const w = small.indexOf(Math.min(...small)); if (small[w] < 90) { S.splice(w, 1); continue; } }
    S = S.map((q, k) => { const L = P.filter(p => p.k === k); if (!L.length) return q; const o = {}; for (const f of ['x', 'y', 't', 'h']) o[f] = L.reduce((a, p) => a + p[f], 0) / L.length; return o; }); }
  G.areas = []; const names = {}; for (const t in AREA_NAMES) names[t] = AREA_NAMES[t].slice();
  S.forEach((q, k) => { const L = P.filter(p => p.k === k); if (L.length < 60) return; const id = G.areas.length + 1; for (const p of L) G.area[p.i] = id;
    const trees = L.filter(p => G.tree[p.i] === 1).length, h = L.reduce((a, p) => a + G.height[p.i], 0) / L.length, lv = level(h), type = trees / L.length > .45 ? 'wood' : lv, pool = names[type];
    const c = L.reduce((b, p) => { const d = Math.hypot(p.x - q.x, p.y - q.y); return d < b[0] ? [d, p] : b; }, [1e9, null])[1];
    G.areas.push({ id, name: pool.splice(int(G, 'land', 0, pool.length - 1), 1)[0], type, level: lv, h, x: c.x, y: c.y, trees0: trees, dist: Math.hypot(q.x - hx, q.y - hy), river: L.some(p => rim(p.x, p.y, 1, 1).some(t => G.water[I(t[0], t[1])] === 1)), use: 'none', want: 1, hay: 0, ditch: 0 }); });
}
function land(G, a) { // counted again when something changes
  const key = G.version + '|' + (G.treeVersion || 0); if (a.c && a.c.key === key) return a.c;
  let open = 0, trees = 0, f = 0, n = 0; for (let i = 0; i < N * N; i++) if (G.area[i] === a.id && !(G.use[i] > 0) && !G.path[i]) { n++; f += G.fert[i]; if (G.tree[i] === 1) trees++; else open++; }
  return a.c = { key, open, trees, soil: n ? f / n : 0 };
}
const fieldsOf = (G, a) => G.fields.filter(f => f.area === a.id);
const maxFields = (G, a) => Math.max(fieldsOf(G, a).length, Math.min(3, Math.floor(land(G, a).open / 85)));
const walk = a => clamp(1 - .02 * Math.max(0, a.dist - 9), .6, 1);

/* ---------- start ---------- */
const CROPS = {
  barley: { name: 'Barley', base: 5.2, seed: 38, poor: 0, risk: 1, soil: -12, food: 'grain' },
  rye:    { name: 'Rye', base: 4.1, seed: 32, poor: .45, risk: .4, soil: -7, food: 'grain' },
  peas:   { name: 'Peas', base: 3.3, seed: 28, poor: .2, risk: .7, soil: 12, food: 'peas' },
};
// How the year's weather treats each height. This one table is why it pays not to trust one stretch of land.
const WEATHER = { wet: { low: .35, mid: .95, high: 1.2 }, fair: { low: 1, mid: 1.05, high: .9 }, dry: { low: 1.05, mid: .85, high: .5 } };
const HAYW = { wet: { low: .6, mid: .9, high: 1 }, fair: { low: 1.2, mid: 1, high: .7 }, dry: { low: 1.1, mid: .7, high: .35 } };
const PRIOR = { sky: { wet: .3, fair: .4, dry: .3 }, cold: { mild: .3, normal: .45, hard: .25 } }, SEVERITY = { mild: .75, normal: 1, hard: 1.45 };
function draw(G, what) { let r = rnd(G, 'sky'); for (const k in PRIOR[what]) if ((r -= PRIOR[what][k]) <= 0) return k; return 'fair'; }
// A sign points at the truth with chance p. The odds shown are what a careful listener would believe.
function sign(G, what, p) {
  const P = PRIOR[what], all = Object.keys(P); let says = G[what]; if (rnd(G, 'sky') > p) { const o = all.filter(k => k !== says); says = o[int(G, 'sky', 0, 1)]; }
  const w = all.map(k => P[k] * (k === says ? p : (1 - p) / 2)), t = w.reduce((a, b) => a + b, 0); G.odds[what] = Object.fromEntries(all.map((k, i) => [k, w[i] / t])); G.says[what] = says;
}
function newGame(seed) {
  for (let tryNo = 0; tryNo < 200; tryNo++) {
    let h = 2166136261; for (const c of seed + '#' + tryNo) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const G = { v: 2, seed, r: { land: h, site: h ^ 0x51ab, sky: h ^ 0x77e1, folk: h ^ 0x1c3d }, day: 0, nextId: 1, version: 1, buildings: [], fields: [], ditches: [], households: [],
      food: { grain: 330, peas: 0, forage: 0, fish: 0, milk: 0, meat: 0 }, timber: 34, firewood: 30, hay: 10, herd: 5, starve: 0, hands: {}, was: {}, heat: 1, ration: 1, odds: {}, says: {}, council: true, sites: {}, log: [], promises: [], asked: {},
      stats: { deaths: 0, left: 0, spoiled: 0, harvest: 0, low: 60, missFood: 0, missFuel: 0 }, over: null };
    makeLand(G);
    const C = N / 2 - 2;
    if (count(G, i => G.tree[i] === 1) < 150 || count(G, i => G.water[i] === 1) < 25 || count(G, i => !G.tree[i] && !G.water[i]) < 620) continue;
    let bad = false; for (let y = C - 3; y < C + 7; y++) for (let x = C - 3; x < C + 7; x++) if (G.water[I(x, y)]) bad = true;
    if (bad) continue;
    const roll = rnd(G, 'site'); G.form = roll < .28 ? 'row' : roll < .52 ? 'green' : roll < .76 ? 'cluster' : 'scattered';
    const a = rnd(G, 'site') * 6.283; G.green = [C + 1.5 + 5 * Math.cos(a), C + 1.5 + 5 * Math.sin(a)];
    const hall = putBuilding(G, 'hall', { x: C, y: C, w: 3, h: 3 }, true);
    const e = [[0, int(G, 'site', 22, 42)], [N - 1, int(G, 'site', 22, 42)]].map(p => G.along ? p : [p[1], p[0]]);
    if (!wear(G, hall.door, I(...e[0]), 2, true) || !wear(G, hall.door, I(...e[1]), 2, true)) continue;
    let ok = true; for (const k of ['cottage', 'cottage', 'cottage', 'cottage', 'cottage', 'farm']) { const s = site(G, k); if (!s) { ok = false; break; } G.sites[k + 0] = null; putBuilding(G, k, s, true); }
    if (!ok) continue;
    makeAreas(G); const can = G.areas.filter(q => q.type !== 'wood' && maxFields(G, q) > 0), W = G.areas.filter(q => q.type === 'wood');
    // Every world must offer real alternatives: a wood, low ground, and ploughland that is not low.
    if (G.areas.length < 5 || !W.length || G.areas.filter(q => q.trees0 >= 70).length < 2 || !can.some(q => q.level === 'low') || can.filter(q => q.level !== 'low').length < 1 || can.length < 3) continue;
    const home = can.slice().sort((p, q) => p.dist + (p.level === 'mid' ? 0 : 6) - q.dist - (q.level === 'mid' ? 0 : 6))[0], f = site(G, 'field', home.id); if (!f) continue;
    G.sites['field' + home.id] = null; addField(G, f, home, true); home.use = 'barley'; const common = can.filter(q => q !== home).sort((p, q) => land(G, q).open - land(G, p).open)[0]; common.use = 'graze';
    for (const q of G.areas) G.hands[q.id] = 0;
    const names = NAMES.slice(); for (let k = 0; k < 5; k++) G.households.push({ name: names.splice(int(G, 'folk', 0, names.length - 1), 1)[0], members: 4, w: 54 + k * 3, home: G.buildings[k + 1].id });
    G.names = names; springDraw(G);
    say(G, 'good', 'Five families have settled here. Winter comes in 36 days.'); return G;
  }
  throw new Error('no land for ' + seed);
}
function springDraw(G) { G.sky = draw(G, 'sky'); G.cold = draw(G, 'cold'); sign(G, 'sky', .65); G.odds.cold = { ...PRIOR.cold }; G.says.cold = null; }
function addField(G, f, a, done) {
  const id = G.nextId++, trees = f.forest || 0, w = trees > 12 ? 14 : 4;
  G.fields.push({ id, area: a.id, tiles: f.tiles, work: done ? 0 : w, total: w, trees, fert: Math.round(100 * f.tiles.reduce((s, i) => s + G.fert[i], 0) / 64), sow: 0, left: 0, care: 0, crop: null, got: 0 });
  for (const i of f.tiles) { G.use[i] = -id; if (done) G.tree[i] = 0; } G.version++;
}
function say(G, tone, text) { if (G.ghost) return; G.log.push({ day: G.day, tone, text }); if (G.log.length > 60) G.log.shift(); }

/* ---------- facts ---------- */
const season = G => ((G.day / 12) | 0) % 4, sum = L => L.reduce((a, b) => a + b, 0);
const people = G => sum(G.households.map(h => h.members)), workers = G => sum(G.households.map(h => Math.min(2, h.members)));
const foodSum = G => sum(Object.values(G.food));
const have = (G, k) => G.buildings.filter(b => b.kind === k && b.work <= 0);
const mood = G => G.households.length ? sum(G.households.map(h => .5 + .5 * Math.min(h.w, 60) / 60)) / G.households.length : 0;
const wellbeing = G => G.households.length ? sum(G.households.map(h => h.w)) / G.households.length : 0;
const foodCap = G => 350 + 500 * have(G, 'granary').length, goodsCap = G => 200 + 250 * have(G, 'store').length;
const busy = G => sum(Object.values(G.hands)), free = G => workers(G) - busy(G);
const project = G => [...G.buildings.filter(b => KINDS[b.kind].timber > 5), ...G.ditches].find(b => b.work > 0);
function fuelNeed(G, s, cold = G.cold) { return [.5, 0, .5, 2 * SEVERITY[cold]][s]; }
function fuelToSpring(G, cold = 'normal') { let n = 0; for (let d = G.day % 48; d < 48; d++) n += fuelNeed(G, (d / 12) | 0, cold); return n * G.households.length * G.heat; }
const seedNeed = G => sum(G.areas.map(a => CROPS[a.use] ? CROPS[a.use].seed * Math.min(a.want, maxFields(G, a)) : 0));
const hayNeed = G => G.herd * (have(G, 'byre').length ? 1.4 : 2) * (season(G) === 3 ? 12 - G.day % 12 : 12);
const grazing = G => 1.5 + sum(G.areas.map(a => (a.use === 'graze' ? land(G, a).open / 22 : 0) + (CROPS[a.use] ? 0 : fieldsOf(G, a).length) + fieldsOf(G, a).filter(f => !f.sow && !f.work).length));
const plough = G => 16 / (1 + .6 * Math.min(1, G.herd / 6));
// Woods felled bare on the slopes shed their water onto the low ground.
const bare = G => clamp(sum(G.areas.map(a => a.trees0 - Math.min(a.trees0, land(G, a).trees))) / Math.max(1, sum(G.areas.map(a => a.trees0))), 0, 1);
function cropFactor(G, a, crop, sky) {
  let w = WEATHER[sky][a.level]; if (sky === 'wet' && a.level === 'low') { w -= .25 * bare(G); if (a.ditch) w += .35; }
  return 1 + (w - 1) * CROPS[crop].risk;
}
function yieldOf(G, a, crop, sky, fert, care = 0) { const K = CROPS[crop], soil = K.poor + (1 - K.poor) * fert / 100; return 64 * K.base * soil * cropFactor(G, a, crop, sky) * (1 + .2 * care); }
const fertOf = (G, a) => { const F = fieldsOf(G, a); return F.length ? sum(F.map(f => f.fert)) / F.length : 100 * land(G, a).soil; };
const woodPlaces = (G, a) => Math.floor(land(G, a).trees / 35);

/* ---------- orders ---------- */
function setHands(G, id, n) { G.hands[id] = clamp(n, 0, G.hands[id] + free(G)); }
function setUse(G, a, use) { if (!G.council) return false; a.use = use; if (['none', 'graze'].includes(use)) G.hands[a.id] = 0; if (CROPS[use]) a.want = clamp(a.want, 1, Math.max(1, maxFields(G, a))); return true; }
function begin(G) { G.council = false; }
function order(G, kind) { const K = KINDS[kind], s = site(G, kind); if (!s || G.timber < K.timber || project(G)) return false; G.timber -= K.timber; G.sites[kind + 0] = null; putBuilding(G, kind, s, false); say(G, 'plain', `${K.name} begun ${where(G, s)}.`); return true; }
function orderDitch(G, a) { if (a.ditch || project(G) || G.timber < 6) return false; G.timber -= 6; G.ditches.push({ area: a.id, work: 10, total: 10 }); return true; }
function slaughter(G) { if (G.herd < 1) return false; G.herd--; G.food.meat += 28; return true; }
function where(G, s) {
  const h = G.buildings[0], dx = s.x + s.w / 2 - h.x - 1.5, dy = s.y + s.h / 2 - h.y - 1.5, d = Math.hypot(dx, dy);
  const dir = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
  return d < 7 ? 'close to the hall' : `to the ${dir}, ${d < 12 ? 'a short walk' : d < 16 ? 'a fair walk' : 'a long walk'} away`;
}
// The elder's way of sharing out hands for the uses the lord has chosen. Sound, never clever. Also used to look ahead.
function elder(G) {
  const s = season(G), left = 12 - G.day % 12, m = Math.max(.5, mood(G)); let n = workers(G); const want = {}, add = (a, k) => { k = clamp(Math.ceil(k - .15), 0, n); want[a.id] = (want[a.id] || 0) + k; n -= k; };
  if (project(G) && s < 3) n -= Math.min(n, s === 1 ? 2 : 1);
  const A = u => G.areas.filter(a => u.includes(a.use)), fields = A(['barley', 'rye', 'peas']);
  const woods = A(['fell', 'coppice']).sort((p, q) => p.use < q.use ? 1 : -1), goal = Math.max(0, fuelToSpring(G) * 1.1 - G.firewood) + (G.timber < 12 && s < 2 ? 12 : 0), season0 = [.25, .45, .8, 1][s];
  if (s === 0 || s === 2) for (const a of fields) { const w = s === 0 ? sum(fieldsOf(G, a).slice(0, a.want).map(f => f.work + (1 - f.sow) * plough(G))) + Math.max(0, a.want - fieldsOf(G, a).length) * (4 + plough(G)) : sum(fieldsOf(G, a).map(f => f.left / 6)); add(a, w / left / m / walk(a)); }
  if (woods.length) add(woods[0], Math.min(woods[0].use === 'fell' ? 6 : woodPlaces(G, woods[0]) + 1, goal * season0 / (woods[0].use === 'fell' ? 5 : 3) / left / m));
  if (s === 1) for (const a of A(['hay'])) add(a, Math.min(a.hay, hayNeed(G) - G.hay) / 6 / left / m / walk(a));
  for (const a of A(['gather', 'fish'])) add(a, a.use === 'fish' ? 2.1 : Math.min(3, woodPlaces(G, a)));
  if (s === 1) for (const a of fields) add(a, sum(fieldsOf(G, a).filter(f => f.sow).map(f => (1 - f.care) * 6)) / left / m);
  for (const a of G.areas) G.hands[a.id] = want[a.id] || 0;
}

/* ---------- one day ---------- */
function day(G) {
  if (G.over) return; const s = season(G), m = mood(G), H = G.hands, fresh = G.day % 12 === 0;
  let spare = free(G) - (G.guard > 0 ? 2 : 0); if (G.guard > 0) G.guard--;
  const hurry = G.hurry > 0; if (hurry) G.hurry--;
  const room = () => Math.max(0, goodsCap(G) - G.timber - G.firewood);
  const reap = (a, d) => { for (const f of fieldsOf(G, a)) { if (f.left <= 0 || d <= 0) continue; const t = Math.min(d * 6, f.left), K = CROPS[f.crop]; f.left -= t; d -= t / 6;
    const y = t / 64 * yieldOf(G, a, f.crop, G.sky, f.fert, f.care); G.food[K.food] += y; f.got += y; G.stats.harvest += y; } return d; };
  if (hurry) { let d = (busy(G) + spare) * m; for (const a of G.areas) d = reap(a, d); spare = 0; }
  else for (const a of G.areas) {
    // Hands sent somewhere new in the middle of a season lose that day.
    const n = Math.max(0, H[a.id] - (fresh ? 0 : Math.max(0, H[a.id] - (G.was[a.id] || 0)))); if (!n) continue;
    const w = m * walk(a); let d = n * w; const u = a.use;
    if (CROPS[u]) {
      const K = CROPS[u], F = fieldsOf(G, a);
      if (s === 0) {
        while (d > .01) {
          let f = F.find(q => q.work > 0) || F.filter(q => q.sow < 1).sort((p, q) => q.sow - p.sow || q.fert - p.fert)[0]; const active = F.filter(q => q.sow > 0 || q.work > 0).length;
          if (f && !(f.sow > 0 || f.work > 0) && active >= a.want) f = null;
          if (!f && F.length < Math.min(a.want, maxFields(G, a)) && G.day % 12 < 10) { const at = site(G, 'field', a.id); if (at) { G.sites['field' + a.id] = null; addField(G, at, a, false); F.push(G.fields[G.fields.length - 1]); continue; } once(G, 'noground' + a.id, `No room for another field at ${a.name}.`); }
          if (!f) break;
          if (f.work > 0) { const t = Math.min(d, f.work); f.work -= t; d -= t; if (f.work <= .001) clear(G, f); continue; }
          const c = f.crop && f.sow > 0 ? CROPS[f.crop] : K, part = Math.min(d / plough(G), 1 - f.sow, G.food.grain / c.seed); if (part <= .001) { once(G, 'seed', 'There is no seed corn left to sow.'); break; }
          if (!f.sow) f.crop = u; f.sow += part; if (f.sow > .999) f.sow = 1; G.food.grain -= part * c.seed; d -= part * plough(G);
        }
      } else if (s === 1) { for (const f of F) { if (f.work > 0) { const t = Math.min(d, f.work); f.work -= t; d -= t; if (f.work <= .001) clear(G, f); } else if (f.sow > 0 && f.care < 1) { const t = Math.min(d, (1 - f.care) * 6); f.care += t / 6; d -= t; } } }
      else if (s === 2) d = reap(a, d);
      spare += d / m;
    } else if (u === 'hay') { if (s === 1 || s === 2) { const t = Math.min(a.hay, d * (s === 1 ? 6 : 3)); a.hay -= t; G.hay += t; if (t < d) spare += n * .5; } else spare += n; }
    else if (u === 'coppice' || u === 'fell') {
      d = shelter(G, a, 'camp', d); const p = u === 'fell' ? 9 : woodPlaces(G, a), e = Math.min(n, p) + .3 * Math.max(0, n - p); d *= e / n;
      const r = Math.min(1, room() / Math.max(.01, d * (u === 'fell' ? 5.9 : 3.3))); if (r < .5) once(G, 'full', 'The wood store is full. No more is brought in.');
      const fw = d * r * (u === 'fell' ? 5 : 3), tb = d * r * (u === 'fell' ? .9 : .3); if (u === 'fell') { if (!fell(G, a, fw / 2.6)) { once(G, 'trees' + a.id, `${a.name} is felled. Nothing is left to cut.`); continue; } } G.firewood += fw; G.timber += tb;
    } else if (u === 'gather') { d = shelter(G, a, 'gather', d); const p = Math.min(3, woodPlaces(G, a)), e = Math.min(n, p) + .35 * Math.max(0, n - p); G.food.forage += d * e / n * (s === 3 ? 1.5 : 4); }
    else if (u === 'fish') { d = shelter(G, a, 'fish', d); const e = Math.min(n, 2) + .35 * Math.max(0, n - 2); G.food.fish += d * e / n * (s === 3 ? 1.2 : 3); }
    else spare += n;
  }
  let b = Math.max(0, spare) * m * (s === 3 ? .5 : 1); const q = project(G); if (q) { const t = Math.min(b, 5 * m, q.work); q.work -= t; b -= t; if (q.work <= .001) finish(G, q); }
  G.firewood += Math.min(room(), b * (s === 3 ? .4 : .7)); // hands with nothing else to do bring in fallen wood
  for (const a in H) G.was[a] = H[a];
  // The herd
  if (s < 3) { if (G.herd) G.food.milk += G.herd * 1.2 * Math.min(1, grazing(G) / G.herd); }
  else if (G.herd) { const need = G.herd * (have(G, 'byre').length ? 1.4 : 2), got = Math.min(need, G.hay); G.hay -= got; G.starve += (need - got) / need * G.herd / 4; if (need - got > .01) once(G, 'nohay', 'The hay is gone. The cattle are starving.'); while (G.starve >= 1 && G.herd) { G.starve--; G.herd--; G.food.meat += 10; G.stats.cattle = (G.stats.cattle || 0) + 1; } }
  // Spoilage
  const dry = G.food.grain + G.food.peas, over = Math.max(0, dry - foodCap(G)), k = have(G, 'smoke').length ? .3 : 1, rate = s === 3 ? .5 : 1, share = dry ? ((dry - over) * .005 + over * .03) / dry : 0; let lost = 0;
  for (const [f, r] of [['grain', share], ['peas', share], ['forage', .05 * rate], ['milk', .08 * rate], ['fish', .05 * k * rate], ['meat', .04 * k * rate]]) { lost += G.food[f] * r; G.food[f] *= 1 - r; } G.stats.spoiled += lost;
  if (over > 5) once(G, 'heap', 'Grain lies outside for lack of storage, and spoils fast.');
  // Eating: what spoils first is eaten first
  const kinds = Object.values(G.food).filter(v => v >= 2).length, need = people(G) * G.ration; let got = 0;
  for (const f of ['milk', 'forage', 'fish', 'meat', 'peas', 'grain']) { const t = Math.min(G.food[f], need - got); G.food[f] -= t; got += t; }
  const fed = got / Math.max(1, people(G)), hungry = fed < .999; G.stats.missFood += need - got; if (G.miss) G.miss[s] += need - got;
  const fuel = fuelNeed(G, s), wantF = fuel * G.heat * G.households.length, burnt = Math.min(G.firewood, wantF); G.firewood -= burnt; G.stats.missFuel += wantF - burnt;
  const cold = fuel - burnt / Math.max(1, G.households.length); G.today = { fed, cold, kinds, burning: burnt > 0 };
  // Hardship is shared, but the weakest go first: at most one death a day, one departure every other day.
  let died = false; for (const h of G.households.slice().sort((p, q) => p.w - q.w)) {
    const home = G.buildings.some(q => q.id === h.home);
    if (hungry) h.w -= 14 * (1 - fed); else { if (h.w < (home ? 60 : 40)) h.w++; if (home && kinds > 1 && h.w < 75) h.w++; }
    h.w -= 8 * cold; if (!home && h.w > 40) h.w -= 2; if (h.grief > 0) { h.w--; h.grief--; }
    if (h.w <= 0 && !died) { died = true; h.members--; h.w = 30; h.grief = 12 - G.day % 12; G.stats.deaths++; say(G, 'bad', `One of the ${h.name} family has died of ${14 * (1 - fed) > 8 * cold ? 'hunger' : 'cold'}.`);
      if (h.members < 2) { G.households.splice(G.households.indexOf(h), 1); say(G, 'bad', `The ${h.name} home stands empty.`); } }
    h.w = clamp(h.w, 0, 100); h.low = h.w < 25 ? (h.low || 0) + 1 : 0;
    if (h.low >= 6 && s !== 3 && !(G.leftDay > G.day - 3) && G.households.includes(h)) { G.households.splice(G.households.indexOf(h), 1); G.stats.left += h.members; G.leftDay = G.day; say(G, 'bad', `The ${h.name} family has left for a better life.`); }
    else if (!G.ghost && h.w >= 60 && h.members < 6 && rnd(G, 'folk') < .005) { h.members++; say(G, 'good', `A child is born to the ${h.name} family.`); }
  }
  G.stats.low = Math.min(G.stats.low, wellbeing(G)); trim(G);
  if (!hungry && foodSum(G) < people(G) * G.ration * 5 && !(s === 2 && G.fields.some(f => f.left > 0))) once(G, 'low', `Food for only ${Math.floor(foodSum(G) / people(G) / G.ration)} more days.`);
  if (hungry) once(G, 'hungry', G.ration < 1 ? 'People are on short rations.' : 'There is not enough food for everybody.');
  if (cold > .05) once(G, 'cold', G.heat < 1 ? 'Homes are half heated, as you ordered.' : 'Homes are going cold. There is too little firewood.');
  G.day++;
  if (!G.households.length) { G.over = 'empty'; return; }
  if (G.day % 48 === 0) yearEnd(G);
  if (G.day % 12 === 0) seasonStart(G, season(G));
  if (!G.ghost) raise(G);
}
function trim(G) { while (busy(G) > workers(G)) { const j = Object.keys(G.hands).sort((p, q) => G.hands[q] - G.hands[p])[0]; G.hands[j]--; } }
function once(G, key, text) { G.told = G.told || {}; if (!G.told[key]) { G.told[key] = 1; say(G, 'bad', text); } }
function clear(G, f) { f.work = 0; for (const i of f.tiles) G.tree[i] = 0; G.timber += Math.min(f.trees * .5, 12); G.version++; }
function shelter(G, a, kind, d) { // working far from home needs a hut; the hands there build it first
  let b = G.buildings.find(q => q.kind === kind && G.area[I(q.x, q.y)] === 0 ? false : q.kind === kind && q.area === a.id);
  if (!b) { const at = site(G, kind, a.id); if (!at || G.timber < KINDS[kind].timber) { once(G, 'hut' + a.id, `No ${KINDS[kind].name.toLowerCase()} could be built at ${a.name}. Work there goes slowly.`); return d * .6; } G.timber -= KINDS[kind].timber; G.sites[kind + a.id] = null; b = putBuilding(G, kind, at, false); b.area = a.id; }
  if (b.work > 0) { const t = Math.min(d, b.work); b.work -= t; if (b.work <= .001) { b.work = 0; G.version++; } return d - t; } return d;
}
function fell(G, a, n) {
  const c = G.buildings.find(b => b.kind === 'camp' && b.area === a.id) || G.buildings[0]; G.felled = (G.felled || 0) + n; let any = land(G, a).trees > 0; if (G.felled < 1) return any;
  const L = []; for (let i = 0; i < N * N; i++) if (G.area[i] === a.id && G.tree[i] === 1) L.push([Math.hypot(i % N - c.x, (i / N | 0) - c.y), i]); L.sort((p, q) => p[0] - q[0]);
  while (G.felled >= 1 && L.length) { G.tree[L.shift()[1]] = 2; G.felled--; } G.treeVersion = (G.treeVersion || 0) + 1; return any;
}
function finish(G, q) {
  q.work = 0; G.version++;
  if (q.area && !q.kind) { const a = G.areas.find(p => p.id === q.area); a.ditch = 1; say(G, 'good', `Ditches now drain ${a.name}.`); return; }
  say(G, 'good', `${KINDS[q.kind].name} finished.`);
  if (q.kind === 'cottage') { const h = G.households.find(p => !G.buildings.some(b => b.id === p.home)); if (h) { h.home = q.id; say(G, 'good', `The ${h.name} family has a home at last.`); } }
}
const SAY = { sky: { wet: ['The frogs are loud and the swallows fly low. The old folk expect a wet year.', 'Clouds stack up in the west. It looks like a wet harvest.'], fair: ['The spring is even and mild. The old folk expect a fair year.', 'The summer is shaping up fair.'], dry: ['The streams are low already. The old folk expect a dry year.', 'The ground is cracking. It looks like a dry harvest.'] },
  cold: { mild: 'The geese are in no hurry. Winter may be mild.', normal: 'It looks like a normal winter ahead.', hard: 'The geese left early and the berries are thick. The old folk expect a hard winter.' } };
function seasonStart(G, s) {
  G.told = {}; G.council = !G.ghost; G.report = [];
  if (s === 0) { for (const f of G.fields) { f.sow = f.left = f.care = f.got = 0; f.crop = null; } const c = G.herd >= 2 ? Math.floor(G.herd * .3 + (G.ghost ? .5 : rnd(G, 'folk'))) : 0; G.herd += c; if (c) G.report.push(`${c} ${c === 1 ? 'calf was' : 'calves were'} born. The herd is ${G.herd}.`); }
  if (s === 1) { for (const a of G.areas) a.hay = Math.min(land(G, a).open, 170) * .8 * HAYW[G.sky][a.level]; const n = sum(G.fields.map(f => f.sow)); G.report.push(n ? `${Math.round(n * 10) / 10} fields were sown.` : 'Nothing was sown.'); if (!G.ghost) sign(G, 'sky', .85); }
  if (s === 2) { G.odds.sky = { wet: 0, fair: 0, dry: 0, [G.sky]: 1 }; G.says.sky = G.sky; for (const f of G.fields) f.left = 64 * f.sow; if (!G.ghost) sign(G, 'cold', .7); G.report.push(`${Math.round(G.hay)} hay is stacked for ${G.herd} cattle.`, { wet: 'The year turned out wet. Low ground stands in water.', fair: 'The year turned out fair.', dry: 'The year turned out dry. The hill crops are thin.' }[G.sky]); }
  if (s === 3) {
    for (const a of G.areas) { const F = fieldsOf(G, a).filter(f => f.sow > 0); if (!F.length) continue; const got = sum(F.map(f => f.got)), fair = sum(F.map(f => f.sow * yieldOf(G, a, f.crop, 'fair', f.fert))), lost = sum(F.map(f => f.left));
      G.report.push(`${a.name} gave ${Math.round(got)} ${CROPS[F[0].crop].name.toLowerCase()}, where a fair year gives ${Math.round(fair)}.` + (lost > 3 ? ' Part of it was still standing when the snow came.' : '')); }
    for (const f of G.fields) f.left = 0; }
  if (G.ghost) return;
  for (const p of G.promises.slice()) if (s === 3 && p.kind === 'stopfell') { const a = G.areas.find(q => q.id === p.area); if (a.use === 'fell') { cheer(G, -12); say(G, 'bad', `You said the axes would stop at ${a.name} when winter came. They have not. People remember.`); } else { cheer(G, 5); say(G, 'good', `The axes have stopped at ${a.name}, as you promised.`); } G.promises.splice(G.promises.indexOf(p), 1); }
  if (s === 3 && G.guests) { const i = G.households.findIndex(h => h.name === G.guests); if (i >= 0) { G.households.splice(i, 1); trim(G); cheer(G, -5); say(G, 'bad', `The ${G.guests} family walks out into the first snow, as agreed. Nobody waves.`); } G.guests = null; }
}
function cheer(G, n) { for (const h of G.households) h.w = clamp(h.w + n, 1, 75); }
function yearEnd(G) {
  for (const f of G.fields) { const rest = 30 + (G.herd >= 2 ? 15 : 0); f.fert = clamp(f.fert + (f.sow > 0 ? CROPS[f.crop].soil * f.sow : rest), 0, 100); }
  if (G.ghost) return; G.lastSky = G.sky; springDraw(G); G.asked = {};
  const homes = have(G, 'cottage').filter(b => !G.households.some(h => h.home === b.id));
  if (wellbeing(G) >= 60) for (const b of homes.slice(0, 2)) { const n = G.names.shift() || 'New'; G.households.push({ name: n, members: 4, w: 60, home: b.id }); say(G, 'good', `The ${n} family has come to live here.`); }
  G.yearDone = (G.day / 48) | 0;
}

/* ---------- matters brought before the lord ---------- */
// Each one follows from the state of the village, has a price both ways, and some come back later.
function raise(G) {
  if (G.matter) return; const s = season(G), d = G.day % 12, A = G.asked, put = (id, x = {}) => { A[id] = 1; G.matter = { id, ...x }; };
  if (d === 0) return;
  const f = G.areas.find(a => a.use === 'fell' && a.trees0 - land(G, a).trees >= 12 && !a.spoken);
  if (f) { f.spoken = 1; return put('oldwood', { area: f.id }); }
  if (s === 1 && d === 6 && !A.strangers && G.households.length < 9 && G.names.length) return put('strangers', { name: G.names[0] });
  if (s === 2 && d === 3 && !A.storm && sum(G.fields.map(q => q.left)) > 40) return put('storm');
  if (s === 2 && d === 6 && G.storm) { G.storm = 0; if (rnd(G, 'sky') < { wet: .75, fair: .5, dry: .2 }[G.sky]) { let n = 0; for (const q of G.fields) { n += q.left * .4; q.left *= .6; } say(G, 'bad', n > 3 ? 'The storm broke in the night. Two fifths of the standing crop is lost.' : 'The storm broke, but the crop was already in.'); } else say(G, 'good', 'The clouds blew over. The storm never came.'); }
  if (s === 2 && d === 10 && !A.feast && G.stats.harvest > 0) return put('feast');
  if (s === 3 && d === 3 && !A.wolves && G.herd >= 2) return put('wolves');
  if (s === 3 && d === 9 && G.wolves) { G.wolves = 0; if (rnd(G, 'sky') < .6) { const n = Math.min(G.herd, 1 + int(G, 'sky', 0, 1)); G.herd -= n; say(G, 'bad', `Wolves broke in and took ${n === 1 ? 'a cow' : n + ' cattle'}.`); } else say(G, 'good', 'The wolves moved on without trying the byre.'); }
}
function matter(G) {
  const M = G.matter; if (!M) return null; const a = M.area && G.areas.find(q => q.id === M.area), P = people(G);
  return {
    oldwood: () => ({ title: `The axes in ${a.name}`, text: `The oldest of the village stands before you. ${a.name} has fed them with berries, game and fallen branches, and it holds the rain on the slope. They ask how much of it you mean to take.`, options: [
      { label: 'Stop felling now', text: 'From tomorrow they cut with care instead: three fifths of the firewood, hardly any timber. People are glad.', go() { a.use = 'coppice'; cheer(G, 6); } },
      { label: 'Promise to stop before winter', text: 'You fell until then. If the axes have not stopped by the winter council, the village will hold it against you.', go() { G.promises.push({ kind: 'stopfell', area: a.id }); } },
      { label: 'Fell as long as it pays', text: 'Wood and timber now, open land later. Some take it badly, and wet years will hit the low ground harder.', go() { cheer(G, -5); } }] }),
    strangers: () => ({ title: 'A family on the road', text: `The ${M.name} family, two grown and two small, asks to stay. Winter is ${36 - G.day % 48} days off. ${foodNote(G)}`, options: [
      { label: 'Take them in for good', text: 'Two more hands from today, and four more mouths until the next harvest and beyond. They need a cottage, or they will be miserable.', go() { G.households.push({ name: G.names.shift(), members: 4, w: 45, home: (have(G, 'cottage').find(b => !G.households.some(h => h.home === b.id)) || {}).id || 0 }); } },
      { label: 'Let them stay until the snow', text: 'Their hands for hay and harvest, then they must go. Your people will not like watching that.', go() { G.guests = G.names[0]; G.households.push({ name: G.names.shift(), members: 4, w: 45, home: 0 }); } },
      { label: 'Give them bread and send them on', text: 'Costs 15 food. Nobody else to feed, nobody else to work.', go() { let n = 15; for (const k of ['milk', 'forage', 'fish', 'grain']) { const t = Math.min(n, G.food[k]); G.food[k] -= t; n -= t; } } }] }),
    storm: () => ({ title: 'Black clouds over the hills', text: `${Math.round(sum(G.fields.map(f => f.left)) / 64 * 10) / 10} fields still stand uncut. If a storm breaks, two fifths of what stands is lost. ${{ wet: 'It has been a wet year; most think it will break.', fair: 'It could go either way.', dry: 'It has been a dry year; most think it will pass.' }[G.sky]}`, options: [
      { label: 'Everyone to the fields', text: 'For three days all hands do nothing but harvest. No wood, no fish, no building.', go() { G.hurry = 3; G.storm = 1; } },
      { label: 'Keep to the plan', text: 'All work goes on. You take the chance with what is still standing.', go() { G.storm = 1; } }] }),
    feast: () => ({ title: 'The harvest is in', text: `People have worked since spring and look to you. ${foodNote(G)}`, options: [
      { label: 'Hold a feast', text: `Costs ${P * 3} food. Wellbeing rises by 12, which is a buffer against cold and hunger, and draws new families.`, go() { let n = P * 3; for (const k of ['milk', 'forage', 'fish', 'meat', 'peas', 'grain']) { const t = Math.min(n, G.food[k]); G.food[k] -= t; n -= t; } cheer(G, 12); } },
      { label: 'Thank them, and lock the store', text: 'Every sack is kept for winter. Wellbeing falls by 4.', go() { cheer(G, -4); } }] }),
    wolves: () => ({ title: 'Wolves by the byre', text: `There are tracks in the snow around your ${G.herd} cattle.`, options: [
      { label: 'Keep watch for six days', text: 'Two hands stand guard and do no other work.', go() { G.guard = 6; for (let k = 0; k < 2 && free(G) < 2; k++) { const j = Object.keys(G.hands).sort((p, q) => G.hands[q] - G.hands[p])[0]; if (G.hands[j]) G.hands[j]--; } } },
      { label: 'Trust the walls', text: 'More likely than not, you lose one or two animals.', go() { G.wolves = 1; } }] }),
  }[M.id]();
}
function answer(G, k) { const M = matter(G); if (!M || !M.options[k]) return; const t = M.options[k].label; M.options[k].go(); say(G, 'plain', `${M.title}: ${t.charAt(0).toLowerCase() + t.slice(1)}.`); G.matter = null; trim(G); }
const foodNote = G => `There is food for ${Math.floor(foodSum(G) / Math.max(1, people(G) * G.ration))} days in store.`;

/* ---------- looking ahead ---------- */
// Runs the same rules on a copy to the end of winter, once for each kind of year.
// Later seasons are shared out the elder's way, so this is a guess about effort, not a promise.
function ghost(G) { const c = {}; for (const k in G) c[k] = k === 'log' ? [] : typeof G[k] === 'object' && G[k] ? (G[k].length === N * N ? G[k].slice() : JSON.parse(JSON.stringify(G[k]))) : G[k]; c.ghost = true; c.council = false; c.matter = null; return c; }
function ahead(G, sky, cold) {
  const c = ghost(G); c.sky = sky; c.cold = cold; c.stats.missFood = c.stats.missFuel = c.stats.deaths = 0; c.stats.cattle = 0; c.miss = [0, 0, 0, 0]; const end = (Math.floor(G.day / 48) + 1) * 48;
  if (season(c) === 1 && G.sky !== sky) for (const a of c.areas) a.hay *= HAYW[sky][a.level] / HAYW[G.sky][a.level];
  let seed = seedNeed(c), hay = 0; while (c.day < end && !c.over) { if (c.day % 12 === 0 && c.day !== G.day) elder(c); if (c.day % 48 === 36) hay = c.hay - hayNeed(c); day(c); }
  return { food: c.miss[3] > 1 ? -c.miss[3] : foodSum(c), early: c.miss.slice(0, 3).findIndex(v => v > 1), fuel: c.stats.missFuel > 1 ? -c.stats.missFuel : c.firewood, cattle: c.stats.cattle, deaths: c.stats.deaths, seed, hay };
}
function outlook(G) {
  const O = {}; for (const k in G.odds.sky) if (G.odds.sky[k] > 0) O[k] = { p: G.odds.sky[k], ...ahead(G, k, 'normal') };
  const F = {}, base = Object.values(O).sort((p, q) => q.p - p.p)[0]; for (const k in SEVERITY) { const more = fuelToSpring(G, k) - fuelToSpring(G, 'normal'); F[k] = { p: G.odds.cold[k], fuel: base.fuel - more }; }
  return { sky: O, cold: F };
}
function uses(G, a) { // what this land could be used for, and what that would mean here
  const L = land(G, a), n = maxFields(G, a), fert = fertOf(G, a), out = [], forest = L.trees > L.open;
  for (const c in CROPS) { const K = CROPS[c]; out.push({ id: c, title: K.name, est: Object.fromEntries(['wet', 'fair', 'dry'].map(k => [k, Math.round(yieldOf(G, a, c, k, fert))])), text: { barley: 'The most food when the year is kind. Wears the soil hard.', rye: 'Less, but it stands bad weather and poor soil.', peas: 'Little food, but the soil gains from it.' }[c] + ` ${K.seed} seed a field.`, no: n < 1 ? (forest ? 'There are trees in the way. Fell the wood first.' : 'Too little open ground for a field.') : '' }); }
  out.push({ id: 'hay', title: 'Hay meadow', text: `Up to ${Math.round(Math.min(L.open, 170) * .8 * HAYW.fair[a.level])} hay in a fair year, cut in summer. Each cow needs 24 to live through winter.`, no: L.open < 50 ? 'Too little open ground.' : '' });
  out.push({ id: 'graze', title: 'Grazing', text: `Feeds ${Math.floor(L.open / 22)} cattle from spring to autumn, with no hands. Fields here rest and are manured.`, no: L.open < 50 ? 'Too little open ground.' : '' });
  const wood = L.trees < 25 ? 'Too few trees.' : '';
  out.push({ id: 'coppice', title: 'Cut with care', text: `3 firewood per hand each day, for at most ${woodPlaces(G, a) < 2 ? 'one hand' : woodPlaces(G, a) + ' hands'}. The wood lives on.`, no: wood });
  out.push({ id: 'fell', title: 'Fell the wood', text: `5 firewood and some timber per hand each day. About ${Math.round(L.trees * 2.6)} firewood in all, and then it is gone. Leaves open land.`, no: wood });
  out.push({ id: 'gather', title: 'Gather and hunt', text: `4 food a day per hand, for at most ${Math.min(3, woodPlaces(G, a)) || 1}. Much less in winter.`, no: L.trees < 35 ? 'Too few trees.' : '' });
  if (a.river) out.push({ id: 'fish', title: 'Fishing', text: '3 food a day for each of the first two, a little in winter too.', no: '' });
  out.push({ id: 'none', title: 'Leave it be', text: 'No work here. Fields rest and trees stand.', no: '' });
  return out;
}
function works(G) {
  const P = project(G), W = (id, title, timber, work, text, no, go, at) => ({ id, title, cost: `${timber} timber, ${work} days of work`, text, at, no: P ? 'The village builds one thing at a time.' : no || (G.timber < timber ? `Needs ${timber} timber. You have ${Math.floor(G.timber)}.` : ''), go });
  const B = (k, text) => { const at = site(G, k), K = KINDS[k]; return W(k, K.name, K.timber, K.work, text, at ? '' : 'There is no suitable place within reach.', () => order(G, k), at); };
  return [B('store', 'Room for 250 more wood. What does not fit is not brought in.'), B('granary', 'Room for 500 more grain. Grain in the open spoils six times as fast.'), ...(have(G, 'byre').length ? [] : [B('byre', 'Cattle under a roof eat a third less hay.')]), ...(have(G, 'smoke').length ? [] : [B('smoke', 'Meat and fish keep more than three times as long, so autumn slaughter lasts the winter.')]),
    B('cottage', 'A home for one more family. If people here are well, one comes in spring.'),
    ...G.areas.filter(a => a.level === 'low' && a.type !== 'wood' && !a.ditch).map(a => W('ditch' + a.id, `Ditches at ${a.name}`, 6, 10, 'Takes most of the danger out of a wet year there.', '', () => orderDitch(G, a)))];
}
// Where each pair of hands is, for the picture.
function tasks(G) {
  const s = season(G), out = [], P = project(G);
  for (const a of G.areas) for (let k = 0; k < G.hands[a.id]; k++) { const u = a.use, F = fieldsOf(G, a).filter(f => s === 0 || f.sow > 0), b = G.buildings.find(q => q.area === a.id), pick = t => { const L = []; for (let i = 0; i < N * N; i++) if (G.area[i] === a.id && !G.use[i] && !G.water[i] && (t ? G.tree[i] === 1 : G.tree[i] !== 1)) L.push(i); return L.length ? L[(k * 37 + a.id * 11) % L.length] : -1; };
    if (CROPS[u]) out.push(s === 3 || !F.length ? ['build', -1] : ['farm', F[k % F.length].tiles[(k * 17) % 64]]); else if (u === 'hay') out.push(s === 1 || s === 2 ? ['farm', pick(0)] : ['build', -1]); else out.push([{ coppice: 'wood', fell: 'timber', gather: 'gather', fish: 'fish' }[u] || 'build', b && k % 2 === 0 ? b.door : u === 'fish' && b ? b.door : pick(1)]); }
  while (out.length < workers(G)) out.push(['build', P && P.door !== undefined ? P.door : -1]); return out;
}
const api = { N, KINDS, CROPS, FORMS, SEASONS, SAY, D4, I, newGame, day, season, people, workers, foodSum, have, mood, wellbeing, foodCap, goodsCap, busy, free, setHands, setUse, begin, elder, slaughter, matter, answer, outlook, ahead, uses, works, project, tasks, land, fieldsOf, maxFields, fertOf, grazing, hayNeed, seedNeed, fuelToSpring, route, where, level, order, orderDitch };
if (typeof module !== 'undefined') module.exports = api; else root.Sim = api;
})(typeof window !== 'undefined' ? window : globalThis);

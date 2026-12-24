// PROTOTYPE - NOT FOR PRODUCTION
// Question: is it tense and satisfying to steer a hamlet through one winter without placing anything?
// Rules only: no drawing, no clock. Works in the browser (window.Sim) and in Node (require).
(function (root) {
const N = 64, SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
const KINDS = {
  hall:     { name: 'Hall', w: 3, h: 3, timber: 0, work: 0 },
  cottage:  { name: 'Cottage', w: 2, h: 2, timber: 12, work: 6 },
  granary:  { name: 'Granary', w: 2, h: 2, timber: 16, work: 8 },
  store:    { name: 'Storehouse', w: 3, h: 2, timber: 14, work: 7 },
  camp:     { name: "Woodcutters' camp", w: 2, h: 2, timber: 6, work: 3, job: 'wood', places: 2 },
  gather:   { name: "Gatherers' hut", w: 1, h: 2, timber: 4, work: 2, job: 'gather', places: 2 },
  fish:     { name: 'Fishing hut', w: 1, h: 2, timber: 6, work: 3, job: 'fish', places: 2 },
  farm:     { name: 'Farmstead', w: 3, h: 2, timber: 14, work: 7, job: 'farm', places: 6 },
};
const JOBS = { farm: 'Fields', gather: 'Gathering', fish: 'Fishing', wood: 'Firewood', timber: 'Timber', fallen: 'Fallen wood' };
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
  G.path = Array(N * N).fill(0); G.use = Array(N * N).fill(0);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const [t, o] = along ? [x, y] : [y, x], i = I(x, y);
    const mid = C + off + 4 * Math.sin(t / 9 + ph) + 1.5 * Math.sin(t / 4 + ph * 2);
    if (Math.abs(o - mid) < 1.5) G.water[i] = 1;
    G.fert[i] = Math.round((.45 + .5 * c(x, y)) * 1000) / 1000;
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
function findSite(G, kind) {
  const K = KINDS[kind], F = FORMS[G.form], hall = G.buildings[0], hx = hall.x + 1.5, hy = hall.y + 1.5, out = [];
  const homes = G.buildings.filter(b => b.kind === 'cottage'), reach = spread(G, hall.door, false).d;
  const same = G.buildings.filter(b => b.kind === kind), village = kind === 'cottage' || kind === 'granary' || kind === 'store' || kind === 'farm';
  for (const [w, h] of K.w === K.h ? [[K.w, K.h]] : [[K.w, K.h], [K.h, K.w]])
    for (let y = 2; y < N - h - 2; y++) next: for (let x = 2; x < N - w - 2; x++) {
      const cx = x + w / 2, cy = y + h / 2, dh = Math.hypot(cx - hx, cy - hy); if (dh > 20) continue;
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
        else { const n = treesNear(G, cx | 0, cy | 0, 6); if (n < 15) continue; s += .06 * Math.min(n, 70) - .16 * dh - .5 * trees; }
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
// The site is drawn once per kind and kept until used, so cancelling cannot fish for a better one.
function site(G, kind) {
  const c = G.sites[kind];
  if (c && c.version === G.version) return c.at;
  if (c && c.at) { // still free?
    let ok = true; for (let j = 0; j < c.at.h; j++) for (let i = 0; i < c.at.w; i++) { const t = I(c.at.x + i, c.at.y + j); if (G.use[t] || G.path[t]) ok = false; }
    if (ok && (kind !== 'camp' || treesNear(G, c.at.x, c.at.y, 6) >= 15)) { c.version = G.version; return c.at; }
  }
  const at = kind === 'field' ? findField(G) : findSite(G, kind);
  G.sites[kind] = { version: G.version, at }; return at;
}
function findField(G) {
  const hall = G.buildings[0], hx = hall.x + 1, hy = hall.y + 1, reach = spread(G, hall.door, false).d;
  const farm = G.buildings.find(b => b.kind === 'farm') || hall;
  const grow = forest => {
    let best = null;
    const ok = i => !G.use[i] && !G.path[i] && !G.water[i] && (forest || G.tree[i] !== 1);
    for (let k = 0; k < 260; k++) {
      const x = int(G, 'site', 4, N - 5), y = int(G, 'site', 4, N - 5), i = I(x, y); if (!ok(i) || reach[i] === Infinity) continue;
      const d = Math.hypot(x - hx, y - hy); if (d < 8 || d > 19) continue;
      if (FORMS[G.form].ring && Math.hypot(x - G.green[0], y - G.green[1]) < 8) continue;
      let near = 0; if (G.fields.length) near = Math.min(...G.fields.map(f => Math.hypot(x - f.tiles[0] % N, y - ((f.tiles[0] / N) | 0))));
      let open = 0; for (let q = -4; q <= 4; q++) for (let p = -4; p <= 4; p++) if (inside(x + p, y + q) && ok(I(x + p, y + q))) open++;
      const s = 4 * G.fert[i] - .05 * d - .08 * near - .06 * Math.hypot(x - farm.x, y - farm.y) + .08 * open;
      if (!best || s > best.s) best = { s, i };
    }
    if (!best) return null;
    const cx = best.i % N, cy = (best.i / N) | 0, seen = new Set([best.i]), q = [[0, best.i]], tiles = [];
    while (q.length && tiles.length < 64) {
      let m = 0; for (let k = 1; k < q.length; k++) if (q[k][0] < q[m][0]) m = k;
      const i = q.splice(m, 1)[0][1]; tiles.push(i);
      const x = i % N, y = (i / N) | 0;
      for (const [dx, dy] of D4) { const a = x + dx, b = y + dy, j = I(a, b); if (a > 1 && b > 1 && a < N - 2 && b < N - 2 && !seen.has(j) && ok(j) && !rim(a, b, 1, 1).some(t => G.use[I(t[0], t[1])] > 0)) { seen.add(j); q.push([Math.max(Math.abs(a - cx), Math.abs(b - cy)) - 2.5 * G.fert[j], j]); } }
    }
    return tiles.length === 64 ? { tiles, forest: tiles.filter(i => G.tree[i] === 1).length, x: cx, y: cy, w: 1, h: 1 } : null;
  };
  return grow(false) || grow(true);
}

/* ---------- start ---------- */
function newGame(seed) {
  for (let tryNo = 0; tryNo < 60; tryNo++) {
    let h = 2166136261; for (const c of seed + '#' + tryNo) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const G = { seed, r: { land: h, site: h ^ 0x51ab, sky: h ^ 0x77e1, folk: h ^ 0x1c3d }, day: 0, nextId: 1, version: 1, buildings: [], fields: [], households: [],
      food: { grain: 300, forage: 0, fish: 0 }, timber: 40, firewood: 30, hands: { farm: 2, gather: 0, fish: 0, wood: 0, timber: 0, fallen: 0 },
      sowGoal: 1, heat: 1, ration: 1, severity: .9, sky: 1, sites: {}, log: [], stats: { deaths: 0, left: 0, born: 0, came: 0, spoiled: 0, harvest: 0, low: 60 }, over: null };
    makeLand(G);
    const C = N / 2 - 2;
    if (count(G, i => G.tree[i] === 1) < 150 || count(G, i => G.water[i] === 1) < 25 || count(G, i => !G.tree[i] && !G.water[i]) < 620) continue;
    let bad = false; for (let y = C - 3; y < C + 7; y++) for (let x = C - 3; x < C + 7; x++) if (G.water[I(x, y)]) bad = true;
    if (bad) continue;
    const roll = rnd(G, 'site'); G.form = roll < .28 ? 'row' : roll < .52 ? 'green' : roll < .76 ? 'cluster' : 'scattered';
    const a = rnd(G, 'site') * 6.283; G.green = [C + 1.5 + 5 * Math.cos(a), C + 1.5 + 5 * Math.sin(a)];
    try {
      const hall = putBuilding(G, 'hall', { x: C, y: C, w: 3, h: 3 }, true);
      const e = [[0, int(G, 'site', 22, 42)], [N - 1, int(G, 'site', 22, 42)]].map(p => G.along ? p : [p[1], p[0]]);
      if (!wear(G, hall.door, I(...e[0]), 2, true) || !wear(G, hall.door, I(...e[1]), 2, true)) continue;
      for (const k of ['cottage', 'cottage', 'cottage', 'cottage', 'cottage', 'farm']) { const s = site(G, k); if (!s) throw 0; G.sites[k] = null; putBuilding(G, k, s, true); }
      const f = site(G, 'field'); if (!f || f.forest) continue; G.sites.field = null; addField(G, f, true);
      if (!site(G, 'camp') || !site(G, 'gather') || !site(G, 'field') || !site(G, 'store') || !site(G, 'granary')) continue;
    } catch (err) { if (err !== 0 && !(err instanceof TypeError)) throw err; continue; }
    const names = NAMES.slice(); G.households = [];
    for (let k = 0; k < 5; k++) G.households.push({ name: names.splice(int(G, 'folk', 0, names.length - 1), 1)[0], members: 4, w: 60, cold: 0, home: G.buildings[k + 1].id });
    G.names = names;
    say(G, 'good', 'Five families have settled here. Winter comes in 36 days.');
    return G;
  }
  return newGame(seed + '+');
}
function addField(G, f, done) {
  const id = G.nextId++, trees = f.forest || 0;
  G.fields.push({ id, tiles: f.tiles, work: done ? 0 : trees > 12 ? 12 : 4, total: trees > 12 ? 12 : 4, trees, fert: 80, sow: 0, left: 0, crop: 0 });
  for (const i of f.tiles) { G.use[i] = -id; if (done) G.tree[i] = 0; } G.version++;
}
function say(G, tone, text) { G.log.push({ day: G.day, tone, text }); if (G.log.length > 60) G.log.shift(); }

/* ---------- facts ---------- */
const season = G => ((G.day / 12) | 0) % 4;
const people = G => G.households.reduce((a, h) => a + h.members, 0);
const workers = G => G.households.reduce((a, h) => a + Math.min(2, h.members), 0);
const foodSum = G => G.food.grain + G.food.forage + G.food.fish;
const have = (G, k) => G.buildings.filter(b => b.kind === k && b.work <= 0);
const mood = G => G.households.length ? G.households.reduce((a, h) => a + .5 + .5 * Math.min(h.w, 60) / 60, 0) / G.households.length : 0;
const wellbeing = G => G.households.length ? G.households.reduce((a, h) => a + h.w, 0) / G.households.length : 0;
const foodCap = G => 400 + 600 * have(G, 'granary').length;
const goodsCap = G => 100 + 300 * have(G, 'store').length;
function places(G, job) {
  if (job === 'fallen') return 4;
  if (job === 'wood' || job === 'timber') return Math.max(0, 2 * have(G, 'camp').length - G.hands[job === 'wood' ? 'timber' : 'wood']);
  const k = { farm: 'farm', gather: 'gather', fish: 'fish' }[job]; return have(G, k).length * KINDS[k].places;
}
const busy = G => Object.values(G.hands).reduce((a, b) => a + b, 0);
const free = G => workers(G) - busy(G);
function fuelNeed(G, s, sev = G.severity) { return [.5, 0, .5, 2 * sev][s]; }
// Firewood wanted from today to the end of winter, for a normal winter.
function fuelToSpring(G) {
  let n = 0; const y = G.day % 48; for (let d = y; d < 48; d++) n += fuelNeed(G, (d / 12) | 0, G.day >= 48 && y < 24 ? 1.15 : 1); return n * G.households.length * G.heat;
}
function travel(G, b) { // from the three nearest homes, path tiles count half
  if (b.t && b.tv === G.version) return b.t;
  const d = spread(G, b.door, false).d, L = G.buildings.filter(h => h.kind === 'cottage' && h.work <= 0).map(h => d[h.door]).filter(v => v < Infinity).sort((p, q) => p - q).slice(0, 3);
  const m = L.length ? L.reduce((p, q) => p + q, 0) / L.length : 30; b.t = clamp(1 - .02 * Math.max(0, m - 10), .4, 1); b.tv = G.version; return b.t;
}
function avgTravel(G, kind) { const L = have(G, kind); return L.length ? L.reduce((a, b) => a + travel(G, b), 0) / L.length : 1; }

/* ---------- orders ---------- */
function setHands(G, job, n) { G.hands[job] = clamp(n, 0, Math.min(places(G, job), G.hands[job] + free(G))); }
function order(G, kind) {
  const K = KINDS[kind], s = site(G, kind); if (!s || G.timber < K.timber) return false;
  G.timber -= K.timber; G.sites[kind] = null; putBuilding(G, kind, s, false);
  say(G, 'plain', `${K.name} begun ${where(G, s)}.`); return true;
}
function orderField(G) { const f = site(G, 'field'); if (!f) return false; G.sites.field = null; addField(G, f, false); say(G, 'plain', `Clearing a new field ${where(G, f)}.`); return true; }
function giveUp(G, id) {
  const b = G.buildings.find(q => q.id === id); if (!b || ['hall', 'cottage', 'farm'].includes(b.kind)) return false;
  G.timber += KINDS[b.kind].timber / 2; for (let i = 0; i < N * N; i++) if (G.use[i] === id) G.use[i] = 0;
  G.buildings = G.buildings.filter(q => q !== b); G.version++; for (const j in G.hands) G.hands[j] = Math.min(G.hands[j], places(G, j));
  say(G, 'plain', `${KINDS[b.kind].name} given up. Half the timber was saved.`); return true;
}
function where(G, s) {
  const h = G.buildings[0], dx = s.x + s.w / 2 - h.x - 1.5, dy = s.y + s.h / 2 - h.y - 1.5, d = Math.hypot(dx, dy);
  const dir = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
  return d < 7 ? 'close to the hall' : `to the ${dir}, ${d < 12 ? 'a short walk' : d < 16 ? 'a fair walk' : 'a long walk'} away`;
}

/* ---------- one day ---------- */
function day(G) {
  if (G.over) return;
  const s = season(G), m = mood(G), H = G.hands, first = G.day % 12 === 0;
  if (first) seasonStart(G, s);
  // Work. Hands with nothing to do today help build.
  let help = free(G); const store = () => goodsCap(G) - G.timber - G.firewood;
  let farm = H.farm * m * avgTravel(G, 'farm');
  if (s === 0) {
    const plan = G.fields.filter(f => f.work <= 0).sort((p, q) => (q.sow > 0) - (p.sow > 0) || q.fert - p.fert).slice(0, G.sowGoal);
    for (const f of plan) { if (farm <= 0) break; if (f.sow >= 1) continue;
      let part = Math.min(farm / 12, 1 - f.sow, G.food.grain / 48); if (part <= 0) continue;
      f.sow += part; if (f.sow > .999) f.sow = 1; G.food.grain -= part * 48; farm -= part * 12; f.crop = 1; }
    if (farm > .01) help += H.farm * Math.min(1, farm / Math.max(.01, H.farm * m));
  } else if (s === 2) {
    for (const f of G.fields) { if (farm <= 0) break; if (f.left <= 0) continue;
      const t = Math.min(farm * 6, f.left); f.left -= t; farm -= t / 6; const y = t * 3.5 * f.fert / 100 * G.sky; G.food.grain += y; G.stats.harvest += y; }
    if (farm > .01) help += H.farm * Math.min(1, farm / Math.max(.01, H.farm * m));
  } else help += H.farm;
  if (s !== 3) {
    G.food.forage += H.gather * 4 * m * avgTravel(G, 'gather');
    G.firewood += Math.max(0, Math.min(store(), H.fallen * 2 * m));
  } else help += H.gather + H.fallen;
  G.food.fish += H.fish * (s === 3 ? 1 : 3) * m * avgTravel(G, 'fish');
  chop(G, H.wood, H.timber, m, store);
  let b = help * m * (s === 3 ? .5 : 1);
  for (const q of [...G.buildings, ...G.fields]) { if (b <= 0) break; if (q.work <= 0) continue;
    const w = Math.min(b, 4 * m, q.work); q.work -= w; b -= w; if (q.work <= .001) finish(G, q); }
  // Spoilage
  const over = Math.max(0, G.food.grain - foodCap(G)), lost = (G.food.grain - over) * .005 + over * .03, r = s === 3 ? .025 : .05;
  G.stats.spoiled += lost + (G.food.forage + G.food.fish) * r; G.food.grain -= lost; G.food.forage *= 1 - r; G.food.fish *= 1 - r;
  // Eating: what spoils first is eaten first
  const kinds = Object.values(G.food).filter(v => v >= 2).length, need = people(G) * G.ration; let got = 0;
  for (const k of ['forage', 'fish', 'grain']) { const t = Math.min(G.food[k], need - got); G.food[k] -= t; got += t; }
  const fed = got / people(G), hungry = fed < .999;
  // Heating
  const fuel = fuelNeed(G, s), want = fuel * G.heat * G.households.length, burnt = Math.min(G.firewood, want); G.firewood -= burnt;
  const cold = fuel - burnt / Math.max(1, G.households.length);
  G.today = { fed, cold, kinds, burning: burnt > 0 };
  // Wellbeing
  for (const h of G.households.slice()) {
    if (hungry) h.w -= 14 * (1 - fed); else { if (h.w < 60) h.w++; if (kinds > 1 && h.w < 75) h.w++; }
    h.w -= 8 * cold; if (h.grief > 0) { h.w--; h.grief--; }
    if (h.w <= 0) { h.members--; h.w = 30; h.grief = 12 - G.day % 12; G.stats.deaths++;
      say(G, 'bad', `One of the ${h.name} family has died of ${14 * (1 - fed) > 8 * cold ? 'hunger' : 'cold'}.`);
      if (h.members < 2) { G.households.splice(G.households.indexOf(h), 1); say(G, 'bad', `The ${h.name} home stands empty.`); } }
    h.w = clamp(h.w, 0, 100); h.low = h.w < 25 ? (h.low || 0) + 1 : 0;
    if (h.low >= 6 && s !== 3 && G.households.includes(h)) { G.households.splice(G.households.indexOf(h), 1); G.stats.left += h.members; say(G, 'bad', `The ${h.name} family has left for a better life.`); }
    else if (h.w >= 60 && h.members < 6 && rnd(G, 'folk') < .01) { h.members++; G.stats.born++; say(G, 'good', `A child is born to the ${h.name} family.`); }
  }
  G.stats.low = Math.min(G.stats.low, wellbeing(G));
  while (busy(G) > workers(G)) { const j = Object.keys(H).sort((p, q) => H[q] - H[p])[0]; H[j]--; }
  warn(G, s, hungry, cold);
  G.day++;
  if (!G.households.length) G.over = 'empty';
  else if (G.day % 48 === 0) yearEnd(G);
}
function chop(G, a, b, m, store) {
  const camps = have(G, 'camp'); if (!camps.length || a + b === 0) return;
  let fw = Math.min(Math.max(0, store()), a * 4 * m * avgTravel(G, 'camp')), tb = b * 2 * m * avgTravel(G, 'camp'), fell = fw / 8 + tb / 4;
  if (tb > store() - fw) tb = Math.max(0, store() - fw);
  if (store() <= .5) { once(G, 'full', 'The store is full. Wood is no longer brought in.'); return; }
  G.felled = (G.felled || 0) + fell;
  while (G.felled >= 1) {
    let best = -1, bd = 1e9;
    for (const c of camps) for (let y = Math.max(0, c.y - 12); y < Math.min(N, c.y + 13); y++) for (let x = Math.max(0, c.x - 12); x < Math.min(N, c.x + 13); x++)
      if (G.tree[I(x, y)] === 1 && !(G.use[I(x, y)] < 0)) { const d = Math.hypot(x - c.x, y - c.y); if (d < Math.min(bd, 12.5)) { bd = d; best = I(x, y); } }
    if (best < 0) { once(G, 'trees', 'No trees are left within reach of the camps.'); return; }
    G.tree[best] = 2; G.felled--; G.treeVersion = (G.treeVersion || 0) + 1;
  }
  G.firewood += fw; G.timber += tb;
}
function finish(G, q) {
  q.work = 0;
  if (q.tiles) { for (const i of q.tiles) G.tree[i] = 0; const t = Math.min(q.trees * 2, Math.max(0, goodsCap(G) - G.timber - G.firewood)); G.timber += t; G.sowGoal++;
    say(G, 'good', season(G) === 0 ? 'A new field is ready to sow.' : 'A new field is ready. It can be sown next spring.'); }
  else { const K = KINDS[q.kind]; let n = 0;
    if (K.job) { n = Math.min(K.places, free(G)); G.hands[K.job] += Math.max(0, n); }
    say(G, 'good', `${K.name} finished.` + (K.job ? n > 0 ? ` ${n} hands work there.` : ' It waits for free hands.' : '')); }
  G.version++;
}
function seasonStart(G, s) {
  G.told = {};
  if (s === 0) for (const f of G.fields) { f.sow = 0; f.left = 0; f.crop = 0; }
  if (s === 1) { const n = G.fields.filter(f => f.sow > 0).length; say(G, n ? 'good' : 'bad', n ? `Summer. Grain stands in ${n} ${n === 1 ? 'field' : 'fields'}.` : 'Summer, and nothing was sown.'); }
  if (s === 2) {
    const r = (rnd(G, 'sky') + rnd(G, 'sky') - 1); G.severity = clamp(1 + .5 * r, .75, G.day < 48 ? 1 : 1.5);
    for (const f of G.fields) f.left = 64 * f.sow;
    say(G, 'plain', 'Autumn. ' + (G.severity > 1.15 ? 'The geese left early. The old folk expect a hard winter.' : G.severity < .9 ? 'The air is soft. Winter may be mild.' : 'It looks like a normal winter ahead.'));
  }
  if (s === 3) { const lost = G.fields.reduce((a, f) => a + f.left, 0); if (lost > 1) say(G, 'bad', 'Snow has buried the grain that was still standing.'); for (const f of G.fields) f.left = 0; say(G, 'plain', 'Winter. The ground is frozen.'); }
}
function yearEnd(G) {
  for (const f of G.fields) f.fert = clamp(f.fert + (f.sow > 0 ? -20 * f.sow : 40), 0, 100);
  G.sky = clamp(1 + .25 * (rnd(G, 'sky') + rnd(G, 'sky') - 1), .8, 1.15);
  const homes = have(G, 'cottage').length - G.households.length;
  if (wellbeing(G) >= 60) for (let k = 0; k < Math.min(2, homes); k++) { const n = G.names.shift() || 'New'; G.households.push({ name: n, members: 4, w: 60 }); G.stats.came += 4; say(G, 'good', `The ${n} family has come to live here.`); }
  G.yearDone = (G.day / 48) | 0;
}
function once(G, key, text) { G.told = G.told || {}; if (!G.told[key]) { G.told[key] = 1; say(G, 'bad', text); } }
function warn(G, s, hungry, cold) {
  const eat = people(G) * G.ration; if (!hungry && foodSum(G) < eat * 6 && !(s === 2 && G.fields.some(f => f.left > 0))) once(G, 'low', `Food for only ${Math.floor(foodSum(G) / Math.max(1, eat))} more days. Find more, or people will go hungry.`);
  if (s === 3 && G.firewood < fuelNeed(G, 3) * G.heat * G.households.length * 4 && 48 - G.day % 48 > 5) once(G, 'lowwood', 'Firewood for less than four days.');
  if (hungry) once(G, 'hungry', G.ration < 1 ? 'People are on short rations.' : 'There is not enough food for everybody.');
  if (cold > .05) once(G, 'cold', G.heat < 1 ? 'Homes are half heated, as you ordered.' : 'Homes are going cold. There is too little firewood.');
  if (s === 0 && G.day % 12 === 6 && G.fields.some(f => !f.work) && G.fields.filter(f => f.sow >= 1).length < Math.min(G.sowGoal, G.fields.length)) once(G, 'sow', 'Half of spring is gone and fields are still unsown.');
  if (G.food.grain > foodCap(G) + 5) once(G, 'heap', 'Grain lies outside for lack of storage, and spoils fast.');
  if (s === 2 && G.day % 12 === 7 && G.fields.some(f => f.left > 20)) once(G, 'reap', 'Grain still stands in the fields. Snow comes in five days.');
}

/* ---------- needs and ways ---------- */
const r1 = v => Math.round(v);
function needs(G) {
  const s = season(G), y = G.day % 48, eat = people(G) * G.ration, fd = foodSum(G) / Math.max(1, eat), W = fuelToSpring(G), F = free(G);
  const wayBuild = (kind, title, gives, more) => {
    const K = KINDS[kind], at = site(G, kind), busyNow = G.buildings.some(b => b.kind === kind && b.work > 0), days = Math.max(1, Math.ceil(K.work * (s === 3 ? 2 : 1) / clamp(F, 1, 4)));
    return { id: kind, title, at, cost: `${K.timber} timber, ${K.work} days of work` + (K.job ? ', then 2 hands' : ''), gives: gives(at ? .9 : 1), starts: F > 0 ? `in about ${days} ${days === 1 ? 'day' : 'days'}` : 'when you have free hands to build', ...more, where: at ? where(G, at) : '',
      no: !at ? more.noSite || 'There is no suitable place within reach.' : G.timber < K.timber ? `Needs ${K.timber} timber. You have ${r1(G.timber)}.` : busyNow ? 'One is already being built.' : '', go: () => order(G, kind) };
  };
  const wayHands = (job, title, per, catchText) => { const room = places(G, job) - G.hands[job];
    return { id: 'h-' + job, title, cost: '1 more hand', gives: per, starts: 'tomorrow', catch: catchText, no: room <= 0 ? 'Every place is taken.' : F <= 0 ? 'Everybody already has work.' : '', go: () => { setHands(G, job, G.hands[job] + 1); return true; } }; };
  const fieldAt = site(G, 'field'), clearing = G.fields.some(f => f.work > 0);
  const foodTarget = s === 3 ? 48 - y : y < 24 ? 24 - y : 48 - y, sown = G.fields.reduce((a, f) => a + f.sow, 0), standing = G.fields.reduce((a, f) => a + f.left * 3.5 * f.fert / 100, 0);
  const seed = s === 0 ? 0 : 48 * Math.min(G.sowGoal, G.fields.length);
  return [
    { id: 'food', name: 'Food', have: r1(foodSum(G)), unit: `lasts ${Math.floor(fd)} days`, ratio: (foodSum(G) + (s === 2 ? standing : 0)) / Math.max(1, eat * foodTarget),
      note: s < 2 ? `Harvest starts in ${24 - y} days.` + (s === 0 ? ` ${r1(sown * 10) / 10} of ${G.fields.length} fields sown.` : '') : `Winter ends in ${48 - y} days. Next spring's seed takes ${seed} grain.`, ways: [
      { id: 'field', title: 'Clear a new grain field', at: fieldAt, cost: (fieldAt && fieldAt.forest > 12 ? '12 days of work in the forest' : '4 days of work') + ', then 12 to sow and 11 to harvest', gives: 'about 180 grain each autumn, for 48 seed', starts: s === 0 ? 'this autumn, if sown before summer' : 'next year', catch: 'Grain wears the soil out. Sowing and harvest take many hands at once.', where: fieldAt ? where(G, fieldAt) : '', no: !fieldAt ? 'There is no ground left for a field.' : clearing ? 'One is already being cleared.' : '', go: () => orderField(G) },
      ...(have(G, 'gather').length ? [wayHands('gather', 'Send another hand gathering', 'about 4 food a day', 'Nothing grows in winter, and berries spoil quickly.')] : []),
      wayBuild('gather', "Build a gatherers' hut", () => 'about 7 food a day', { catch: 'Nothing to gather in winter, and berries spoil quickly.' }),
      ...(have(G, 'fish').length ? [wayHands('fish', 'Send another hand fishing', s === 3 ? 'about 1 food a day under the ice' : 'about 3 food a day', 'Fish spoils quickly.')] : []),
      wayBuild('fish', 'Build a fishing hut', () => s === 3 ? 'about 2 food a day under the ice' : 'about 5 food a day, a little in winter', { catch: 'Gives less than gathering, but all year.', noSite: 'There is no free river bank within reach.' }),
      { id: 'ration', toggle: G.ration < 1, title: G.ration < 1 ? 'Go back to full meals' : 'Eat three quarters', cost: 'Nothing', gives: G.ration < 1 ? 'an end to the hunger' : `saves ${r1(people(G) * .25)} food a day`, starts: 'today', catch: G.ration < 1 ? 'Stores empty faster.' : 'People weaken day by day. Work slows.', no: '', go: () => { G.ration = G.ration < 1 ? 1 : .75; return true; } } ] },
    { id: 'fire', name: 'Firewood', have: r1(G.firewood), unit: s === 3 ? `lasts ${Math.floor(G.firewood / Math.max(.1, fuelNeed(G, 3) * G.heat * G.households.length))} days` : `of ${r1(W)} to last until spring`, ratio: G.firewood / Math.max(1, W),
      note: 'Homes burn a little in spring and autumn, and a lot in winter.', ways: [
      ...(have(G, 'camp').length ? [wayHands('wood', 'Send another hand to the camp', 'about 4 firewood a day', 'One hand less for everything else.')] : []),
      wayBuild('camp', "Open a woodcutters' camp", () => 'about 7 firewood a day', { catch: 'The forest near it shrinks for good.', noSite: 'There is no forest left within reach.' }),
      { ...wayHands('fallen', 'Collect fallen wood', 'about 2 firewood a day', 'Half as much as a camp gives, and nothing in winter.'), ...(s === 3 ? { no: 'The snow has covered it.' } : {}) },
      { id: 'heat', toggle: G.heat < 1, title: G.heat < 1 ? 'Heat homes properly again' : 'Burn half as much', cost: 'Nothing', gives: G.heat < 1 ? 'warm homes' : 'makes firewood last twice as long', starts: 'today', catch: G.heat < 1 ? 'Firewood goes faster.' : 'In winter, homes this cold will kill.', no: '', go: () => { G.heat = G.heat < 1 ? 1 : .5; return true; } } ] },
    { id: 'timber', name: 'Timber', have: r1(G.timber), unit: 'for building', ratio: G.timber / 20, note: 'Every building needs timber.', ways: [
      { ...wayHands('timber', 'Cut timber at the camp', 'about 2 timber a day', 'Uses a place that could give firewood.'), ...(!have(G, 'camp').length ? { no: "Needs a woodcutters' camp." } : {}) },
      ...(have(G, 'camp').length && places(G, 'timber') - G.hands.timber <= 0 && G.hands.wood > 0 ? [{ id: 'swap', title: 'Turn a firewood cutter to timber', cost: 'about 4 firewood a day less', gives: 'about 2 timber a day', starts: 'tomorrow', catch: 'Your firewood pile grows more slowly.', no: '', go: () => { G.hands.wood--; G.hands.timber++; return true; } }] : []),
      wayBuild('camp', "Open a woodcutters' camp", () => 'places for 2 hands', { catch: 'The forest near it shrinks for good.', noSite: 'There is no forest left within reach.' }) ] },
    { id: 'homes', name: 'Homes', have: have(G, 'cottage').length, unit: `for ${G.households.length} families`, ratio: have(G, 'cottage').length / Math.max(1, G.households.length), note: 'A spare home can draw a new family in spring, if people here are well.', ways: [
      wayBuild('cottage', 'Build a cottage', () => 'room for one new family, two more hands', { catch: 'More hands next year, and more mouths.' }) ] },
    { id: 'store', name: 'Storage', have: `${r1(G.timber + G.firewood)}/${goodsCap(G)}`, unit: `wood · grain ${r1(G.food.grain)}/${foodCap(G)}`, ratio: Math.min(goodsCap(G) / (G.timber + Math.max(G.firewood, Math.min(W, 260)) + 1), foodCap(G) / Math.max(1, G.food.grain, sown * 175)), note: 'Grain left outside spoils six times as fast. Wood that does not fit is not cut.', ways: [
      wayBuild('store', 'Build a storehouse', () => 'room for 300 more wood', { catch: 'Gives nothing by itself.' }),
      wayBuild('granary', 'Build a granary', () => 'room for 600 more grain', { catch: 'Gives nothing by itself.' }) ] },
  ];
}
const api = { N, KINDS, JOBS, FORMS, SEASONS, D4, I, newGame, day, season, people, workers, foodSum, have, mood, wellbeing, foodCap, goodsCap, places, busy, free, setHands, needs, giveUp, route, where, fuelToSpring, order, orderField, travel };
if (typeof module !== 'undefined') module.exports = api; else root.Sim = api;
})(typeof window !== 'undefined' ? window : globalThis);

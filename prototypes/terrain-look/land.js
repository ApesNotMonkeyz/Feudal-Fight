// PROTOTYPE - NOT FOR PRODUCTION
// Generates one British-looking land from a seed: rock and slope first, then rivers that run
// downhill, then biomes, then a village where people would settle, and last the trees.
// Heights are screen pixels and only the drawing uses them.
(function () {
const N = 96;           // tiles along a side
const R = 8;            // height samples per tile
const M = N * R + 1;    // height samples along a side
const C = N + 1;        // coarse grid, one point per tile corner

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function hash(a, b, c = 0) {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed), c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y, s) => noise(x, y, s) * .55 + noise(x * 2.1, y * 2.1, s + 1) * .3 + noise(x * 4.3, y * 4.3, s + 2) * .15;

const BIOMES = [
  { name: 'Water meadow', text: 'Low, rich and often wet. Alder and willow line the banks.' },
  { name: 'Lowland plain', text: 'Deep, steady soil. Open grass, with oak and hazel in the woods.' },
  { name: 'Chalk down', text: 'Dry, short turf. Beech grows on the slopes and the tops lie open.' },
  { name: 'Heath', text: 'Poor, sandy ground. Heather and gorse, with birch and Scots pine.' },
  { name: 'Upland valley', text: 'Thin soil on the hillsides. Small oaks below, birch higher up.' },
  { name: 'Moor', text: 'High, wet and windy. Heather and bracken, and hardly a tree.' },
  { name: 'Fell', text: 'Bare tops of grass, scree and crag, above the last trees.' },
];
const NAMES = [
  ['Long meadow', 'Mill holme', 'Rush meadow', 'Low ings', 'Withy bed', 'Sallow marsh', 'Eel meadow', 'Broad holme'],
  ['South field', 'Broad acre', 'Great plain', 'Barley land', 'Hall lea', 'Lark plain', 'Long lea', 'Hare field', 'Middle land', 'Wheat lea', 'Goose green', 'East lea', 'Old common', 'Church lea'],
  ['High down', 'White down', 'Sheep down', 'Barrow down', 'Windy down', 'Lark down', 'Chalk hill'],
  ['Gorse heath', 'Black heath', 'Ling heath', 'Sandy common', 'Furze common', 'Adder heath'],
  ['Bracken bank', 'Stony dale', 'Green dale', 'Long side', 'Beck side', 'Ram dale', 'Cold side'],
  ['Heather moor', 'Black moor', 'Curlew moor', 'Peat moor', 'High moor', 'Grouse moor'],
  ['The high fell', 'Raven crag', 'Bald fell', 'Grey fell', 'Eagle crag'],
  ['Oak wood', 'Hazel copse', 'Kings wood', 'Hollow wood', 'Badger wood', 'Long wood', 'Deer wood', 'Rook wood', 'Bell wood', 'Fox covert', 'Ash holt', 'Priors wood', 'Nut wood', 'Beech hanger', 'Old copse'],
];

function heap() { // smallest key first
  const k = [], v = [];
  return { get size() { return k.length; },
    push(key, val) { let i = k.length; k.push(key); v.push(val); while (i) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; } k[i] = key; v[i] = val; },
    pop() { const top = v[0], key = k.pop(), val = v.pop(), n = k.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && k[c + 1] < k[c]) c++; if (k[c] >= key) break; k[i] = k[c]; v[i] = v[c]; i = c; } k[i] = key; v[i] = val; } return top; } };
}
const STEPS = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];
function eased(points, times, extra = []) { // soften a path of grid points; `extra` numbers travel along
  let p = points.map(q => q.slice());
  for (let t = 0; t < times; t++) p = p.map((q, i) => i === 0 || i === p.length - 1 ? q : q.map((v, j) => (p[i - 1][j] + v * 2 + p[i + 1][j]) / 4));
  const out = []; for (let i = 0; i < p.length - 1; i++) { const n = Math.max(1, Math.ceil(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / .3)); for (let k = 0; k < n; k++) out.push(p[i].map((v, j) => v + (p[i + 1][j] - v) * k / n)); }
  out.push(p[p.length - 1]); return out;
}
function distances(line, reach) { // distance to a line, and which of its points is nearest
  const d = new Float32Array(M * M).fill(99), near = new Int16Array(M * M).fill(-1);
  line.forEach(([px, py], n) => {
    const x0 = Math.max(0, Math.floor((px - reach) * R)), x1 = Math.min(M - 1, Math.ceil((px + reach) * R)), y0 = Math.max(0, Math.floor((py - reach) * R)), y1 = Math.min(M - 1, Math.ceil((py + reach) * R));
    for (let y = y0; y <= y1; y++) { const dy = y / R - py, row = y * M; for (let x = x0; x <= x1; x++) { const dx = x / R - px, q = dx * dx + dy * dy, i = row + x; if (q < d[i]) { d[i] = q; near[i] = n; } } }
  });
  for (let i = 0; i < d.length; i++) if (near[i] >= 0) d[i] = Math.sqrt(d[i]);
  return { d, near };
}
function inside(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; }
  return c;
}
function sample(a, x, y) {
  const fx = clamp(x * R, 0, M - 1.001), fy = clamp(y * R, 0, M - 1.001), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * M + i;
  return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + M] * (1 - u) + a[k + M + 1] * u) * v;
}
const at = (x, y) => clamp(Math.round(y * R), 0, M - 1) * M + clamp(Math.round(x * R), 0, M - 1);

function generate(seed) {
  const S = seed * 131, rnd = n => hash(seed, n, 977);

  /* ---------- 1. rock: broad plains, soft downs, and high ground only on the hard-rock side ---------- */
  const turn = rnd(1) * 6.283, dx = Math.cos(turn), dy = Math.sin(turn), hard = .2 + rnd(2) * .5;
  const along = (x, y) => ((x - N / 2) * dx + (y - N / 2) * dy) / (N / 2);
  const upliftAt = (x, y) => smooth(.35 + hard, 1.05 + hard, along(x, y) + (fbm(x / 27, y / 27, S + 5) - .5) * 1.5);
  const downAt = (x, y) => smooth(.54, .66, fbm(x / 21, y / 21, S + 9)) * (1 - upliftAt(x, y));
  const lone = rnd(3) < .4 ? [N * (.2 + rnd(4) * .6), N * (.2 + rnd(5) * .6), 34 + rnd(6) * 22, 4.5 + rnd(7) * 2] : null; // a single hill of harder rock
  const rock = (x, y) => {
    const up = upliftAt(x, y), wx = x + (noise(x / 6, y / 6, S + 31) - .5) * 5, wy = y + (noise(x / 6, y / 6, S + 32) - .5) * 5;
    const r1 = 1 - Math.abs(noise(wx / 12, wy / 12, S + 41) * 2 - 1), r2 = 1 - Math.abs(noise(wx / 5.5, wy / 5.5, S + 42) * 2 - 1);
    let h = 9 + along(x, y) * 7 + (fbm(x / 24, y / 24, S + 15) - .5) * 20 + (fbm(x / 8, y / 8, S + 19) - .5) * 9;
    h += downAt(x, y) * (24 + noise(x / 10, y / 10, S + 21) * 14) + up * 30 + Math.pow(up, 1.25) * (r1 * .7 + r2 * .3) * 118;
    if (lone) h += lone[2] * Math.exp(-((x - lone[0]) ** 2 + (y - lone[1]) ** 2) / (lone[3] * lone[3]));
    return Math.max(1, h);
  };

  /* ---------- 2. water: every point drains downhill; the greatest stream becomes the river ---------- */
  const low = new Float32Array(C * C), to = new Int32Array(C * C).fill(-1), order = [], done = new Uint8Array(C * C), q = heap();
  for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) low[y * C + x] = rock(x, y) + (noise(x / 5, y / 5, S + 51) - .5) * 11;
  for (let i = 0; i < C; i++) for (const k of [i, (C - 1) * C + i, i * C, i * C + C - 1]) if (!done[k]) { done[k] = 1; q.push(low[k], k); }
  while (q.size) { const k = q.pop(), x = k % C, y = k / C | 0; order.push(k); for (const [a, b] of STEPS) { const X = x + a, Y = y + b, n = Y * C + X; if (X < 0 || Y < 0 || X >= C || Y >= C || done[n]) continue; done[n] = 1; to[n] = k; low[n] = Math.max(low[n], low[k] + .01); q.push(low[n], n); } }
  const flow = new Float32Array(C * C).fill(1), kids = Array.from({ length: C * C }, () => []);
  for (let i = order.length - 1; i >= 0; i--) { const k = order[i]; if (to[k] >= 0) { flow[to[k]] += flow[k]; kids[to[k]].push(k); } }
  let mouth = 0; for (let k = 0; k < C * C; k++) if (to[k] < 0 && flow[k] > flow[mouth]) mouth = k;
  if (flow[mouth] < C * C * .3) return null;
  const traced = [], up = (k, least) => { const p = [k]; for (;;) { const n = kids[k].reduce((a, b) => flow[b] > (a < 0 ? 0 : flow[a]) ? b : a, -1); if (n < 0 || flow[n] < least) break; p.push(k = n); } return p; };
  traced.push(up(mouth, 45));
  const inMain = new Set(traced[0]), sides = traced[0].flatMap(k => kids[k].filter(n => !inMain.has(n) && flow[n] > 330)).sort((a, b) => flow[b] - flow[a]).slice(0, 3);
  for (const n of sides) { const p = up(n, 60); if (p.length > 9) traced.push([to[n], ...p]); }
  const rivers = traced.map((p, n) => {
    const line = eased(p.map(k => [k % C, k / C | 0, clamp(.2 + Math.sqrt(flow[k] / flow[mouth]) * .95, .3, 1.15)]), 5); // from the mouth up to the spring
    line.forEach((q, i) => { q[2] = Math.max(.3, q[2] * smooth(-6, 30, line.length - i)); });
    const h = line.map(([x, y]) => rock(x, y)), bed = h.slice(); for (let i = h.length - 2; i >= 0; i--) bed[i] = Math.min(bed[i], bed[i + 1]);
    for (let i = 0; i < bed.length; i++) bed[i] = Math.max(i ? bed[i - 1] : -9, bed[i] - 4); // never flows uphill
    return { line, bed, main: n === 0 };
  });
  for (const r of rivers.slice(1)) { const [x, y] = r.line[0], m = rivers[0]; let b = 0, bd = 1e9; m.line.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = i; } }); for (let i = 0; i < r.bed.length; i++) r.bed[i] = Math.max(m.bed[b], m.bed[b] + (r.bed[i] - m.bed[b]) * smooth(0, 12, i)); }
  for (const r of rivers) Object.assign(r, distances(r.line, r.main ? 13 : 9));

  /* ---------- 3. height: valleys are as wide as their river deserves ---------- */
  const height = new Float32Array(M * M), riverD = new Float32Array(M * M).fill(99), above = new Float32Array(M * M);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const k = j * M + i, x = i / R, y = j / R, base = rock(x, y); let h = base, bed = 0, b0 = 99;
    if (base > 48) h += smooth(48, 95, base) * (((1 - Math.abs(noise(x / 2.1, y / 2.1, S + 61) * 2 - 1)) - .5) * 8 + (fbm(x / 1.1, y / 1.1, S + 62) - .5) * 9);
    const crag = h;
    for (const r of rivers) { const n = r.near[k]; if (n < 0) continue; const w = r.line[n][2], d = r.d[k] - (w - 1), wide = (r.main ? 9 : 5.5) + (noise(x / 9, y / 9, S + 71) - .5) * 5, f = smooth(1, wide, d); h = Math.min(h, r.bed[n] + (crag - r.bed[n]) * f + smooth(1.02, 1.7, d) * 2.5); if (d < b0) { b0 = d; bed = r.bed[n]; } }
    riverD[k] = b0; height[k] = h - 6 * smooth(1.3, .8, b0); above[k] = b0 < 20 ? height[k] - bed : height[k];
  }
  const slope = new Float32Array(M * M);
  const measure = () => { for (let j = 1; j < M - 1; j++) for (let i = 1; i < M - 1; i++) { const k = j * M + i; slope[k] = Math.hypot(height[k + 1] - height[k - 1], height[k + M] - height[k - M]) / (2 * 32 / R); } };
  measure();

  /* ---------- 4. biomes: from height, wetness, slope and soil ---------- */
  const biome = new Uint8Array(M * M), woods = new Uint8Array(M * M);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const k = j * M + i, x = i / R, y = j / R, h = height[k], jit = (fbm(x / 4, y / 4, S + 81) - .5) * 22, sl = slope[k];
    const upl = upliftAt(x, y), chalk = downAt(x, y) > .3 && h > 17, sand = fbm(x / 13, y / 13, S + 85) > .655;
    const b = h + jit > 100 || sl > .8 && h > 55 ? 6 : h + jit > 66 ? 5 : riverD[k] < 5.5 + jit * .12 && above[k] < 7.5 && upl < .5 ? 0 : upl > .22 || h + jit * .4 > 44 ? 4 : chalk ? 2 : sand ? 3 : 1;
    biome[k] = b;
    // Woods are patches with clear edges. Farmers cleared the best plains long ago, so woods keep to slopes and heavier soil.
    const n = fbm(x / 8.5, y / 8.5, S + 91) + Math.min(.07, sl * .3), need = [9, .6, sl > .1 ? .55 : .66, .64, .56, .74, 9][b];
    woods[k] = n > need ? 1 : 0;
  }
  const buildable = (x, y) => sample(riverD, x, y) > 1.6 && sample(slope, x, y) < .34 && sample(height, x, y) < 60;

  /* ---------- 5. a place people would choose: dry ground by the river, with a wood and high ground near ---------- */
  const main = rivers[0]; let site = null, best = -1e9;
  for (let y = 21; y <= N - 21; y++) for (let x = 21; x <= N - 21; x++) {
    const d = main.d[at(x, y)]; if (d < 4.5 || d > 9 || !buildable(x, y) || biome[at(x, y)] > 2) continue;
    let ok = 0, wood = 0, high = 0, wet = 0, all = 0; for (let b = -15; b <= 15; b += 2.5) for (let a = -15; a <= 15; a += 2.5) { const k = at(x + a, y + b); all++; if (Math.hypot(a, b) < 11 && buildable(x + a, y + b) && slope[k] < .2 && biome[k] < 3) ok++; if (woods[k]) wood++; if (above[k] > 17 && slope[k] < .3) high++; if (biome[k] === 0) wet++; }
    const s = ok * 1.2 + Math.min(wood, 26) * .9 + Math.min(high, 26) * .7 + Math.min(wet, 14) * .5 - Math.hypot(x - N / 2, y - N / 2) * .45; if (ok > 38 && wood > 7 && s > best) { best = s; site = [x, y]; }
  }
  if (!site) return null;

  /* ---------- 6. roads: a bridge where the river runs straight, then the easiest way to the edges ---------- */
  let cross = null, worst = 1e9;
  main.line.forEach(([x, y, w], i) => { const d = Math.hypot(x - site[0], y - site[1]); if (d > 13 || i < 8 || i > main.line.length - 9) return; const a = main.line[i - 7], b = main.line[i + 7], tx = Math.abs(b[0] - a[0]), ty = Math.abs(b[1] - a[1]), skew = Math.min(tx, ty) / (Math.hypot(tx, ty) + .01), s = skew * 14 + d; if (skew < .5 && s < worst) { worst = s; cross = { x, y, alongX: tx < ty, w }; } });
  if (!cross) return null;
  const v = cross.alongX ? [1, 0] : [0, 1], sideOf = Math.sign((site[0] - cross.x) * v[0] + (site[1] - cross.y) * v[1]) || 1, bankA = [cross.x + v[0] * 2.8 * sideOf, cross.y + v[1] * 2.8 * sideOf], bankB = [cross.x - v[0] * 2.8 * sideOf, cross.y - v[1] * 2.8 * sideOf];
  const travel = (from, cheap = []) => { const cost = new Float32Array(C * C).fill(1e9), back = new Int32Array(C * C).fill(-1), h = heap(), s = Math.round(from[1]) * C + Math.round(from[0]); cost[s] = 0; h.push(0, s);
    while (h.size) { const k = h.pop(), x = k % C, y = k / C | 0; for (const [a, b] of STEPS) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= C || Y >= C) continue; const n = Y * C + X, i = at(X, Y); if (main.d[i] < 1.9 || sample(main.d, x + a / 2, y + b / 2) < 1.7) continue; const rise = Math.abs(height[i] - height[at(x, y)]); let c = Math.hypot(a, b) * (1 + noise(X / 3, Y / 3, S + 95) * .8 + (woods[i] ? .7 : 0) + (biome[i] === 0 ? .7 : biome[i] > 4 ? 3 : 0) + (rise / 7) ** 2) + (riverD[i] < 1.2 ? 5 : 0); if (cheap[n]) c *= .35; if (cost[k] + c < cost[n]) { cost[n] = cost[k] + c; back[n] = k; h.push(cost[n], n); } } }
    return { cost, route: k => { const p = []; for (; k >= 0; k = back[k]) p.push([k % C, k / C | 0]); return p.reverse(); } }; };
  const roads = [], used = [], keep = p => { for (const [x, y] of p) used[Math.round(y) * C + Math.round(x)] = 1; };
  const exits = (from, start, count, avoid) => { let t = travel(start, used); for (let n = 0; n < count; n++) { let b = -1; for (let i = 3; i < C - 3; i++) for (const k of [i, (C - 1) * C + i, i * C, i * C + C - 1]) { const a = Math.atan2((k / C | 0) - from[1], k % C - from[0]); if (t.cost[k] < 1e8 && avoid.every(q => Math.cos(a - q) < -.1) && (b < 0 || t.cost[k] < t.cost[b])) b = k; } if (b < 0) return; avoid.push(Math.atan2((b / C | 0) - from[1], b % C - from[0])); const p = t.route(b); if (start !== site) p.unshift([cross.x, cross.y], start); keep(p); roads.push({ line: eased(p, 3) }); t = travel(start, used); } };
  const toBridge = travel(site).route(Math.round(bankA[1]) * C + Math.round(bankA[0])); if (toBridge.length < 2) return null; roads.push({ line: eased([...toBridge.slice(0, -1), bankA, [cross.x, cross.y]], 2) }); keep(toBridge);
  exits(site, site, 2, []); exits(site, bankB, 1, []); if (roads.length < 3) return null;
  // Lanes: short ways out into the fields, so a town has more than one street.
  const lane = travel(site, used); for (let n = 0; n < 2; n++) { let b = -1, s0 = -1e9; for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) { const X = site[0] + x, Y = site[1] + y, d = Math.hypot(x, y), k = Y * C + X; if (d < 9 || d > 13 || lane.cost[k] > 60) continue; const away = roads.reduce((a, r) => Math.min(a, r.line.reduce((m, p) => Math.min(m, Math.hypot(p[0] - X, p[1] - Y)), 99)), 99), s = Math.min(away, 8) - lane.cost[k] * .1; if (s > s0) { s0 = s; b = k; } } if (b >= 0) { const p = lane.route(b); keep(p); roads.push({ line: eased(p, 3) }); } }
  const roadD = new Float32Array(M * M).fill(99); for (const r of roads) { const { d } = distances(r.line, 3); for (let k = 0; k < d.length; k++) if (d[k] < roadD[k]) roadD[k] = d[k]; }

  /* ---------- 7. fields, then buildings, each on the best free spot ---------- */
  const fields = [], buildings = [];
  const clear = (x, y, gap) => buildings.every(b => x < b.x - gap || y < b.y - gap || x > b.x + b.w + gap || y > b.y + b.h + gap);
  [['grain', 0], ['pasture', 0], ['greens', 1], ['grain', 1], ['pasture', 2], ['grain', 2]].forEach(([crop, stage], n) => {
    let b = null, s0 = -1e9; for (let t = 0; t < 900; t++) {
      const a = rnd(n * 5000 + t * 4 + 100) * 6.283, r = 9 + rnd(n * 5000 + t * 4 + 101) * 13, x = site[0] + Math.cos(a) * r, y = site[1] + Math.sin(a) * r, k = at(x, y), want = crop === 'pasture' ? [1, 1, 1.2, .8, .6, 0, 0] : [.6, 1.2, .7, 0, 0, 0, 0]; if (!want[biome[k]]) continue;
      const shrink = t < 450 ? 1 : .8, lie = Math.atan2(sample(height, x + 1.5, y) - sample(height, x - 1.5, y), -(sample(height, x, y + 1.5) - sample(height, x, y - 1.5))), g = slope[k] > .05 ? lie : (rnd(n + 60) * 3.14), L = 4.6 * shrink + rnd(n * 7 + 61) * 1.6, W = 2.6 * shrink + rnd(n * 7 + 62) * 1, c = Math.cos(g), s = Math.sin(g); let bad = 0, tot = 0;
      for (let i = -1; i <= 1.01 && !bad; i += .25) for (let j = -1; j <= 1.01; j += .4) { const X = x + c * L * i - s * W * j, Y = y + s * L * i + c * W * j, q = at(X, Y); if (X < 3 || Y < 3 || X > N - 3 || Y > N - 3 || !buildable(X, Y) || slope[q] > .27 || roadD[q] < .75 || riverD[q] < 2.2 || Math.hypot(X - site[0], Y - site[1]) < 6.5 || fields.some(f => Math.hypot(f.x - X, f.y - Y) < 9 && (inside(f.poly, X, Y) || inside(f.poly, X + .7, Y) || inside(f.poly, X - .7, Y) || inside(f.poly, X, Y + .7) || inside(f.poly, X, Y - .7)))) { bad = 1; break; } tot += want[biome[q]] - (woods[q] ? .5 : 0); }
      if (bad) continue; const v2 = tot / 25 * 3 - r * .22; if (v2 > s0) { s0 = v2; b = { crop, stage, x, y, dir: [c, s], poly: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + c * L * i - s * W * j, y + s * L * i + c * W * j]) }; }
    }
    if (b) fields.push(b);
  });
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], plan = (kind, stage, look, w, h) => {
    let b = null, s0 = -1e9; const byWater = kind === 'mill', small = w === 1;
    for (let side = 0; side < 4; side++) { const W = side % 2 ? h : w, H = side % 2 ? w : h; for (let y = site[1] - 15; y < site[1] + 15; y += .5) for (let x = site[0] - 15; x < site[0] + 15; x += .5) {
      const cx = x + W / 2, cy = y + H / 2, d = Math.hypot(cx - site[0], cy - site[1]); if (d > 15 || !buildable(cx, cy) || slope[at(cx, cy)] > .28) continue;
      const fx = cx + DIR[side][0] * (W / 2 + .3), fy = cy + DIR[side][1] * (H / 2 + .3), rd = sample(roadD, fx, fy), gap = small ? .35 : .7, wd = riverD[at(cx, cy)];
      if (byWater ? wd < 2.1 || wd > 2.7 || riverD[at(cx - DIR[side][0], cy - DIR[side][1])] > wd - .6 || main.d[at(cx, cy)] > 3.4 : rd > (kind === 'barn' || kind === 'hay' ? 3 : kind === 'hall' ? 2.6 : 1.3) || wd < 2.8) continue;
      let ok = true; for (let i = 0; i <= 4 && ok; i++) for (let j = 0; j <= 4; j++) { const X = x + W * i / 4, Y = y + H * j / 4; if (sample(roadD, X, Y) < .5 || !byWater && !buildable(X, Y) || !clear(X, Y, gap) || fields.some(f => Math.hypot(f.x - X, f.y - Y) < 9 && inside(f.poly, X, Y))) { ok = false; break; } } if (!ok) continue;
      const field = fields.reduce((m, f) => Math.min(m, Math.hypot(f.x - cx, f.y - cy)), 40), n = hash(x * 2, y * 2, S + look * 7 + buildings.length);
      const s = kind === 'hall' ? Math.min(above[at(cx, cy)], 24) * .35 - Math.abs(d - 5.5) * .8 : kind === 'barn' || kind === 'hay' ? -field - d * .2 : kind === 'church' ? -Math.abs(d - 5.5) + above[at(cx, cy)] * .1 : -d * (small ? 1.6 : .8) - rd + n * 2.2; if (s > s0) { s0 = s; b = { x, y, w: W, h: H, side }; }
    } }
    if (b) buildings.push({ id: buildings.length, kind, stage, look, ...b });
  };
  plan('hall', 0, 0, 4, 3); plan('well', 0, 0, 1, 1); for (const l of [0, 1, 2, 3]) plan('cottage', 0, l, 2, 2); plan('barn', 0, 0, 3, 2); plan('hay', 0, 0, 1, 1); plan('logs', 0, 0, 1, 1);
  plan('mill', 1, 0, 2, 2); plan('granary', 1, 0, 2, 2); for (const l of [4, 5, 6, 1, 3]) plan('cottage', 1, l, 2, 2); plan('barn', 1, 1, 3, 2); plan('hay', 1, 1, 1, 1); plan('logs', 1, 0, 1, 1);
  plan('church', 2, 0, 4, 2); for (const l of [0, 1, 2, 3]) plan('stall', 2, l, 1, 1); for (const l of [2, 0, 5, 4, 6, 1, 2, 3]) plan('cottage', 2, l, 2, 2);
  buildings.push({ id: buildings.length, kind: 'bridge', stage: 0, look: 0, side: cross.alongX ? 1 : 2, x: cross.x - (cross.alongX ? 1.5 : .7), y: cross.y - (cross.alongX ? .7 : 1.5), w: cross.alongX ? 3 : 1.4, h: cross.alongX ? 1.4 : 3 });
  // Each building stands on a small level pad cut into the slope.
  for (const b of buildings) if (b.kind !== 'bridge') { const base = Math.max(1, sample(height, b.x + b.w / 2, b.y + b.h / 2)), m = 1.1; for (let j = Math.max(0, Math.floor((b.y - m) * R)); j <= Math.min(M - 1, (b.y + b.h + m) * R); j++) for (let i = Math.max(0, Math.floor((b.x - m) * R)); i <= Math.min(M - 1, (b.x + b.w + m) * R); i++) { const x = i / R, y = j / R, d = Math.max(b.x - x, x - b.x - b.w, b.y - y, y - b.y - b.h, 0), k = j * M + i; if (riverD[k] > 1.2) height[k] += (base - height[k]) * smooth(m, .15, d); } }
  measure();

  /* ---------- 8. trees: each biome grows its own ---------- */
  let fell = null, fd = 1e9; for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) { const X = site[0] + x, Y = site[1] + y, d = Math.hypot(x, y); if (d < 10 || X < 4 || Y < 4 || X > N - 4 || Y > N - 4 || d > fd || sample(roadD, X, Y) < 3 || fields.some(f => inside(f.poly, X, Y))) continue; if ([[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([a, b]) => woods[at(X + a, Y + b)])) { fd = d; fell = [X, Y]; } }
  const trees = [];
  for (let ty = 0; ty < N * 2; ty++) for (let tx = 0; tx < N * 2; tx++) {
    const x = (tx + .15 + hash(tx, ty, S + 1) * .7) / 2, y = (ty + .15 + hash(tx, ty, S + 2) * .7) / 2; if (x < .8 || y < .8 || x > N - .8 || y > N - .8) continue;
    const k = at(x, y), h = height[k], dr = riverD[k], b = biome[k], wood = woods[k], sl = slope[k], p = hash(tx, ty, S + 3), q2 = hash(tx, ty, S + 4), clump = noise(x / 3, y / 3, S + 101); if (dr < 1.45 || roadD[k] < .75) continue;
    let kind = null; const bank = dr < 2.7 && h < 66;
    if (bank && b !== 1 && clump > .56) { if (p < .34) kind = b === 0 ? (q2 > .5 ? 'alder' : 'willow') : q2 > .5 ? 'alder' : 'birch'; }
    else if (b === 0) { if (p < .006) kind = 'willow'; }
    else if (b === 1) { if (wood) { if (p < .62) kind = q2 < .62 ? 'oak' : q2 < .9 ? 'bush' : 'birch'; } else if (p < .012) kind = q2 < .4 ? 'oak' : q2 < .7 ? 'hawthorn' : 'bush'; }
    else if (b === 2) { if (wood) { if (p < .62) kind = q2 < .85 ? 'beech' : 'bush'; } else if (p < .008) kind = 'hawthorn'; }
    else if (b === 3) { if (wood) { if (p < .4) kind = q2 < .5 ? 'birch' : q2 < .8 ? 'pine' : 'gorse'; } else if (p < .09 * smooth(.4, .7, clump) + .012) kind = q2 < .72 ? 'gorse' : q2 < .88 ? 'birch' : 'pine'; }
    else if (b === 4) { const high = smooth(38, 66, h); if (wood) { if (p < .56 - high * .2) kind = q2 < .72 - high * .6 ? 'oak' : q2 < .88 ? 'birch' : 'hawthorn'; } else if (p < .012) kind = q2 < .6 ? 'hawthorn' : 'birch'; }
    else if (b === 5) { if (wood && h < 86) { if (p < .16) kind = 'pine'; } else if (p < .003 && h < 90) kind = 'hawthorn'; }
    if (!kind) continue;
    let until = 9; for (const f of fields) if (Math.hypot(f.x - x, f.y - y) < 9 && inside(f.poly, x, y)) until = Math.min(until, f.stage); for (const b2 of buildings) if (x > b2.x - .7 && y > b2.y - .7 && x < b2.x + b2.w + .7 && y < b2.y + b2.h + .7) until = Math.min(until, b2.stage); if (until === 0) continue;
    trees.push({ x, y, until, kind, felled: !!fell && Math.hypot(x - fell[0], y - fell[1]) < 2.6 + (clump - .5) && kind !== 'bush', look: (hash(tx, ty, S + 6) * 5) | 0 });
  }

  /* ---------- 9. named stretches: one kind of land, or one wood, at a time ---------- */
  const A = N * 2, cls = new Uint8Array(A * A), cell = new Int16Array(A * A), areaMap = new Uint8Array(A * A), areas = [{ name: 'The village', biome: 1 }], G = 24;
  for (let j = 0; j < A; j++) for (let i = 0; i < A; i++) { const x = (i + .5) / 2, y = (j + .5) / 2, k = at(x, y), n = j * A + i; cls[n] = woods[k] ? 7 : biome[k]; let b = 0, bd = 1e9; for (let gy = 0; gy < N / G; gy++) for (let gx = 0; gx < N / G; gx++) { const d = Math.hypot(x - (gx + .2 + hash(gx, gy, S + 7) * .6) * G, y - (gy + .2 + hash(gx, gy, S + 8) * .6) * G); if (d < bd) { bd = d; b = gy * 8 + gx; } } cell[n] = cls[n] === 7 ? 999 : b; areaMap[n] = Math.hypot(x - site[0], y - site[1]) < 7.5 + (noise(x / 3, y / 3, S + 9) - .5) * 3 ? 1 : 0; }
  const took = NAMES.map(() => 0), front = [];
  for (let s = 0; s < A * A; s++) { if (areaMap[s]) continue; const L = [s], c = cls[s], v3 = cell[s]; areaMap[s] = 255; for (let h = 0; h < L.length; h++) { const x = L[h] % A, y = L[h] / A | 0; for (let d = 0; d < 4; d++) { const X = x + STEPS[d][0], Y = y + STEPS[d][1], n = Y * A + X; if (X >= 0 && Y >= 0 && X < A && Y < A && !areaMap[n] && cls[n] === c && cell[n] === v3) { areaMap[n] = 255; L.push(n); } } }
    if (L.length < 150 || areas.length > 200) { front.push(L); for (const n of L) areaMap[n] = 254; continue; } const pool = NAMES[c], t = took[c]++, mid = L[L.length >> 1]; areas.push({ name: pool[t % pool.length] + (t >= pool.length ? ' ' + (1 + (t / pool.length | 0)) : ''), wood: c === 7, biome: biome[at((mid % A + .5) / 2, ((mid / A | 0) + .5) / 2)] }); for (const n of L) areaMap[n] = areas.length; }
  for (let pass = 0; pass < 60; pass++) { let left = 0; for (let n = 0; n < A * A; n++) if (areaMap[n] === 254) { const x = n % A, y = n / A | 0; for (let d = 0; d < 4; d++) { const X = x + STEPS[d][0], Y = y + STEPS[d][1], m = areaMap[Y * A + X]; if (X >= 0 && Y >= 0 && X < A && Y < A && m < 254) { areaMap[n] = m; break; } } if (areaMap[n] === 254) left++; } if (!left) break; }
  const areaAt = (x, y) => areaMap[clamp(y * 2 | 0, 0, A - 1) * A + clamp(x * 2 | 0, 0, A - 1)] - 1;
  const level = (x, y) => { const h = sample(above, x, y); return h < 6 ? 0 : h < 24 ? 1 : 2; };

  return { seed, site, rivers, roads, fields, buildings, trees, height, slope, riverD, roadD, above, biome, woods, areas, areaAt, level, buildable };
}

/* ---------- the four views (ADR-0002) ---------- */
const toView = (r, x, y) => r === 0 ? [x, y] : r === 1 ? [N - y, x] : r === 2 ? [N - x, N - y] : [y, N - x];
const toWorld = (r, u, v) => r === 0 ? [u, v] : r === 1 ? [v, N - u] : r === 2 ? [N - u, N - v] : [N - v, u];

// How far each point is lifted on screen in one view. Low ground is lifted the same in every view.
// High ground is lifted fully at the back of the picture and pressed down at the front,
// so a mountain never stands between the player and the town.
const LOW = 34;
function lift(r, strength, crops) {
  const out = new Float32Array(M * M);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const k = j * M + i, h = L.height[k], [u, v] = toView(r, i / R, j / R), s = (u + v) / (2 * N);
    const over = Math.max(0, h - LOW), press = 1 - .75 * smooth(.42, .8, s);
    out[k] = (h - over + over * press) * strength + (crops ? crops[k] : 0);
  }
  return out;
}
const L = window.Land = { N, R, M, BIOMES, clamp, smooth, hash, noise, fbm, sample, at, inside, generate, toView, toWorld, lift,
  use(seed) { let land = null, s = seed; for (let t = 0; t < 40 && !land; t++) land = generate(s = seed + t * 1000); if (!land) throw new Error('No liveable land from seed ' + seed); Object.assign(L, land); return s; } };
})();

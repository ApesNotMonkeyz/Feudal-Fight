// PROTOTYPE - NOT FOR PRODUCTION
// The land: a flat 52 x 52 tile map plus a height picture that only the drawing uses.
(function () {
const N = 52;           // tiles along a side
const R = 8;            // height samples per tile
const M = N * R + 1;    // height samples along a side

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function hash(a, b, c = 0) {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed), c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y, s) => noise(x, y, s) * .55 + noise(x * 2.1, y * 2.1, s + 1) * .3 + noise(x * 4.3, y * 4.3, s + 2) * .15;

/* ---------- layout, in tiles. Hand-laid for this look test ---------- */
function curve(points, step = .25) { // Catmull-Rom through the points
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    const n = Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(points[points.length - 1]);
  return out;
}
const river = curve([[15, -3], [16, 6], [20.5, 13], [22, 18.5], [28, 21.8], [36, 21], [42, 25], [55, 29]]);
const roads = [
  { stage: 0, line: curve([[54, 41], [44, 37.5], [36, 33], [30, 30], [25, 28.6], [18, 29], [8, 32.5], [-2, 36]]) },
  { stage: 0, line: curve([[29.4, 30], [29.2, 25], [29.4, 21], [31, 15], [38, 9], [44, -2]]) },
  { stage: 0, line: curve([[28, 29.4], [27.2, 35], [29, 42], [34, 54]]) },
  { stage: 0, line: curve([[25.5, 28.6], [23.6, 27.4], [21.6, 26]]) },
];
const fields = [
  { stage: 0, crop: 'grain', dir: [1, .33], poly: [[36, 36.2], [45, 40], [44, 46.5], [35, 43.5]] },
  { stage: 0, crop: 'pasture', dir: [1, 0], poly: [[7.5, 24], [15.5, 22.3], [16.6, 27.4], [7.5, 30.4]] },
  { stage: 1, crop: 'greens', dir: [1, .45], poly: [[40.5, 27.6], [48, 31.4], [48, 37.2], [40.5, 33.7]] },
  { stage: 1, crop: 'grain', dir: [1, -.33], poly: [[8, 36], [17, 33], [17.6, 38.6], [9, 42]] },
  { stage: 2, crop: 'pasture', dir: [1, 0], poly: [[33.5, 13], [42, 15], [41, 19.6], [33.5, 18]] },
];
// kind, x, y, w, h (footprint on the map), side the door faces (0 north, 1 east, 2 south, 3 west), stage, look
const buildings = [
  ['hall', 19.4, 22.6, 4, 3, 2, 0, 0], ['cottage', 26.1, 25.6, 2, 2, 2, 0, 0], ['cottage', 30.7, 27.1, 2, 2, 2, 0, 1],
  ['cottage', 25, 30.3, 2, 2, 0, 0, 2], ['cottage', 31.1, 32.3, 2, 2, 0, 0, 3], ['barn', 33.6, 35, 3, 2, 0, 0, 0], ['well', 27.7, 27.7, 1, 1, 2, 0, 0],
  ['cottage', 34.2, 29.1, 2, 2, 2, 1, 4], ['cottage', 21.8, 30.6, 2, 2, 0, 1, 5], ['cottage', 28.6, 35, 2, 2, 3, 1, 6], ['cottage', 24.3, 33.4, 2, 2, 1, 1, 1],
  ['granary', 30.8, 24.2, 2, 2, 3, 1, 0], ['mill', 24.2, 21.9, 2, 2, 0, 1, 0], ['cottage', 18.3, 30.7, 2, 2, 0, 1, 3], ['barn', 13.6, 29.9, 3, 2, 0, 1, 1],
  ['church', 19.2, 34.6, 4, 2, 2, 2, 0], ['cottage', 37.7, 30.4, 2, 2, 2, 2, 0], ['cottage', 24.6, 37.1, 2, 2, 1, 2, 4], ['cottage', 29.3, 38.3, 2, 2, 3, 2, 5],
  ['cottage', 25.4, 40.3, 2, 2, 1, 2, 2], ['cottage', 32, 20 - 2.9, 2, 2, 3, 2, 6], ['cottage', 27.2, 17.5, 2, 2, 1, 2, 1], ['cottage', 40.2, 36.4 - .6, 2, 2, 0, 2, 3],
  ['stall', 28.9, 31.1, 1, 1, 3, 2, 0], ['stall', 28.8, 32.3, 1, 1, 3, 2, 1], ['stall', 26, 28 - 0, 1, 1, 2, 2, 2], ['stall', 24.2, 26.9, 1, 1, 2, 2, 3],
  ['hay', 37.2, 35, 1, 1, 0, 0, 0], ['hay', 12.4, 31.2, 1, 1, 0, 1, 1], ['logs', 33.2, 27.6, 1, 1, 1, 0, 0], ['logs', 24, 25, 1, 1, 0, 1, 0], ['bridge', 28.6, 20.2, 1.4, 3, 2, 0, 0],
].map(([kind, x, y, w, h, side, stage, look], id) => ({ id, kind, x, y, w, h, side, stage, look }));

/* ---------- distances ---------- */
function distanceMap(line, reach) {
  const d = new Float32Array(M * M).fill(99);
  for (const [px, py] of line) {
    const x0 = Math.max(0, Math.floor((px - reach) * R)), x1 = Math.min(M - 1, Math.ceil((px + reach) * R));
    const y0 = Math.max(0, Math.floor((py - reach) * R)), y1 = Math.min(M - 1, Math.ceil((py + reach) * R));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const q = Math.hypot(x / R - px, y / R - py), i = y * M + x;
      if (q < d[i]) d[i] = q;
    }
  }
  return d;
}
const riverD = distanceMap(river, 7);
const roadD = roads.map(r => distanceMap(r.line, 1.5));
function inside(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/* ---------- height, in screen pixels ---------- */
const hills = [[21, 24, 5, 22], [12, 46.5, 7.5, 66], [46, 48, 6, 52], [47, 11, 7, 58], [37, 52, 5, 34], [5, 34, 5, 34], [24.5, 45, 4, 30], [51, 21, 4.5, 30], [21, 37, 4.2, 26], [33, 33, 4, 13], [12, 25, 4, 18], [40, 41, 4.5, 20], [36, 9, 4.5, 34], [15, 36, 4, 22]];
const peaks = [[6, 6, 10, 165], [14.5, 1, 8, 120], [1.5, 15, 9, 138], [11, 13, 6.5, 74], [23, 2, 7.5, 112], [1, 25, 7, 92], [31, 1, 7, 96], [8, 19, 5, 56], [40, 1, 6, 70], [1, 33, 5, 54]];
const height = new Float32Array(M * M);
for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
  const x = i / R, y = j / R, k = j * M + i, dr = riverD[k];
  let roll = (fbm(x / 8, y / 8, 11) - .45) * 34;
  for (const [hx, hy, r, a] of hills) roll += a * Math.exp(-1.6 * ((x - hx) ** 2 + (y - hy) ** 2) / (r * r));
  const wx = x + (fbm(x / 3, y / 3, 31) - .5) * 4.5, wy = y + (fbm(x / 3, y / 3, 41) - .5) * 4.5;
  let mount = 0;
  for (const [px, py, r, a] of peaks) mount = Math.max(mount, a * Math.pow(clamp(1 - Math.hypot(wx - px, wy - py) / r, 0, 1), 1.15));
  const ridge = 1 - Math.abs(noise(x / 1.7, y / 1.7, 51) * 2 - 1), crag = 1 - Math.abs(noise(x / .8, y / .8, 61) * 2 - 1);
  mount += smooth(18, 80, mount) * ((ridge - .5) * 26 + (crag - .5) * 9);
  height[k] = Math.max(0, roll + 6) * smooth(1, 5.5, dr) + mount * smooth(1, 5, dr) - 7 * smooth(1.35, .8, dr);
}
function sample(a, x, y) {
  const fx = clamp(x * R, 0, M - 1.001), fy = clamp(y * R, 0, M - 1.001), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * M + i;
  return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + M] * (1 - u) + a[k + M + 1] * u) * v;
}
// Each building stands on a small level pad cut into the slope.
for (const b of buildings) if (b.kind !== 'bridge') {
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, base = Math.max(1, sample(height, cx, cy)), m = 1.1;
  for (let j = Math.max(0, Math.floor((b.y - m) * R)); j <= Math.min(M - 1, (b.y + b.h + m) * R); j++) for (let i = Math.max(0, Math.floor((b.x - m) * R)); i <= Math.min(M - 1, (b.x + b.w + m) * R); i++) {
    const x = i / R, y = j / R, d = Math.max(b.x - x, x - b.x - b.w, b.y - y, y - b.y - b.h, 0), w = smooth(m, .15, d), k = j * M + i;
    if (riverD[k] > 1.2) height[k] += (base - height[k]) * w;
  }
}

/* ---------- where people can build: dry and gentle ---------- */
const slope = new Float32Array(M * M);
for (let j = 1; j < M - 1; j++) for (let i = 1; i < M - 1; i++) {
  const k = j * M + i;
  slope[k] = Math.hypot(height[k + 1] - height[k - 1], height[k + M] - height[k - M]) / (2 * 32 / R);
}
const buildable = (x, y) => sample(riverD, x, y) > 1.5 && sample(slope, x, y) < .34 && sample(height, x, y) < 60;

/* ---------- trees ---------- */
const trees = [];
for (let ty = 0; ty < N * 2; ty++) for (let tx = 0; tx < N * 2; tx++) {
  const x = (tx + .15 + hash(tx, ty, 1) * .7) / 2, y = (ty + .15 + hash(tx, ty, 2) * .7) / 2;
  if (x < .8 || y < .8 || x > N - .8 || y > N - .8) continue;
  const h = sample(height, x, y), dr = sample(riverD, x, y);
  if (dr < 1.5 || h > 98 || roadD.some(d => sample(d, x, y) < .75)) continue;
  const town = Math.hypot(x - 28, (y - 30) * .9), n = fbm(x / 5, y / 5, 71);
  let want = smooth(.5, .62, n) * smooth(8, 17, town) * .62 + smooth(34, 62, h) * .5 * smooth(.42, .56, noise(x / 3.5, y / 3.5, 77)) - smooth(62, 98, h) * .75;
  if (dr < 2.6) want += .1;
  want += .035 + (Math.hypot(x - 12, y - 46) < 7 ? .5 : 0);
  if (hash(tx, ty, 3) > want) continue;
  let until = 9, felled = Math.hypot(x - 11, y - 45.5) < 3.4;                       // the stage at which this tree has been cleared
  for (const f of fields) if (inside(f.poly, x, y)) until = Math.min(until, f.stage);
  for (const b of buildings) if (x > b.x - .7 && y > b.y - .7 && x < b.x + b.w + .7 && y < b.y + b.h + .7) until = Math.min(until, b.stage);
  if (until === 0) continue;
  let kind = h > 40 + hash(tx, ty, 4) * 26 || noise(x / 6, y / 6, 81) > .76 ? 'pine' : hash(tx, ty, 5) > .92 ? 'birch' : 'oak';
  if (!felled && kind === 'oak' && hash(tx, ty, 8) > (h > 30 ? .9 : .72)) kind = 'bush';
  trees.push({ x, y, until, felled, kind, look: (hash(tx, ty, 6) * 5) | 0 });
}

/* ---------- named stretches of land ---------- */
const areas = [['The village', 27.5, 31, 1], ['River meadow', 34, 24, 1.1], ['East fields', 42, 36, 1], ['West pasture', 11, 27, 1], ['Hall knoll', 21, 23.5, 1.3], ['Long slope', 12, 38.5, 1], ['Old wood', 12, 47, 1], ['South down', 45, 48, 1], ['South lane', 30, 45, 1], ['North bank', 34, 14, 1], ['Eastern heights', 48, 12, 1], ['The mountains', 6, 8, .62]];
const areaAt = (x, y) => { const px = x + (fbm(x / 3, y / 3, 91) - .5) * 3, py = y + (fbm(x / 3, y / 3, 95) - .5) * 3; let b = 0, bd = 1e9; areas.forEach(([, ax, ay, w], i) => { const d = Math.hypot(px - ax, py - ay) * w; if (d < bd) { bd = d; b = i; } }); return b; };
// Low land is rich and may flood, middle land is steady, high land is thin and dry.
const level = (x, y) => { const h = sample(height, x, y); return h < 5.5 || sample(riverD, x, y) < 2.6 ? 0 : h < 27 ? 1 : 2; };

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
    const k = j * M + i, h = height[k], [u, v] = toView(r, i / R, j / R), s = (u + v) / (2 * N);
    const over = Math.max(0, h - LOW), press = 1 - .8 * smooth(.42, .8, s);
    out[k] = (h - over + over * press) * strength + (crops ? crops[k] : 0);
  }
  return out;
}

window.Land = { areas, areaAt, level, N, R, M, clamp, smooth, hash, noise, fbm, river, roads, fields, buildings, trees, height, slope, riverD, roadD, sample, inside, buildable, toView, toWorld, lift };
})();

// PROTOTYPE - NOT FOR PRODUCTION
// Paints the land for one view and season, then draws everything that stands on it from back to front.
(function () {
const L = window.Land, A = window.Art, { N, R, M, clamp, smooth, hash, noise, fbm, sample } = L, ramp = A.ramp;
const TW = 32, TH = 16;               // half a tile, in pixels: a tile is 64 x 32
const TOP = 250, W = N * 2 * TW, H = N * 2 * TH + TOP + 20;

const GRASS = [ // low, middle and high land; spring, summer, autumn, winter
  [ramp('2b4030 395339 4a6841 5e7d49 749153 8ca661 a8ba78'), ramp('334631 435a37 566f3e 6b8348 829654 9aaa66 b3bd7e'), ramp('474b36 5c5f3e 727448 898953 9f9d62 b4b077 c8c390')],
  [ramp('21382c 2d4a33 3b5d39 4b7041 5e834b 75965a 90aa70'), ramp('2c3c2c 3b4e33 4d623b 617645 768951 8d9c61 a6b078'), ramp('45462f 5a5a39 706e44 868251 9b9561 b0a976 c4bd90')],
  [ramp('2e3b2a 404e30 556238 6c7641 848a4e 9d9d60 b5b07a'), ramp('3b3b29 50502f 676437 7f7941 978d50 aea163 c4b77d'), ramp('4c3d2b 625034 79643f 90794d a48e5e b8a375 ccb98f')],
];
const SNOW = ramp('7d8fb0 9caccb b7c4dc ccd6e9 dde4f2 e9eef8 f8fafd');
const ROCK = ramp('30353d 434850 585c60 707170 898780 a29e93 bdb8ab');
const EARTH = ramp('30271f 41342a 544435 675541 7b674f 90795f a68f73');
const SOIL = ramp('2e211a 402d21 543b29 684b33 7d5d40 927252 a88a68');
const WHEAT = ramp('4a3b22 65522c 7f6938 978046 ac9455 bfa868 d0bc82');
const GREEN = ramp('293f25 384f2c 4a6335 5f7840 778c4e 91a262 acb97e');
const WATER = ramp('1c3238 24404a 2c4f58 355e66 437077 588689 7ba3a0');
const REED = ramp('2a3f26 3b5630 53703a 6f8a48 8ca25a aab672 c7cc92');
const MIST = [148, 160, 158];

const fieldAt = new Int8Array(M * M).fill(-1), fieldEdge = new Float32Array(M * M).fill(9);
L.fields.forEach((f, n) => { for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) if (L.inside(f.poly, i / R, j / R)) fieldAt[j * M + i] = n;
  f.poly.forEach((a, e) => { const b = f.poly[(e + 1) % f.poly.length]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = i / R, y = j / R, t = clamp(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (len * len), 0, 1), d = Math.hypot(x - a[0] - (b[0] - a[0]) * t, y - a[1] - (b[1] - a[1]) * t), k = j * M + i; if (d < fieldEdge[k]) fieldEdge[k] = d; } }); });
const areaMap = new Uint8Array(M * M), landLevel = new Uint8Array(M * M), canBuild = new Uint8Array(M * M);
for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const k = j * M + i, x = i / R, y = j / R; areaMap[k] = L.areaAt(x, y); landLevel[k] = L.level(x, y); canBuild[k] = L.buildable(x, y) ? 1 : 0; }
function trodden(stage) { // bare earth where people live
  const out = new Float32Array(M * M);
  for (const b of L.buildings) if (b.stage <= stage && b.kind !== 'bridge') { const m = b.kind === 'hall' ? 1.5 : 1.15; for (let j = Math.max(0, (b.y - m) * R | 0); j < Math.min(M, (b.y + b.h + m) * R); j++) for (let i = Math.max(0, (b.x - m) * R | 0); i < Math.min(M, (b.x + b.w + m) * R); i++) { const x = i / R, y = j / R, d = Math.hypot(Math.max(b.x - x, x - b.x - b.w, 0), Math.max(b.y - y, y - b.y - b.h, 0)), k = j * M + i; out[k] += smooth(m, 0, d) * .75; } }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);

function paint(o) { // o: view, season, strength, stage
  const { view: r, season, strength, stage } = o, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), im = g.createImageData(W, H), px = new Uint32Array(im.data.buffer);
  const crops = new Float32Array(M * M); if (season === 1) for (let k = 0; k < M * M; k++) { const f = L.fields[fieldAt[k]]; if (f && f.stage <= stage && f.crop !== 'pasture' && fieldEdge[k] > .3) crops[k] = f.crop === 'grain' ? 5 : 2; }
  const up = L.lift(r, strength, crops), bare = trodden(stage), roadD = L.roadD, light = new Float32Array(M * M), h = L.height;
  // Light from the upper left of the screen: turn that direction back into map directions.
  const [ax, ay] = L.toWorld(r, 0, 0), [bx, by] = L.toWorld(r, 1, 0), [cx, cy] = L.toWorld(r, 0, 1), sx = -.62 * (bx - ax) + .3 * (cx - ax), sy = -.62 * (by - ay) + .3 * (cy - ay);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const k = j * M + i, i0 = Math.max(0, i - 1), i1 = Math.min(M - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(M - 1, j + 1), e = strength / (32 / R);
    const dx = (h[j * M + i1] - h[j * M + i0]) / (i1 - i0) * e, dy = (h[j1 * M + i] - h[j0 * M + i]) / (j1 - j0) * e, len = Math.hypot(dx * 1.7, dy * 1.7, 1);
    let v = ((-dx * sx - dy * sy) * 1.7 + .72) / len - .72, shade = 0; const x = i / R, y = j / R, here = h[k];
    for (let t = .7; t < 11; t += .7) { const q = sample(h, x + sx * t * 1.45, y + sy * t * 1.45) - here - t * 17 / Math.max(strength, .3); if (q > shade) shade = q; }
    light[k] = Math.max(-.46, v - Math.min(.3, shade / 30 * strength));
  }
  const cos = [], ends = L.fields.map(f => { const l = Math.hypot(...f.dir); return [f.dir[0] / l, f.dir[1] / l]; });
  const put = (col, y, u, v, s) => {
    if (y < 0 || y >= H) return;
    const x = r === 0 ? u : r === 1 ? v : r === 2 ? N - u : N - v, yy = r === 0 ? v : r === 1 ? N - u : r === 2 ? N - v : u;
    const edge = Math.min(u, v, N - u, N - v), bay = BAYER[(col & 3) + (y & 3) * 4]; if (edge < 1.6 && edge / 1.6 < bay + .55) return;
    const X = Math.floor(x * 16), Y = Math.floor(yy * 16), i = clamp(x * R + .5 | 0, 0, M - 1), j = clamp(yy * R + .5 | 0, 0, M - 1), k = j * M + i, n1 = hash(X, Y, 1), n2 = NOISE[((Y >> 2) & 255) << 8 | (X >> 2) & 255], big = PATCH[k];
    const hh = h[k], lit = sample(light, x, yy), wob = (n2 - .5) * .22, dr = L.riverD[k] + wob; let pal, t = 3 + lit * 6.2 + bay * .5;
    let road = 9; for (let q = 0; q < roadD.length; q++) if (roadD[q][k] < road) road = roadD[q][k];
    const fi = fieldAt[k], f = fi >= 0 && L.fields[fi].stage <= stage ? L.fields[fi] : null, sl = L.slope[k] * strength; let cover = season === 3;
    if (dr < 1.02) {
      const back = L.toWorld(r, u - .2, v - .2), bd = sample(L.riverD, clamp(back[0], 0, N), clamp(back[1], 0, N)) + wob;
      if (bd >= 1.02) { pal = EARTH; t = 1.2 + n1; } else { pal = WATER; t = 2.6 - smooth(.95, .3, dr) * 1.3 + (n1 - .5) * .5 + (hash(X >> 2, Y >> 1, 9) > .93 ? 1.5 : 0); if (dr > .86) t += 1.1; }
      cover = false; if (season === 3 && dr > .74 && bd < 1.02) { pal = SNOW; t = 2.4 + n1; }
    } else if (dr < 1.28 && !cover) { pal = n2 > .5 ? EARTH : REED; t += 1.1 + (n1 - .5) * 1.4; }
    else if (sl > .62 + (n2 - .5) * .25 && hh > 40 || hh > 88 + big * 34) {
      pal = ROCK; t = 3 + lit * 6 + (n1 - .5) * .9 + (n2 - .5) * 1.4 + (((hh * .9 + n2 * 5) % 9) < 1.6 ? -.9 : 0);
      if (hh * strength > 104 + (n2 - .5) * 16 - lit * 26 && strength) { pal = SNOW; t = 4 + lit * 5; } else if (cover) cover = sl < .85 + n2 * .3;
    } else if (f && f.crop !== 'pasture' && fieldEdge[k] > .1) {
      const d = ends[fi], a = x * d[0] + yy * d[1], b = -x * d[1] + yy * d[0], row = ((b * 5.3) % 1 + 1) % 1, furrow = row < .42;
      if (fieldEdge[k] < .36) { pal = SOIL; t += -.6 + (n1 - .5) * 1.6; }
      else if (season === 0) { pal = SOIL; t += furrow ? -1.2 : .7 + (n1 - .5); if (!furrow && n1 > .72) { pal = GREEN; t += .8; } }
      else if (season === 1) { pal = f.crop === 'grain' ? WHEAT : GREEN; t += .4 + (hash(X, Y >> 1, 3) - .5) * 1.9 + (furrow ? -.5 : .2) + (PATCH[k] - .5) * 1.5; }
      else if (season === 2) { pal = f.crop === 'grain' ? (n1 > .25 ? WHEAT : SOIL) : SOIL; t += furrow ? -1 : .1 + (n1 - .5) * 1.4; }
      else { pal = SOIL; t += furrow ? -.8 : .4; cover = !furrow && n1 > .3 || n2 > .8; }
    } else if (road < .3 + (n2 - .5) * .24 || bare[k] > .55 + (n2 - .5) * .2 + (n1 - .5) * .22 + (big - .5) * .7) { pal = EARTH; t += -.15 + (n1 - .5) * 1.1 + (n2 - .5) * .7; if (road < .34 && Math.abs(road - .16) < .035) t -= .7; cover = cover && road > .2 && n1 * .3 + big * .7 + bare[k] * .06 < .5; }
    else {
      const near = landLevel[k], lv = near === 0 ? 0 : smooth(15, 40, hh + (big - .5) * 14) > n1 * .8 + n2 * .2 ? 2 : near;
      pal = GRASS[Math.min(season, 2)][lv === 2 && near < 2 ? 1 : lv]; t += (n1 - .5) * 1.5 + (n2 - .5) * .9 + (big - .5) * 1.5 + (lv === 0 ? -.1 : 0);
      if (near === 2 && n2 > 1.02 - smooth(24, 60, hh) * .2 && !cover) { pal = ROCK; t = 3.6 + lit * 4 + n1; }                         // stones come through on thin soil
      if (near === 0 && n1 > .9 && !cover) { pal = REED; t += .8; }                                          // lush tufts on the wet flat
      if (sl > .1 && strength) { const c = hh / 8.5 + (n2 - .5) * .22, q = c - Math.floor(c); if (q < .16 && n2 > .3) t -= .95; else if (q < .32 && n2 > .3) t += .4; } // sheep tracks follow the slope
      if (season === 0 && n1 > .992) { pal = WHEAT; t = 6; } if (season === 2 && n1 > .975) { pal = WHEAT; t = 3; }
    }
    if (cover) { const thin = sl > .3 && n1 > .8 || near2(n1, n2); if (!thin) { pal = SNOW; t = 4.6 + lit * 6.2 + (n1 - .5) * .5 + (big - .5) * .7; } }
    let c = pal[clamp(Math.round(t), 0, 6)], R0 = c[0], G0 = c[1], B0 = c[2];
    const far = Math.round(clamp((hh * strength - 45) / 130, 0, 1) * smooth(.62, .1, s / (2 * N)) * 5) / 5 * .42; // distance pales the mountains
    if (far > 0) { R0 += (MIST[0] - R0) * far; G0 += (MIST[1] - G0) * far; B0 += (MIST[2] - B0) * far; }
    px[y * W + col] = 0xff000000 | (B0 & 255) << 16 | (G0 & 255) << 8 | (R0 & 255);
  };
  const near2 = (a, b) => a > .985 && b > .4;
  // Each column runs from the front of the picture to the back; higher ground covers what lies behind it.
  for (let col = 0; col < W; col++) {
    const d = (col + .5 - W / 2) / TW, s1 = 2 * N - Math.abs(d), s0 = Math.abs(d); let low = H, ps = s1, py = s1 * TH - sample(up, ...L.toWorld(r, (s1 + d) / 2, (s1 - d) / 2)) + TOP;
    for (let s = s1 - 1 / 16; s >= s0; s -= 1 / 16) {
      const u = (s + d) / 2, v = (s - d) / 2, wx = r === 0 ? u : r === 1 ? v : r === 2 ? N - u : N - v, wy = r === 0 ? v : r === 1 ? N - u : r === 2 ? N - v : u, y = s * TH - sample(up, wx, wy) + TOP;
      const to = Math.floor(y); for (let q = Math.min(low - 1, Math.floor(py)); q >= to && q < low; q--) { const f = py === y ? 0 : clamp((py - q) / (py - y), 0, 1), ss = ps + (s - ps) * f; put(col, q, (ss + d) / 2, (ss - d) / 2, ss); low = q; }
      ps = s; py = y;
    }
  }
  g.putImageData(im, 0, 0);
  const ground = { cv, up, light, ...o };
  shadows(ground); return ground;
}
const NOISE = new Float32Array(65536); for (let i = 0; i < 65536; i++) NOISE[i] = hash(i & 255, i >> 8, 7);
const PATCH = new Float32Array(M * M); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) PATCH[j * M + i] = fbm(i / R / 1.6, j / R / 1.6, 21);

/* ---------- where things stand on screen ---------- */
function place(gr, x, y) { const [u, v] = L.toView(gr.view, x, y); return [W / 2 + (u - v) * TW, (u + v) * TH - sample(gr.up, x, y) + TOP, u + v]; }
function seen(gr, x, y, tall) { // is this spot, or something this tall on it, in front of the land?
  const [u, v] = L.toView(gr.view, x, y), base = sample(gr.up, x, y) + tall;
  for (let t = .25; t < 7 && u + t < N && v + t < N; t += .25) if (sample(gr.up, ...L.toWorld(gr.view, u + t, v + t)) - t * 2 * TH > base) return false;
  return true;
}
function things(gr) {
  const { view: r, season, stage } = gr, out = [], snow = season === 3;
  for (const t of L.trees) { if (stage >= t.until || !seen(gr, t.x, t.y, 14)) continue; const [x, y, d] = place(gr, t.x, t.y);
    if (t.felled) { out.push({ d, stump: 1, x, y, look: t.look }); continue; }
    const s = t.kind === 'bush' ? A.bush(t.look, season) : A.tree(t.kind, t.look, season); out.push({ d, s, x: Math.round(x - s.ax), y: Math.round(y - s.ay), bx: x, by: y, r: s.r, bush: t.kind === 'bush' }); }
  for (const b of L.buildings) { if (b.stage > stage) continue; const steps = (b.side + 2) % 4, q = (steps + r) % 4, s = A.building(b.kind, b.look, q, snow && b.kind !== 'stall'), [x, y, d] = place(gr, b.x + b.w / 2, b.y + b.h / 2);
    const y2 = b.kind === 'bridge' ? y - 7 * gr.strength - 2 : y; out.push({ d: b.kind === 'bridge' ? d - 2 : d + s.front / 2 - .35, s, b, x: Math.round(x - s.ax), y: Math.round(y2 - s.ay) }); }
  L.fields.forEach((f, n) => { if (f.stage > stage) return; f.poly.forEach((a, e) => { const b = f.poly[(e + 1) % f.poly.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (f.crop === 'pasture') { const c = Math.round(len / .5); for (let k = 0; k < c; k++) { if (e === 2 && k === c >> 1) continue; const p = place(gr, a[0] + (b[0] - a[0]) * k / c, a[1] + (b[1] - a[1]) * k / c), q = place(gr, a[0] + (b[0] - a[0]) * (k + 1) / c, a[1] + (b[1] - a[1]) * (k + 1) / c); out.push({ d: Math.max(p[2], q[2]) - .1, fence: [p, q] }); } }
    else { const c = Math.round(len / .42); for (let k = 0; k < c; k++) { if (hash(k, e, n) < .16) continue; const wob = (hash(k, e, n + 9) - .5) * .25, x0 = a[0] + (b[0] - a[0]) * k / c + wob, y0 = a[1] + (b[1] - a[1]) * k / c + wob, s = A.bush((k * 7 + e) % 9, season), [x, y, d] = place(gr, x0, y0); out.push({ d, s, x: Math.round(x - s.ax), y: Math.round(y - s.ay), bx: x, by: y, r: 7, bush: 1 }); } } }); });
  return out.sort((a, b) => a.d - b.d);
}
function shadows(gr) { // one flat layer, so overlapping shadows never add up
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); gr.items = things(gr); g.fillStyle = '#000';
  const blob = (x, y, a, b) => { for (let j = -b; j <= b; j++) { const w = Math.round(a * Math.sqrt(1 - j * j / (b * b + .5)) + (hash(j, x, 2) - .5) * 4); g.fillRect(Math.round(x - w), Math.round(y + j), w * 2, 1); } };
  for (const o of gr.items) { if (o.b) { if (o.b.kind !== 'bridge') g.drawImage(o.s.sh, o.x, o.y); } else if (o.r) { const low = o.bush; blob(o.bx + (low ? 6 : o.r * 1.35), o.by + (low ? 1 : 3), o.r * (low ? .9 : 1.05), Math.max(2, o.r * .42 | 0)); if (!low) g.fillRect(Math.round(o.bx), Math.round(o.by), Math.round(o.r), 2); } }
  const c = gr.cv.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = gr.season === 3 ? '#33457a' : '#101c26'; g.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-atop'; c.globalAlpha = gr.season === 3 ? .3 : .42; c.drawImage(cv, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
function overlay(gr, test, fill, line) { // tint or outline part of the land, for hints
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  for (let j = 0; j < N * 4; j++) for (let i = 0; i < N * 4; i++) { const x = (i + .5) / 4, y = (j + .5) / 4; if (Math.min(x, y, N - x, N - y) < 1 || !test(x, y) || !seen(gr, x, y, 1)) continue; const [px, py] = place(gr, x, y), rim = [[.25, 0], [-.25, 0], [0, .25], [0, -.25]].some(([a, b]) => !test(x + a, y + b));
    if (rim && line) { if ((i + j) % 4 < 3) { g.fillStyle = line; g.fillRect(Math.round(px) - 3, Math.round(py) - 1, 6, 3); } } else if (fill && (i + j) % 2 === 0) { g.fillStyle = fill; g.fillRect(Math.round(px) - 3, Math.round(py) - 1, 6, 3); } }
  return cv;
}
function pick(gr, sx, sy) { const d = (sx - W / 2) / TW; for (let s = 2 * N - Math.abs(d); s > Math.abs(d); s -= .1) { const u = (s + d) / 2, v = (s - d) / 2, [x, y] = L.toWorld(gr.view, u, v); if (s * TH - sample(gr.up, x, y) + TOP <= sy) return [x, y]; } return null; }

/* ---------- people and animals ---------- */
const COATS = ['#8d5a3c', '#5f6f54', '#75638a', '#a5834c', '#52708f', '#93504a', '#b9b09a'];
const folk = Array.from({ length: 34 }, (_, i) => ({ line: i % 9 < 5 ? 0 : i % 9 < 7 ? 1 : 2, at: hash(i, 1) * 1, dir: hash(i, 2) > .5 ? 1 : -1, v: .5 + hash(i, 3) * .35, off: (hash(i, 4) - .5) * .5, coat: COATS[i % 7], stage: i < 12 ? 0 : i < 22 ? 1 : 2, load: hash(i, 5) > .65 }));
const RANGE = [[18, 38], [14, 31], [28, 43]];
folk.forEach(p => { const pts = L.roads[p.line].line, key = p.line === 0 ? 0 : 1, ok = pts.map((q, i) => [q, i]).filter(([q]) => q[key] > RANGE[p.line][0] && q[key] < RANGE[p.line][1]).map(([, i]) => i); p.lo = ok[0]; p.hi = ok[ok.length - 1]; p.at = p.lo + p.at * (p.hi - p.lo); });
const herd = []; L.fields.forEach((f, n) => { if (f.crop !== 'pasture') return; for (let i = 0; herd.filter(q => q.n === n).length < 13 && i < 200; i++) { const x = f.poly[0][0] + hash(i, n, 1) * 9, y = f.poly[0][1] - 3 + hash(i, n, 2) * 9; if (L.inside(f.poly, x, y) && f.poly.every((a, e) => { const b = f.poly[(e + 1) % 4]; return Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / Math.hypot(b[0] - a[0], b[1] - a[1]) > .6; })) herd.push({ x, y, n, stage: f.stage, cow: i % 4 === 0, flip: hash(i, 5) > .5, p: hash(i, 6) * 20 }); } });
function person(g, x, y, p, step) {
  x = Math.round(x); y = Math.round(y); const R2 = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
  g.fillStyle = 'rgba(16,28,38,.4)'; g.fillRect(x, y - 1, 9, 3); R2('#2b211c', -3, -5, 2, step ? 4 : 5); R2('#2b211c', 1, -5, 2, step ? 5 : 4); R2(p.coat, -4, -13, 7, 8); g.fillStyle = 'rgba(20,16,30,.32)'; g.fillRect(x + 1, y - 13, 2, 8); R2('#3a2b22', -4, -8, 7, 1); R2('#d9ab84', -2, -18, 4, 5); R2(p.load ? '#d8d0bd' : '#4c3626', -3, -19, 5, 2); if (p.load) R2('#a5834c', -6, -15, 4, 6);
}
function beast(g, x, y, a, t, winter) {
  x = Math.round(x); y = Math.round(y); const m = a.flip ? -1 : 1, R2 = (c, p, q, w, h) => { g.fillStyle = c; g.fillRect(m > 0 ? x + p : x - p - w, y + q, w, h); }, eat = (t * .3 + a.p) % 5 < 3 ? 3 : 0;
  g.fillStyle = 'rgba(16,28,38,.38)'; g.fillRect(x - 4, y - 1, 15, 3);
  if (a.cow) { const c = a.p > 10 ? '#6d4731' : '#8f6b4a', d = a.p > 10 ? '#4c3024' : '#6b4d36'; R2(d, -7, -5, 2, 5); R2(d, 5, -5, 2, 5); R2(d, -3, -5, 2, 4); R2(c, -8, -12, 16, 7); R2(d, -8, -6, 16, 2); R2('#d8cdb8', -2, -11, 4, 4); R2(c, 8, -12 + eat, 5, 5); R2('#d8cdb8', 11, -9 + eat, 2, 2); }
  else { R2('#4a4038', -4, -3, 1, 3); R2('#4a4038', 3, -3, 1, 3); R2('#ddd8ca', -5, -9, 10, 6); R2('#f2efe4', -4, -10, 7, 3); R2('#a9a596', -5, -4, 10, 1); R2('#4a4038', 5, -8 + eat / 2, 3, 3); }
}
function draw(g, gr, t, x0, y0, w, h, still) {
  g.drawImage(gr.cv, -x0, -y0); if (gr.hint) g.drawImage(gr.hint, -x0, -y0);
  if (gr.season !== 3) for (let i = 0; i < 90; i++) { const p = L.river[(i * 37 + (t * 3 | 0)) % L.river.length], [x, y] = place(gr, clamp(p[0] + (hash(i, 1) - .5) * 1.1, 0, N), clamp(p[1] + (hash(i, 2) - .5) * 1.1, 0, N)); if (Math.min(p[0], p[1], N - p[0], N - p[1]) > 2 && (t * .8 + hash(i, 3) * 6) % 6 < 1.4) { g.fillStyle = '#6f999a'; g.fillRect(Math.round(x - x0), Math.round(y - y0), 5, 1); } }
  const live = [];
  for (const p of folk) { if (p.stage > gr.stage) continue; const pts = L.roads[p.line].line, i = clamp(p.at | 0, 0, pts.length - 2), f = p.at - i, a = pts[i], b = pts[i + 1], x = a[0] + (b[0] - a[0]) * f + p.off * .5, y = a[1] + (b[1] - a[1]) * f + p.off * .5, q = place(gr, x, y); live.push({ d: q[2], x: q[0], y: q[1] - (L.sample(L.riverD, x, y) < 1.4 ? 8 : 0), p }); if (!still) { p.at += p.dir * p.v / 15; if (p.at > p.hi || p.at < p.lo) { p.dir *= -1; p.at = clamp(p.at, p.lo, p.hi); } } }
  if (gr.season !== 3) for (const a of herd) if (a.stage <= gr.stage) { const q = place(gr, a.x + Math.sin(t * .05 + a.p) * .3, a.y); live.push({ d: q[2], x: q[0], y: q[1], a }); }
  live.sort((a, b) => a.d - b.d); let k = 0; const one = o => o.p ? person(g, o.x - x0, o.y - y0, o.p, (t * 5 + o.p.v * 40 | 0) % 2) : beast(g, o.x - x0, o.y - y0, o.a, t);
  for (const o of gr.items) {
    while (k < live.length && live[k].d < o.d) one(live[k++]);
    if (o.fence) { const [p, q] = o.fence, x = Math.round(p[0] - x0), y = Math.round(p[1] - y0), X = Math.round(q[0] - x0), Y = Math.round(q[1] - y0); if (x < -40 || x > w + 40 || y < -30 || y > h + 30) continue; const c = gr.season === 3 ? ['#6d5c50', '#e4eaf4', '#4f4239'] : ['#8d7763', '#a8917a', '#564639'], n = Math.max(1, Math.abs(X - x)); for (let i = 0; i <= n; i++) { const a = x + Math.sign(X - x) * i, b = Math.round(y + (Y - y) * i / n); g.fillStyle = c[0]; g.fillRect(a, b - 8, 1, 2); g.fillRect(a, b - 4, 1, 2); g.fillStyle = c[1]; g.fillRect(a, b - 9, 1, 1); } g.fillStyle = c[2]; g.fillRect(x - 1, y - 11, 3, 12); g.fillStyle = c[1]; g.fillRect(x - 1, y - 12, 2, 2); continue; }
    if (o.stump) { const x = Math.round(o.x - x0), y = Math.round(o.y - y0); g.fillStyle = '#423228'; g.fillRect(x - 3, y - 4, 6, 5); g.fillStyle = gr.season === 3 ? '#e4eaf4' : '#b89a6c'; g.fillRect(x - 3, y - 6, 6, 3); if (o.look === 1) { g.fillStyle = '#554234'; g.fillRect(x + 5, y - 3, 17, 4); g.fillStyle = '#b89a6c'; g.fillRect(x + 5, y - 3, 2, 4); } continue; }
    const x = o.x - x0, y = o.y - y0; if (x > w || y > h || x + o.s.w < 0 || y + o.s.h < 0) continue; g.drawImage(o.s.cv, x, y);
    if (o.b && o.s.smoke && gr.season !== 1 || o.b && o.b.kind === 'hall') for (let i = 0; i < 9; i++) { const a = (t * .11 + i / 9 + o.b.id * .37) % 1, X = Math.round(x + o.s.smoke[0] + Math.sin(a * 5 + o.b.id) * 3 + a * 16), Y = Math.round(y + o.s.smoke[1] - a * 42), z = a < .15 ? 3 : a < .6 ? 5 : 4; g.fillStyle = a < .4 ? 'rgba(214,213,208,.75)' : a < .75 ? 'rgba(196,198,196,.5)' : 'rgba(190,194,194,.25)'; g.fillRect(X, Y, z, z - 1); }
  }
  while (k < live.length) one(live[k++]);
}
window.Scene = { W, H, TW, TH, TOP, paint, draw, place, seen, overlay, pick, canBuild, landLevel, areaMap };
})();

// PROTOTYPE - NOT FOR PRODUCTION
// Drawing only. Every building is a small voxel model rendered once for each of the four views.
(function () {
const S = window.Sim, N = S.N, I = S.I;
const T = 16; // voxels along a tile side; a tile is 32 x 16 pixels
const hash = (a, b, c = 0) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const C = { thatch: [201, 162, 88], thatchD: [170, 130, 66], wall: [222, 205, 170], beam: [92, 62, 42], board: [150, 108, 70], boardD: [118, 82, 54], stone: [150, 146, 140], stoneD: [120, 116, 114], roof: [142, 66, 50], roofD: [118, 52, 42], door: [70, 46, 34], glow: [250, 190, 90], log: [138, 96, 60], logEnd: [214, 172, 116], hay: [222, 186, 92], snow: [238, 243, 248], net: [176, 176, 160], sack: [205, 184, 140], banner: [52, 86, 140] };

/* ---------- models: door faces +y ---------- */
function model(kind, w, h, variant) {
  const W = w * T, H = h * T, vox = new Map(), free = new Set(), key = (x, y, z) => x + y * 64 + z * 4096; let Z = 1, chimney = null;
  const put = (x, y, z, c) => { if (x < 0 || y < 0 || x >= W || y >= H || z < 0) return; vox.set(key(x, y, z), c); if (z >= Z) Z = z + 1; };
  const box = (x0, x1, y0, y1, z0, z1, c) => { for (let z = z0; z < z1; z++) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) put(x, y, z, typeof c === 'function' ? c(x, y, z) : c); };
  const timbered = (x0, x1, y0, y1, z1, base = C.wall) => box(x0, x1, y0, y1, 0, z1, (x, y, z) => {
    const ex = x === x0 || x === x1 - 1, ey = y === y0 || y === y1 - 1;
    if (z < 2) return C.stoneD; if ((ex && ey) || z === z1 - 1 || (ey && (x - x0) % 7 === 0) || (ex && (y - y0) % 7 === 0)) return C.beam; return base; });
  const gable = (x0, x1, y0, y1, z0, slope, a, b, wall) => { const mid = (y0 + y1 - 1) / 2, half = (y1 - y0) / 2;
    for (let y = y0; y < y1; y++) { const top = z0 + Math.round((half - Math.abs(y - mid)) * slope); for (let x = x0; x < x1; x++) for (let z = z0; z <= top; z++) put(x, y, z, z >= top - 1 ? ((x + (y >> 1)) % 5 === 0 || z === top - 1 ? b : a) : (x < x0 + 2 || x >= x1 - 2) ? null || wall : wall); } };
  const door = (x, y, hgt = 7, w2 = 3) => box(x, x + w2, y, y + 1, 0, hgt, C.door);
  const logs = (x0, x1, y0, rows, along = true) => { for (let r = 0; r < rows; r++) for (let k = 0; k < rows - r; k++) for (let x = x0; x < x1; x++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) put(x, y0 + r + k * 2 + i, r * 2 + j, x === x0 || x === x1 - 1 ? C.logEnd : (i + j) % 2 ? C.log : C.boardD); };
  if (kind === 'byre') kind = 'store'; if (kind === 'smoke') kind = 'gather'; // stand-ins until they have drawings of their own
  if (kind === 'cottage') {
    const l = variant % 2 ? 3 : 5, r = W - (variant % 3 ? 3 : 6), y0 = 7, y1 = 25;
    timbered(l, r, y0, y1, 10); const dx = variant % 2 ? l + 6 : r - 11; door(dx, y1 - 1); box(variant % 2 ? dx + 7 : dx - 6, variant % 2 ? dx + 10 : dx - 3, y1 - 1, y1, 4, 7, C.glow);
    box(l, l + 1, 14, 17, 4, 7, C.glow); box(r - 1, r, 14, 17, 4, 7, C.glow);
    gable(l - 2, r + 2, y0 - 3, y1 + 3, 9, .95, C.thatch, C.thatchD, C.wall); const cx = variant % 2 ? r - 6 : l + 4; box(cx, cx + 3, 13, 16, 12, 25, (x, y, z) => (x + y + z) % 3 ? C.stone : C.stoneD); chimney = [cx + 1, 14, 26];
    if (variant % 3 === 0) logs(l + 1, l + 7, 0 + 27, 1);
  } else if (kind === 'hall') {
    timbered(4, W - 4, 10, H - 9, 16); box(4, W - 4, 10, H - 9, 0, 5, (x, y, z) => hash(x >> 1, y >> 1, z >> 1) > .5 ? C.stone : C.stoneD); door(W / 2 - 3, H - 10, 11, 6);
    for (const x of [9, 15, W - 18, W - 12]) box(x, x + 3, H - 10, H - 9, 8, 12, C.glow); for (const y of [17, 25]) { box(4, 5, y, y + 3, 8, 12, C.glow); box(W - 5, W - 4, y, y + 3, 8, 12, C.glow); }
    gable(1, W - 1, 6, H - 5, 15, 1.05, C.roof, C.roofD, C.wall); box(W / 2 + 8, W / 2 + 12, 22, 26, 24, 42, (x, y, z) => (x + y + z) % 3 ? C.stone : C.stoneD); chimney = [W / 2 + 10, 24, 43];
    box(3, 4, 24, 25, 34, 50, C.beam); box(3, 4, 25, 33, 42, 50, (x, y, z) => (y + z) % 8 < 1 ? C.glow : C.banner);
  } else if (kind === 'granary') {
    for (const x of [5, 15, 25]) for (const y of [6, 15, 24]) box(x, x + 2, y, y + 2, 0, 5, C.stone); box(4, 28, 5, 27, 5, 16, (x, y, z) => z % 3 === 0 ? C.boardD : C.board); box(14, 18, 26, 27, 6, 13, C.door); box(14, 18, 27, 31, 0, 2, C.board); box(14, 18, 27, 29, 2, 4, C.board);
    gable(2, 30, 3, 29, 15, .9, C.thatch, C.thatchD, C.board); box(6, 10, 28, 31, 0, 4, C.sack);
  } else if (kind === 'store') {
    box(3, W - 3, 5, H - 7, 0, 10, (x, y, z) => x % 4 === 0 ? C.boardD : C.board); box(9, W - 9, H - 9, H - 7, 0, 8, C.door); gable(1, W - 1, 2, H - 4, 10, .7, C.board, C.boardD, C.boardD); logs(W - 14, W - 4, H - 5, 2);
  } else if (kind === 'camp') {
    box(4, 18, 4, 15, 0, 8, (x, y, z) => z % 2 ? C.log : C.boardD); door(9, 14, 6); gable(2, 20, 2, 17, 8, .8, C.boardD, C.board, C.log); logs(4, 18, 21, 3); box(23, 27, 8, 12, 0, 3, C.log); box(23, 27, 8, 12, 3, 4, C.logEnd); box(25, 26, 9, 10, 4, 8, C.stone); logs(21, 30, 22, 2);
  } else if (kind === 'gather' || kind === 'fish') {
    const by = Math.min(H - 5, 14), a = kind === 'fish' ? C.board : C.wall; box(2, W - 2, 3, by, 0, 8, (x, y, z) => x % 5 === 0 ? C.beam : a); door(W / 2 - 1, by - 1, 6); gable(1, W - 1, 1, by + 2, 8, 1, C.thatch, C.thatchD, a);
    if (kind === 'fish') { for (const x of [2, W - 4]) box(x, x + 1, H - 3, H - 2, 0, 9, C.beam); box(3, W - 4, H - 3, H - 2, 3, 8, (x, y, z) => (x + z) % 2 ? C.net : C.stoneD); }
    else for (const x of [2, 7, 12]) { box(x, x + 3, H - 4, H - 1, 0, 3, C.board); box(x, x + 3, H - 4, H - 1, 3, 4, x === 7 ? [170, 60, 60] : [110, 80, 140]); }
  } else if (kind === 'farm') {
    timbered(3, 30, 6, 24, 11, C.board); door(12, 23, 9, 6); gable(1, 32, 3, 27, 10, .95, C.thatch, C.thatchD, C.board);
    for (let y = 8; y < 24; y++) for (let x = 34; x < 47; x++) { const d = Math.hypot(x - 40, y - 16), z1 = Math.round(13 - d * 1.4); for (let z = 0; z < z1; z++) put(x, y, z, hash(x, y, z) > .5 ? C.hay : C.thatch); }
  } else if (kind === 'stack') { for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const z1 = Math.round(13 - Math.hypot(x - 8, y - 8) * 1.7); for (let z = 0; z < z1; z++) put(x, y, z, hash(x, y, z) > .5 ? C.hay : C.thatch); }
  } else if (kind === 'pile') logs(2, 14, 3, Math.min(4, variant + 1));
  return { W, H, Z: Z + 1, vox, key, chimney };
}
function treeModel(type, season, v) {
  const W = 16, vox = new Map(), key = (x, y, z) => x + y * 64 + z * 4096, Z = 34;
  const put = (x, y, z, c) => { if (x >= 0 && y >= 0 && x < W && y < W) vox.set(key(x, y, z), c); };
  const trunk = type === 1 ? [212, 206, 194] : [96, 70, 50], tall = 20 + v * 3;
  if (type === 2) { for (let z = 0; z < 4; z++) put(8, 8, z, trunk); for (let z = 3; z < tall + 4; z++) { const r = (tall + 5 - z) / (tall + 2) * 6 * ((z % 5) / 9 + .6); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - 8, y - 8) <= r) put(x, y, z, hash(x, y, z) > .4 ? [46, 84, 62] : [38, 70, 54]); } }
  else {
    for (let z = 0; z < 12; z++) for (const [a, b] of [[8, 8], [7, 8], [8, 7]]) put(a, b, z, trunk);
    const leaf = { 0: [[132, 172, 84], [112, 152, 72]], 1: [[78, 124, 62], [64, 106, 54]], 2: v % 2 ? [[208, 122, 52], [184, 98, 44]] : [[214, 168, 66], [190, 140, 54]], 3: [[112, 94, 80], [92, 76, 66]] }[season], cz = tall * .68, R = type === 1 ? 5 : 6.6;
    for (let z = 5; z < Z; z++) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - 8, y - 8, (z - cz) * (type === 1 ? .62 : .82)) + hash(x >> 1, y >> 1, (z >> 1) + v * 9) * 2.2; if (d < R && (season !== 3 || hash(x, y, z + v) > .86)) put(x, y, z, leaf[hash(x >> 1, y >> 1, z >> 1) > .45 ? 0 : 1]); }
  }
  return { W, H: W, Z, vox, key };
}
// q: quarter turns clockwise. clip: how much of the height is built (0 to 1).
function render(m, q, snow, clip = 1) {
  const A = q % 2 ? m.H : m.W, B = q % 2 ? m.W : m.H, w = A + B, h = ((A + B) >> 1) + m.Z + 1, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data, top = Math.max(2, Math.round(m.Z * clip));
  const px = (x, y, c, f) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; d[i] = c[0] * f; d[i + 1] = c[1] * f; d[i + 2] = c[2] * f; d[i + 3] = 255; };
  for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) {
    const [x, y] = q === 0 ? [a, b] : q === 1 ? [b, m.H - 1 - a] : q === 2 ? [m.W - 1 - a, m.H - 1 - b] : [m.W - 1 - b, a];
    let hi = -1; if (snow) for (let z = top; z >= 0; z--) if (m.vox.has(m.key(x, y, z))) { hi = z; break; }
    for (let z = 0; z < top; z++) {
      let c = m.vox.get(m.key(x, y, z)); if (!c) continue;
      if (clip < 1 && z > 2 && hash(x >> 2, y >> 2) > .55 + clip * .3) continue;
      const sx = a - b + B - 1, sy = ((a + b) >> 1) + m.Z - z, f = .96 + .08 * hash(x, y, z), white = snow && z === hi && z > 1 && c !== C.stone;
      const t = white ? C.snow : c; px(sx, sy, t, f); px(sx + 1, sy, t, f); px(sx, sy + 1, c, f * .84); px(sx + 1, sy + 1, c, f * .64);
    }
  }
  g.putImageData(im, 0, 0); return { cv, A, B, Z: m.Z, data: d, w, h };
}
const models = {}, sprites = {};
function sprite(kind, cw, ch, v, q, snow, clip) {
  const k = [kind, cw, ch, v, q, snow ? 1 : 0, clip].join(); if (sprites[k]) return sprites[k];
  const mk = [kind, cw, ch, v].join(), m = models[mk] || (models[mk] = model(kind, cw, ch, v)), s = render(m, q, snow, clip); s.m = m; return sprites[k] = s;
}
const trees = {};
function treeSprite(type, season, v, snow) { const k = type + ',' + season + ',' + v + ',' + snow; return trees[k] || (trees[k] = render(treeModel(type, season, v), 0, snow)); }

/* ---------- the four views (ADR-0002) ---------- */
const toView = (r, x, y) => r === 0 ? [x, y] : r === 1 ? [N - y, x] : r === 2 ? [N - x, N - y] : [y, N - x];
const toWorld = (r, u, v) => r === 0 ? [u, v] : r === 1 ? [v, N - u] : r === 2 ? [N - u, N - v] : [N - v, u];

/* ---------- ground ---------- */
const GW = N * 32, GH = N * 16 + 18, ground = document.createElement('canvas'); ground.width = GW; ground.height = GH;
const gx = ground.getContext('2d'), gim = gx.createImageData(GW, GH), gbuf = new Uint32Array(gim.data.buffer);
const NZ = new Float32Array(65536); for (let i = 0; i < 65536; i++) NZ[i] = hash(i & 255, i >> 8, 7);
const nz = (a, b) => NZ[((b & 255) << 8) | (a & 255)];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const GRASS = [[0, [150, 150, 92]], [5, [132, 160, 80]], [14, [104, 146, 68]], [22, [122, 146, 66]], [28, [158, 148, 74]], [35, [146, 128, 82]], [48, [150, 150, 92]]];
function grassColour(d) { for (let i = 1; i < GRASS.length; i++) if (d <= GRASS[i][0]) return lerp(GRASS[i - 1][1], GRASS[i][1], (d - GRASS[i - 1][0]) / (GRASS[i][0] - GRASS[i - 1][0])); return GRASS[0][1]; }
function snowCover(G) { const y = G.day % 48; return y >= 36 ? Math.min(1, .45 + (y - 36) * .3) : G.day >= 48 && y < 3 ? .7 - y * .25 : 0; }
function paintGround(G, r) {
  const y48 = G.day % 48, base = grassColour(y48), sn = snowCover(G), kind = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) kind[i] = G.water[i] === 1 ? 1 : G.water[i] === 2 ? 2 : G.path[i] ? 3 : 0;
  for (const f of G.fields) { const done = f.work > 0 ? Math.floor(64 * (1 - f.work / f.total)) : 64, sown = Math.round(f.sow * 64), s = S.season(G);
    f.tiles.forEach((t, k) => { kind[t] = k >= done ? 9 : k >= sown ? 8 : s === 0 ? 4 : s === 1 ? (y48 < 17 ? 5 : 6) : s === 2 && 64 - f.left <= k ? 6 : 7; }); }
  const crop = { 4: [122, 88, 58], 5: [120, 156, 64], 6: [220, 180, 78], 7: [186, 158, 98], 8: [142, 144, 84], 9: [134, 120, 78] };
  gbuf.fill(0);
  for (let sy = 0; sy < N * 16; sy++) { const half = Math.min(sy, N * 16 - 1 - sy) * 2 + 2; for (let sx = N * 16 - half; sx < N * 16 + half; sx++) {
    const p = (sx - N * 16 + .5) / 16, q = (sy + .5) / 8, u = (p + q) / 2, v = (q - p) / 2; if (u < 0 || v < 0 || u >= N || v >= N) continue;
    const x = r === 0 ? u : r === 1 ? v : r === 2 ? N - u : N - v, y = r === 0 ? v : r === 1 ? N - u : r === 2 ? N - v : u;
    const X = (x * 16) | 0, Y = (y * 16) | 0, n = nz(X, Y), n2 = nz(X >> 2, Y >> 2), jx = x + (n2 - .5) * .5, jy = y + (nz((X >> 2) + 91, Y >> 2) - .5) * .5;
    const tx = jx < 0 ? 0 : jx >= N ? N - 1 : jx | 0, ty = jy < 0 ? 0 : jy >= N ? N - 1 : jy | 0, i = ty * N + tx, k = kind[i]; let R, Gc, B, f = .95 + n * .1, snowy = sn;
    if (k === 1 || k === 2) { const ux = Math.min(N - 1, Math.max(0, (r === 0 || r === 3 ? jx - .22 : jx + .22) | 0)), uy = Math.min(N - 1, Math.max(0, (r < 2 ? jy - .22 : jy + .22) | 0)), bank = G.water[uy * N + ux] === 0;
      if (k === 2 && n2 > .45) { R = 168; Gc = 160; B = 146; } else if (bank) { R = 92; Gc = 78; B = 62; } else { R = 70; Gc = 118; B = 146; if (n2 > .8) { R = 92; Gc = 142; B = 166; } } snowy = bank ? 0 : k === 1 ? 0 : sn * .3; if (sn > .6 && k === 1 && n2 > .35 && !bank) { R = 176; Gc = 200; B = 212; } }
    else if (k === 3) { R = 166; Gc = 136; B = 98; if (n > .82) f *= .86; snowy = sn * .55; }
    else if (k >= 4) { const c = crop[k]; R = c[0]; Gc = c[1]; B = c[2]; if (k < 8) { if ((Y & 3) < 2) f *= k === 4 ? .8 : .87; if (k === 6 && n > .7) f *= 1.1; } else { f *= .88 + n2 * .2; } }
    else { const fe = G.fert[i]; f *= .9 + n2 * .14; R = base[0] * (1.12 - fe * .2); Gc = base[1] * (1 + fe * .02); B = base[2] * (1.08 - fe * .2); const hh = G.height[i]; if (hh > .58) { R += 26; Gc += 8; B += 22; if (n2 > .93) { R = 150; Gc = 146; B = 136; } } else if (hh < .3) { R -= 26; Gc += 2; B -= 6; } if (y48 > 3 && y48 < 24 && n > .992) { R = 240; Gc = 226; B = 150; f = 1; } }
    if (snowy > 0 && nz(X >> 1, Y >> 1) * .5 + n2 * .5 < snowy) { const s = .97 + n * .04; R = 232 * s; Gc = 238 * s; B = 245 * s; f = k >= 4 && (Y & 3) < 1 ? .93 : 1; }
    gbuf[sy * GW + sx] = 0xff000000 | (Math.min(255, B * f) << 16) | (Math.min(255, Gc * f) << 8) | Math.min(255, R * f);
  } }
  for (let sx = 0; sx < GW; sx++) { const e = Math.floor(N * 16 - Math.abs(sx - N * 16 + .5) / 2), left = sx < N * 16; for (let k = 0; k < 16; k++) { const yy = e + k; if (yy >= GH) break; const n = nz(sx >> 1, (k >> 1) + 40), f = (left ? .8 : .6) * (k < 2 ? .8 : 1) * (.9 + n * .2); gbuf[yy * GW + sx] = 0xff000000 | (52 * f << 16) | (74 * f << 8) | (104 * f); } }
  gx.putImageData(gim, 0, 0);
}

/* ---------- people ---------- */
const COATS = [[150, 92, 62], [96, 108, 84], [120, 100, 128], [168, 132, 78], [92, 110, 130], [142, 76, 72]];
const LOAD = { wood: C.log, timber: C.logEnd, fallen: C.log, gather: [170, 60, 60], fish: [150, 170, 180], farm: C.hay, build: C.board };
class Folk {
  constructor() { this.list = []; this.key = ''; }
  sync(G) {
    const key = G.version + '|' + JSON.stringify(G.hands) + '|' + G.households.map(h => h.home + ':' + Math.min(2, h.members)) + '|' + S.season(G) + '|' + [...G.buildings, ...G.fields].filter(b => b.work > 0).length + G.areas.map(a => a.use); if (key === this.key) return; this.key = key;
    const jobs = S.tasks(G), by = id => G.buildings.find(b => b.id === id), out = []; let n = 0;
    G.households.forEach((h, hi) => { const home = by(h.home) || G.buildings[0];
      for (let k = 0; k < Math.min(2, h.members); k++) {
        const old = this.list[out.length], [j, at] = jobs[n++] || ['build', -1], to = at < 0 ? null : at;
        const p = old || { x: home.door % N + .5, y: (home.door / N | 0) + .5, wait: Math.random() * 3 };
        out.push(Object.assign(p, { home: home.door, to: to === null || to < 0 ? home.door : to, job: j, idle: to === null, coat: COATS[(hi * 2 + k) % 6], out: true, path: null, off: (hash(hi, k) - .5) * .5 }));
      } });
    this.list = out;
  }
  step(G, dt, mult) {
    if (!mult) return; dt *= Math.min(mult, 4);
    for (const p of this.list) {
      if (p.wait > 0) { p.wait -= dt; continue; } p.hidden = false;
      if (!p.path) { const c = I(Math.min(N - 1, p.x | 0), Math.min(N - 1, p.y | 0)), dest = p.out ? p.to : p.home; p.path = c === dest ? [] : S.route(G, G.use[c] > 0 ? p.home : c, dest) || []; p.k = 0; }
      if (p.k >= p.path.length) { p.path = null; p.wait = p.out ? 5 + Math.random() * 3 : p.idle ? 8 : 2; p.hidden = !p.out; p.out = !p.out; continue; }
      const t = p.path[p.k], tx = t % N + .5 + p.off, ty = (t / N | 0) + .5 + p.off, d = Math.hypot(tx - p.x, ty - p.y), v = 1.5 * dt; p.walk = (p.walk || 0) + dt;
      if (d <= v) { p.x = tx; p.y = ty; p.k++; } else { p.x += (tx - p.x) / d * v; p.y += (ty - p.y) / d * v; }
    }
  }
}

/* ---------- the picture ---------- */
class View {
  constructor(canvas) { this.cv = canvas; this.g = canvas.getContext('2d'); this.r = 0; this.zoom = 2; this.cx = N / 2; this.cy = N / 2; this.folk = new Folk(); this.t = 0; this.hint = null; this.sel = 0; this.flakes = Array.from({ length: 160 }, (_, i) => [hash(i, 1), hash(i, 2), .5 + hash(i, 3)]); }
  resize() { const r = this.cv.getBoundingClientRect(); this.cv.width = Math.max(1, Math.ceil(r.width / this.zoom)); this.cv.height = Math.max(1, Math.ceil(r.height / this.zoom)); }
  turn(k) { this.r = (this.r + k + 4) % 4; this.dirty = true; }
  origin() { const [u, v] = toView(this.r, this.cx, this.cy); return [Math.round(this.cv.width / 2 - (u - v) * 16), Math.round(this.cv.height / 2 - (u + v) * 8)]; }
  at(x, y) { const [u, v] = toView(this.r, x, y), [ox, oy] = this.origin(); return [ox + (u - v) * 16, oy + (u + v) * 8]; }
  pan(dx, dy) { const [u, v] = toView(this.r, this.cx, this.cy), a = dx / this.zoom / 16, b = dy / this.zoom / 8, m = q => Math.max(4, Math.min(N - 4, q)); const [x, y] = toWorld(this.r, m(u - (a + b) / 2), m(v - (b - a) / 2)); this.cx = x; this.cy = y; }
  corner(x, y, w, h) { const a = toView(this.r, x, y), b = toView(this.r, x + w, y + h); return [Math.min(a[0], b[0]), Math.min(a[1], b[1])]; }
  build(G) {
    const L = [], s = S.season(G), sn = snowCover(G) > .5, r = this.r;
    for (let i = 0; i < N * N; i++) { const t = G.tree[i]; if (!t) continue; const x = i % N, y = i / N | 0, a = hash(x, y, 5), b = hash(x, y, 6);
      if (t === 2) { const [u, v] = toView(r, x + .5, y + .5); L.push({ d: u + v, stump: 1, u, v }); continue; }
      const type = nz(x >> 3, y >> 3) > .6 ? 2 : a > .8 ? 1 : 0, sp = treeSprite(type, s, (b * 3) | 0, sn && type === 2 || sn && b > .5), [u, v] = toView(r, x + .3 + a * .4, y + .3 + b * .4);
      L.push({ d: u + v, sp, x: (u - v) * 16 - 16, y: (u + v) * 8 - 8 - sp.Z, w: sp.w, h: sp.h }); }
    for (const b of G.buildings) { const steps = (b.side + 2) % 4, q = (steps + r) % 4, cw = steps % 2 ? b.h : b.w, ch = steps % 2 ? b.w : b.h, clip = b.work > 0 ? Math.max(.12, Math.round((1 - b.work / b.total) * 5) / 6) : 1;
      const sp = sprite(b.kind, cw, ch, b.id % 6, q, sn && b.work <= 0, clip), [u, v] = this.corner(b.x, b.y, b.w, b.h), o = { d: u + v + (sp.A + sp.B) / 32, sp, b, x: (u - v) * 16 - sp.B, y: (u + v) * 8 - sp.Z, w: sp.w, h: sp.h };
      if (sp.m.chimney && b.work <= 0) { const [mx, my, mz] = sp.m.chimney, [a, c] = q === 0 ? [mx, my] : q === 1 ? [sp.m.H - 1 - my, mx] : q === 2 ? [sp.m.W - 1 - mx, sp.m.H - 1 - my] : [my, sp.m.W - 1 - mx]; o.smoke = [o.x + a - c + sp.B, o.y + ((a + c) >> 1) + sp.Z - mz]; }
      L.push(o); }
    // Firewood stacks stand by the stores, so the stock can be seen.
    let left = G.firewood; for (const b of G.buildings.filter(q => (q.kind === 'store' || q.kind === 'hall') && q.work <= 0).reverse()) for (let y = b.y - 1; y <= b.y + b.h && left > 5; y++) for (let x = b.x - 1; x <= b.x + b.w && left > 5; x++) { const i = I(x, y); if (G.use[i] || G.path[i] || G.water[i] || G.tree[i]) continue; const lv = Math.min(3, Math.floor(left / 12)); left -= 40; const sp = sprite('pile', 1, 1, lv, r, sn, 1), [u, v] = this.corner(x, y, 1, 1); L.push({ d: u + v + 1, sp, x: (u - v) * 16 - 16, y: (u + v) * 8 - sp.Z, w: sp.w, h: sp.h }); }
    // Hay stands in stacks by the farm, and the herd is out on its grazing, so both can be counted.
    const farm = G.buildings.find(b => b.kind === 'farm'); let hay = G.hay; for (let y = farm.y - 2; y < farm.y + 5 && hay > 8; y++) for (let x = farm.x - 2; x < farm.x + 5 && hay > 8; x++) { const i = I(x, y); if (G.use[i] || G.path[i] || G.water[i] || G.tree[i] || (x + y) % 2) continue; hay -= 24; const sp = sprite('stack', 1, 1, 0, r, sn, 1), [u, v] = this.corner(x, y, 1, 1); L.push({ d: u + v + 1, sp, x: (u - v) * 16 - 16, y: (u + v) * 8 - sp.Z, w: sp.w, h: sp.h }); }
    const past = G.areas.filter(a => a.use === 'graze'), T = []; if (s < 3 && past.length) for (let i = 0; i < N * N; i++) if (G.area[i] === past[0].id && Math.hypot(i % N - past[0].x, (i / N | 0) - past[0].y) < 6 && !G.use[i] && !G.tree[i] && !G.water[i]) T.push(i);
    for (let k = 0; k < G.herd; k++) { const c = T.length ? T[Math.floor(hash(k, G.day >> 1, 3) * T.length)] : I(farm.x + 1 + k % 4, farm.y + 4 + (k >> 2)), [u, v] = toView(r, c % N + .5, (c / N | 0) + .5); L.push({ d: u + v, cow: k + 1, u, v }); }
    this.objects = L.sort((a, b) => a.d - b.d);
  }
  draw(G, dt, mult) {
    this.t += dt; const g = this.g, W = this.cv.width, H = this.cv.height, key = [G.seed, G.version, G.day, this.r].join(), ob = key + (G.treeVersion || 0) + Math.floor(G.firewood / 12) + ',' + Math.floor(G.hay / 24) + ',' + G.herd + G.areas.map(a => a.use);
    if (key !== this.gk || this.dirty) { paintGround(G, this.r); this.gk = key; } if (ob !== this.ok || this.dirty) { this.build(G); this.ok = ob; } this.dirty = false;
    this.folk.sync(G); this.folk.step(G, dt, mult);
    const [ox, oy] = this.origin(); g.fillStyle = '#1d2a30'; g.fillRect(0, 0, W, H); g.drawImage(ground, ox - N * 16, oy);
    if (this.hint) this.ring(this.hint, ox, oy); if (this.area) this.edge(G, this.area, ox, oy);
    const P = this.folk.list.filter(p => !p.hidden).map(p => { const [u, v] = toView(this.r, p.x, p.y); return { d: u + v, p, x: Math.round((u - v) * 16), y: Math.round((u + v) * 8) }; }).sort((a, b) => a.d - b.d); let k = 0;
    for (const o of this.objects) { while (k < P.length && P[k].d < o.d) this.person(P[k++], ox, oy); if (o.cow) { this.cow(o, ox, oy); continue; } if (o.stump) { const x = Math.round(ox + (o.u - o.v) * 16), y = Math.round(oy + (o.u + o.v) * 8); g.fillStyle = '#6b4a32'; g.fillRect(x - 2, y - 2, 4, 3); g.fillStyle = '#cfa36c'; g.fillRect(x - 2, y - 3, 4, 1); continue; }
      const x = Math.round(ox + o.x), y = Math.round(oy + o.y); if (x > W || y > H || x + o.w < 0 || y + o.h < 0) continue; g.drawImage(o.sp.cv, x, y); }
    while (k < P.length) this.person(P[k++], ox, oy);
    if (G.today ? G.today.burning : S.season(G) === 0) for (const o of this.objects) if (o.smoke && (o.b.kind === 'hall' || G.households.some(h => h.home === o.b.id) || o.b.kind === 'cottage')) for (let i = 0; i < 6; i++) { const t = (this.t * .22 + i / 6 + o.b.id * .37) % 1, x = Math.round(ox + o.smoke[0] + Math.sin(t * 5 + o.b.id) * 2 + t * 7), y = Math.round(oy + o.smoke[1] - t * 22), z = t < .5 ? 3 : t < .85 ? 2 : 1; g.fillStyle = t < .4 ? '#d8d6d2' : '#b9b9b8'; g.fillRect(x, y, z, z); }
    if (this.sel) { const o = this.objects.find(q => q.b && q.b.id === this.sel); if (o) { const x = Math.round(ox + o.x + o.w / 2), y = Math.round(oy + o.y - 6 + Math.sin(this.t * 4) * 1.5); g.fillStyle = '#ffd27a'; g.fillRect(x - 3, y, 7, 2); g.fillRect(x - 2, y + 2, 5, 1); g.fillRect(x - 1, y + 3, 3, 1); g.fillRect(x, y + 4, 1, 1); } }
    if (S.season(G) === 3) { g.fillStyle = '#ffffff'; for (const [a, b, c] of this.flakes) g.fillRect((a * W + Math.sin(this.t * c + b * 9) * 8 + W) % W | 0, (b * H + this.t * 22 * c) % H | 0, c > 1.1 ? 2 : 1, c > 1.1 ? 2 : 1); }
  }
  person(o, ox, oy) { const g = this.g, x = ox + o.x, y = oy + o.y, p = o.p, w = p.wait > 0 ? 0 : Math.floor((p.walk || 0) * 7) % 2, c = p.coat, work = p.wait > 0 && !p.out; const bob = work ? Math.floor(this.t * 3 + p.off * 9) % 2 : 0;
    g.fillStyle = 'rgba(30,30,20,.25)'; g.fillRect(x - 3, y, 6, 2); g.fillStyle = '#3c2c22'; g.fillRect(x - 2, y - 2, 1, w ? 2 : 3); g.fillRect(x + 1, y - 2, 1, w ? 3 : 2); g.fillStyle = `rgb(${c})`; g.fillRect(x - 2, y - 7 + bob, 4, 5 - bob); g.fillStyle = `rgb(${c.map(v => v * .72 | 0)})`; g.fillRect(x + 1, y - 7 + bob, 1, 5 - bob); g.fillStyle = '#e4b88e'; g.fillRect(x - 1, y - 10 + bob, 3, 3); g.fillStyle = '#5a3e2a'; g.fillRect(x - 1, y - 11 + bob, 3, 1);
    if (!p.out && !p.idle && !(p.wait > 0)) { const l = LOAD[p.job]; if (l) { g.fillStyle = `rgb(${l})`; g.fillRect(x - 3, y - 9, 6, 2); } } }
  cow(o, ox, oy) { const g = this.g, x = Math.round(ox + (o.u - o.v) * 16), y = Math.round(oy + (o.u + o.v) * 8), f = o.cow % 2 ? 1 : -1, eat = Math.sin(this.t * .8 + o.cow * 2) > 0 ? 2 : 0, c = ['#7a4e34', '#d9cdb8', '#4a3a34'][o.cow % 3], q = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(f > 0 ? x + a : x - a - w, y + b, w, h); };
    q(-6, 0, 12, 2, 'rgba(30,30,20,.25)'); for (const a of [-5, -3, 2, 4]) q(a, -3, 1, 4, '#33261f'); q(-6, -9, 11, 6, c); q(-6, -4, 11, 1, 'rgba(0,0,0,.25)'); q(-3, -8, 3, 3, o.cow % 3 === 1 ? '#7a4e34' : '#e6dcc8'); q(5, -10 + eat * 2, 4, 4, c); q(8, -8 + eat * 2, 1, 2, '#e0b8a0'); q(6, -11 + eat * 2, 1, 1, '#efe6d0'); }
  edge(G, id, ox, oy) { const g = this.g; g.fillStyle = '#ffd27a'; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { if (G.area[I(x, y)] !== id) continue; for (const [dx, dy, ax, ay, bx, by] of [[0, -1, 0, 0, 1, 0], [1, 0, 1, 0, 1, 1], [0, 1, 0, 1, 1, 1], [-1, 0, 0, 0, 0, 1]]) { if (G.area[I(x + dx, y + dy)] === id) continue; for (let k = 0; k < 8; k++) { const [u, v] = toView(this.r, x + ax + (bx - ax) * k / 8, y + ay + (by - ay) * k / 8); g.fillRect(Math.round(ox + (u - v) * 16), Math.round(oy + (u + v) * 8), 2, 1); } } } }
  ground(px, py) { const [ox, oy] = this.origin(), a = (px / this.zoom - ox) / 16, b = (py / this.zoom - oy) / 8, [x, y] = toWorld(this.r, (a + b) / 2, (b - a) / 2); return x >= 0 && y >= 0 && x < N && y < N ? I(x | 0, y | 0) : -1; }
  ring(s, ox, oy) { const g = this.g, x = s.x + 1 + (hash(s.x, s.y) - .5) * 4, y = s.y + 1 + (hash(s.y, s.x) - .5) * 4; for (let a = 0; a < 64; a++) { if ((a + Math.floor(this.t * 5)) % 4 > 1) continue; const t = a / 64 * 6.283, [u, v] = toView(this.r, x + Math.cos(t) * 5, y + Math.sin(t) * 5); g.fillStyle = '#ffd27a'; g.fillRect(Math.round(ox + (u - v) * 16) - 1, Math.round(oy + (u + v) * 8), 3, 2); } }
  pick(px, py) { const x = Math.floor(px / this.zoom), y = Math.floor(py / this.zoom), [ox, oy] = this.origin(); for (let i = this.objects.length - 1; i >= 0; i--) { const o = this.objects[i]; if (!o.b) continue; const a = x - Math.round(ox + o.x), b = y - Math.round(oy + o.y); if (a >= 0 && b >= 0 && a < o.w && b < o.h && o.sp.data[(b * o.w + a) * 4 + 3]) return o.b.id; } return 0; }
}
window.FWView = View;
})();

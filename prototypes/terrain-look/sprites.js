// PROTOTYPE - NOT FOR PRODUCTION
// Original stand-in art. Each building is described once from simple solid shapes and baked to a
// flat pixel sprite for each of the four views, always lit from the upper left of the screen.
(function () {
const { hash, noise, clamp } = window.Land;
const rgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
const ramp = s => s.split(' ').map(rgb);
// Dark to light, seven steps. Shadows lean cool, light leans warm.
const RAMPS = {
  thatch: ramp('3d3224 574729 705c34 88713f 9e864b b39b5b c7b274'),
  oldthatch: ramp('332d28 484038 5e5448 736858 897d6a 9d917d b2a792'),
  plaster: ramp('4b4946 67645f 86827a a5a096 c2bdb1 d8d4c8 e9e6dc'),
  timber: ramp('211a18 30251f 423228 554234 6b5542 826a54 9a8169'),
  stone: ramp('3d3f47 53555c 6c6c6f 868380 a09b92 bab4a6 d3ccbb'),
  slate: ramp('2c333f 3b4552 4d5866 616d7a 78848e 929ca2 aeb6b8'),
  tile: ramp('472622 632f28 833f32 a0523d b8694c cc845f dfa27a'),
  dark: ramp('17131a 1e181e 261e22 302628 3b2f2e 473936 54443f'),
  glow: ramp('8a4a24 b0642a d08434 e8a648 f5c566 fbdc8a fdeeb4'),
  red: ramp('4a1f24 6b2a2b 8d3a33 ab4d3e c2664f d38468 e2a386'),
  blue: ramp('23304a 2f4262 3f587c 527096 6c8bad 8ba6c0 adc1d1'),
  green: ramp('2b3a2a 3b5034 4e6840 64804e 7f9a62 9bb27c b8c99a'),
  cloth: ramp('5b5347 7a7060 988d79 b5aa93 cec4ac e2d9c3 f3ecda'),
  snow: ramp('7188a8 8fa5c0 adc0d5 c6d5e3 dae5ed eaf0f3 fafbf9'),
  gold: ramp('5a4324 765a2e 93743a ae8d49 c4a55c d6bb76 e6d096'),
};
const LEAF = {
  oak: [ramp('26391f 354d28 48642f 5f7b3a 789248 92a95a afc074'), ramp('1e2e20 2a3f27 38522e 496537 5d7841 748c4d 8ea160'), ramp('3c2620 5a3324 7a452a 975c31 af773d c4954f d6b36c'), null],
  birch: [ramp('3a5129 4c6a31 648438 7f9f47 9db85c bccf79 d8e29d'), ramp('28372a 374a34 4a5f40 5f754d 768b5c 8f9f70 a9b68a'), ramp('50401f 6d5626 8c6f2e a68a3b bca34c cfba66 e0d088'), null],
  pine: ['22362c 304a39 415f48 56765a 6e8d6e 89a386 a5b8a0', '1c2e27 283f33 375442 4b6a53 628067 7c967e 97ab97', '1f2f27 2c4133 3d5642 526c53 6a8267 85987f a0ad98', '22363a 304a48 415e58 57756b 6f8c80 8aa297 a5b7ad'].map(ramp),
};

// How each native tree is built: canopy width, height and middle, size of leaf clumps, trunk, winter shape.
const TREES = {
  oak: { wide: 15, high: 8.5, mid: 34, clump: [4.4, 3], bark: 'timber' },
  beech: { wide: 12, high: 13, mid: 37, clump: [6, 3.2], bark: 'stone' },
  birch: { wide: 8, high: 15, mid: 33, clump: [4, 2.6], bark: 'cloth' },
  willow: { wide: 13, high: 9, mid: 29, clump: [4.6, 3], bark: 'timber', droop: 1 },
  alder: { wide: 7, high: 15, mid: 30, clump: [4, 2.4], bark: 'timber' },
  hawthorn: { wide: 8, high: 4.5, mid: 19, clump: [3.4, 2], bark: 'timber', small: 1 },
  pine: { wide: 11.5, high: 5.5, mid: 46, clump: [3.4, 2.4], bark: 'pinebark', green: 1 }, // Scots pine: tall bare trunk, flat top
};
Object.assign(LEAF, {
  beech: [ramp('2b4422 3d5c2b 537636 6d9145 8baa5a a9c176 c6d697'), ramp('1f3325 2c462d 3b5a35 4e6f3f 658649 7f9c58 9ab26c'), ramp('40271f 5b3724 77492b 936036 aa7a46 c0965c d4b17a'), null],
  willow: [ramp('39503c 50694a 6a835a 859d6c 9fb481 b8c999 d2dcb4'), ramp('34453a 4a5f48 627a57 7c936a 97aa80 b1bf99 cad3b5'), ramp('4c4524 675d2e 84783b a1934b b9ab60 cdc07c dfd49c'), null],
  alder: [ramp('1e3324 2a4730 395c39 4d7345 658953 7f9f66 9ab37e'), ramp('1a2b22 253c2b 334f35 446340 58784d 708c5e 8aa074'), ramp('27301f 38432a 4c5835 636d42 7b8252 939766 abac7e'), null],
  hawthorn: [ramp('2f4427 425b31 5a763f 77904f a3b184 cfd3b8 f0ecdc'), ramp('26361f 364b29 4a6234 607a41 799151 93a666 aebb80'), ramp('43261d 603422 7c4a2a 936234 a97d45 bf995d d3b57b'), null],
});
Object.assign(RAMPS, { pinebark: ramp('3b2419 57341f 754729 925d37 ab7649 c19162 d5ae83') });

const FALL = [LEAF.oak[2], LEAF.oak[1], ramp('41301f 5c4524 7c602c 997b38 b49648 cbaf5e dfc77d'), ramp('30311f 47482a 606036 7b7842 97904f b0a762 c9bf7e'), ramp('3a2220 562c25 733a2b 8f4d34 a86541 bd8055 d09f72')];

/* ---------- solid shapes: lists of planes n.p <= d ---------- */
const plane = (x, y, z, d) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, d / l]; };
const box = (x0, x1, y0, y1, z0, z1, mat, extra = []) => ({ mat, planes: [plane(1, 0, 0, x1), plane(-1, 0, 0, -x0), plane(0, 1, 0, y1), plane(0, -1, 0, -y0), plane(0, 0, 1, z1), plane(0, 0, -1, -z0), ...extra] });
function drum(cx, cy, r0, r1, z0, z1, mat, sides = 14) { // upright, r0 at the bottom, r1 at the top
  const p = [plane(0, 0, 1, z1), plane(0, 0, -1, -z0)], k = (r0 - r1) / (z1 - z0);
  for (let i = 0; i < sides; i++) { const a = (i + .5) / sides * 6.28319, c = Math.cos(a), s = Math.sin(a); p.push(plane(c, s, k, c * cx + s * cy + r0 + k * z0)); }
  return { mat, planes: p };
}
function wheel(cx, y0, y1, cz, r, mat, sides = 16) {
  const p = [plane(0, 1, 0, y1), plane(0, -1, 0, -y0)];
  for (let i = 0; i < sides; i++) { const a = (i + .5) / sides * 6.28319, c = Math.cos(a), s = Math.sin(a); p.push(plane(c, 0, s, c * cx + s * cz + r)); }
  return { mat, planes: p, cx, cz };
}
const turned = s => ({ ...s, planes: s.planes.map(([x, y, z, d]) => [y, x, z, d]) }); // swap x and y
// A gabled house: walls up into the gables and two roof slabs that overhang. Ridge runs along x.
function gabled(x0, x1, y0, y1, wall, rise, mat, roof, { over = 4, thick = 4, hip = 0, z0 = 0 } = {}) {
  const mid = (y0 + y1) / 2, half = (y1 - y0) / 2, k = rise / half, out = [];
  const top = wall + rise, hips = q => hip ? [plane(k * 1.1, 0, 1, top - hip + k * 1.1 * (x1 + q)), plane(-k * 1.1, 0, 1, top - hip - k * 1.1 * (x0 - q))] : [];
  out.push(box(x0, x1, y0, y1, z0, top, mat, [plane(0, k, 1, top + k * mid), plane(0, -k, 1, top - k * mid), ...hips(-1)]));
  const t = top + thick * Math.hypot(1, k) * .8, low = wall - over * k;
  for (const s of [1, -1]) out.push({ mat: roof, roof: 1, planes: [plane(0, s * k, 1, t + s * k * mid), plane(0, -s * k, -1, -(top + s * k * mid) + .01), plane(0, -s, 0, -s * mid), plane(1, 0, 0, x1 + over), plane(-1, 0, 0, -(x0 - over)), plane(0, 0, -1, -low), plane(0, 0, 1, t), ...hips(over)] });
  return out;
}

/* ---------- surfaces: model position and normal give a colour ramp and a tone change ---------- */
const along = (p, n) => Math.abs(n[0]) > Math.abs(n[1]) ? p[1] : p[0];
const SURFACE = {
  thatch(p, n) { const a = along(p, n), z = p[2]; let t = (hash(a, z / 3 + hash(a, 3) * 4, 5) - .5) * 1.35 + (noise(a / 9, z / 8, 4) - .5) * 1.4; if (((z + hash(a / 2, 8) * 2) % 10 + 10) % 10 < 1.2) t -= 1; return ['thatch', t]; },
  oldthatch(p, n) { const [, t] = SURFACE.thatch(p, n); return [noise(p[0] / 6, p[2] / 4, 6) + hash(p[0], p[2], 2) * .25 > 1.02 ? 'green' : 'oldthatch', t]; },
  shingle(p, n) { const z = Math.floor(p[2] / 3), a = along(p, n) + (z & 1) * 2.5; return ['timber', (p[2] / 3 - z < .34 ? -.8 : .2) + (hash(a / 5, z, 4) - .5) * 1.4 - .1]; },
  tile(p, n) { const z = Math.floor(p[2] / 3), a = along(p, n) + (z & 1) * 2; return ['tile', (p[2] / 3 - z < .34 ? -1 : .2) + (hash(a / 4, z, 4) - .5) * 1.2]; },
  slate(p, n) { const z = Math.floor(p[2] / 3), a = along(p, n) + (z & 1) * 2; return ['slate', (p[2] / 3 - z < .34 ? -.8 : .3) + (hash(a / 4, z, 4) - .5) * 1.1]; },
  stone(p, n) { const z = Math.floor(p[2] / 4), a = along(p, n) + (z & 1) * 3 + hash(z, 1) * 2, c = Math.floor(a / 6); return ['stone', (p[2] / 4 - z < .28 || a / 6 - c < .17 ? -1.1 : .1) + (hash(c, z, 9) - .5) * 1.5]; },
  frame(p, n, s) { // plaster between timbers, on a stone footing
    if (p[2] < 4) return SURFACE.stone(p, n);
    const a = along(p, n), L = Math.abs(n[0]) > Math.abs(n[1]) ? [s.planes[3][3] * -1, s.planes[2][3]] : [s.planes[1][3] * -1, s.planes[0][3]], q = a - L[0], w = L[1] - L[0], step = w / Math.max(2, Math.round(w / 12));
    const beam = q < 2 || w - q < 2 || (q % step) < 1.6 || p[2] < 6 || Math.abs(p[2] - s.wall) < 1.3 || (p[2] > s.wall && p[2] < s.wall + 9 && Math.abs(Math.abs(q - w / 2) - (p[2] - s.wall)) < 1) || false;
    return beam ? ['timber', -.2] : ['plaster', (noise(a / 3, p[2] / 3, 2) - .5) * 1.1];
  },
  plaster(p, n) { return p[2] < 5 ? SURFACE.stone(p, n) : ['plaster', (noise(along(p, n) / 4, p[2] / 3, 2) - .5) * 1.3]; },
  planks(p, n) { const a = along(p, n); return ['timber', (((a % 4) + 4) % 4 < 1 ? -1.1 : .4) + (hash(a / 4, 2) - .5)]; },
  timber: p => ['timber', (hash(p[0] / 3, p[2] / 3, 7) - .5) * .6],
  logs(p) { return ['timber', ((p[2] % 4) + 4) % 4 < 1 ? -1.2 : .6]; },
  log: (p, n) => Math.abs(n[0]) > .9 ? ['thatch', Math.hypot(0, (p[2] % 6) - 3) < 1 ? -1 : .6] : ['timber', .2 + (hash(p[0] / 4, p[2], 3) - .5)],
  hay(p) { return ['gold', (hash(p[0] / 1.5 + p[1] / 1.5, p[2] / 4, 3) - .5) * 1.7 - .4]; },
  door: p => ['timber', ((p[0] + p[1]) % 3 + 3) % 3 < 1 ? -2.2 : -1.3],
  dark: () => ['dark', 0], glow: p => ['glow', 1.2], cloth: () => ['cloth', 0], gold: () => ['gold', 1],
  redstripe: p => [((p[0] % 8) + 8) % 8 < 4 ? 'red' : 'cloth', .2], bluestripe: p => [((p[0] % 8) + 8) % 8 < 4 ? 'blue' : 'cloth', .2],
  greenstripe: p => [((p[0] % 8) + 8) % 8 < 4 ? 'green' : 'cloth', .2], goldstripe: p => [((p[0] % 8) + 8) % 8 < 4 ? 'gold' : 'cloth', .2],
  banner: p => [Math.abs(p[2] % 14 - 7) < 2.2 ? 'gold' : 'blue', .2],
  goods: p => [hash(p[0] / 3, p[1] / 3, 5) > .6 ? 'red' : hash(p[0] / 3, p[1] / 3, 6) > .5 ? 'green' : 'gold', (hash(p[0], p[1], 7) - .5) * 1.5 + .3],
  wheel(p, n, s) { const d = Math.hypot(p[0] - s.cx, p[2] - s.cz), a = Math.atan2(p[2] - s.cz, p[0] - s.cx); return d > 10.5 || d < 2.4 || Math.abs(Math.sin(a * 4)) < 2.2 / d ? ['timber', .4] : ['dark', -.5]; },
};

/* ---------- models: 32 units to a tile, door side is +y ---------- */
function model(kind, look) {
  const s = [], add = (...a) => s.push(...a.flat()), wallOf = (list, w) => { list[0].wall = w; return list; };
  let W = 64, D = 64, smoke = null, tall = 76;
  const window2 = (x, y, z) => add(box(x, x + 5, y - .5, y + .7, z, z + 6, 'timber'), box(x + 1, x + 4, y, y + 1.1, z + 1, z + 5, 'glow'));
  const side2 = (x, y, z) => add(box(x - .7, x + .7, y, y + 5, z, z + 6, 'timber'), box(x - 1.1, x + 1.1, y + 1, y + 4, z + 1, z + 5, 'glow'));
  if (kind === 'cottage') {
    const long = [50, 44, 52, 46, 50, 42, 48][look], x0 = (64 - long) / 2 | 0, x1 = x0 + long, y0 = 16, y1 = 46, wall = 16, roof = look === 0 || look === 3 ? 'thatch' : look === 4 ? 'shingle' : 'oldthatch', skin = look % 3 === 1 ? 'plaster' : 'frame';
    add(wallOf(gabled(x0, x1, y0, y1, wall, 25, skin, roof, { hip: look % 2 ? 11 : 0 }), wall));
    const dx = look % 2 ? x0 + 9 : x1 - 18; add(box(dx - 1, dx + 9, y1 - 1, y1 + .6, 0, 14, 'timber'), box(dx, dx + 8, y1 - 1, y1 + 1, 0, 13, 'door'));
    window2(look % 2 ? x1 - 14 : x0 + 8, y1, 7); side2(x0, 28, 7); side2(x1, 28, 7); window2(x0 + 12, y0, 7);
    const cx = look % 2 ? x1 - 13 : x0 + 9; add(box(cx, cx + 7, 26, 32, 20, 48, 'stone'), box(cx + 1.5, cx + 5.5, 27.5, 30.5, 47, 49, 'dark')); smoke = [cx + 3.5, 29, 50];
    if (look % 3 === 0) add(gabled(x0 + 4, x0 + 20, y0 - 12, y0 + 3, 9, 8, 'planks', roof, { over: 2, thick: 2 }));
    if (look % 3 === 1) for (let i = 0; i < 3; i++) add(box(x0 + 2 + i, x0 + 18 - i, y0 - 7, y0 - 1, i * 3, i * 3 + 3, 'log'));
    if (look % 3 === 2) add(drum(x1 + 4, y1 + 2, 3.5, 3.5, 0, 7, 'planks', 8), box(x0 + 2, x0 + 14, y1 + 3, y1 + 5, 5, 6.5, 'timber'), box(x0 + 3, x0 + 4.5, y1 + 3, y1 + 5, 0, 5, 'timber'), box(x0 + 11, x0 + 12.5, y1 + 3, y1 + 5, 0, 5, 'timber'));
  } else if (kind === 'hall') {
    W = 128; D = 96; tall = 100;
    add(wallOf(gabled(12, 116, 26, 70, 26, 32, 'frame', 'shingle', { over: 5 }), 26)); add(box(11, 117, 25, 71, 0, 11, 'stone'));
    const porch = gabled(70, 92, -86, -40, 20, 16, 'frame', 'oldthatch', { over: 3, thick: 3 }); porch[0].wall = 20; // built facing +x, then turned
    add(porch.map(q => ({ ...q, planes: q.planes.map(([x, y, z, d]) => [-y, x, z, d]) })));
    add(box(55, 71, 91, 93.4, 0, 1.5, 'stone'), box(57, 69, 85, 92.8, 0, 17, 'door'));
    for (const x of [22, 36, 98, 84]) window2(x, 70, 14); for (const x of [30, 60, 90]) window2(x, 26, 14); for (const y of [38, 52]) { side2(12, y, 14); side2(116, y, 14); }
    add(box(28, 37, 43, 52, 38, 73, 'stone'), box(30, 35, 45, 50, 72, 74, 'dark')); smoke = [32, 47, 75];
    add(box(119, 120.5, 47, 48.5, 40, 92, 'timber'), box(119.3, 120.2, 48.5, 62, 74, 90, 'banner'));
  } else if (kind === 'barn') {
    W = 96; add(gabled(10, 86, 12, 48, 20, 21, 'planks', look ? 'oldthatch' : 'shingle', { hip: look ? 8 : 0 })); add(box(38, 58, 47, 49, 0, 18, 'door'), box(36, 38, 47, 49.6, 0, 19, 'timber'), box(58, 60, 47, 49.6, 0, 19, 'timber'), box(36, 60, 47, 49.8, 18, 20, 'timber'), drum(72, 56, 6, 5, 0, 5, 'hay', 9));
  } else if (kind === 'granary') {
    for (const x of [14, 30, 46]) for (const y of [16, 30, 44]) add(drum(x + 2, y + 1, 2.5, 3.6, 0, 8, 'stone', 6));
    add(gabled(10, 54, 12, 50, 26, 19, 'logs', 'thatch', { hip: 8, z0: 8 })); add(box(27, 37, 49, 51, 9, 23, 'door'), box(27, 37, 51, 58, 0, 4, 'timber'), box(27, 37, 51, 54.5, 4, 8, 'timber'));
  } else if (kind === 'mill') {
    add(wallOf(gabled(14, 54, 20, 52, 24, 19, 'frame', 'shingle'), 24)); add(box(13, 55, 19, 53, 0, 12, 'stone')); add(wheel(34, 9, 16, 12, 15, 'wheel'), box(32.5, 35.5, 7, 20, 10.5, 13.5, 'timber'));
    add(box(40, 48, 51.5, 53.6, 0, 15, 'door')); window2(24, 52, 15); side2(14, 34, 14); side2(54, 34, 14);
  } else if (kind === 'church') {
    W = 128; tall = 124; add(gabled(38, 116, 16, 48, 28, 24, 'stone', 'slate', { over: 2.5 })); add(box(12, 40, 17, 47, 0, 60, 'stone'), box(10.5, 41.5, 15.5, 48.5, 58, 62, 'stone'));
    const k = 2.2; add({ mat: 'slate', planes: [plane(k, 0, 1, 62 + k * 41), plane(-k, 0, 1, 62 - k * 11), plane(0, k, 1, 62 + k * 47.5), plane(0, -k, 1, 62 - k * 16.5), plane(0, 0, -1, -62)] });
    add(box(25, 26.6, 31.2, 32.8, 90, 108, 'gold'), box(25, 26.6, 27.5, 36.5, 100, 101.8, 'gold'));
    const slit = (x, y, z, h) => add(box(x, x + 4, y - .8, y + .8, z, z + h, 'dark')), slitS = (x, y, z, h) => add(box(x - .8, x + .8, y, y + 4, z, z + h, 'dark'));
    for (const y of [17, 47]) { slit(24, y, 44, 9); slit(24, y, 24, 7); } for (const x of [12, 40]) { slitS(x, 30, 44, 9); } slitS(12, 30, 22, 8);
    for (const x of [56, 74, 92]) for (const y of [16, 48]) add(box(x - 1, x + 6, y - .7, y + .7, 9, 22, 'timber'), box(x, x + 5, y - 1.2, y + 1.2, 10, 21, 'glow')); slitS(116, 30, 12, 13);
    for (const x of [48, 66, 84, 102]) add(box(x, x + 4, 46, 52, 0, 18, 'stone', [plane(0, 1, .4, 56)]), box(x, x + 4, 12, 18, 0, 18, 'stone', [plane(0, -1, .4, -8)])); add(box(106, 113, 47, 49.4, 0, 14, 'door'));
  } else if (kind === 'well') {
    W = D = 32; tall = 36; add(drum(16, 16, 8, 8, 0, 8, 'stone', 10), drum(16, 16, 6, 6, 7, 8.3, 'dark', 10), box(6.5, 8.5, 15, 17, 0, 22, 'timber'), box(23.5, 25.5, 15, 17, 0, 22, 'timber')); add(gabled(7, 25, 9, 23, 21, 7, 'timber', 'shingle', { over: 2, thick: 2, z0: 20 }));
  } else if (kind === 'stall') {
    W = D = 32; tall = 40; for (const x of [3, 27]) for (const y of [6, 25]) add(box(x, x + 1.6, y, y + 1.6, 0, y > 9 ? 17 : 22, 'timber'));
    add(box(4, 28, 14, 25, 0, 8, 'planks'), box(5, 27, 15, 24, 8, 10.5, 'goods')); const k = .27; add({ mat: ['redstripe', 'bluestripe', 'goldstripe', 'greenstripe'][look], planes: [plane(1, 0, 0, 31), plane(-1, 0, 0, -1), plane(0, 1, 0, 30), plane(0, -1, 0, -3), plane(0, k, 1, 25 + k * 3), plane(0, -k, -1, -(23 + k * 3))] });
  } else if (kind === 'hay') { W = D = 32; tall = 40; add(drum(16, 16, 11, 12.5, 0, 9, 'hay', 12), drum(16, 16, 13, 1.5, 9, 27, 'hay', 12), box(15.3, 16.7, 15.3, 16.7, 26, 32, 'timber'));
  } else if (kind === 'logs') { W = D = 32; tall = 24; for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) add(box(3, 29, 4 + r * 3 + i * 6, 9.4 + r * 3 + i * 6, r * 5, r * 5 + 5, 'log'));
  } else if (kind === 'bridge') {
    W = 45; D = 96; tall = 30; const n = 12; for (let i = 0; i < n; i++) { const y0 = i * 8, m = Math.sin((i + .5) / n * 3.1416) * 7; add(box(6, 39, y0, y0 + 7.4, m - 1, m + 2, 'timber')); if (i % 2 === 0) for (const x of [5, 38]) add(box(x, x + 2, y0 + 3, y0 + 5, m - 6, m + 11, 'timber')); }
    for (const x of [5.3, 38.3]) for (let i = 0; i < n; i++) { const m = Math.sin((i + .5) / n * 3.1416) * 7; add(box(x, x + 1.4, i * 8 - .5, i * 8 + 8.5, m + 8, m + 9.8, 'timber')); }
  }
  return { W, D, shapes: s, smoke, tall };
}

/* ---------- baking ---------- */
const SUN = [-.52, .36, .775]; // towards the light, in view space: the upper left of the screen
const PADL = 14, PADR = 62;
function hitAny(shapes, x, y, z, l) {
  for (const s of shapes) { let a = .3, b = 1e9; for (const [nx, ny, nz, d] of s.planes) { const nd = nx * l[0] + ny * l[1] + nz * l[2], t = d - (nx * x + ny * y + nz * z); if (nd > 1e-6) { if (t / nd < b) b = t / nd; } else if (nd < -1e-6) { if (t / nd > a) a = t / nd; } else if (t < 0) { b = -1; } if (b <= a) break; } if (b > a) return true; }
  return false;
}
function bake(m, q, snow) {
  const { W, D, shapes } = m, A = q % 2 ? D : W, B = q % 2 ? W : D, Z = m.tall, w = A + B + PADL + PADR, h = Math.ceil((A + B) / 2) + Z + 10;
  const turn = (u, v) => q === 0 ? [u, v] : q === 1 ? [v, -u] : q === 2 ? [-u, -v] : [-v, u], back = (u, v) => q === 0 ? [u, v] : q === 1 ? [v, D - u] : q === 2 ? [W - u, D - v] : [W - v, u];
  const dir = [...turn(1, 1), 1], sun = [...turn(SUN[0], SUN[1]), SUN[2]];
  const cv = document.createElement('canvas'), sh = document.createElement('canvas'); cv.width = sh.width = w; cv.height = sh.height = h;
  const g = cv.getContext('2d'), im = g.createImageData(w, h), out = im.data, g2 = sh.getContext('2d'), im2 = g2.createImageData(w, h);
  const deep = new Float32Array(w * h).fill(-1e9), tone = new Float32Array(w * h), mat = new Array(w * h), who = new Int16Array(w * h).fill(-1);
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const a = px + .5 - B - PADL, b = 2 * (py + .5 - Z), [ox, oy] = back((a + b) / 2, (b - a) / 2); let best = -1e9, bn = null, bi = -1;
    for (let i = 0; i < shapes.length; i++) { let t0 = -1e9, t1 = 1e9, n1 = null; for (const n of shapes[i].planes) { const nd = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2], t = n[3] - n[0] * ox - n[1] * oy; if (nd > 1e-6) { if (t / nd < t1) { t1 = t / nd; n1 = n; } } else if (nd < -1e-6) { if (t / nd > t0) t0 = t / nd; } else if (t < 0) { t1 = -1e9; } if (t1 < t0) break; } if (t1 >= t0 && t1 > best && n1) { best = t1; bn = n1; bi = i; } }
    const k = py * w + px;
    if (bi < 0) { if (b > -30 && hitAny(shapes, ox, oy, 0, sun)) im2.data[k * 4 + 3] = 255; continue; }
    const p = [ox + dir[0] * best, oy + dir[1] * best, best], lit = Math.max(0, bn[0] * sun[0] + bn[1] * sun[1] + bn[2] * sun[2]), dark = lit < .02 || hitAny(shapes, p[0] + bn[0] * .6, p[1] + bn[1] * .6, p[2] + bn[2] * .6, sun);
    let [name, dt] = SURFACE[shapes[bi].mat](p, bn, shapes[bi]), t = (dark ? .34 + .1 * bn[2] : .37 + .68 * lit) * 5.6;
    if (snow && bn[2] > .3 && !(shapes[bi].mat === 'dark')) { name = 'snow'; dt = (noise(p[0] / 4, p[1] / 4, 3) - .5) * .8 + .5; }
    if (name === 'glow') t = Math.max(t, 3.4);
    deep[k] = best; tone[k] = t + dt; mat[k] = RAMPS[name]; who[k] = bi;
  }
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const k = py * w + px; if (who[k] < 0) continue; let t = tone[k];
    const R = px + 1 < w ? k + 1 : k, U = py ? k - w : k, L = px ? k - 1 : k, Dn = py + 1 < h ? k + w : k;
    if (who[R] < 0 || who[Dn] < 0) t -= 1.6; else if (who[L] < 0) t -= .7;
    if (who[Dn] >= 0 && deep[Dn] - deep[k] > 4 || who[R] >= 0 && deep[R] - deep[k] > 5) t -= 1;   // something nearer begins: a contact shadow
    if (who[U] >= 0 && deep[k] - deep[U] > 6 && who[U] !== who[k]) t += .8;                       // a near edge catches the light
    const c = mat[k][clamp(Math.round(t), 0, 6)], o = k * 4; out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2]; out[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); g2.putImageData(im2, 0, 0);
  let smoke = null; if (m.smoke) { const [x, y, z] = m.smoke, [u, v] = q === 0 ? [x, y] : q === 1 ? [D - y, x] : q === 2 ? [W - x, D - y] : [y, W - x]; smoke = [u - v + B + PADL, (u + v) / 2 - z + Z]; }
  return { cv, sh, w, h, ax: A / 2 - B / 2 + B + PADL, ay: (A + B) / 4 + Z, front: (A + B) / 64, smoke }; // ax, ay: the footprint's centre
}
const models = {}, baked = {};
function building(kind, look, q, snow) {
  const key = [kind, look, q, snow].join(); if (baked[key]) return baked[key];
  const mk = kind + look; return baked[key] = bake(models[mk] || (models[mk] = model(kind, look)), q, snow);
}

/* ---------- trees: the same from every side ---------- */
const treeCache = {};
function tree(kind, look, season) {
  const key = [kind, look, season].join(); if (treeCache[key]) return treeCache[key];
  const w = 52, h = 72, cx = 26, foot = 66, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'), im = g.createImageData(w, h), rnd = i => hash(look * 31 + i, kind.length, 17), col = new Array(w * h);
  const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) col[y * w + x] = c; };
  const T = TREES[kind], bark = RAMPS[T.bark], size = .84 + rnd(1) * .26, bare = season === 3 && !T.green, colours = kind === 'oak' && season === 2 ? FALL[look % 5] : kind === 'beech' && season === 2 && look > 2 ? FALL[look - 1] : LEAF[kind][season];
  if (bare) {
    const limb = (x, y, a, len, wd, i) => { for (let k = 0; k < len; k++) { x += Math.cos(a); y -= Math.sin(a); for (let j = 0; j < wd; j++) set(x + j - wd / 2 + .5, y, bark[clamp(3 - j * 2 + (wd < 2 ? 0 : 1), 1, 5)]); if (wd <= 1 && k % 3 === 0 && Math.abs(Math.cos(a)) > .4) set(x, y - 1, RAMPS.snow[5]); } if (len < 5) return; const n = wd > 2 ? 4 : 3, open = T.wide > T.high ? .55 : .36; for (let k = 0; k < n; k++) limb(x, y, a + (k - (n - 1) / 2) * open + (rnd(i * 5 + k + 20) - .5) * .5, len * (.62 + rnd(i + k) * .2), Math.max(1, wd - 1), i * 3 + k + 1); };
    limb(cx, foot, 1.57 + (rnd(3) - .5) * .2, (T.small ? 8 : 17) * size, T.small ? 2 : 3, 1);
  } else {
    const my = foot - T.mid * size, lean = kind === 'hawthorn' ? 4 : 0, balls = [[cx + lean, my, T.clump[0] * 1.7 * size, 0]];
    for (let y = Math.ceil(my); y <= foot; y++) for (let x = -2; x < (T.small || kind === 'birch' ? 1 : 2) + (y > foot - 2); x++) set(cx + x + lean * (foot - y) / (foot - my), y, bark[clamp((x < 0 ? 4 : 2) - (kind === 'birch' && hash(x, y / 2, 3) > .8 ? 4 : 0) - (y < my + 9 * size ? 1 : 0), 0, 6)]);
    for (let i = 0; i < 17; i++) { const a = rnd(i * 3 + 5) * 6.283, d = .3 + rnd(i * 3 + 6) * .7; balls.push([cx + lean + Math.cos(a) * d * T.wide * size, my + Math.sin(a) * d * T.high * size, (T.clump[0] + rnd(i * 3 + 7) * T.clump[1]) * size, -Math.sin(a) * 2 + rnd(i * 3 + 8) * 7]); }
    for (let y = 0; y < foot - 5; y++) for (let x = 0; x < w; x++) {
      const yy = T.droop && y > my ? my + (y - my) * (.52 + hash(x, look, 3) * .3) : y;                       // willow leaves hang in strands
      let best = -1e9, n = null; for (const [bx, by, r, bz] of balls) { const dx = (x + .5 - bx) / r, dy = (yy + .5 - by) / r * 1.45, d2 = dx * dx + dy * dy + (hash(x / 2, y / 2, look + 2) - .5) * .34; if (d2 > 1) continue; const z = Math.sqrt(1 - Math.max(0, d2)), dep = bz + z * r; if (dep > best) { best = dep; n = [dx, dy, z]; } }
      if (!n) continue; const lit = -n[0] * .55 - n[1] * .62 + n[2] * .45, whole = -(x - cx) / 40 - (y - my) / 26, strand = T.droop && y > my ? (hash(x, look, 4) - .5) * 2 : 0, t = 2.3 + lit * 2.1 + whole * 1.2 + strand + (hash(x / 2, y / 2, look + 7) - .5) * 1.5;
      set(x, y, season === 3 && t > 2.9 ? RAMPS.snow[clamp(Math.round(t + 1), 3, 6)] : colours[clamp(Math.round(t), 0, 6)]);
    }
  }
  const o = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let c = col[y * w + x]; if (!c) continue; const k = (y * w + x) * 4; if (!bare && y < foot - 7 && (!col[(y + 1) * w + x] || !col[y * w + x + 1])) c = colours[0]; o[k] = c[0]; o[k + 1] = c[1]; o[k + 2] = c[2]; o[k + 3] = 255; }
  g.putImageData(im, 0, 0);
  return treeCache[key] = { cv, w, h, ax: cx, ay: foot, r: (bare ? 9 : T.wide + 3) * size };
}

const bushCache = {};
function bush(look, season, kind = 'bush') { // also used in rows as hedges
  const key = look + ',' + season + kind; if (bushCache[key]) return bushCache[key];
  const w = 26, h = 18, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), c = kind === 'gorse' ? LEAF.alder[season === 3 ? 2 : 1] : season === 3 ? null : season === 2 ? FALL[look % 5] : LEAF.oak[season], rnd = i => hash(look * 17 + i, 5, 23);
  const balls = Array.from({ length: 7 }, (_, i) => [13 + (rnd(i) - .5) * 15, 10.5 + (rnd(i + 9) - .5) * 5, 3.2 + rnd(i + 18) * 2.2]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let n = null, b = -9; for (const [bx, by, r] of balls) { const dx = (x + .5 - bx) / r, dy = (y + .5 - by) / r * 1.2, d = dx * dx + dy * dy + (hash(x, y, look) - .5) * .5; if (d < 1 && by + r * (1 - d) > b) { b = by + r * (1 - d); n = [dx, dy]; } } if (!n) continue;
    if (!c) { const v = hash(x, y, look + 3); if (v > .62) continue; g.fillStyle = `rgb(${v < .16 && y < 12 ? RAMPS.snow[5] : RAMPS.timber[1 + (v * 6 | 0) % 3]})`; } else g.fillStyle = kind === 'gorse' && season === 3 && y < 10 ? '#e2e9f2' : kind === 'gorse' && season < 2 && hash(x, y, look + 6) > .62 ? (n[1] < 0 ? '#e0bd4a' : '#b8922f') : `rgb(${c[clamp(Math.round(2.3 - n[0] * 1.4 - n[1] * 1.7 + (hash(x, y, look + 4) - .5) * 1.8), 0, 6)]})`; g.fillRect(x, y, 1, 1); }
  return bushCache[key] = { cv, w, h, ax: 13, ay: 15, r: 9 };
}

window.Art = { bush, RAMPS, ramp, building, tree };
})();

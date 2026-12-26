// PROTOTYPE - NOT FOR PRODUCTION
// Node: `node check.js <first seed> <last seed>`. For each generated land: what it is made of, whether
// trees stand where they belong, whether rivers run downhill, and how much is hidden behind other land.
global.window = {}; global.document = {}; require('./land.js'); require('./sprites.js'); require('./scene.js');
const L = window.Land, S = window.Scene;
const HOME = { willow: [0, 1, 2, 3, 4], alder: [0, 1, 2, 3, 4, 5], oak: [1, 4], beech: [2], birch: [0, 1, 2, 3, 4, 5], pine: [3, 5], gorse: [3], hawthorn: [1, 2, 4, 5], bush: [1, 2] };
for (let seed = +process.argv[2]; seed <= +process.argv[3]; seed++) {
  const land = L.generate(seed); if (!land) { console.log(JSON.stringify({ seed, skipped: 1 })); continue; } Object.assign(L, land);
  const n = L.R / 2, share = Array(7).fill(0); let all = 0, uphill = 0, astray = 0, drowned = 0, tall = 0;
  for (let j = 0; j < L.M; j += n) for (let i = 0; i < L.M; i += n) { const k = j * L.M + i; share[L.biome[k]]++; all++; if (L.height[k] > 80) tall++; }
  for (const r of L.rivers) for (let i = 1; i < r.bed.length; i++) if (r.bed[i] < r.bed[i - 1] - .01) uphill++;
  for (const t of L.trees) { if (!HOME[t.kind].includes(L.biome[L.at(t.x, t.y)])) astray++; if (L.riverD[L.at(t.x, t.y)] < 1.2) drowned++; if ((t.kind === 'willow' || t.kind === 'alder') && L.biome[L.at(t.x, t.y)] !== 0 && L.riverD[L.at(t.x, t.y)] > 2.8) astray++; }
  const out = { seed, share: share.map(v => Math.round(v / all * 100)), tall: +(tall / all * 100).toFixed(1), fields: L.fields.length, buildings: L.buildings.length, trees: L.trees.length, uphill, astray, drowned, land: 0, hidden: 0, used: 0, usedHidden: 0 };
  for (let view = 0; view < 4; view++) { const gr = { view, up: L.lift(view, 1) }; let land2 = 0, hid = 0, used = 0, uh = 0;
    for (let y = 1.25; y < L.N - 1; y += .5) for (let x = 1.25; x < L.N - 1; x += .5) { const can = L.buildable(x, y), mine = L.fields.some(f => L.inside(f.poly, x, y)) || L.buildings.some(b => x > b.x && y > b.y && x < b.x + b.w && y < b.y + b.h); if (!can && !mine) continue; const ok = S.seen(gr, x, y, .5); if (can) { land2++; if (!ok) hid++; } if (mine) { used++; if (!ok) uh++; } }
    out.land = land2; out.used = used; out.hidden = Math.max(out.hidden, hid); out.usedHidden = Math.max(out.usedHidden, uh); }
  console.log(JSON.stringify(out));
}

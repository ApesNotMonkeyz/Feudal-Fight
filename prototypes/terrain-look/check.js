// PROTOTYPE - NOT FOR PRODUCTION
// Run in the page's console: how much of the land you can build on is hidden behind other land?
window.checkHidden = () => {
  const L = window.Land, S = window.Scene, out = [];
  for (const strength of [1, 1.5]) for (let view = 0; view < 4; view++) {
    const gr = { view, up: L.lift(view, strength) }; let land = 0, hidden = 0, used = 0, usedHidden = 0;
    for (let y = 1.125; y < L.N - 1; y += .25) for (let x = 1.125; x < L.N - 1; x += .25) {
      const seen = S.seen(gr, x, y, .5), mine = L.fields.some(f => L.inside(f.poly, x, y)) || L.buildings.some(b => x > b.x && y > b.y && x < b.x + b.w && y < b.y + b.h);
      if (L.buildable(x, y)) { land++; if (!seen) hidden++; } if (mine) { used++; if (!seen) usedHidden++; }
    }
    out.push({ strength, view, land, hidden, used, usedHidden });
  }
  return out;
};

import test from 'node:test';
import assert from 'node:assert/strict';
import { COL, LIN, UNELTE, CEL_MULT, FELURI, goala, buna, pune, scoate, puneAproape, puneUndeva, muta, laLoc, cate, maiSunt, altVehicul, deJucat, citita } from '../js/harta.js';
import { cale, stare, celule } from '../js/trasee.js';

const joaca = (h) => { const j = deJucat(h), drum = cale(j, []); assert.ok(drum?.length); assert.equal(stare(j, drum).fel, 'gata'); return celule(j, drum); };

test('harta goală se poate juca, cu orice vehicul', () => {
  let h = goala();
  for (const fel of FELURI) { assert.equal(h.fel, fel); assert.equal(joaca(h).length, 5); h = altVehicul(h); } // de la (0, 2) la (6, 2) sunt cinci căsuțe
  assert.equal(h.fel, 'strada');
});

test('nimic nu închide drumul: nici în fața garajului, nici un zid întreg', () => {
  const h = goala();
  for (const ce of ['copac', 'balta', 'casa']) assert.equal(pune(h, ce, 1, 2), null, ce); // casa lipită de garaj n-ar mai avea drum
  // Un zid pe coloana 3: încap patru copaci din cinci, iar al cincilea sare alături.
  let z = h;
  for (let l = 0; l < 4; l++) z = pune(z, 'copac', 3, l);
  assert.equal(pune(z, 'copac', 3, 4), null);
  const n = puneAproape(z, 'copac', 3.5, 4.5);
  assert.equal(n.copaci.length, 5);
  assert.equal(laLoc(n, 3, 4), null);
  joaca(n);
});

test('râul nu stă peste piese, lângă alt râu sau lângă garaj', () => {
  let h = pune(goala(), 'rau', 4, 0);
  assert.deepEqual(h.benzi, [{ fel: 'rau', c: 4 }]);
  for (const c of [0, 1, 3, 4, 5, 6, 7]) assert.equal(pune(h, 'rau', c, 0), null, `${c}`); // la 6 e casa
  assert.equal(pune(h, 'copac', 4, 1), null);
  h = pune(h, 'rau', 2, 0);
  assert.ok(!maiSunt(h, 'rau'));
  assert.equal(joaca(h).filter((p) => p.c === 2 || p.c === 4).length, 2);
});

test('o piesă se mută, se scoate, iar casa și garajul rămân', () => {
  let h = pune(pune(goala(), 'lucru', 3, 0), 'pisica', 5, 4);
  const fel = h.culege[0][2];
  h = muta(h, laLoc(h, 3, 0), 2.5, 4.5);
  assert.deepEqual(h.culege, [[2, 4, fel]]);
  h = muta(h, { ce: 'casa' }, 7.5, 0.5);
  assert.deepEqual(h.final, { c: 7, l: 0 });
  h = muta(h, { ce: 'garaj' }, 3, 4.4); // garajul merge doar pe marginea lui
  assert.deepEqual(h.start, { c: 0, l: 4, dir: 0 });
  h = scoate(h, laLoc(h, 5, 4));
  assert.equal(h.pisica, undefined);
  joaca(h);
});

test('la întâmplare, oricâte piese: harta se joacă mereu, cu pisică și cu fiecare lucru', () => {
  let s = 5;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, t0 = performance.now();
  let pline = 0;
  for (let i = 0; i < 60; i++) {
    let h = goala();
    for (let k = 0; k < 30; k++) {
      const ce = UNELTE[Math.floor(rnd() * UNELTE.length)];
      if (rnd() < 0.75) h = puneUndeva(h, ce, rnd) ?? h;
      else { const q = laLoc(h, Math.floor(rnd() * COL), Math.floor(rnd() * LIN)); if (q) h = muta(h, q, rnd() * COL, rnd() * LIN) ?? h; }
      assert.ok(buna(h));
    }
    for (const ce of UNELTE) assert.ok(cate(h, ce) <= CEL_MULT[ce]);
    const pe = joaca(h);
    if (h.pisica) { pline++; assert.ok(pe.some((p) => p.c === h.pisica.c && p.l === h.pisica.l)); }
    joaca(altVehicul(h)); joaca(altVehicul(altVehicul(h)));
    assert.deepEqual(citita(JSON.parse(JSON.stringify(h))), h);
  }
  assert.ok(pline > 30);
  assert.ok((performance.now() - t0) / 1800 < 20, 'fiecare mutare rămâne instantanee');
});

test('la vapor, râul e șosea și nu există bălți; harta copilului rămâne neatinsă', () => {
  const h = altVehicul(altVehicul(pune(pune(goala(), 'rau', 3, 0), 'balta', 5, 0))), j = deJucat(h);
  assert.deepEqual([j.fel, j.balta, j.copaci, j.benzi, j.culege], ['apa', [], [[5, 0]], [{ fel: 'sosea', c: 3 }], undefined]);
  assert.deepEqual([h.balta, h.benzi], [[[5, 0]], [{ fel: 'rau', c: 3 }]]);
});

test('o salvare stricată nu strică jocul', () => {
  for (const d of [null, 7, 'x', {}, { copaci: 'da', culege: [[1]], benzi: [null], start: { l: 99 }, final: { c: -1, l: 0 }, pisica: 3 }]) assert.deepEqual(citita(d), goala());
  const h = citita({ ...goala(), copaci: [[1, 2], [3, 3], [50, 1]] });
  assert.deepEqual(h.copaci, [[3, 3]]);
});

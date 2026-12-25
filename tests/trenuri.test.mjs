import test from 'node:test';
import assert from 'node:assert/strict';
import { TRENURI, OPTIUNI, OISTE, camion, remorca, tren, rotile, pePerechi, cunoscute } from '../js/trenuri.js';
import { deCompletat, puse, total } from '../js/vehicule.js';
import { variante, amesteca } from '../js/logica.js';

const deFel = (fel) => TRENURI.filter((r) => r.fel === fel);

test('trenul: bucățile una după alta, legate prin oiște', () => {
  // 330 + 40 + 200 = 570: botul la 285, spatele camionului la -45, remorca de la -85 la -285.
  const v = tren(camion(4, ''), [remorca(2)]);
  assert.deepEqual([v.lung, v.camion.x, v.remorci[0].x], [570, 120, -85]);
  assert.deepEqual(v.osii.map((o) => o.x), [202, 15, -185]);
  assert.deepEqual(pePerechi(v.osii).slice(0, 3).map((l) => [l.x, l.y]), [[202, 105], [202, -105], [15, 105]]);
});

test('două remorci: camionul are patru roți, iar totalul e 10, apoi 12', () => {
  assert.deepEqual(deFel('umple').map((r) => r.vehicule.map((v) => [puse(v).length, deCompletat(v).length, total(v)])), [Array(3).fill([4, 6, 10]), Array(3).fill([4, 8, 12])]);
});

test('remorca lipsă: o singură variantă face totalul, iar la rejucare nu e mereu aceeași', () => {
  assert.deepEqual(deFel('leaga').map((r) => r.variante[0].tinta), [8, 10, 10, 12]);
  for (const r of deFel('leaga')) {
    const bune = r.variante.map((v) => {
      assert.equal(v.remorci.filter((q) => !q).length, 1);
      const b = OPTIUNI.filter((o) => cunoscute(v) + o === v.tinta);
      assert.equal(b.length, 1);
      return b[0];
    });
    assert.ok(new Set(bune).size > 1, bune.join());
  }
});

test('comparate: niciodată egale; variantele pentru „cu câte” au un singur răspuns; nu câștigă mereu trenul mai lung', () => {
  for (const r of deFel('compara')) {
    const pare = r.variante.map(([a, b]) => {
      const cate = Math.abs(rotile(a) - rotile(b));
      assert.ok(cate >= 2 && Math.max(rotile(a), rotile(b)) <= 12);
      for (let i = 0; i < 50; i++) { const o = variante(cate, Math.random, 1, 8); assert.equal(o.length, 3); assert.equal(o.filter((x) => x === cate).length, 1); }
      return (rotile(a) > rotile(b)) === (a.lung > b.lung);
    });
    assert.ok(pare.includes(false) && pare.includes(true), pare.join());
  }
});

test('roțile nu se ating, nu ies de sub vehicul, iar trenul încape pe ecran cu orice remorcă', () => {
  const toate = [...deFel('umple').flatMap((r) => r.vehicule), ...deFel('compara').flatMap((r) => r.variante.flat()),
    ...deFel('leaga').flatMap((r) => r.variante.flatMap((v) => OPTIUNI.map((o) => tren(v.cap, v.remorci.map((q) => q ?? remorca(o))))))];
  for (const v of toate) {
    const x = v.osii.map((o) => o.x).sort((a, b) => a - b);
    for (let i = 1; i < x.length; i++) assert.ok(x[i] - x[i - 1] >= 128, `${v.id}: ${x}`);
    assert.ok(x[0] - 46 >= -v.lung / 2 && x.at(-1) + 46 <= v.lung / 2, v.id);
  }
  for (const v of deFel('umple').flatMap((r) => r.vehicule)) assert.ok(v.lung <= 1000, v.id);
  // Cât lipsește cea din mijloc, coada așteaptă la distanța celei mai lungi.
  for (const v of deFel('leaga').flatMap((r) => r.variante)) assert.ok(v.cap.lung + v.remorci.reduce((t, q) => t + OISTE + (q ?? remorca(6)).lung, 0) <= 1100, `${v.cap.roti}`);
  assert.equal(amesteca(OPTIUNI).length, 3);
});

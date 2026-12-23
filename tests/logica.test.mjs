import test from 'node:test';
import assert from 'node:assert/strict';
import { amesteca, eGata, ruleaza, variante } from '../js/logica.js';

const aproape = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('roata rotundă ține axul la aceeași înălțime și înaintează 2πr pe tură', () => {
  const rotunda = { laturi: 0, colt: 0, raza: 60 };
  for (const u of [0, 0.7, 2, 5]) aproape(ruleaza(rotunda, u).inaltime, 60);
  aproape(ruleaza(rotunda, 2 * Math.PI).drum, 120 * Math.PI);
});

test('roata pătrată urcă pe colț și coboară pe latură', () => {
  const patrata = { laturi: 4, colt: 100, raza: 0 };
  aproape(ruleaza(patrata, 0).inaltime, 100 / Math.SQRT2);
  aproape(ruleaza(patrata, Math.PI / 4).inaltime, 100);
  aproape(ruleaza(patrata, Math.PI / 2).inaltime, 100 / Math.SQRT2);
  // O tură înseamnă patru laturi de 100·√2.
  aproape(ruleaza(patrata, 2 * Math.PI).drum, 400 * Math.SQRT2);
});

test('roata triunghiulară saltă de la jumătate de rază la o rază', () => {
  const tri = { laturi: 3, colt: 100, raza: 0 };
  aproape(ruleaza(tri, 0).inaltime, 50);
  aproape(ruleaza(tri, Math.PI / 3).inaltime, 100);
});

test('scena se termină cu roata rotundă, după o comparație', () => {
  assert.equal(eGata(['patrata']), false);
  assert.equal(eGata(['rotunda']), false);
  assert.equal(eGata(['patrata', 'rotunda']), true);
  assert.equal(eGata(['rotunda', 'triunghi']), false);
  assert.equal(eGata(['rotunda', 'triunghi', 'rotunda']), true);
  assert.equal(eGata(['rotunda', 'rotunda']), true); // fără blocaj
});

test('amestecarea păstrează piesele și echilibrează pozițiile', () => {
  const locuri = [0, 0, 0];
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 3000; i++) {
    const a = amesteca(['a', 'b', 'c'], rnd);
    assert.deepEqual([...a].sort(), ['a', 'b', 'c']);
    locuri[a.indexOf('a')]++;
  }
  for (const n of locuri) assert.ok(n > 900 && n < 1100, `poziții: ${locuri}`);
});

test('variantele: trei cifre vecine, una singură corectă, răspunsul nu e mereu la mijloc', () => {
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const n of [3, 4, 5]) {
    const locuri = [0, 0, 0], ranguri = new Set();
    for (let i = 0; i < 3000; i++) {
      const v = variante(n, rnd);
      const sortate = [...v].sort();
      assert.equal(v.filter((x) => x === n).length, 1);
      assert.ok(sortate[0] >= 2 && sortate[2] <= 6);
      assert.deepEqual(sortate, [sortate[0], sortate[0] + 1, sortate[0] + 2]);
      locuri[v.indexOf(n)]++;
      ranguri.add(sortate.indexOf(n));
    }
    for (const k of locuri) assert.ok(k > 900 && k < 1100, `poziții: ${locuri}`);
    assert.ok(ranguri.size >= 2);
  }
});

test('variantele pentru 2 rămân cifre cunoscute', () => {
  assert.deepEqual([...variante(2)].sort(), [2, 3, 4]);
});

test('variantele pentru total: cifre vecine între 4 și 12, răspunsul nu e mereu la mijloc', () => {
  let s = 5;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const n of [6, 8, 10]) {
    const locuri = [0, 0, 0], ranguri = new Set();
    for (let i = 0; i < 3000; i++) {
      const v = variante(n, rnd, 4, 12);
      const o = [...v].sort((a, b) => a - b);
      assert.deepEqual(o, [o[0], o[0] + 1, o[0] + 2]);
      assert.ok(o[0] >= 4 && o[2] <= 12);
      locuri[v.indexOf(n)]++;
      ranguri.add(o.indexOf(n));
    }
    for (const k of locuri) assert.ok(k > 900 && k < 1100, `poziții: ${locuri}`);
    assert.equal(ranguri.size, 3);
  }
});

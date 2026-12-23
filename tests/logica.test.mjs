import test from 'node:test';
import assert from 'node:assert/strict';
import { pornesteLin, amesteca, coboara, eAcasa, eGata, mersLin, ruleaza, variante } from '../js/logica.js';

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
  assert.equal(eGata(['patrata', 'mica'], 'mica'), true);
  // „Care sare cel mai tare?”: întâi se încearcă toate trei.
  assert.equal(eGata(['ovala'], 'ovala', 3), false);
  assert.equal(eGata(['ovala', 'hexagon', 'ovala'], 'ovala', 3), false);
  assert.equal(eGata(['hexagon', 'patrata', 'ovala'], 'ovala', 3), true);
  assert.equal(eGata(['ovala', 'hexagon', 'patrata'], 'ovala', 3), false);
  assert.equal(eGata(['ovala', 'hexagon', 'patrata', 'ovala'], 'ovala', 3), true);
});

test('mersul are viteză constantă la mijloc și ajunge exact la capăt', () => {
  aproape(mersLin(0), 0);
  aproape(mersLin(0.5), 0.5);
  aproape(mersLin(1), 1);
  aproape(mersLin(0.3) - mersLin(0.2), mersLin(0.8) - mersLin(0.7));
  aproape(mersLin(0.12 - 1e-12), mersLin(0.12 + 1e-12)); // fără salt între etape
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

test('și la 5, 6 roți răspunsul poate fi și la mijloc', () => {
  for (const n of [5, 6]) assert.ok(Array.from({ length: 200 }, () => variante(n, Math.random, 2, n + 2)).some((v) => Math.max(...v) === n + 2));
});

test('variantele pentru 2 rămân cifre cunoscute', () => {
  assert.deepEqual([...variante(2)].sort(), [2, 3, 4]);
});

test('variantele pentru total: cifre vecine între 4 și 14, răspunsul nu e mereu la mijloc', () => {
  let s = 5;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const n of [6, 8, 10, 12]) {
    const locuri = [0, 0, 0], ranguri = new Set();
    for (let i = 0; i < 3000; i++) {
      const v = variante(n, rnd, 4, 14);
      const o = [...v].sort((a, b) => a - b);
      assert.deepEqual(o, [o[0], o[0] + 1, o[0] + 2]);
      assert.ok(o[0] >= 4 && o[2] <= 14);
      locuri[v.indexOf(n)]++;
      ranguri.add(o.indexOf(n));
    }
    for (const k of locuri) assert.ok(k > 900 && k < 1100, `poziții: ${locuri}`);
    assert.equal(ranguri.size, 3);
  }
});

test('pe rampă, distanța urmează înălțimea: h/μ minus baza', () => {
  // Calculat de mână: 80/0,2 − 200 = 200; 120/0,2 − 200 = 400; 160/0,2 − 200 = 600.
  const opriri = [80, 120, 160].map((h) => coboara({ h, baza: 200, mu: 0.2, g: 900 }).distanta);
  [200, 400, 600].forEach((d, i) => aproape(opriri[i], d));
});

test('mașina pornește de sus, trece lin de baza rampei și se oprește unde trebuie', () => {
  const c = coboara({ h: 120, baza: 200, mu: 0.2, g: 900 });
  assert.equal(c.la(0), 0);
  assert.ok(Math.abs(c.la(c.timp) - 600) < 1e-6);
  let x = 0;
  for (let i = 1; i <= 200; i++) {
    const y = c.la((c.timp * i) / 200);
    assert.ok(y >= x && y - x < 12, `salt la ${i}`);
    x = y;
  }
});

test('vocea se cere doar pe calculator și în rețeaua de acasă', () => {
  for (const g of ['localhost', '127.0.0.1', '192.168.1.20', '10.0.0.5', '172.16.0.2', 'mac-ul-meu.local']) assert.ok(eAcasa(g), g);
  for (const g of ['hutuleac.github.io', '172.32.0.1', '8.8.8.8', '192.168.1.20.example.com', 'local']) assert.ok(!eAcasa(g), g);
});

test('pornește lin, apoi merge la fel de repede până se lovește', () => {
  assert.equal(pornesteLin(0), 0);
  assert.ok(Math.abs(pornesteLin(1) - 1) < 1e-9);
  const v = (p) => (pornesteLin(p + 0.001) - pornesteLin(p)) / 0.001;
  assert.ok(v(0) < 0.02);
  assert.ok(Math.abs(v(0.5) - v(0.99)) < 1e-6);
});

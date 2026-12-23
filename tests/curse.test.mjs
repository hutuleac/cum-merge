import test from 'node:test';
import assert from 'node:assert/strict';
import { PILOTI, RUNDE, DRUMURI, simuleaza, turatie, pilotiPentru, oprire, avansPotrivit, steaguri, inaltime } from '../js/curse.js';

const om = 1609.344 / 3600, piloti = Object.fromEntries(PILOTI.map((p) => [p.id, p]));
// Cifrele publicate; sursele sunt în PLAN.md și în capul lui js/curse.js.
const panaLa = (id, v) => { const s = simuleaza(piloti[id], 1000); return s.candV(v); };

test('0–100 km/h iese ca în testele publicate', () => {
  const sport = panaLa('sport', 100 / 3.6), berlina = panaLa('berlina', 100 / 3.6);
  assert.ok(sport >= 5.0 && sport <= 5.7, `sport ${sport}`);
  assert.ok(berlina >= 5.5 && berlina <= 6.2, `berlina ${berlina}`);
});

test('camioneta: 0–60 mph în 2,6 s și sfertul de milă în 11 s', () => {
  // Testele americane pornesc cronometrul după primii 30 cm.
  const s = simuleaza(piloti.otel, 402.3), start = s.candX(0.3);
  assert.ok(Math.abs(s.candV(60 * om) - start - 2.6) < 0.25, `${s.candV(60 * om) - start}`);
  assert.ok(Math.abs(s.durata - start - 11) < 0.5, `${s.durata - start}`);
});

test('mașina merge doar înainte, iar poziția e citită corect între pași', () => {
  for (const p of PILOTI) {
    const s = simuleaza(p, 150);
    assert.equal(s.la(0).x, 0);
    for (let t = 0; t < s.durata; t += 0.13) assert.ok(s.la(t + 0.13).x > s.la(t).x);
    assert.ok(Math.abs(s.la(s.durata).x - 150) < 1e-6);
  }
});

test('la plecare patinează roțile din spate, nu toate patru', () => {
  assert.ok(simuleaza(piloti.sport, 50).la(0.3).patineaza);
  assert.deepEqual(piloti.otel.trag, ['fata', 'spate']);
});

const rezultat = (r, alegere) => pilotiPentru(r, alegere).map((q) => ({ ...q, s: simuleaza(piloti[q.id], r.lungime - (q.avans ?? 0), q) })).sort((x, y) => x.s.durata - y.s.durata);
const curse = [...RUNDE, ...DRUMURI].filter((r) => r.masini && r.alege !== 'steag');

test('sosirile se deosebesc clar cu ochiul, iar cursa nu ține mult', () => {
  for (const r of curse) {
    const t = rezultat(r, 'iarna'), [prima, urmatoarea] = t;
    // Când trece prima, următoarea e la cel puțin 5 m în urmă.
    assert.ok(r.lungime - urmatoarea.s.la(prima.s.durata).x > 5, r.id);
    assert.ok(prima.s.durata < 10 && t.every((q) => q.s.durata < 14 || q.s.durata === Infinity), r.id);
  }
});

test('nu câștigă mereu aceeași mașină', () => {
  const prime = curse.map((r) => rezultat(r, 'iarna')[0].id);
  for (const { id } of PILOTI) {
    assert.ok(prime.includes(id), id);
    assert.ok(prime.filter((q) => q === id).length <= prime.length / 2, id);
  }
  assert.equal(new Set(DRUMURI.map((r) => rezultat(r)[0].id)).size, 3);
});

test('la viteza maximă, cea albastră o întrece pe camionetă', () => {
  const r = RUNDE.find((q) => q.id === 'maxim');
  assert.equal(rezultat(r)[0].id, 'sport');
});

test('pe zăpadă câștigă doar cu roți de iarnă', () => {
  const r = RUNDE.find((q) => q.id === 'zapada');
  assert.equal(rezultat(r, 'iarna')[0].id, 'berlina');
  for (const c of ['vara', 'neted']) assert.equal(rezultat(r, c).at(-1).id, 'berlina', c);
});

test('dealul îl urcă numai cea care împinge cu toate roțile', () => {
  const t = rezultat(RUNDE.find((q) => q.id === 'deal'));
  assert.equal(t[0].id, 'otel');
  for (const q of t.slice(1)) {
    assert.equal(q.s.durata, Infinity);
    const sus = Math.max(...Array.from({ length: 100 }, (_, i) => q.s.la(i / 10).x));
    assert.ok(sus > 20 && sus < 55, `${q.id} ajunge la ${sus}`);
  }
});

test('de două ori mai repede înseamnă de patru ori mai mult drum', () => {
  assert.ok(Math.abs(oprire(20) / oprire(10) - 4) < 1e-9);
  // M3 E36 se oprește de la 100 km/h în circa 36 m.
  assert.ok(Math.abs(oprire(100 / 3.6) - 36) < 0.5);
});

test('avansul potrivit le aduce împreună; celelalte două, nu', () => {
  const r = RUNDE.find((q) => q.id === 'avans'), bun = avansPotrivit(r);
  for (const avans of steaguri(bun, 2)) {
    const [x, y] = rezultat(r, avans);
    assert.equal(Math.abs(x.s.durata - y.s.durata) < 0.02, avans === bun, `${avans}`);
    if (avans !== bun) assert.ok(y.s.durata - x.s.durata > 0.25);
  }
});

test('steagul bun nu e mereu cel din mijloc, iar steagurile nu se înghesuie', () => {
  const locuri = [0, 1, 2].map((k) => { const s = steaguri(20, k); assert.equal(s.length, 3); assert.ok(s[1] - s[0] > 4 && s[2] - s[1] > 4 && s[0] > 0); return s.indexOf(20); });
  assert.deepEqual(locuri, [0, 1, 2]);
});

test('relieful e neted: plat la start și la sosire, cu un deal între ele', () => {
  const { relief, lungime } = RUNDE.find((q) => q.id === 'deal');
  assert.equal(inaltime(relief, 0), 0);
  assert.equal(inaltime(relief, lungime), relief.sus);
  for (let x = 0; x < lungime; x++) assert.ok(inaltime(relief, x + 1) >= inaltime(relief, x));
});

test('turația crește în fiecare treaptă și cade la schimbare', () => {
  assert.ok(turatie(10) > turatie(5));
  const sir = Array.from({ length: 50 }, (_, i) => turatie(i));
  assert.ok(sir.some((q, i) => i && q < sir[i - 1] - 0.2));
  assert.ok(sir.every((q) => q >= 0 && q <= 1));
});

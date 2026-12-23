import test from 'node:test';
import assert from 'node:assert/strict';
import { PILOTI, RUNDE, simuleaza, turatie } from '../js/curse.js';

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

test('în fiecare rundă sosirile se deosebesc clar cu ochiul', () => {
  for (const r of RUNDE) {
    const t = PILOTI.map((p) => ({ p, s: simuleaza(p, r.lungime) })).sort((a, b) => a.s.durata - b.s.durata);
    // Când trece prima, următoarea e la cel puțin o lungime de mașină în urmă.
    assert.ok(r.lungime - t[1].s.la(t[0].s.durata).x > 5);
    assert.ok(t[2].s.durata < 12, 'cursa nu ține mult');
  }
});

test('turația crește în fiecare treaptă și cade la schimbare', () => {
  assert.ok(turatie(10) > turatie(5));
  const sir = Array.from({ length: 50 }, (_, i) => turatie(i));
  assert.ok(sir.some((q, i) => i && q < sir[i - 1] - 0.2));
  assert.ok(sir.every((q) => q >= 0 && q <= 1));
});

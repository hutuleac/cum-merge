import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, oprire } from '../js/rampe.js';

test('garajul încape pe ecran, iar cele trei opriri se deosebesc clar', () => {
  assert.equal(RUNDE.length, 8);
  for (const r of RUNDE) {
    const x = r.piese.map(oprire);
    assert.ok(x[r.buna] + 142 <= 1133 && x[r.buna] - 142 > 170, `garaj la ${x[r.buna]}`); // nu peste rampă
    const s = [...x].sort((a, b) => a - b);
    // Ușa garajului e la 98 px de mijloc: la altă oprire, mașina rămâne vizibil afară.
    assert.ok(s[1] - s[0] >= 120 && s[2] - s[1] >= 120, s.join());
    for (const q of x) assert.ok(q > 320 && q < 1100, `oprire la ${q}`);
  }
});

test('răspunsul bun nu e mereu aceeași rampă', () => {
  assert.equal(new Set(RUNDE.map((r) => r.buna)).size, 3);
});

test('aceeași rampă: pe gheață mai departe decât pe asfalt, pe nisip cel mai aproape', () => {
  const [nisip, normal, gheata] = ['nisip', 'normal', 'gheata'].map((drum) => oprire({ h: 100, drum }));
  assert.ok(nisip < normal && normal < gheata);
  assert.ok(Math.abs(normal - (300 + 100 / 0.22 - 200)) < 1e-9);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { apropie, arc } from '../js/dinamica.js';

test('un braț greu pornește încet, nu trece de țintă și ajunge', () => {
  const o = { x: 0, v: 0 }, pozitii = [];
  for (let i = 0; i < 90; i++) pozitii.push(apropie(o, 1, 10, 1 / 60));
  assert.ok(pozitii[0] < 0.02 && pozitii[5] - pozitii[4] > pozitii[0]);
  pozitii.forEach((p, i) => assert.ok(p <= 1 + 1e-9 && p >= (pozitii[i - 1] ?? 0)));
  assert.ok(pozitii.at(-1) > 0.999);
});
test('arcul se leagănă dincolo de țintă, apoi se liniștește, la fel la 60 și la 20 de cadre', () => {
  for (const f of [60, 20]) {
    const a = arc(12, 0.3), l = Array.from({ length: f * 3 }, () => a.pas(1 / f, 1));
    // Depășirea unui arc cu amortizarea 0,3 e exp(-π·0,3/√(1-0,09)) = 37%.
    assert.ok(Math.abs(Math.max(...l) - 1.37) < 0.04, Math.max(...l));
    assert.ok(Math.abs(l.at(-1) - 1) < 0.01);
  }
});

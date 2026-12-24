import test from 'node:test';
import assert from 'node:assert/strict';
import { locul, tasnire, eBonus } from '../js/sarbatoare.js';

test('o bucată merge ca o piatră aruncată și dispare la timp', () => {
  const p = { x: 100, y: 200, vx: 10, vy: -20, g: 40, start: 1, viata: 2, rot: 0, vr: 90 };
  assert.equal(locul(p, 0.5), null);
  assert.deepEqual(locul(p, 2), { x: 110, y: 200, rot: 90, opac: 1 });
  assert.equal(locul(p, 3.1), null);
});

test('scânteile unui foc de artificii pornesc toate din același loc', () => {
  for (const p of tasnire({ x: 300, y: 400 }, 24)) { const q = locul(p, 0); assert.deepEqual([q.x, q.y], [300, 400]); }
});

test('bonusul vine rar și niciodată de două ori la rând', () => {
  assert.equal(eBonus(() => 0.9), false);
  assert.equal(eBonus(() => 0), true);
  assert.equal(eBonus(() => 0), false);
  assert.equal(eBonus(() => 0), true);
  eBonus(() => 0.9);
  assert.equal(eBonus(() => 0.2), false);
});

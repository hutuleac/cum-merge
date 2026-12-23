import test from 'node:test';
import assert from 'node:assert/strict';
import { locul, tasnire, ploaie, baloane, eBonus, DURATA } from '../js/sarbatoare.js';

const Z = { x0: -80, y0: 0, x1: 1213, y1: 744 };

test('o bucată merge ca o piatră aruncată și dispare la timp', () => {
  const p = { x: 100, y: 200, vx: 10, vy: -20, g: 40, start: 1, viata: 2, rot: 0, vr: 90, legana: 0 };
  assert.equal(locul(p, 0.5), null);
  assert.deepEqual(locul(p, 2), { x: 110, y: 200, rot: 90, opac: 1 });
  assert.equal(locul(p, 3.1), null);
});

test('ploaia începe deasupra ecranului și la sfârșit a ieșit toată; baloanele, invers', () => {
  for (const rnd of [() => 0, () => 0.999, Math.random]) {
    for (const p of ploaie(Z, 20, rnd)) assert.ok(locul(p, 0).y < Z.y0 && locul(p, DURATA).y > Z.y1);
    for (const p of baloane(Z, 6, rnd)) assert.ok(locul(p, 0).y > Z.y1 && locul(p, DURATA).y < Z.y0 - 96);
  }
});

test('confetti pornesc toate din locul atins', () => {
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

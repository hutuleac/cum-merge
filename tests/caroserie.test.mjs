import test from 'node:test';
import assert from 'node:assert/strict';
import { curba, caroserie, asaza, patru } from '../js/trei/caroserie.js';
import { MODELE } from '../js/trei/masini.js';

const cutie = () => caroserie({ capete: [-2, 2], latime: () => 0.8, prag: () => 0.2, umar: () => 0.7, varf: () => 0.9, strans: () => 1, roti: [{ x: 1, y: 0.3, r: 0.4 }] });

test('curba trece prin puncte și nu le depășește', () => {
  const c = curba([[0, 1], [1, 2], [3, 2], [4, 0]]);
  assert.deepEqual([0, 1, 3, 4, 9].map(c), [1, 2, 2, 0, 0]);
  for (let x = 0; x <= 4; x += 0.1) assert.ok(c(x) <= 2 + 1e-9 && c(x) >= 0);
});

test('caroseria are dimensiunile cerute și loc pentru roată', () => {
  const { puncte } = cutie().vopsea, pe = (k) => puncte.map((p) => p[k]);
  assert.ok(puncte.flat().every(Number.isFinite));
  [[0, -2, 2], [1, 0.2, 0.9], [2, -0.8, 0.8]].forEach(([k, a, b]) => {
    assert.ok(Math.abs(Math.min(...pe(k)) - a) < 1e-6);
    assert.ok(Math.abs(Math.max(...pe(k)) - b) < 1e-6);
  });
  assert.ok(puncte.every(([x, y]) => Math.hypot(x - 1, y - 0.3) > 0.4 - 1e-6));
});

test('o bucată stă pe suprafață, cu fața în afară, din orice direcție', () => {
  const s = cutie().vopsea;
  for (const [dir, k, semn, loc] of [['+z', 2, 1, 0.8], ['-z', 2, -1, -0.8], ['+x', 0, 1, 2], ['-x', 0, -1, -2]]) {
    const { puncte, fete } = asaza(s, dir, patru([-0.1, 0.4], [0.1, 0.4], [0.1, 0.5], [-0.1, 0.5]), 2, 2, 0.01);
    assert.ok(puncte.every((p) => Math.abs(p[k] - loc - semn * 0.01) < 1e-6), dir);
    const [A, B, C] = fete.slice(0, 3).map((i) => puncte[i]), a = B.map((v, i) => v - A[i]), b = C.map((v, i) => v - A[i]);
    assert.ok((a[(k + 1) % 3] * b[(k + 2) % 3] - a[(k + 2) % 3] * b[(k + 1) % 3]) * semn > 0, dir);
  }
  assert.throws(() => asaza(s, '+z', patru([0, 3], [1, 3], [1, 4], [0, 4]), 2, 2), /În afara/);
});

test('fiecare mașină se construiește și are patru roți', () => {
  for (const [id, f] of Object.entries(MODELE)) {
    let roti = 0;
    f().traverse((o) => { roti += o.userData.roata ? 1 : 0; });
    assert.equal(roti, 4, id);
  }
});

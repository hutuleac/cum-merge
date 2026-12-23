import test from 'node:test';
import assert from 'node:assert/strict';
import { MASINI, vedem, spreNoi } from '../js/trei/date.js';

test('locul gol e ascuns la început, dar se vede după o jumătate de tură', () => {
  for (const m of MASINI) {
    assert.ok(vedem(m.normala, m.start) < -0.5, m.id);
    assert.ok(vedem(m.normala, m.start + Math.PI) > 0.5, m.id);
  }
});

test('o piesă din dreapta ajunge în față după un sfert de tură spre stânga', () => {
  assert.ok(Math.abs(vedem([1, 0, 0], -Math.PI / 2) - 1) < 1e-9);
  assert.ok(Math.abs(vedem([1, 0, 0], Math.PI / 2) + 1) < 1e-9);
});

test('motorul se întoarce pe drumul cel mai scurt', () => {
  for (const n of [[0, 0, -1], [1, 0, 0], [0, 0, 1]]) for (const acum of [-9, -1, 0, 2, 14]) {
    const r = spreNoi(n, acum);
    assert.ok(vedem(n, r) > 0.999);
    assert.ok(Math.abs(r - acum) <= Math.PI + 1e-9);
  }
});

test('fiecare mașină are trei piese diferite de încercat', () => {
  for (const m of MASINI) assert.equal(new Set([m.buna, ...m.altele]).size, 3);
});

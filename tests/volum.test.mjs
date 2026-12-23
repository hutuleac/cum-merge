import test from 'node:test';
import assert from 'node:assert/strict';
import { volum, puneVolumul } from '../js/sunet.js';

test('volumul se ține minte, rămâne între 0 și 1, iar aproape de zero înseamnă mut', () => {
  const m = new Map(), c = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) };
  assert.equal(volum(c), 1);
  for (const [cerut, ramas] of [[0.5, 0.5], [0.02, 0], [-1, 0], [3, 1]]) { assert.equal(puneVolumul(cerut, c), ramas); assert.equal(volum(c), ramas); }
  m.set([...m.keys()][0], 'stricat');
  assert.equal(volum(c), 1);
});

test('merge și când dispozitivul nu lasă nimic salvat', () => {
  const plina = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  puneVolumul(0.3, plina);
  assert.equal(volum(plina), 0.3);
});

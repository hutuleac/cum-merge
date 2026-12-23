import test from 'node:test';
import assert from 'node:assert/strict';
import { volum, schimbaVolumul } from '../js/sunet.js';

test('volumul trece prin tare, încet, mut, apoi iar tare, și se ține minte', () => {
  const m = new Map(), c = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) };
  assert.equal(volum(c), 0);
  assert.deepEqual([1, 2, 3, 4].map(() => { const v = schimbaVolumul(c); assert.equal(volum(c), v); return v; }), [1, 2, 0, 1]);
  m.set('cum-merge-volum', 'stricat');
  assert.equal(volum(c), 0);
});

test('fără memorie pe dispozitiv, butonul tot trece prin toate treptele', () => {
  const plina = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  const prima = volum(plina);
  assert.deepEqual([1, 2, 3].map(() => schimbaVolumul(plina)), [1, 2, 3].map((k) => (prima + k) % 3));
});

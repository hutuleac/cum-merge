import test from 'node:test';
import assert from 'node:assert/strict';
import { inaltimePiston, timp, rotit, unghiDeget, DECALAJE, catUrca } from '../js/cilindru.js';

const aproape = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('pistonul e sus la 0°, jos la 180°, iar la 90° îl ține biela', () => {
  aproape(inaltimePiston(0, 50, 130), 180);
  aproape(inaltimePiston(180, 50, 130), 80);
  aproape(inaltimePiston(90, 50, 130), 120); // √(130² − 50²)
  aproape(inaltimePiston(-90, 50, 130), 120);
});

test('un ciclu are patru timpi și ține două ture', () => {
  assert.deepEqual([10, 190, 370, 550, 730].map(timp), [0, 1, 2, 3, 0]);
  assert.equal(timp(-10), 3);
});

test('rotirea trece lin peste ±180°', () => {
  assert.equal(rotit(170, -170), 20);
  assert.equal(rotit(-170, 170), -20);
  assert.equal(rotit(10, 40), 30);
});

test('unghiul degetului pornește de sus, în sensul acelor de ceas', () => {
  aproape(unghiDeget({ x: 0, y: -10 }, { x: 0, y: 0 }), 0);
  aproape(unghiDeget({ x: 10, y: 0 }, { x: 0, y: 0 }), 90);
  aproape(unghiDeget({ x: -10, y: 0 }, { x: 0, y: 0 }), -90);
});

test('la patru cilindri scânteile vin în ordinea 1-3-4-2, la fiecare jumătate de tură', () => {
  // Aprinde cilindrul care tocmai trece de la strâns la ars.
  const cine = [0, 180, 360, 540].map((u) => DECALAJE[4].flatMap((d, i) => (timp(u + d - 1) === 1 && timp(u + d) === 2 ? [i + 1] : [])));
  assert.ok(cine.every((c) => c.length === 1));
  const ordine = cine.flat(), start = ordine.indexOf(1);
  assert.deepEqual([0, 1, 2, 3].map((i) => ordine[(start + i) % 4]), [1, 3, 4, 2]);
});

test('doar roata dințată mică urcă dealul până sus', () => {
  assert.equal(catUrca(18), 1);
  assert.ok(catUrca(44) < catUrca(30) && catUrca(30) < 0.5);
});

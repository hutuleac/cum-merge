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

test('boxerul cu șase: o scânteie la fiecare 120°, în ordinea 1-6-2-4-3-5, iar pistoanele față în față merg la fel', () => {
  const D = DECALAJE[6], la = (u) => D.map((d, i) => [i + 1, (((u + d) % 720) + 720) % 720]).filter(([, f]) => f === 0).map(([i]) => i);
  assert.deepEqual([0, 120, 240, 360, 480, 600].map((u) => la(u)), [[1], [6], [2], [4], [3], [5]]);
  for (let i = 0; i < 3; i++) for (let u = 0; u < 720; u += 10) assert.ok(Math.abs(inaltimePiston(u + D[i], 0.2, 0.62) - inaltimePiston(u + D[i + 3], 0.2, 0.62)) < 1e-9);
});

test('șase în linie și V8: ordinea scânteilor, iar la V8 două biele împart același maneton', () => {
  const ordinea = (D) => D.map((d, i) => [((-d % 720) + 720) % 720, i + 1]).sort((a, b) => a[0] - b[0]);
  assert.deepEqual(ordinea(DECALAJE.linie6), [[0, 1], [120, 5], [240, 3], [360, 6], [480, 2], [600, 4]]);
  assert.deepEqual(ordinea(DECALAJE.v8), [[0, 1], [90, 5], [180, 4], [270, 2], [360, 6], [450, 3], [540, 7], [630, 8]]);
  // rândurile sunt înclinate la -45° și +45°; manetonul stă la înclinare + decalaj
  for (let i = 0; i < 4; i++) assert.equal((((45 + DECALAJE.v8[i + 4]) - (-45 + DECALAJE.v8[i])) % 360) + 0, 0);
});

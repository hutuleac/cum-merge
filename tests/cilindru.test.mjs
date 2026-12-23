import test from 'node:test';
import assert from 'node:assert/strict';
import { inaltimePiston, timp, rotit, unghiDeget, DECALAJE, cineAprinde, urmatoareaScanteie, catUrca, MOTOR, supapa } from '../js/cilindru.js';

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
  let u = 0;
  const ordine = [], la = [];
  for (let i = 0; i < 5; i++) { u = urmatoareaScanteie(u, DECALAJE[4]); la.push(u); ordine.push(cineAprinde(u, DECALAJE[4]) + 1); }
  const start = ordine.indexOf(1);
  assert.deepEqual([0, 1, 2, 3].map((i) => ordine[(start + i) % 4]), [1, 3, 4, 2]);
  assert.ok(la.every((x, i) => !i || x - la[i - 1] === 180));
});

test('când un cilindru aprinde, are pistonul sus și benzina strânsă', () => {
  for (const d of [DECALAJE[2], DECALAJE[4]]) {
    const u = urmatoareaScanteie(100, d), i = cineAprinde(u, d);
    assert.equal(timp(u + d[i] - 1), 1);
    assert.equal(((u + d[i]) % 360 + 360) % 360, 0);
  }
  // La doi cilindri, celălalt piston e jos.
  const u = urmatoareaScanteie(0, DECALAJE[2]), alt = DECALAJE[2][1 - cineAprinde(u, DECALAJE[2])];
  assert.equal(((u + alt) % 360 + 360) % 360, 180);
});

test('doar roata dințată mică urcă dealul până sus', () => {
  assert.equal(catUrca(18), 1);
  assert.ok(catUrca(44) < catUrca(30) && catUrca(30) < 0.5);
});

test('pistonul nu intră în chiulasă, iar sus rămâne loc pentru benzina strânsă', () => {
  const { ax, r, biela, cap, chiulasa } = MOTOR, loc = (u) => ax - inaltimePiston(u, r, biela) - cap - chiulasa;
  aproape(loc(0), 16);
  aproape(loc(180), 16 + 2 * r);
});

test('supapele: închise când pistonul e sus sau jos, deschise complet la mijlocul timpului lor', () => {
  for (const u of [0, 180, 360, 540, 720]) for (const t of [0, 3]) aproape(supapa(u, t), 0);
  aproape(supapa(90, 0), 1);
  aproape(supapa(630, 3), 1);
  aproape(supapa(630, 0), 0);
  aproape(supapa(270, 3), 0);
});

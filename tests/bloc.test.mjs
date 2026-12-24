import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOC, ETAJE, LIFT, PLACA, STALPI, PASI_ETAJ, TRONSOANE, GREUTATI, TINTE, CONTRA, GOLURI, LUNGIMI, MODELE, contraLa, pornire, nivel, inPut, urmareEtaj, ajunge, aplecare } from '../js/bloc.js';

test('placa lasă liber puțul liftului și acoperă tot restul', () => {
  const inPlaca = (x, z) => PLACA.some(([a, b, l, w]) => Math.abs(x - a) < l / 2 && Math.abs(z - b) < w / 2);
  for (let x = -3.15; x < 3.2; x += 0.1) for (let z = -2.15; z < 2.2; z += 0.1) if (Math.abs(x - LIFT.x0) > 0.01 && Math.abs(z - LIFT.z0) > 0.01) assert.equal(inPlaca(x, z), !inPut(x, z), `${x} ${z}`);
  for (const [x, z] of STALPI) assert.ok(!inPut(x, z) && Math.abs(x) < BLOC.l / 2 && Math.abs(z) < BLOC.a / 2);
});

test('un etaj are o singură ordine; betonul fără cofraj curge', () => {
  PASI_ETAJ.forEach((id, n) => assert.equal(urmareEtaj(id, n), 'bun'));
  assert.equal(urmareEtaj('beton', 0), 'curge');
  assert.equal(urmareEtaj('beton', 1), 'curge');
  assert.equal(urmareEtaj('cofraj', 0), 'nuincape');
});

test('macaraua mică ajunge până la etajul 3, iar cea mare până la ultimul', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => ajunge(TRONSOANE.mica, n)), [true, true, true, false, false]);
  for (let n = 0; n <= ETAJE; n++) assert.ok(ajunge(TRONSOANE.mare, n));
  assert.equal(nivel(2) - nivel(1), 1.5);
});

test('fiecare contragreutate o îndreaptă, iar trei o țin dreaptă', () => {
  assert.deepEqual([0, 1, 2, 3].map(aplecare), [9, 6, 3, 0]);
  assert.equal(aplecare(GREUTATI.cate), 0);
});

test('liftul: doar greutatea potrivită îl ține; cealaltă merge mereu invers', () => {
  assert.deepEqual(CONTRA.map((m) => Math.sign(pornire(m))), [-1, 0, 1]);
  assert.ok(Math.abs(pornire(3) - 1.96) < 1e-9); // 9,8 · (3 − 2) / 5
  for (const n of [0, 2, 5]) assert.ok(Math.abs(contraLa(nivel(n)) - nivel(ETAJE - n)) < 1e-9);
});

test('bucățile de țeavă încap sub placă și se deosebesc cu ochiul', () => {
  assert.equal(GOLURI.length, LUNGIMI.length);
  LUNGIMI.forEach((l, i) => { assert.ok(l < BLOC.h - BLOC.placa); if (i) assert.ok(l - LUNGIMI[i - 1] >= 0.4 - 1e-9); });
});

test('fațada: ce se vede la început arată modelul întreg și începutul repetării', () => {
  for (const { model, gata } of MODELE) {
    assert.equal(model.length, ETAJE + 1);
    const p = [1, 2, 3].find((k) => [...model].every((c, i) => c === model[i % k]));
    assert.ok(gata > p && gata < model.length, model);
  }
});

test('etajele cerute sunt din două în două', () => TINTE.forEach((n, i) => assert.ok(n >= 1 && n <= ETAJE && (!i || n - TINTE[i - 1] === 2))));

import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOC, ETAJE, LIFT, PLACA, STALPI, PASI_ETAJ, TRONSOANE, GREUTATI, nivel, inPut, urmareEtaj, ajunge, aplecare } from '../js/bloc.js';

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

import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, tinta, raspunsul, drumul, opriri, scris, replicaEtajului } from '../js/lift.js';

test('răspunsurile, socotite de mână', () => {
  assert.deepEqual(RUNDE.map(tinta), [3, 2, 4, 2, 7, 6, -2, -2, 2, -1, 1, 13, 9, 15, 14, 17]);
  assert.deepEqual(RUNDE.map(raspunsul), [undefined, undefined, 4, 2, 4, 6, undefined, -2, 2, 4, 1, 13, 9, 7, 14, 12]);
});

test('întâi până la 10, apoi subsolul, apoi până la 20', () => {
  assert.ok(RUNDE.slice(0, 6).every(({ etaje: [a, b] }) => a === 0 && b <= 10));
  assert.ok(RUNDE.slice(6, 11).every(({ etaje: [a] }) => a === -4));
  assert.ok(RUNDE.slice(11).every(({ etaje: [, b] }) => b > 10 && b <= 20));
});

test('orice alegere ține liftul în bloc, iar răspunsul bun e o variantă și nu mereu cea din mijloc', () => {
  for (const r of RUNDE) {
    const inBloc = (n) => n >= r.etaje[0] && n <= r.etaje[1];
    assert.ok(inBloc(r.de) && opriri(r).every(inBloc));
    if (r.fel === 'du') continue;
    assert.equal(new Set(r.variante).size, 3);
    assert.ok(r.variante.includes(raspunsul(r)));
    for (const v of r.variante) {
      const d = drumul(r, v), prin = opriri(d);
      assert.ok([d.de, d.prieten, ...prin].every(inBloc), `${JSON.stringify(r)} ${v}`);
      assert.equal(prin.at(-1) === d.prieten, v === raspunsul(r)); // doar răspunsul bun ajunge la prieten
    }
  }
  assert.equal(new Set(RUNDE.filter((r) => r.variante).map((r) => [...r.variante].sort((a, b) => a - b).indexOf(raspunsul(r)))).size, 3);
});

test('sub zero: semnul și replica', () => {
  assert.deepEqual([scris(-2), scris(0), scris(12)], ['−2', '0', '12']);
  assert.deepEqual([-2, 0, 5].map(replicaEtajului), ['lift-minus-2', 'lift-zero', 'nr-5']);
  assert.deepEqual(opriri({ de: 1, pasi: [-3] }), [0, -1, -2]);
});

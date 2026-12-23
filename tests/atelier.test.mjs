import test from 'node:test';
import assert from 'node:assert/strict';
import { altul } from '../js/atelier.js';

test('la rejucare vine alt vehicul, iar toate ajung la rând', () => {
  const lista = ['a', 'b', 'c'], venite = Array.from({ length: 40 }, () => altul(lista));
  venite.slice(1).forEach((v, i) => assert.notEqual(v, venite[i]));
  assert.equal(new Set(venite).size, 3);
  assert.equal(altul(['a']), 'a');
  const una = ['x'];
  assert.deepEqual([altul(una), altul(una)], ['x', 'x']);
});

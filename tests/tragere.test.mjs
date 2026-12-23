import test from 'node:test';
import assert from 'node:assert/strict';
import { creeazaTragere, tineInEcran } from '../js/tragere.js';

test('palma nu fură și nu oprește tragerea', () => {
  const t = creeazaTragere();
  assert.equal(t.incepe(1, 110, 100, { x: 100, y: 100 }), true);
  assert.equal(t.incepe(2, 90, 100, { x: 100, y: 100 }), false);
  assert.equal(t.muta(2, 500, 500), null);
  assert.equal(t.termina(2), false);
  assert.deepEqual(t.muta(1, 210, 150), { x: 200, y: 150 });
});

test('după un gest terminat se poate începe altul', () => {
  const t = creeazaTragere();
  t.incepe(1, 0, 0, { x: 0, y: 0 });
  assert.equal(t.termina(1), true);
  assert.equal(t.muta(1, 5, 5), null);
  assert.equal(t.incepe(7, 0, 0, { x: 0, y: 0 }), true);
});

test('piesa rămâne întreagă pe ecran', () => {
  assert.deepEqual(tineInEcran({ x: -50, y: 900 }, 80, 1133, 744), { x: 80, y: 664 });
});

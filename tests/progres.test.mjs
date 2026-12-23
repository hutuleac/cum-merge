import test from 'node:test';
import assert from 'node:assert/strict';
import { citeste, salveaza, sterge } from '../js/progres.js';

const cutie = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};

test('continuă de unde a rămas, iar la final o ia de la capăt', () => {
  const c = cutie();
  assert.equal(citeste(c), null);
  salveaza({ scena: 'cate', loc: { vehicul: 'platforma-3' } }, c);
  assert.deepEqual(citeste(c), { scena: 'cate', loc: { vehicul: 'platforma-3' } });
  sterge(c);
  assert.equal(citeste(c), null);
});

test('jocul merge și cu date stricate sau fără stocare', () => {
  const c = cutie();
  c.setItem('cum-merge', '{stricat');
  assert.equal(citeste(c), null);
  const interzis = { getItem() { throw new Error(); }, setItem() { throw new Error(); }, removeItem() { throw new Error(); } };
  assert.equal(citeste(interzis), null);
  salveaza({ scena: 'cate' }, interzis);
  sterge(interzis);
});

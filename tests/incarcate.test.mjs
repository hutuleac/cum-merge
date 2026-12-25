import test from 'node:test';
import assert from 'node:assert/strict';
import { incarcate } from '../js/incarcate.js';

test('o replică încărcată se cere o singură dată', async () => {
  let cereri = 0;
  const f = incarcate(async (u) => { cereri++; return `sunet ${u}`; });
  assert.equal(await f.ia('a'), 'sunet a');
  assert.equal(await f.ia('a'), 'sunet a');
  assert.equal(cereri, 1);
});

test('după o încărcare eșuată, replica se cere din nou', async () => {
  let merge = false;
  const f = incarcate(async () => { if (!merge) throw new Error('fără rețea'); return 'sunet'; });
  assert.equal(await f.ia('a'), null);
  merge = true;
  assert.equal(await f.ia('a'), 'sunet');
});

test('eșecul unei cereri vechi nu o șterge pe cea nouă, după golire', async () => {
  const raspunsuri = [];
  const f = incarcate(() => new Promise((da) => raspunsuri.push(da)));
  const veche = f.ia('a');
  f.goleste();
  const noua = f.ia('a');
  raspunsuri[0](null);
  assert.equal(await veche, null);
  f.ia('a');
  assert.equal(raspunsuri.length, 2);
  raspunsuri[1]('sunet');
  assert.equal(await noua, 'sunet');
});

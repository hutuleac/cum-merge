import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { cuDesene } from '../js/replici.js';

const memorie = () => { const n = {}; return { cate: (id) => n[id] ?? 0, inca: (id) => { n[id] = (n[id] ?? 0) + 1; } }; };

const fals = () => { const jurnal = []; return { jurnal, voce: { spune: (id, c) => jurnal.push(['spune', id, c]), repeta: () => jurnal.push(['repeta']), taci: () => jurnal.push(['taci']) } }; };

test('jocurile folosesc doar ce le dă învelișul vocii', () => {
  const { voce } = fals(), replici = cuDesene(voce, () => {}, memorie());
  for (const d of ['../js/', '../js/scene/', '../js/trei/']) {
    for (const f of readdirSync(new URL(d, import.meta.url)).filter((n) => n.endsWith('.js') && n !== 'joc.js')) {
      const cod = readFileSync(new URL(d + f, import.meta.url), 'utf8');
      for (const [, m] of cod.matchAll(/\bvoce\.(\w+)(?!\.?js)/g)) if (m !== 'js') assert.equal(typeof replici[m], 'function', `${f}: voce.${m}`);
    }
  }
});

test('cerința se arată și se repetă; reacția doar se aude', () => {
  const { voce, jurnal } = fals(), aratate = [], replici = cuDesene(voce, (id) => aratate.push(id), memorie());
  replici.repeta();
  replici.spune('roti-cere');
  replici.spune('roti-gata', false);
  replici.repeta();
  assert.deepEqual(aratate, ['roti-cere', 'roti-cere']);
  assert.equal(jurnal.length, 4);
  replici.uita();
  replici.repeta();
  assert.equal(aratate.length, 2);
});

test('desenul vine singur o dată pe rundă, doar în primele două runde; difuzorul îl aduce oricând', () => {
  const aratate = [], replici = cuDesene(fals().voce, (id) => aratate.push(id), memorie());
  for (let runda = 0; runda < 5; runda++) { replici.uita(); replici.spune('cate-cere'); replici.spune('cate-cere'); }
  assert.equal(aratate.length, 2);
  replici.spune('cate-altceva'); // o cerință nouă se arată și într-o rundă târzie
  assert.deepEqual(aratate.slice(2), ['cate-altceva']);
  replici.repeta();
  replici.repeta(false);
  replici.deseneaza();
  assert.equal(aratate.length, 5);
});

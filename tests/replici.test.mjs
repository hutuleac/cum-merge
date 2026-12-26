import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const replici = JSON.parse(readFileSync(new URL('../audio/replici.json', import.meta.url), 'utf8'));
const dosar = new URL('../js/scene/', import.meta.url);
const fisiere = readdirSync(dosar);
const scene = await Promise.all(fisiere.map(async (f) => (await import(new URL(f, dosar))).default));
const { remorca, perechi } = await import('../js/aduna.js');
const { REPLICI } = await import('../js/acasa.js');
const { REPLICI_ALES } = await import('../js/alegeri.js'); // pasul de ales, comun mai multor jocuri
const toate = [...scene, remorca, perechi, { replici: REPLICI }, { replici: REPLICI_ALES }];
// Orice joc are și o explicație pentru butonul de ajutor.
const ajutor = [...scene, remorca, perechi].map((s) => `ajutor-${s.id}`);

test('scenele declară exact replicile care există', () => {
  assert.deepEqual([...new Set([...ajutor, ...toate.flatMap((s) => s.replici)])].sort(), Object.keys(replici).sort());
});

test('replicile rostite în cod sunt declarate de scenă', () => {
  fisiere.forEach((f, i) => {
    const cod = readFileSync(new URL(f, dosar), 'utf8');
    for (const [, id] of cod.matchAll(/'((?:roti|cate|scade|nr|remorca|perechi|ridica|rampa|drum|defect|motor|desfa|curse|casa|bloc|liber|harta|robot|semafor|statia|lift|convoi|forme|construiesc|masina|blocul|oras|ferma)-[a-z0-9-]+)'/g)) assert.ok(scene[i].replici.includes(id), `${f}: ${id}`);
  });
});

test('fiecare replică are cel mult 8 cuvinte', () => {
  for (const [id, text] of Object.entries(replici)) assert.ok(text.split(/\s+/).length <= 8, id);
});

test('rundele 3D ale motorului rostesc exact replicile declarate', () => {
  const trei = new URL('../js/trei/', import.meta.url), motor = scene.find((s) => s.id === 'motor'), toateDin = (f) => [...readFileSync(new URL(f, import.meta.url), 'utf8').matchAll(/'(motor-[a-z]+(?:-[a-z]+)*)'/g)].map(([, id]) => id);
  const rostite = [...readdirSync(trei).filter((f) => /^motor(-|\.)/.test(f)).flatMap((f) => toateDin(`../js/trei/${f}`)), ...toateDin('../js/motor-deal.js')];
  assert.deepEqual([...new Set(rostite)].sort(), [...motor.replici].sort());
});

for (const joc of ['casa', 'bloc', 'ferma']) test(`etapele de la ${joc} rostesc exact replicile declarate`, () => {
  const trei = new URL('../js/trei/', import.meta.url), { replici: declarate } = scene.find((s) => s.id === joc);
  const rostite = readdirSync(trei).filter((f) => f.startsWith(joc)).flatMap((f) => [...readFileSync(new URL(f, trei), 'utf8').matchAll(/'([a-z]+-[a-z-]+)'/g)].map(([, id]) => id)).filter((id) => id.startsWith(`${joc}-`));
  assert.deepEqual([...new Set(rostite)].sort(), declarate.filter((id) => !id.startsWith('nr-')).sort());
});

test('un joc vorbește cu o singură voce, iar numerele vin în vocea lui', async () => {
  const { BARBAT, fisier } = await import('../js/voci.js');
  for (const s of [...scene, remorca, perechi]) for (const id of s.replici) {
    if (id.startsWith('nr-')) continue;
    assert.equal(BARBAT.includes(id.split('-')[0]), BARBAT.includes(s.id), `${id} în ${s.id}`);
  }
  assert.equal(fisier('nr-3', 'motor'), 'audio/nr-3-m.m4a');
  assert.equal(fisier('nr-3', 'statia'), 'audio/nr-3.m4a');
  assert.equal(fisier('motor-trage', 'motor'), 'audio/motor-trage.m4a');
});

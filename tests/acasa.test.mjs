import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { DESENE, DOSARE, dosarulLui, arataAcasa, arataDosar } from '../js/acasa.js';

const scene = await Promise.all(readdirSync(new URL('../js/scene/', import.meta.url)).map(async (f) => (await import(`../js/scene/${f}`)).default));
// Remorca și roțile duble nu au fișier în js/scene: sunt făcute în js/aduna.js.
const IDURI = [...scene.map((s) => s.id), 'remorca', 'perechi'];
const LIBERE = ['liber', 'harta', 'masina', 'construiesc', 'blocul', 'oras'];
const stadii = Object.fromEntries(IDURI.filter((id) => !LIBERE.includes(id)).map((id) => [id, { total: 3, facute: [], acum: 0, gata: false }]));
const carduri = (arata, ...rest) => { const svg = { innerHTML: '', querySelectorAll: () => [] }; arata(svg, () => {}, stadii, ...rest); return [...svg.innerHTML.matchAll(/data-joc="(\w+)"/g)].map((m) => m[1]); };

test('fiecare joc se găsește o singură dată: acasă sau într-un dosar', () => {
  const acasa = carduri(arataAcasa), dosare = Object.keys(DOSARE);
  for (const d of dosare) assert.ok(acasa.includes(d), d);
  const jocuri = [...acasa.filter((id) => !DOSARE[id]), ...dosare.flatMap((d) => carduri(arataDosar, d))];
  assert.deepEqual(jocuri.sort(), [...IDURI].sort());
  for (const d of dosare) assert.ok(!DESENE[d], `${d} e și joc`);
});

test('jocurile de construit stau împreună', () => {
  assert.deepEqual(['casa', 'bloc', 'ferma', 'construiesc', 'blocul'].map(dosarulLui), Array(5).fill('construim'));
  assert.equal(dosarulLui('roti'), undefined);
});

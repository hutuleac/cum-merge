import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MASINI } from '../js/trei/date.js';
import { MUTAT } from '../js/santier.js';

const dosar = new URL('../modele/', import.meta.url), surse = readFileSync(new URL('SURSE.md', dosar), 'utf8');

for (const { id } of MASINI) test(`modelul „${id}” are patru roți care ating podeaua și autorul trecut la surse`, () => {
  const b = readFileSync(new URL(`${id}.glb`, dosar)), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)));
  const roti = j.nodes.filter((n) => n.extras?.roata);
  assert.equal(roti.length, 4);
  for (const { extras, translation: [, y] } of roti) assert.ok(Math.abs(y - extras.roata) < 0.02);
  assert.match(j.asset.extras.license, /^CC-BY-4\.0/);
  assert.ok(surse.includes(`| ${id}.glb |`) && surse.includes(j.asset.extras.source));
});

test('mobila: toate piesele cerute de casă sunt în fișier, cu autorul trecut la surse', () => {
  const b = readFileSync(new URL('mobila.glb', dosar)), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12))), nume = new Set(j.nodes.map((n) => n.name));
  const cod = readFileSync(new URL('../js/trei/casa-interior.js', import.meta.url), 'utf8'), cerute = [...cod.matchAll(/mobila\('([a-zA-Z]+)'/g)].map(([, id]) => id);
  for (const id of [...cerute, ...MUTAT.map((q) => q.id)]) assert.ok(nume.has(id), id);
  assert.ok(cerute.length > 5 && surse.includes('| mobila.glb |'));
  assert.ok(b.length < 200_000);
});

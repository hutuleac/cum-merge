import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MASINI } from '../js/trei/date.js';

const dosar = new URL('../modele/', import.meta.url), surse = readFileSync(new URL('SURSE.md', dosar), 'utf8');

for (const { id } of MASINI) test(`modelul „${id}” are patru roți care ating podeaua și autorul trecut la surse`, () => {
  const b = readFileSync(new URL(`${id}.glb`, dosar)), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)));
  const roti = j.nodes.filter((n) => n.extras?.roata);
  assert.equal(roti.length, 4);
  for (const { extras, translation: [, y] } of roti) assert.ok(Math.abs(y - extras.roata) < 0.02);
  assert.match(j.asset.extras.license, /^CC-BY-4\.0/);
  assert.ok(surse.includes(`| ${id}.glb |`) && surse.includes(j.asset.extras.source));
});

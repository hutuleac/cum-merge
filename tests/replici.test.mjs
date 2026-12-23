import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const citeste = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const replici = JSON.parse(citeste('../audio/replici.json'));
const cod = readdirSync(new URL('../js/scene/', import.meta.url)).map((f) => citeste(`../js/scene/${f}`)).join('\n');
const folosite = new Set([...cod.matchAll(/'(roti-[a-z]+)'/g)].map((m) => m[1]));

test('codul și replicile folosesc aceleași id-uri', () => {
  assert.deepEqual([...folosite].sort(), Object.keys(replici).sort());
});

test('fiecare replică are cel mult 8 cuvinte', () => {
  for (const [id, text] of Object.entries(replici)) assert.ok(text.split(/\s+/).length <= 8, id);
});

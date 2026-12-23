import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { MOSTRE } from '../js/sunet.js';

const dosar = new URL('../sunete/', import.meta.url);

test('fiecare variantă de sunet are fișier și sursă notată, iar niciun fișier nu e în plus', () => {
  const asteptate = [...Object.entries(MOSTRE).flatMap(([fel, n]) => Array.from({ length: n }, (_, i) => `${fel}-${i + 1}.m4a`)), 'bucla-motor.wav', 'bucla-apa.wav'].sort();
  assert.deepEqual(readdirSync(dosar).filter((f) => /\.(m4a|wav)$/.test(f)).sort(), asteptate);
  const surse = readFileSync(new URL('SURSE.md', dosar), 'utf8');
  for (const f of asteptate) assert.ok(surse.includes(`| ${f} |`), f);
});

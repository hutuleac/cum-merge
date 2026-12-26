import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as sunet from '../js/sunet.js';
import { felul, glas } from '../js/glas.js';
import * as vehicule from '../js/vehicule.js';

const { MOSTRE } = sunet;

const dosar = new URL('../sunete/', import.meta.url);

test('fiecare variantă de sunet are fișier și sursă notată, iar niciun fișier nu e în plus', () => {
  const asteptate = [...Object.entries(MOSTRE).flatMap(([fel, n]) => Array.from({ length: n }, (_, i) => `${fel}-${i + 1}.m4a`)), 'bucla-motor.wav', 'bucla-apa.wav'].sort();
  assert.deepEqual(readdirSync(dosar).filter((f) => /\.(m4a|wav)$/.test(f)).sort(), asteptate);
  const surse = readFileSync(new URL('SURSE.md', dosar), 'utf8');
  for (const f of asteptate) assert.ok(surse.includes(`| ${f} |`), f);
});

const surse = Object.fromEntries([...readFileSync(new URL('SURSE.md', dosar), 'utf8').matchAll(/^\| (\S+)-\d+\.m4a \| (.*) \|$/gm)].map((m) => [m[0], { fel: m[1], sursa: m[2] }]));
const dinSurse = (feluri) => Object.values(surse).filter((s) => feluri.includes(s.fel)).map((s) => s.sursa);

test('niciun vehicul de pe șosea nu are înregistrări de tren, de vapor sau de motocicletă', () => {
  const lista = dinSurse(['claxon', 'claxonMare', 'vruum', 'camion', 'porneste', 'treceMasina']);
  assert.ok(lista.length > 30);
  for (const s of lista) assert.doesNotMatch(s, /train|loco|boat|ship|ferry|foghorn|motorcycle|motorbike|sportsbike|bicycle/i, s);
});

test('trenul are doar înregistrări de tren, vaporul doar de vapor', () => {
  for (const s of dinSurse(['tren', 'treceTren'])) assert.match(s, /train|steam|whistle/i, s);
  for (const s of dinSurse(['vapor'])) assert.match(s, /boat|ship|ferry|fog/i, s);
});

test('fiecare vehicul are glasul lui', () => {
  const iduri = new Set();
  const aduna = (o) => { if (!o || typeof o !== 'object') return; if (typeof o.id === 'string') iduri.add(o.id); Object.values(o).forEach(aduna); };
  aduna({ ...vehicule });
  assert.ok(iduri.size > 10);
  for (const id of iduri) assert.equal(felul(id), id === 'masina' ? 'masina' : 'greu', id);
  for (const id of ['pompieri', 'autobuz:#7b4fa3', 'tractor:#2f9e58', 'monstru']) assert.equal(glas(id).claxon, sunet.claxonMare, id);
  for (const id of ['auto', 'politie', 'porsche', 'otel', 'g80']) assert.equal(glas(id).claxon, sunet.claxon, id);
  assert.equal(glas('tren').claxon, sunet.tren);
  assert.equal(glas('vapor').claxon, sunet.vapor);
});

// O sursă de sunet numită greșit ar tăcea abia în joc, la atingere.
test('scenele cheamă doar sunete care există', () => {
  const js = new URL('../js/', import.meta.url);
  for (const f of readdirSync(js, { recursive: true }).filter((n) => n.endsWith('.js'))) {
    const cod = readFileSync(new URL(f, js), 'utf8');
    if (!/import \* as sunet/.test(cod)) continue;
    for (const [, nume] of cod.matchAll(/\bsunet\.(\w+)/g)) if (nume !== 'js') assert.equal(typeof sunet[nume], 'function', `${f}: sunet.${nume}`);
  }
});

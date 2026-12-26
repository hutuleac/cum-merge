import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CERINTE } from '../js/cerinte.js';
import { creeazaIndiciu, arataDevreme, arataSemne } from '../js/indiciu.js';

const replici = JSON.parse(readFileSync(new URL('../audio/replici.json', import.meta.url), 'utf8'));

// Cerințele din cod: `cere(…, 'id')`, `voce.spune('id')` fără `false` și câmpurile `cere:` din date.
const fisiere = ['../js/', '../js/scene/', '../js/trei/'].flatMap((d) => readdirSync(new URL(d, import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => readFileSync(new URL(d + f, import.meta.url), 'utf8')));
const cerute = new Set(fisiere.flatMap((cod) => [...cod.matchAll(/\bcere(?:\(|: )[^;\n]*|voce\.spune\((?![^;\n]*false)[^;\n]*/g)].flatMap(([t]) => [...t.matchAll(/'([a-z]+-[a-z0-9-]+)'/g)].map(([, id]) => id))).filter((id) => replici[id]));
// Nu cer nimic sau se înțeleg din ecran: cardurile de acasă, butoanele de la final, reacțiile, vehiculul care pleacă singur.
const FARA_DESEN = ['acasa-cere', 'motor-pornit', 'motor-turat', 'motor-oprit', 'curse-iar', 'curse-impreuna', 'curse-avans-nu', 'curse-ghicit', 'curse-aluneca', 'curse-ajunge',
  'curse-otel', 'curse-sport', 'curse-iarna', 'curse-greu', 'drum-condu-tren', 'drum-condu-masina', 'drum-condu-vapor', 'casa-lung'];

test('fiecare desen are o replică, iar fiecare cerință are un desen', () => {
  for (const id of Object.keys(CERINTE)) assert.ok(replici[id], id);
  assert.ok(cerute.size > 40, String(cerute.size));
  assert.deepEqual([...cerute].filter((id) => !CERINTE[id] && !FARA_DESEN.includes(id)), []);
});

test('desenele nu au id-uri: ar încurca piesele din scenă', () => {
  for (const [id, desen] of Object.entries(CERINTE)) { assert.doesNotMatch(desen, /\sid="/, id); assert.doesNotMatch(desen, /undefined|NaN|\[object/, id); }
});

test('mâna vine devreme o singură dată, în prima rundă; apoi la 12 secunde', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let aratari = 0;
  const indiciu = creeazaIndiciu({ repeta() {}, ascunde() {}, arata() { aratari++; } });
  arataDevreme(true);
  indiciu.asteapta();
  t.mock.timers.tick(2000);
  assert.equal(aratari, 1);
  indiciu.atins();
  t.mock.timers.tick(11999);
  assert.equal(aratari, 1);
  t.mock.timers.tick(1);
  assert.equal(aratari, 2);
  // Dacă începe singur, nu mai are nevoie de ea.
  arataDevreme(true);
  indiciu.asteapta();
  indiciu.atins();
  t.mock.timers.tick(2000);
  assert.equal(aratari, 2);
  indiciu.opreste();
});

test('semnele vin la 4,5 secunde, o dată la fiecare cerere, iar mâna rămâne la 12', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let aratari = 0;
  const indiciu = creeazaIndiciu({ repeta() {}, ascunde() {}, arata() { aratari++; } });
  t.after(() => arataSemne(false));
  arataDevreme(false);
  arataSemne(true);
  indiciu.asteapta();
  t.mock.timers.tick(4499);
  assert.equal(aratari, 0);
  t.mock.timers.tick(1);
  assert.equal(aratari, 1);
  t.mock.timers.tick(7500);
  assert.equal(aratari, 2); // mâna
  indiciu.atins();
  t.mock.timers.tick(11999);
  assert.equal(aratari, 2); // semnele nu revin
  indiciu.asteapta();
  t.mock.timers.tick(4500);
  assert.equal(aratari, 3); // cerere nouă
  indiciu.opreste();
  t.mock.timers.tick(20000);
  assert.equal(aratari, 3);
});

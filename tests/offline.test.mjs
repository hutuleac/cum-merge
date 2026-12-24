import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { socoteste, scrie } from '../tools/offline.mjs';

const RADACINA = new URL('..', import.meta.url);
const SW = readFileSync(new URL('sw.js', RADACINA), 'utf8');

test('lista și versiunea din sw.js sunt la zi (altfel: node tools/offline.mjs)', { timeout: 5000 }, () => {
  assert.equal(scrie(SW, socoteste(RADACINA)), SW);
});

test('intră tot ce cere jocul, nimic din ce nu e public', { timeout: 5000 }, () => {
  const { fisiere } = socoteste(RADACINA);
  for (const f of ['./', 'index.html', 'js/joc.js', 'js/trei/casa.js', 'lib/three.min.js',
    'modele/sport.glb', 'texturi/atelier.hdr', 'sunete/bucla-motor.wav']) assert.ok(fisiere.includes(f), f);
  assert.deepEqual(fisiere.filter((f) => /audio\/.*m4a|tests|tools|handoffs|\.md$|\.zip$|asculta|sw\.js/.test(f)), []);
});

// sw.js rulat cu rețea și cutie de mână.
const porneste = (retea) => {
  const cutii = new Map(), ascultatori = {};
  const BAZA = 'https://x.test/cum-merge/';
  const cheie = (r) => new URL(r.url ?? r, BAZA).href.split('?')[0];
  const cutie = (m) => ({
    match: async (r) => m.get(cheie(r)),
    addAll: async (cereri) => {
      const toate = await Promise.all(cereri.map(async (c) => [cheie(c), await retea(c)]));
      if (toate.some(([, r]) => !r.ok)) throw new TypeError('lipsă');
      toate.forEach(([k, r]) => m.set(k, r));
    },
  });
  const caches = {
    open: async (n) => cutie(cutii.get(n) ?? cutii.set(n, new Map()).get(n)),
    keys: async () => [...cutii.keys()],
    delete: async (n) => cutii.delete(n),
  };
  vm.runInNewContext(SW, {
    self: { addEventListener: (t, f) => { ascultatori[t] = f; }, location: new URL(BAZA + 'sw.js') },
    caches, URL, fetch: retea,     Request: class { constructor(url) { this.url = new URL(url, BAZA).href; } },
  });
  const eveniment = async (tip) => { let p; ascultatori[tip]({ waitUntil: (x) => { p = x; } }); await p; };
  const cere = (cale, fel = {}) => {
    let p = null;
    ascultatori.fetch({ request: { url: new URL(cale, BAZA).href, method: 'GET', ...fel }, respondWith: (x) => { p = x; } });
    return p;
  };
  return { cutii, eveniment, cere };
};
const ok = (corp) => ({ ok: true, corp });

test('pornește din varianta salvată, chiar cu net; noutățile vin cu versiunea următoare', { timeout: 5000 }, async () => {
  let net = async () => ok('vechi');
  const s = porneste((c) => net(c));
  await s.eveniment('install');
  net = async () => ok('nou');
  assert.equal((await s.cere('js/joc.js')).corp, 'vechi');
  assert.equal((await s.cere('./?scena=casa&runda=12', { mode: 'navigate' })).corp, 'vechi');
  // un fișier care nu e salvat vine din rețea, și ca pagină
  assert.equal((await s.cere('sunete/asculta.html', { mode: 'navigate' })).corp, 'nou');
});

test('net care nu răspunde: ce e salvat vine imediat; o pagină nesalvată, fără net, deschide jocul', { timeout: 5000 }, async () => {
  let net = async () => ok('vechi');
  const s = porneste((c) => net(c));
  await s.eveniment('install');
  net = () => new Promise(() => {});
  assert.equal((await s.cere('index.html')).corp, 'vechi');
  net = async () => { throw new TypeError('fără net'); };
  assert.equal((await s.cere('altceva', { mode: 'navigate' })).corp, 'vechi');
});

test('salvarea e totul sau nimic, iar versiunile vechi se șterg fără să atingă alte proiecte', { timeout: 5000 }, async () => {
  let net = async (c) => ({ ok: !String(c.url).endsWith('stil.css') });
  const s = porneste((c) => net(c));
  await assert.rejects(s.eveniment('install'));
  assert.equal([...s.cutii.values()][0].size, 0);
  net = async () => ok('x');
  await s.eveniment('install');
  s.cutii.set('cum-merge-vechi', new Map()).set('alt-proiect', new Map());
  await s.eveniment('activate');
  assert.equal(s.cutii.has('cum-merge-vechi'), false);
  assert.equal(s.cutii.has('alt-proiect'), true);
  assert.equal(s.cutii.size, 2);
});

test('ce nu e al jocului trece direct în rețea', { timeout: 5000 }, () => {
  const s = porneste(async () => ok('x'));
  assert.equal(s.cere('https://altundeva.test/a.js'), null);
  assert.equal(s.cere('/alt-proiect/a.js'), null);
  assert.equal(s.cere('js/joc.js', { method: 'POST' }), null);
});

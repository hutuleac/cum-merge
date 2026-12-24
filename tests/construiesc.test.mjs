import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import construiesc from '../js/scene/construiesc.js';
import { K, MASA, INALT, CEL_MULT, CORPURI, cum, peste, reazem, alaturi, locNou, potrivit, asazaToate, tintit, varful, citita } from '../js/construiesc.js';

const corp = (f, x = 0, y = 0, z = 0, poz = 0) => ({ f, poz, x, y, z });
const aproape = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('un cub pe alt cub stă la înălțimea lui; pe masă, stă pe masă', () => {
  assert.deepEqual(reazem(corp('cub'), []), { y: 0, sta: true });
  const r = reazem(corp('cub'), [corp('cub')]);
  assert.ok(r.sta); aproape(r.y, 0.9);
});
test('cu mijlocul în afara celui de dedesubt nu stă', () => {
  assert.ok(reazem(corp('cub', 0.4), [corp('cub')]).sta);
  assert.ok(!reazem(corp('cub', 0.6), [corp('cub')]).sta);
});
test('pe vârf, pe minge și pe muchia unui acoperiș nu stă nimic', () => {
  for (const o of [corp('con'), corp('minge'), corp('piramida'), corp('prisma', 0, 0, 0, 1), corp('cilindru', 0, 0, 0, 1), corp('colac', 0, 0, 0, 1)])
    for (const f of ['cub', 'cutie', 'cilindru', 'con', 'minge']) assert.ok(!reazem(corp(f), [o]).sta, `${f} pe ${o.f}`);
});
test('pod: o cutie stă pe două turnuri egale, dar nu pe unul singur din ele', () => {
  const a = corp('cilindru', -0.55), b = corp('cilindru', 0.55);
  assert.ok(reazem(corp('cutie'), [a, b]).sta);
  assert.ok(!reazem(corp('cutie'), [a]).sta);
});
test('căruța: o cutie stă pe doi cilindri culcați, nu pe unul', () => {
  const a = corp('cilindru', -0.5, 0, 0, 2), b = corp('cilindru', 0.5, 0, 0, 2);
  assert.ok(reazem(corp('cutie'), [a, b]).sta);
  assert.ok(!reazem(corp('cutie'), [corp('cilindru', 0, 0, 0, 2)]).sta);
});
test('acoperișul stă pe cub, mingea și conul pe cilindru', () => {
  assert.ok(reazem(corp('prisma', 0, 0, 0, 1), [corp('cub')]).sta);
  for (const f of ['minge', 'con', 'colac']) assert.ok(reazem(corp(f), [corp('cilindru')]).sta, f);
});
test('colacul intră pe con și pe minge, iar mingea stă în colac, fără să se străpungă', () => {
  // Con cu raza 0,8 și înălțimea 1,9: mijlocul tubului, la 0,75 de ax, e la 0,3 de pantă.
  const y = reazem(corp('colac'), [corp('con')]).y / K + 0.3;
  aproape((0.75 / 0.8 + y / 1.9 - 1) / Math.hypot(1 / 0.8, 1 / 1.9), 0.3);
  aproape(Math.hypot(0.75, reazem(corp('minge'), [corp('colac')]).y / K + 0.95 - 0.3), 1.25);
  aproape(Math.hypot(0.75, reazem(corp('colac'), [corp('minge')]).y / K + 0.3 - 0.95), 1.25);
  assert.ok(!reazem(corp('colac', 0.3), [corp('con')]).sta);
});
test('lăsat aproape de mijloc, se așază pe mijloc', () => {
  assert.deepEqual(potrivit(corp('cub', 0.1, 0, -0.15), [corp('cub')]), { x: 0, z: 0 });
  assert.deepEqual(potrivit(corp('colac', 0.25, 0, 0.1), [corp('con')]), { x: 0, z: 0 });
  assert.deepEqual(potrivit(corp('cub', 0.3), [corp('cutie')]), { x: 0.3, z: 0 });
});
test('cine nu se ține alunecă alături, lângă, nu peste', () => {
  const jos = corp('con'), p = corp('cub'), l = alaturi(p, [jos]);
  assert.ok(!peste({ ...p, ...l }, jos));
  assert.ok(Math.hypot(l.x, l.z) < 1.2);
});
test('formele atinse vin una lângă alta, nu una peste alta', () => {
  const lista = [];
  for (let i = 0; i < 6; i++) { const l = locNou('cutie', lista); assert.ok(l); lista.push(corp('cutie', l.x, 0, l.z)); }
  assert.ok(asazaToate(lista).every((r) => r.y === 0 && !r.cade));
});
test('scos cel de jos, turnul coboară', () => {
  const t = [corp('cub', 0, 0.9), corp('minge', 0, 1.8)], r = asazaToate(t);
  aproape(r[0].y, 0); aproape(r[1].y, 0.9);
  assert.ok(r.every((q) => !q.cade));
});
test('degetul pus pe un turn sau puțin deasupra lui arată spre vârful turnului', () => {
  const ochi = { x: 0, y: 5, z: 9 }, turn = [corp('cub', 1), corp('cub', 1, 0.9)], pana = (x, y, z) => { const t = ochi.y / (ochi.y - y); return { x: ochi.x + (x - ochi.x) * t, y: 0, z: ochi.z + (z - ochi.z) * t }; };
  for (const y of [0.5, 1.5, 2.2]) { const q = tintit(ochi, pana(1, y, 0), turn); assert.ok(reazem(corp('cub', q.x, 0, q.z), turn).y > 1.7, `y ${y}`); }
  assert.deepEqual(tintit(ochi, { x: -1.5, y: 0, z: 1 }, turn), { x: -1.5, z: 1 });
});
test('nici pe un corp de la marginea mesei degetul nu arată în afara ei', () => {
  const q = tintit({ x: 0, y: 5, z: 9 }, { x: -3.54, y: 0, z: -1.976 }, [corp('cub', -MASA.x)]);
  assert.ok(q.x >= -MASA.x, String(q.x));
});

test('la întâmplare: nimic nu plutește, nu se străpunge, nu iese de pe masă, iar reașezarea nu mai mișcă nimic', () => {
  let s = 11;
  const h = () => (s = (s * 48271) % 2147483647) / 2147483647, ids = Object.keys(CORPURI);
  for (let joc = 0; joc < 60; joc++) {
    let lista = [];
    for (let i = 0; i < 40; i++) {
      let nou = null;
      if (lista.length && h() < 0.25) lista.splice(Math.floor(h() * lista.length), 1);
      else if (lista.length && h() < 0.3) { nou = lista[Math.floor(h() * lista.length)]; nou.poz = (nou.poz + 1) % CORPURI[nou.f].pozitii.length; } else if (lista.length < CEL_MULT) {
        const f = ids[Math.floor(h() * ids.length)];
        nou = corp(f, (h() * 2 - 1) * MASA.x, 0, MASA.spate + h() * (MASA.fata - MASA.spate), Math.floor(h() * CORPURI[f].pozitii.length));
        if (lista.length && h() < 0.6) { const o = lista[Math.floor(h() * lista.length)]; nou.x = o.x; nou.z = o.z; }
        Object.assign(nou, potrivit(nou, lista));
        nou.y = reazem(nou, lista).y;
        lista.push(nou);
      }
      lista = asazaToate(lista, nou).map(({ p, x, y, z }) => Object.assign(p, { x, y, z }));
      for (const p of lista) {
        assert.ok(Math.abs(p.x) <= MASA.x && p.z <= MASA.fata && p.z >= MASA.spate);
        const altele = lista.filter((o) => o !== p), sub = altele.filter((o) => o.y < p.y - 1e-6);
        assert.ok(p.y === 0 || reazem(p, sub).sta);
        if (p.y) aproape(reazem(p, sub).y, p.y, 1e-6);
        for (const o of altele) if (o.y <= p.y && peste(p, o)) assert.ok(p.y >= o.y + cum(o).h * K - 0.021 || /colac/.test(p.f + o.f), `${p.f} în ${o.f}`);
      }
      assert.ok(varful(lista) <= INALT);
    }
    const din = citita(JSON.parse(JSON.stringify(lista)));
    const cheie = (l) => l.map((p) => `${p.f}${p.poz} ${p.x.toFixed(4)} ${p.y.toFixed(4)} ${p.z.toFixed(4)}`).sort();
    assert.deepEqual(cheie(din), cheie(lista));
  }
});
test('o salvare stricată nu oprește jocul', () => {
  for (const r of [null, 3, {}, [null, 4, { f: 'toString', poz: 0 }, { f: 'cub', poz: 7, x: 0, y: 0, z: 0 }, { f: 'cub', poz: 0, x: 'a', y: 0, z: 0 }]]) assert.deepEqual(citita(r), []);
  assert.deepEqual(citita([{ f: 'cub', poz: 0, x: 90, y: 5, z: 0 }]), [corp('cub', MASA.x)]);
});
test('jocul rostește exact replicile declarate', () => {
  const cod = readFileSync(new URL('../js/trei/construiesc.js', import.meta.url), 'utf8');
  const rostite = new Set([...cod.matchAll(/'(construiesc-[a-z]+)'/g)].map(([, id]) => id));
  for (const { fel } of Object.values(CORPURI)) rostite.add(`forme-${fel}`);
  assert.deepEqual([...rostite].sort(), [...construiesc.replici].sort());
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { citeste, inceputa, terminata, sterge, stergeJoc, tine, tinut, vazut, incaVazut, virajNou, stadiu, stadiuParti, cheia } from '../js/progres.js';
import { inel } from '../js/acasa.js';

const cutie = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};

test('fiecare joc își ține minte locul, chiar dacă între timp s-a jucat altul', () => {
  const c = cutie();
  assert.deepEqual(citeste('cate', 8, c), { facute: [], urmatoarea: 0 });
  inceputa('cate', 0, c); terminata('cate', 0, c); inceputa('cate', 1, c);
  inceputa('rampa', 0, c); terminata('rampa', 0, c);
  assert.deepEqual(citeste('cate', 8, c), { facute: [0], urmatoarea: 1 });
  assert.deepEqual(citeste('rampa', 8, c), { facute: [0], urmatoarea: 1 });
});

test('o rundă sărită rămâne de jucat, iar cea întreruptă are întâietate', () => {
  const c = cutie();
  inceputa('drum', 4, c);
  assert.equal(citeste('drum', 8, c).urmatoarea, 4);
  terminata('drum', 4, c);
  assert.deepEqual(citeste('drum', 8, c), { facute: [4], urmatoarea: 0 });
});

test('după toate rundele se poate relua de la prima, iar bulinele rămân pline', () => {
  const c = cutie();
  for (const r of [0, 1, 2]) terminata('motor', r, c);
  assert.deepEqual(citeste('motor', 3, c), { facute: [0, 1, 2], urmatoarea: 0 });
});

test('jocul merge și cu date stricate, runde care nu mai există sau fără stocare', () => {
  const c = cutie();
  c.setItem('cum-merge-runde', '{stricat');
  assert.deepEqual(citeste('cate', 8, c), { facute: [], urmatoarea: 0 });
  c.setItem('cum-merge-runde', '{"cate":{"facute":[0,99,"x"],"acum":12}}');
  assert.deepEqual(citeste('cate', 8, c), { facute: [0], urmatoarea: 1 });
  const interzis = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  assert.deepEqual(citeste('cate', 8, interzis), { facute: [], urmatoarea: 0 });
  inceputa('cate', 1, interzis);
});

test('alt copil începe de la zero la toate jocurile', () => {
  const c = cutie();
  terminata('motor', 0, c);
  terminata('drum', 3, c);
  sterge(c);
  for (const joc of ['motor', 'drum']) assert.deepEqual(citeste(joc, 8, c), { facute: [], urmatoarea: 0 });
});

test('un joc o ia de la zero fără să le atingă pe celelalte', () => {
  const c = cutie();
  terminata('motor', 0, c);
  terminata('drum', 3, c);
  inceputa('drum', 5, c);
  stergeJoc('drum', c);
  assert.deepEqual(citeste('drum', 8, c), { facute: [], urmatoarea: 0 });
  assert.deepEqual(citeste('motor', 6, c), { facute: [0], urmatoarea: 1 });
});

test('ce a construit copilul rămâne la reintrare și dispare doar cu progresul jocului', () => {
  const c = cutie();
  assert.equal(tinut('liber', c), null);
  inceputa('liber', 0, c);
  tine('liber', { strada: [1] }, c);
  inceputa('liber', 0, c);
  assert.deepEqual(tinut('liber', c), { strada: [1] });
  stergeJoc('liber', c);
  assert.equal(tinut('liber', c), null);
});

test('cerințele văzute rămân după o rundă jucată și se șterg odată cu jocul', () => {
  const m = new Map(), c = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  incaVazut('cate', 'cate-cere', c);
  terminata('cate', 0, c);
  incaVazut('cate', 'cate-cere', c);
  assert.equal(vazut('cate', 'cate-cere', c), 2);
  assert.equal(vazut('drum', 'cate-cere', c), 0);
  stergeJoc('cate', c);
  assert.equal(vazut('cate', 'cate-cere', c), 0);
});

test('stadiul unui joc: neînceput, întrerupt, cu o rundă sărită, terminat', () => {
  const m = new Map(), c = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  assert.deepEqual(stadiu('cate', 3, c), { facute: [], acum: null, gata: false });
  inceputa('cate', 0, c);
  assert.deepEqual(stadiu('cate', 3, c), { facute: [], acum: 0, gata: false });
  terminata('cate', 0, c); inceputa('cate', 2, c); terminata('cate', 2, c);
  assert.deepEqual(stadiu('cate', 3, c), { facute: [0, 2], acum: 1, gata: false });
  const desen = inel(3, stadiu('cate', 3, c));
  assert.deepEqual([...desen.matchAll(/class="(felie[^"]*)"/g)].map(([, k]) => k), ['felie facuta', 'felie aici-acum', 'felie facuta']);
  assert.match(desen, />2<\/text>/);
  terminata('cate', 1, c); inceputa('cate', 1, c); // rejucat după ce le-a terminat: rămâne terminat
  assert.deepEqual(stadiu('cate', 3, c).acum, null);
  assert.match(inel(3, stadiu('cate', 3, c)), /stea.*>3<\/text>/);
});

test('garajul: fiecare mașină își ține minte rundele, iar jocul e gata abia după toate', () => {
  const c = cutie(), parti = [{ id: 'sport', runde: 2 }, { id: 'berlina', runde: 2 }, { id: 'otel', runde: 3 }];
  const joaca = (i, n) => { for (let r = 0; r < n; r++) { inceputa(cheia('desfa', parti[i]), r, c); terminata(cheia('desfa', parti[i]), r, c); } };
  for (let r = 0; r < 16; r++) terminata('desfa', r, c); // progresul vechi, fără mașină, nu se mai numără
  assert.deepEqual(stadiuParti('desfa', parti, c), { facute: [], acum: null, gata: false });
  joaca(0, 2); joaca(1, 1);
  assert.deepEqual(stadiuParti('desfa', parti, c), { facute: [0], acum: 1, gata: false });
  assert.deepEqual(citeste('desfa-otel', 3, c), { facute: [], urmatoarea: 0 });
  assert.equal(citeste('desfa-berlina', 2, c).urmatoarea, 1);
  joaca(1, 2); joaca(2, 3);
  assert.deepEqual(stadiuParti('desfa', parti, c), { facute: [0, 1, 2], acum: null, gata: true });
});

test('virajul se vede de primele două ori, apoi doar la un vehicul nou; ↺ îl aduce înapoi', () => {
  const c = cutie();
  assert.deepEqual(['camion', 'camion', 'camion', 'autobuz', 'autobuz', 'camion'].map((id) => virajNou(id, c)), [true, true, false, true, false, false]);
  sterge(c);
  assert.equal(virajNou('camion', c), true);
});

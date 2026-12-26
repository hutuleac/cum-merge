import test from 'node:test';
import assert from 'node:assert/strict';
import { PILOTI, NOI, GARAJ, pilotul, dinGaraj, RUNDE, DRUMURI, simuleaza, turatie, pilotiPentru, oprire, franare, avansPotrivit, steaguri, inaltime, coada, FOC, drumuriPentru, castigatorul, steaguriDoua, cuAvans, prinde, GOANA } from '../js/curse.js';

const om = 1609.344 / 3600, piloti = Object.fromEntries(PILOTI.map((p) => [p.id, p]));
// Cifrele publicate; sursele sunt în PLAN.md și în capul lui js/curse.js.
const panaLa = (id, v) => { const s = simuleaza(piloti[id], 1000); return s.candV(v); };

test('0–100 km/h iese ca în testele publicate', () => {
  const sport = panaLa('sport', 100 / 3.6), berlina = panaLa('berlina', 100 / 3.6);
  assert.ok(sport >= 5.0 && sport <= 5.7, `sport ${sport}`);
  assert.ok(berlina >= 5.5 && berlina <= 6.2, `berlina ${berlina}`);
});

test('camioneta: 0–60 mph în 2,6 s și sfertul de milă în 11 s', () => {
  // Testele americane pornesc cronometrul după primii 30 cm.
  const s = simuleaza(piloti.otel, 402.3), start = s.candX(0.3);
  assert.ok(Math.abs(s.candV(60 * om) - start - 2.6) < 0.25, `${s.candV(60 * om) - start}`);
  assert.ok(Math.abs(s.durata - start - 11) < 0.5, `${s.durata - start}`);
});

test('mașina merge doar înainte, iar poziția e citită corect între pași', () => {
  for (const p of PILOTI) {
    const s = simuleaza(p, 150);
    assert.equal(s.la(0).x, 0);
    for (let t = 0; t < s.durata; t += 0.13) assert.ok(s.la(t + 0.13).x > s.la(t).x);
    assert.ok(Math.abs(s.la(s.durata).x - 150) < 1e-6);
  }
});

test('la plecare patinează roțile din spate, nu toate patru', () => {
  assert.ok(simuleaza(piloti.sport, 50).la(0.3).patineaza);
  assert.deepEqual(piloti.otel.trag, ['fata', 'spate']);
});

const rezultat = (r, alegere, cine = pilotul) => pilotiPentru(r, alegere).map((q) => ({ ...q, s: simuleaza(cine(q.id), r.lungime - (q.avans ?? 0), q) })).sort((x, y) => x.s.durata - y.s.durata);
const curse = RUNDE.filter((r) => r.masini?.length && r.alege !== 'steag');

test('sosirile se deosebesc clar cu ochiul, iar cursa nu ține mult', () => {
  for (const r of curse) {
    const t = rezultat(r, 'iarna'), [prima, urmatoarea] = t;
    // Când trece prima, următoarea e la cel puțin 5 m în urmă.
    assert.ok(r.lungime - urmatoarea.s.la(prima.s.durata).x > 5, r.id);
    assert.ok(prima.s.durata < 10 && t.every((q) => q.s.durata < 14 || q.s.durata === Infinity), r.id);
  }
});

test('nu câștigă mereu aceeași mașină', () => {
  const prime = curse.map((r) => rezultat(r, 'iarna')[0].id);
  for (const { id } of PILOTI) {
    assert.ok(prime.includes(id), id);
    assert.ok(prime.filter((q) => q === id).length <= prime.length / 2, id);
  }
});

test('la viteza maximă, cea albastră o întrece pe camionetă', () => {
  const r = RUNDE.find((q) => q.id === 'maxim');
  assert.equal(rezultat(r)[0].id, 'sport');
});

test('pe zăpadă câștigă doar cu roți de iarnă', () => {
  const r = RUNDE.find((q) => q.id === 'zapada');
  assert.equal(rezultat(r, 'iarna')[0].id, 'berlina');
  for (const c of ['vara', 'neted']) assert.equal(rezultat(r, c).at(-1).id, 'berlina', c);
});

test('dealul îl urcă numai cea care împinge cu toate roțile', () => {
  const t = rezultat(RUNDE.find((q) => q.id === 'deal'));
  assert.equal(t[0].id, 'otel');
  for (const q of t.slice(1)) {
    assert.equal(q.s.durata, Infinity);
    const sus = Math.max(...Array.from({ length: 100 }, (_, i) => q.s.la(i / 10).x));
    assert.ok(sus > 20 && sus < 55, `${q.id} ajunge la ${sus}`);
  }
});

test('de două ori mai repede înseamnă de patru ori mai mult drum', () => {
  assert.ok(Math.abs(oprire(20) / oprire(10) - 4) < 1e-9);
  // M3 E36 se oprește de la 100 km/h în circa 36 m.
  assert.ok(Math.abs(oprire(100 / 3.6) - 36) < 0.5);
});

test('avansul potrivit le aduce împreună; celelalte două, nu', () => {
  const r = RUNDE.find((q) => q.id === 'avans'), bun = avansPotrivit(r);
  for (const avans of steaguri(bun, 2)) {
    const [x, y] = rezultat(r, avans);
    assert.equal(Math.abs(x.s.durata - y.s.durata) < 0.02, avans === bun, `${avans}`);
    if (avans !== bun) assert.ok(y.s.durata - x.s.durata > 0.25);
  }
});

test('steagul bun nu e mereu cel din mijloc, iar steagurile nu se înghesuie', () => {
  const locuri = [0, 1, 2].map((k) => { const s = steaguri(20, k); assert.equal(s.length, 3); assert.ok(s[1] - s[0] > 4 && s[2] - s[1] > 4 && s[0] > 0); return s.indexOf(20); });
  assert.deepEqual(locuri, [0, 1, 2]);
});

test('relieful e neted: plat la start și la sosire, cu un deal între ele', () => {
  const { relief, lungime } = RUNDE.find((q) => q.id === 'deal');
  assert.equal(inaltime(relief, 0), 0);
  assert.equal(inaltime(relief, lungime), relief.sus);
  for (let x = 0; x < lungime; x++) assert.ok(inaltime(relief, x + 1) >= inaltime(relief, x));
});

test('turația crește în fiecare treaptă și cade la schimbare', () => {
  assert.ok(turatie(10) > turatie(5));
  const sir = Array.from({ length: 50 }, (_, i) => turatie(i));
  assert.ok(sir.some((q, i) => i && q < sir[i - 1] - 0.2));
  assert.ok(sir.every((q) => q >= 0 && q <= 1));
});

// ---- garajul din ultima rundă ----
const cursaDin = (drum, ids) => rezultat({ ...DRUMURI.find((d) => d.id === drum), masini: ids }, undefined, dinGaraj);
const TOATE_NOUA = GARAJ.flat(), DE_TEREN = ['otel', 'bronco', 'jeep', 'monstru'];

test('garajul are douăzeci de mașini, cel mult trei pe pagină, fiecare o singură dată', () => {
  assert.equal(new Set(TOATE_NOUA).size, 20);
  assert.equal(TOATE_NOUA.length, 20);
  assert.ok(GARAJ.every((p) => p.length <= 3) && TOATE_NOUA.every((id) => pilotul(id)));
  assert.deepEqual(GARAJ.at(-1), ['politie', 'pompieri']);
});

test('poliția: 0–60 mph în 5,5 s; pompierii (cifre alese de noi): 0–35 mph sub 25 s și termină dreapta', () => {
  const politie = simuleaza(pilotul('politie'), 2000).candV(60 * om);
  assert.ok(Math.abs(politie - 5.5) < 0.5, `${politie}`);
  const pompieri = simuleaza(pilotul('pompieri'), 200);
  assert.ok(pompieri.candV(35 * om) < 25 && pompieri.durata < 24, `${pompieri.candV(35 * om)} ${pompieri.durata}`);
});

test('mașinile noi: 0–100 km/h (sau 0–60 mph) ca în datele publicate', () => {
  // GT3 RS și Vision GT: Porsche; M3 G80, Jeep și Bronco: auto-data.net.
  for (const [id, v, t, marja] of [['gt3', 100 / 3.6, 3.2, 0.25], ['vision', 100 / 3.6, 2.1, 0.25], ['vision', 200 / 3.6, 5.4, 0.5], ['g80', 100 / 3.6, 3.9, 0.3], ['jeep', 60 * om, 8.9, 0.8], ['bronco', 60 * om, 14.3, 1.5],
    // 964 Turbo 3.6, 993 Carrera, 930 Turbo 3.3 și Chiron: auto-data.net și Bugatti; P1 GTR: între 2,4 și 2,8 s, după sursă.
    ['tricolor', 100 / 3.6, 4.8, 0.25], ['lat', 100 / 3.6, 5.6, 0.25], ['balena', 100 / 3.6, 5.4, 0.25], ['chiron', 100 / 3.6, 2.3, 0.2], ['p1', 100 / 3.6, 2.6, 0.2],
    // Testarossa: cifra Ferrari; CCX: Koenigsegg; Countach: aproximativ.
    ['testarossa', 100 / 3.6, 5.8, 0.25], ['ccx', 100 / 3.6, 3.2, 0.2], ['countach', 100 / 3.6, 5, 0.3]]) {
    const cat = simuleaza(pilotul(id), 2000).candV(v);
    assert.ok(Math.abs(cat - t) < marja, `${id} ${cat} față de ${t}`);
  }
});

test('camioneta din garaj: versiunea cu două motoare, 0–60 mph în 4,1 s', () => {
  const s = simuleaza(dinGaraj('otel'), 1000);
  assert.ok(Math.abs(s.candV(60 * om) - s.candX(0.3) - 4.1) < 0.2, `${s.candV(60 * om) - s.candX(0.3)}`);
});

test('în garaj nu câștigă aceeași mașină pe toate drumurile', () => {
  assert.equal(new Set(DRUMURI.map(({ id }) => cursaDin(id, TOATE_NOUA)[0].id)).size, 3);
});

test('noroiul: trec doar mașinile înalte, celelalte se opresc în el și rămân acolo', () => {
  const { noroi } = DRUMURI.find((d) => d.id === 'noroi');
  for (const q of cursaDin('noroi', TOATE_NOUA)) {
    if (DE_TEREN.includes(q.id)) { assert.ok(q.s.durata < 16, `${q.id} ${q.s.durata}`); continue; }
    assert.equal(q.s.durata, Infinity, q.id);
    const x = q.s.la(20).x;
    assert.ok(x > noroi.de + 3 && x < noroi.pana - 3, `${q.id} se oprește la ${x}`);
    assert.equal(q.s.la(24).x, x);
    for (let t = 0; t < 24; t += 0.1) assert.ok(q.s.la(t + 0.1).x >= q.s.la(t).x - 1e-9, `${q.id} merge înapoi`);
  }
});

test('dealul din garaj îl urcă doar mașinile de teren', () => {
  for (const q of cursaDin('deal', TOATE_NOUA)) assert.equal(q.s.durata < 16, DE_TEREN.includes(q.id), `${q.id} ${q.s.durata}`);
});

test('pe asfalt, sportivele le întrec pe cele de teren vechi', () => {
  for (const a of ['sport', 'berlina', 'gt3', 'g80', 'vision']) for (const b of ['jeep', 'bronco']) assert.equal(cursaDin('drept', [a, b])[0].id, a, `${a} ${b}`);
  assert.equal(cursaDin('drept', TOATE_NOUA)[0].id, 'vision');
});

test('orice două mașini, pe orice drum: cursa se termină și se știe cine ajunge', () => {
  for (const { id } of DRUMURI) for (const a of TOATE_NOUA) for (const b of TOATE_NOUA) if (a < b) {
    const [x, y] = cursaDin(id, [a, b]).map((q) => q.s.durata);
    assert.ok(x < 16 || (x === Infinity && y === Infinity), `${id} ${a} ${b}`);
    // Când trece prima, cealaltă e la cel puțin 3 m în urmă.
    if (x < Infinity) assert.ok(DRUMURI.find((d) => d.id === id).lungime - cursaDin(id, [a, b])[1].s.la(x).x > 3, `${id} ${a} ${b}`);
  }
});

test('derapajul: coada fuge doar la cine are tracțiune spate și îi patinează roțile', () => {
  const varf = (d, p, loc) => Math.max(...Array.from({ length: 200 }, (_, i) => Math.abs(coada(d, p, loc, i / 50))));
  const patina = { patineaza: true, v: 10 }, prinde = { patineaza: false, v: 10 };
  assert.equal(varf(piloti.sport, prinde, 'noroi'), 0);
  assert.equal(varf(piloti.otel, patina, 'noroi'), 0); // trage pe toate roțile
  assert.equal(varf(piloti.otel, patina, 'asfalt'), 0);
  // pe zăpadă, roata face diferența: cu cea de vară alunecă și 4×4, cu cea de iarnă merge drept
  assert.ok(varf(piloti.otel, patina, 'vara') > 0.1);
  const [asfalt, noroi, vara, iarna] = ['asfalt', 'noroi', 'vara', 'iarna'].map((loc) => varf(piloti.sport, patina, loc));
  assert.equal(iarna, 0);
  assert.ok(asfalt < vara && vara <= noroi, `${asfalt} ${vara} ${noroi}`);
  assert.ok(noroi <= 0.15);
  // dintr-o parte în alta, iar pe loc mai puțin decât în mers
  assert.ok(Array.from({ length: 200 }, (_, i) => coada(piloti.sport, patina, 'noroi', i / 50)).some((u) => u < -0.05));
  assert.ok(varf(piloti.sport, { patineaza: true, v: 0 }, 'noroi') < noroi / 2);
});

test('drumul cu focul apare doar cu pompierii, în locul dealului; numai ei câștigă acolo', () => {
  assert.deepEqual(drumuriPentru(['gt3', 'jeep']).map((d) => d.id), ['drept', 'noroi', 'deal']);
  assert.deepEqual(drumuriPentru(['gt3', 'pompieri']).map((d) => d.id), ['drept', 'noroi', 'foc']);
  for (const id of TOATE_NOUA.filter((i) => i !== 'pompieri')) {
    const r = rezultat({ ...FOC, masini: [id, 'pompieri'] }, undefined, dinGaraj);
    assert.ok(r.every((q) => q.s.durata < 12), id);
    assert.equal(castigatorul(FOC, r.map((q) => ({ id: q.id, durata: q.s.durata }))), 'pompieri', id);
  }
  assert.equal(castigatorul(DRUMURI[0], [{ id: 'gt3', durata: 9 }, { id: 'jeep', durata: 8 }]), 'jeep');
  assert.equal(castigatorul(DRUMURI[1], [{ id: 'gt3', durata: Infinity }]), undefined);
});

// ---- rundele 9–16 ----
const runda = (id) => RUNDE.find((q) => q.id === id), etapele = RUNDE.flatMap((r) => r.etape ?? []);

test('rundele vechi au rămas la locul lor, iar garajul e a opta', () => {
  assert.deepEqual(RUNDE.map((r) => r.id), ['start', 'maxim', 'frana', 'zapada', 'remorca', 'deal', 'avans', 'liber', 'noroi', 'nea', 'remorci', 'scurt-lung', 'avans-doi', 'ajutor', 'deal-nins', 'turneu']);
});

test('noroiul: trece doar mașina înaltă; celelalte două rămân în locuri diferite', () => {
  const t = rezultat(runda('noroi'));
  assert.equal(t[0].id, 'jeep');
  assert.ok(t.slice(1).every((q) => q.s.durata === Infinity));
  assert.ok(Math.abs(t[1].s.la(20).x - t[2].s.la(20).x) > 5);
});

test('pe zăpadă, aceeași viteză cere de trei ori și jumătate mai mult loc de oprit', () => {
  // Roțile prind 0,3 față de 1,05: 1,05 / 0,3 = 3,5.
  assert.ok(Math.abs(oprire(10, 'iarna') / oprire(10) - 3.5) < 1e-9);
  const { x, v } = franare(10, 60, 'iarna');
  assert.ok(Math.abs(x - oprire(10, 'iarna')) < 1e-9 && Math.abs(v) < 1e-9);
});

test('dealul cu remorci: cea cu toate roțile ajunge prima, cea galbenă alunecă înapoi', () => {
  const t = rezultat(runda('remorci'));
  assert.deepEqual(t.map((q) => q.id), ['monstru', 'g80', 'berlina']);
  assert.ok(t.every((q) => q.remorca === 4500 && q.cauciuc === 'asfalt'));
  assert.equal(t[2].s.durata, Infinity);
});

test('etapele: sosiri care se deosebesc cu ochiul și curse scurte', () => {
  assert.equal(etapele.length, 5);
  for (const r of etapele) {
    const [prima, doua] = rezultat(r);
    assert.ok(prima.s.durata < 10, `${r.cere} ${prima.s.durata}`);
    assert.ok(r.lungime - doua.s.la(prima.s.durata).x > 5, r.cere);
  }
});

test('drumul scurt și cel lung: aceleași mașini, câștigă pe rând', () => {
  const [scurt, lung] = runda('scurt-lung').etape;
  assert.deepEqual([...scurt.masini].sort(), [...lung.masini].sort());
  assert.equal(rezultat(scurt)[0].id, 'politie');
  assert.equal(rezultat(lung)[0].id, 'sport');
});

test('avansul pentru două mașini: fiecare cu steagul ei ajung toate odată', () => {
  const r = runda('avans-doi'), [a, b] = cuAvans(r).map((id) => avansPotrivit(r, id));
  assert.ok(a < b);
  const durate = rezultat(r, { jeep: a, pompieri: b }).map((q) => q.s.durata);
  assert.ok(Math.max(...durate) - Math.min(...durate) < 0.02);
  for (const k of [0, 1, 2]) {
    const s = steaguriDoua(a, b, k);
    assert.ok(s.includes(a) && s.includes(b) && s[2] < r.lungime - 5);
    assert.ok(s[0] > 5 && s[1] - s[0] > 5 && s[2] - s[1] > 5, `${s}`);
    // Orice altă pereche de steaguri se vede că nu e bună.
    for (const x of s) for (const y of s) if (x !== a || y !== b) {
      const d = rezultat(r, { jeep: x, pompieri: y }).map((q) => q.s.durata);
      assert.ok(Math.max(...d) - Math.min(...d) > 0.25, `${x} ${y}`);
    }
  }
});

test('goana: poliția o prinde repede, pompierii deloc', () => {
  assert.ok(prinde('politie') > 6 && prinde('politie') < 10, `${prinde('politie')}`);
  assert.equal(prinde('pompieri'), Infinity);
  assert.ok(Math.abs(GOANA * 3.6 - 80) < 1e-9);
});

test('dealul înzăpezit: urcă doar camioneta și doar cu roți de iarnă', () => {
  const r = runda('deal-nins');
  for (const roata of ['iarna', 'vara', 'neted']) for (const q of rezultat(r, roata)) assert.equal(q.s.durata < 14, q.id === 'otel' && roata === 'iarna', `${q.id} ${roata} ${q.s.durata}`);
});

test('turneul: în finală sunt chiar câștigătoarele, pe un drum unde ordinea se schimbă', () => {
  const [a, b, finala] = runda('turneu').etape;
  assert.deepEqual(finala.masini, [a, b].map((r) => rezultat(r)[0].id));
  assert.equal(new Set([...a.masini, ...b.masini]).size, 4);
  assert.equal(rezultat(finala)[0].id, 'bronco');
  assert.equal(cursaDin('drept', finala.masini)[0].id, 'g80'); // pe asfalt ar fi câștigat cealaltă
});

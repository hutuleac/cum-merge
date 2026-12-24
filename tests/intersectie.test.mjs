import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, BANDE, LUNGIME, CUTIE, DISTANTA, incepe, atinge, avanseaza, pas, gata, asezare, inCutie, asteapta, ZEBRA } from '../js/intersectie.js';

const DT = 1 / 30;
const ruleaza = (st, secunde) => { for (let t = 0; t < secunde; t += DT) avanseaza(st, DT); };
// numere „la întâmplare”, aceleași la fiecare rulare
const sir = (samanta) => () => (samanta = (samanta * 48271) % 2147483647) / 2147483647;

function verifica(st, unde) {
  for (const banda of Object.keys(BANDE)) {
    const pe = st.vehicule.filter((v) => v.banda === banda).sort((a, b) => b.s - a.s);
    for (let i = 1; i < pe.length; i++) {
      assert.ok(pe[i].s <= pe[i - 1].s - LUNGIME[pe[i - 1].fel] - DISTANTA + 0.5, `${unde}: se ating pe ${banda}`);
    }
  }
  const axe = new Set(st.vehicule.filter((v) => inCutie(v, st.retras)).map((v) => BANDE[v.banda].axa));
  assert.ok(axe.size < 2, `${unde}: amândouă direcțiile în intersecție`);
}

test('la început nu pornește nimeni și toată lumea se vede', () => {
  RUNDE.forEach((_, r) => {
    const st = incepe(r);
    ruleaza(st, 3);
    for (const v of st.vehicule) {
      const { x, y } = asezare(v);
      assert.ok(v.s <= 0.5, `runda ${r + 1}: a trecut pe roșu`);
      assert.ok(x > 0 && x < 1133 && y > 0 && y < 744, `runda ${r + 1}: ${v.fel} pe ${v.banda} nu se vede`);
    }
    verifica(st, `runda ${r + 1}`);
  });
});

test('verde pe o direcție: trec doar cei de pe ea', () => {
  const st = incepe(1);
  const peV = st.vehicule.filter((v) => BANDE[v.banda].axa === 'v').length;
  atinge(st, 'h');
  ruleaza(st, 15);
  assert.equal(st.vehicule.length, peV);
  assert.ok(st.vehicule.every((v) => v.s <= 0.5));
});

test('verdele nou vine abia după ce intersecția e goală', () => {
  const st = incepe(1);
  atinge(st, 'h');
  for (let t = 0; t < 10 && !st.vehicule.some(inCutie); t += DT) avanseaza(st, DT);
  atinge(st, 'v');
  avanseaza(st, DT);
  assert.equal(st.galben, 'h');
  for (let t = 0; t < 10 && st.verde !== 'v'; t += DT) { avanseaza(st, DT); verifica(st, 'schimbare'); }
  assert.equal(st.verde, 'v');
});

test('oricât s-ar atinge semafoarele, mașinile nu se ciocnesc', () => {
  RUNDE.forEach((_, r) => {
    for (let samanta = 1; samanta <= 20; samanta++) {
      const st = incepe(r), rnd = sir(samanta + r * 100);
      for (let i = 0; i < 900 && !gata(st); i++) {
        if (rnd() < 0.06) atinge(st, rnd() < 0.5 ? 'h' : 'v');
        avanseaza(st, DT);
        verifica(st, `runda ${r + 1}, proba ${samanta}`);
      }
      // din orice stare, „?” de câteva ori termină runda
      for (let i = 0; i < 40 && !gata(st); i++) { pas(st); ruleaza(st, 2); }
      assert.ok(gata(st), `runda ${r + 1}, proba ${samanta}: blocat`);
    }
  });
});

test('fiecare mașină cu sirenă întâlnește și una care trebuie să-i facă loc sau vine mai târziu', () => {
  const sirene = RUNDE.flatMap((r) => [...Object.values(r.coada).flat(), ...(r.vine ?? []).map((v) => v.fel)]).filter((f) => f !== 'auto');
  assert.ok(sirene.includes('pompieri') && sirene.includes('politie'));
  assert.ok(RUNDE.length === 12 && CUTIE === 192);
  assert.ok(RUNDE.every((_, r) => asteapta(incepe(r), 'h') && asteapta(incepe(r), 'v')), 'în fiecare rundă se alege între cele două direcții');
});

const CU_PIETONI = [8, 9, 10, 11];
const peZebra = (st) => st.pietoni.some((p) => p.s > 0 && p.s < ZEBRA);
const sireneLaRand = (st) => st.vehicule.some((v) => v.fel !== 'auto' && v.s <= 0.5);

test('pietoni: doar în rundele 9–12, iar toți se văd și ei, și mașinile', () => {
  RUNDE.forEach((_, r) => assert.equal(incepe(r).pietoni.length > 0, CU_PIETONI.includes(r), `runda ${r + 1}`));
  for (const r of CU_PIETONI) {
    const st = incepe(r);
    for (const v of st.vehicule) {
      const { x, y } = asezare(v, st.retras);
      assert.ok(x > 0 && x < 1133 && y > 0 && y < 744, `runda ${r + 1}: ${v.fel} pe ${v.banda} nu se vede`);
    }
  }
});

test('verde la pietoni: trec toți, iar mașinile stau', () => {
  const st = incepe(8);
  assert.ok(atinge(st, 'p'));
  ruleaza(st, 6);
  assert.ok(st.pietoni.every((p) => p.s >= ZEBRA));
  assert.ok(st.vehicule.every((v) => v.s <= 0.5));
});

test('cât e cineva pe zebră, nicio mașină nu pleacă', () => {
  const st = incepe(8);
  atinge(st, 'p');
  ruleaza(st, 0.5);
  atinge(st, 'h');
  for (let t = 0; t < 10 && st.verde !== 'h'; t += DT) { avanseaza(st, DT); assert.ok(!peZebra(st) || st.vehicule.every((v) => v.s <= 0.5)); }
  assert.equal(st.verde, 'h');
  assert.ok(!peZebra(st));
});

test('pietonii nu pornesc cât mai e o mașină în intersecție', () => {
  const st = incepe(8);
  atinge(st, 'h');
  for (let t = 0; t < 10 && !st.vehicule.some((v) => inCutie(v, st.retras)); t += DT) avanseaza(st, DT);
  atinge(st, 'p');
  for (let t = 0; t < 10 && st.verde !== 'p'; t += DT) {
    avanseaza(st, DT);
    if (peZebra(st)) assert.ok(!st.vehicule.some((v) => inCutie(v, st.retras)));
  }
  assert.equal(st.verde, 'p');
});

test('cât așteaptă o sirenă, oamenii rămân pe trotuar', () => {
  const st = incepe(10);
  assert.ok(sireneLaRand(st));
  assert.equal(atinge(st, 'p'), false);
  ruleaza(st, 5);
  assert.ok(st.pietoni.every((p) => p.s === 0));
});

test('pietoni: oricât s-ar atinge, nimeni nu dă peste nimeni și runda se termină', () => {
  for (const r of CU_PIETONI) {
    for (let samanta = 1; samanta <= 20; samanta++) {
      const st = incepe(r), rnd = sir(samanta + r * 100);
      const vazut = () => assert.ok(!peZebra(st) || !st.vehicule.some((v) => inCutie(v, st.retras)), `runda ${r + 1}, proba ${samanta}: mașină printre oameni`);
      for (let i = 0; i < 900 && !gata(st); i++) {
        if (rnd() < 0.06) atinge(st, ['h', 'v', 'p'][Math.floor(rnd() * 3)]);
        avanseaza(st, DT);
        verifica(st, `runda ${r + 1}, proba ${samanta}`);
        vazut();
      }
      for (let i = 0; i < 60 && !gata(st); i++) { pas(st); for (let t = 0; t < 2; t += DT) { avanseaza(st, DT); vazut(); } }
      assert.ok(gata(st), `runda ${r + 1}, proba ${samanta}: blocat`);
    }
  }
});

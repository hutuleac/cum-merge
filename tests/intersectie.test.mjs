import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, BANDE, LUNGIME, CUTIE, DISTANTA, incepe, atinge, avanseaza, pas, gata, asezare, inCutie, asteapta } from '../js/intersectie.js';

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
  const axe = new Set(st.vehicule.filter(inCutie).map((v) => BANDE[v.banda].axa));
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
  assert.ok(RUNDE.length === 8 && CUTIE === 192);
  assert.ok(RUNDE.every((_, r) => asteapta(incepe(r), 'h') && asteapta(incepe(r), 'v')), 'în fiecare rundă se alege între cele două direcții');
});

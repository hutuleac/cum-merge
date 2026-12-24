import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, LUNGIME, JUMATE, LAT, INALT, incepe, cere, comuta, avanseaza, pas, gata, asezare, inCutie, asteapta, axaLui, clipeste, peZebra, ZEBRA, cedeaza, inFata, sirenaLaRand, celMaiAproape } from '../js/intersectie.js';

const DT = 1 / 30;
const ruleaza = (st, secunde) => { for (let t = 0; t < secunde; t += DT) avanseaza(st, DT); };
// numere „la întâmplare”, aceleași la fiecare rulare
const sir = (samanta) => () => (samanta = (samanta * 48271) % 2147483647) / 2147483647;
const eSirena = (v) => v.fel !== 'auto';
const cate = (st, axa) => st.vehicule.filter((v) => axaLui(v) === axa).length;

// Dreptunghiul fiecărui vehicul, cu 1 px mai mic pe fiecare parte; două care se suprapun s-au lovit.
function colturi(st, v) {
  const { x, y, rot } = asezare(st, v), u = (rot * Math.PI) / 180, l = LUNGIME[v.fel] / 2 - 1, j = JUMATE[v.fel] - 1;
  return [[l, j], [l, -j], [-l, -j], [-l, j]].map(([a, b]) => [x + a * Math.cos(u) - b * Math.sin(u), y + a * Math.sin(u) + b * Math.cos(u)]);
}
function seLovesc(a, b) {
  for (const p of [a, b]) for (const k of [0, 1]) {
    const n = [p[k + 1][1] - p[k][1], p[k][0] - p[k + 1][0]], pe = (q) => q.map(([x, y]) => x * n[0] + y * n[1]);
    if (Math.max(...pe(a)) <= Math.min(...pe(b)) || Math.max(...pe(b)) <= Math.min(...pe(a))) return false;
  }
  return true;
}
function verifica(st, unde) {
  const c = st.vehicule.map((v) => colturi(st, v));
  for (let i = 0; i < c.length; i++) for (let j = 0; j < i; j++) assert.ok(!seLovesc(c[i], c[j]), `${unde}: ${st.vehicule[i].fel} (${st.vehicule[i].banda}) lovește ${st.vehicule[j].fel} (${st.vehicule[j].banda}) la ${st.timp.toFixed(1)}s`);
  const axe = new Set(st.vehicule.filter((v) => inCutie(st, v) && v.banda !== 'd').map(axaLui));
  assert.ok(axe.size < 2, `${unde}: amândouă direcțiile în intersecție`);
  assert.ok(!peZebra(st) || !st.vehicule.some((v) => inCutie(st, v)), `${unde}: mașină printre oameni`);
}

test('la început toată lumea se vede, iar pe roșu stau toți, și sirenele care n-au loc, în afară de cine face la dreapta', () => {
  RUNDE.forEach((_, r) => {
    const st = incepe(r);
    for (const v of st.vehicule) {
      const { x, y } = asezare(st, v);
      assert.ok(x > 0 && x < LAT && y > 0 && y < INALT, `runda ${r + 1}: ${v.fel} pe ${v.banda} nu se vede`);
    }
    const obisnuite = st.vehicule.filter((v) => v.banda !== 'd');
    for (let t = 0; t < 12; t += DT) { avanseaza(st, DT); verifica(st, `runda ${r + 1}`); }
    assert.ok(obisnuite.every((v) => v.s <= 0.5 && st.vehicule.includes(v)), `runda ${r + 1}: a trecut pe roșu`);
  });
});

test('verde pe o direcție: trec doar cei de pe ea', () => {
  const st = incepe(1), peV = cate(st, 'v');
  cere(st, 'h');
  ruleaza(st, 15);
  assert.equal(st.vehicule.length, peV);
  assert.ok(st.vehicule.every((v) => v.s <= 0.5));
});

test('verdele nou vine abia după ce intersecția e goală', () => {
  const st = incepe(1);
  cere(st, 'h');
  for (let t = 0; t < 10 && !st.vehicule.some((v) => inCutie(st, v)); t += DT) avanseaza(st, DT);
  cere(st, 'v');
  avanseaza(st, DT);
  assert.equal(st.galben, 'h');
  for (let t = 0; t < 10 && st.verde !== 'v'; t += DT) { avanseaza(st, DT); verifica(st, 'schimbare'); }
  assert.equal(st.verde, 'v');
});

test('atins pe verde, semaforul se face roșu: cine n-a ajuns la linie oprește, apoi pornește iar la verde', () => {
  const st = incepe(1); // trei mașini pe orizontală
  comuta(st, 'h');
  for (let t = 0; t < 10 && !st.vehicule.some((v) => inCutie(st, v)); t += DT) avanseaza(st, DT);
  ruleaza(st, 0.6);
  assert.ok(comuta(st, 'h'));
  assert.equal(st.verde, null);
  assert.equal(st.galben, 'h');
  ruleaza(st, 8);
  assert.ok(cate(st, 'h') > 0 && cate(st, 'h') < 3, `au rămas ${cate(st, 'h')}`);
  assert.ok(st.vehicule.every((v) => v.s <= 0.5 && v.v < 1), 'pe roșu stau toți');
  comuta(st, 'h');
  ruleaza(st, 10);
  assert.equal(cate(st, 'h'), 0);
});

test('nimeni nu frânează pe loc: viteza scade treptat și când vine roșul', () => {
  // Ultimul pas dinaintea opririi (sub 3 px) se face dintr-odată; o frână pe loc ar tăia până la 260.
  for (let k = 1; k < 60; k++) {
    const st = incepe(6);
    cere(st, 'h');
    let inainte = new Map();
    for (let i = 0; i < 150; i++) {
      if (i === k * 2) comuta(st, 'h');
      avanseaza(st, DT);
      for (const v of st.vehicule) assert.ok((inainte.get(v.id) ?? 0) - v.v < 60, `roșu după ${k * 2} cadre: de la ${inainte.get(v.id)} la ${v.v}`);
      inainte = new Map(st.vehicule.map((v) => [v.id, v.v]));
    }
  }
});

test('a doua atingere, dată imediat, nu stinge verdele; „?” nu oprește niciodată mașinile', () => {
  const st = incepe(1);
  comuta(st, 'h');
  avanseaza(st, DT);
  assert.equal(st.verde, 'h');
  assert.equal(comuta(st, 'h'), false);
  assert.equal(st.verde, 'h');
  ruleaza(st, 1);
  pas(st);
  assert.equal(st.verde, 'h');
});

test('sirena așteaptă până îi face copilul loc; mașinile atinse se trag la margine, iar ea trece pe roșu', () => {
  for (const r of [2, 3]) {
    const st = incepe(r), sirena = sirenaLaRand(st);
    ruleaza(st, 8);
    assert.ok(st.vehicule.includes(sirena) && sirena.s < -100, `runda ${r + 1}: a trecut singură`);
    while (inFata(st, sirena).length) assert.ok(cedeaza(st, inFata(st, sirena).at(-1)));
    for (let t = 0; t < 8; t += DT) { avanseaza(st, DT); verifica(st, `runda ${r + 1}`); assert.equal(st.verde, null); }
    assert.ok(!st.vehicule.includes(sirena), `runda ${r + 1}: a rămas la semafor`);
    assert.ok(st.vehicule.every((v) => v.s <= 0.5 && v.lat === 0), `runda ${r + 1}: celelalte așteaptă, înapoi pe banda lor`);
  }
  // Sirena atinsă trage la margine câte o mașină; o mașină fără sirenă în spate nu se trage.
  const st = incepe(2), sirena = sirenaLaRand(st);
  assert.ok(cedeaza(st, sirena) && cedeaza(st, sirena));
  assert.equal(cedeaza(st, sirena), false);
  assert.equal(cedeaza(st, st.vehicule.find((v) => v.banda === 'n')), false);
});

test('cât are verde cealaltă direcție, sirena stă; copilul o oprește și sirena trece', () => {
  const st = incepe(5); // pompierii vin de sus
  cere(st, 'h');
  ruleaza(st, 20);
  assert.ok(sirenaLaRand(st), 'așteaptă, deși nu mai vine nimeni');
  comuta(st, 'h');
  for (let t = 0; t < 8; t += DT) { avanseaza(st, DT); verifica(st, 'runda 6'); }
  assert.ok(!st.vehicule.some(eSirena));
  assert.equal(st.verde, null);
});

test('și verdele îi face loc sirenei: pleacă mașinile din față, apoi ea', () => {
  const st = incepe(2), sirena = sirenaLaRand(st);
  cedeaza(st, inFata(st, sirena).at(-1)); // doar cea din față e trasă, apoi verde
  ruleaza(st, 1);
  cere(st, 'h');
  for (let t = 0; t < 15; t += DT) { avanseaza(st, DT); verifica(st, 'verde'); }
  assert.equal(cate(st, 'h'), 0);
});

test('la dreapta, pe săgeata care clipește: trec singure, dar după mașinile care au verde', () => {
  const singure = incepe(12);
  assert.ok(clipeste(singure));
  ruleaza(singure, 12);
  assert.equal(cate(singure, 'd'), 0);
  assert.equal(singure.vehicule.length, 3);
  const st = incepe(13);
  cere(st, 'h');
  for (let t = 0; t < 20 && cate(st, 'd') === 2; t += DT) { avanseaza(st, DT); verifica(st, 'dreapta'); if (st.vehicule.some((v) => v.banda === 'd' && v.s > 0.5)) assert.equal(st.vehicule.filter((v) => v.banda === 'e' && v.s <= 0.5).length, 0); }
  assert.ok(cate(st, 'd') < 2);
});

test('la dreapta: oamenii de pe zebră trec întâi', () => {
  const st = incepe(14);
  assert.ok(comuta(st, 'p'));
  let vazut = false;
  for (let t = 0; t < 20 && cate(st, 'd'); t += DT) { avanseaza(st, DT); verifica(st, 'oameni'); vazut ||= peZebra(st); }
  assert.ok(vazut);
  assert.equal(cate(st, 'd'), 0);
});

test('oricât s-ar atinge semafoarele, nimeni nu lovește pe nimeni și runda se termină', () => {
  RUNDE.forEach((_, r) => {
    for (let samanta = 1; samanta <= 200; samanta++) {
      const st = incepe(r), rnd = sir(samanta + r * 100), unde = `runda ${r + 1}, proba ${samanta}`;
      for (let i = 0; i < 900 && !gata(st); i++) {
        if (rnd() < 0.04 && st.vehicule.length) cedeaza(st, st.vehicule[Math.floor(rnd() * st.vehicule.length)]);
        if (rnd() < 0.05) (rnd() < 0.7 ? comuta : cere)(st, ['h', 'v', 'p'][Math.floor(rnd() * 3)]);
        avanseaza(st, DT);
        verifica(st, unde);
      }
      // din orice stare, „?” de câteva ori termină runda
      for (let i = 0; i < 60 && !gata(st); i++) { pas(st); for (let t = 0; t < 2; t += DT) { avanseaza(st, DT); verifica(st, unde); } }
      assert.ok(gata(st), `${unde}: blocat`);
    }
  });
});

test('rundele: sirene, pietoni și dreapta apar pe rând, iar copilul are mereu de ales', () => {
  const are = (f) => RUNDE.flatMap((r, i) => (f(r) ? [i + 1] : []));
  assert.deepEqual(are((r) => r.pietoni), [9, 10, 11, 12, 15, 16]);
  assert.deepEqual(are((r) => r.coada.d), [13, 14, 15, 16]);
  assert.ok(RUNDE.every((_, r) => asteapta(incepe(r), 'h') && asteapta(incepe(r), 'v')));
  // Zebra de jos ar trece peste banda de dreapta.
  assert.ok(RUNDE.every((r) => !r.coada.d || !(r.pietoni ?? []).some(([, z]) => z === 's')));
});

test('verde la pietoni: trec toți, iar mașinile stau', () => {
  const st = incepe(8);
  assert.ok(cere(st, 'p'));
  ruleaza(st, 6);
  assert.ok(st.pietoni.every((p) => p.s >= ZEBRA));
  assert.ok(st.vehicule.every((v) => v.s <= 0.5));
});

test('cât așteaptă o sirenă, oamenii rămân pe trotuar', () => {
  const st = incepe(10);
  assert.equal(cere(st, 'p'), false);
  while (cedeaza(st, sirenaLaRand(st)));
  ruleaza(st, 10);
  assert.ok(!sirenaLaRand(st) && st.pietoni.every((p) => p.s === 0));
  assert.ok(cere(st, 'p'));
});

test('atingerea dublă nu anulează roșul; cealaltă direcție se poate cere imediat', () => {
  const st = incepe(1);
  comuta(st, 'h');
  ruleaza(st, 1);
  assert.ok(comuta(st, 'h'));
  avanseaza(st, DT);
  assert.equal(comuta(st, 'h'), false);
  ruleaza(st, 3);
  assert.equal(st.verde, null);
  comuta(st, 'h');
  ruleaza(st, 1);
  comuta(st, 'h');
  avanseaza(st, DT);
  assert.ok(comuta(st, 'v'));
});

test('degetul prinde mașina cea mai apropiată, și când atinge puțin pe lângă ea', () => {
  RUNDE.forEach((_, r) => {
    const st = incepe(r);
    for (const v of st.vehicule) {
      const { x, y, rot } = asezare(st, v), u = (rot * Math.PI) / 180, l = LUNGIME[v.fel] / 2 - 4;
      for (const [a, b] of [[0, 0], [l, 0], [-l, 0], [0, 50], [0, -50]]) assert.equal(celMaiAproape(st, x + a * Math.cos(u) - b * Math.sin(u), y + a * Math.sin(u) + b * Math.cos(u)), v, `runda ${r + 1}, ${v.fel} pe ${v.banda}: ${a}, ${b}`);
    }
  });
});

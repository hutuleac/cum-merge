import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOC, ETAJE, LIFT, PLACA, STALPI, PASI_ETAJ, TRONSOANE, GREUTATI, TINTE, CONTRA, GOLURI, LUNGIMI, MODELE, contraLa, pornire, nivel, inPut, urmareEtaj, ajunge, aplecare, SCARA, TREAPTA, LIPSA, SOARE, INTORS, JOACA, RANDURI, CHEMARI, butoane, curent, vedeSoarele, spre, banda, mersPeScara, placaCuGol, PERECHI, NORI, CHEAMA, INCAPE, GREU, MUTARI, COPACI, COROANA, UMBRA, PANA, ZILE, urmareLumina, peDrum, greutatea, pasLift, umbraLa, eUmbra } from '../js/bloc.js';

test('placa lasă liber puțul liftului și acoperă tot restul', () => {
  const inPlaca = (x, z) => PLACA.some(([a, b, l, w]) => Math.abs(x - a) < l / 2 && Math.abs(z - b) < w / 2);
  for (let x = -3.15; x < 3.2; x += 0.1) for (let z = -2.15; z < 2.2; z += 0.1) if (Math.abs(x - LIFT.x0) > 0.01 && Math.abs(z - LIFT.z0) > 0.01) assert.equal(inPlaca(x, z), !inPut(x, z), `${x} ${z}`);
  for (const [x, z] of STALPI) assert.ok(!inPut(x, z) && Math.abs(x) < BLOC.l / 2 && Math.abs(z) < BLOC.a / 2);
});

test('un etaj are o singură ordine; betonul fără cofraj curge', () => {
  PASI_ETAJ.forEach((id, n) => assert.equal(urmareEtaj(id, n), 'bun'));
  assert.equal(urmareEtaj('beton', 0), 'curge');
  assert.equal(urmareEtaj('beton', 1), 'curge');
  assert.equal(urmareEtaj('cofraj', 0), 'nuincape');
});

test('macaraua mică ajunge până la etajul 3, iar cea mare până la ultimul', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => ajunge(TRONSOANE.mica, n)), [true, true, true, false, false]);
  for (let n = 0; n <= ETAJE; n++) assert.ok(ajunge(TRONSOANE.mare, n));
  assert.equal(nivel(2) - nivel(1), 1.5);
});

test('fiecare contragreutate o îndreaptă, iar trei o țin dreaptă', () => {
  assert.deepEqual([0, 1, 2, 3].map(aplecare), [9, 6, 3, 0]);
  assert.equal(aplecare(GREUTATI.cate), 0);
});

test('liftul: doar greutatea potrivită îl ține; cealaltă merge mereu invers', () => {
  assert.deepEqual(CONTRA.map((m) => Math.sign(pornire(m))), [-1, 0, 1]);
  assert.ok(Math.abs(pornire(3) - 1.96) < 1e-9); // 9,8 · (3 − 2) / 5
  for (const n of [0, 2, 5]) assert.ok(Math.abs(contraLa(nivel(n)) - nivel(ETAJE - n)) < 1e-9);
});

test('bucățile de țeavă încap sub placă și se deosebesc cu ochiul', () => {
  assert.equal(GOLURI.length, LUNGIMI.length);
  LUNGIMI.forEach((l, i) => { assert.ok(l < BLOC.h - BLOC.placa); if (i) assert.ok(l - LUNGIMI[i - 1] >= 0.4 - 1e-9); });
});

test('fațada: ce se vede la început arată modelul întreg și începutul repetării', () => {
  for (const { model, gata } of MODELE) {
    assert.equal(model.length, ETAJE + 1);
    const p = [1, 2, 3].find((k) => [...model].every((c, i) => c === model[i % k]));
    assert.ok(gata > p && gata < model.length, model);
  }
});

test('etajele cerute sunt din două în două', () => TINTE.forEach((n, i) => assert.ok(n >= 1 && n <= ETAJE && (!i || n - TINTE[i - 1] === 2))));

test('scara: opt trepte egale urcă exact un etaj, iar rampa următoare începe unde s-a oprit cea dinainte', () => {
  assert.equal(TREAPTA.h, 0.1875); // 1,5 m / 8
  for (let n = 0; n < ETAJE; n++) {
    const p = mersPeScara(n);
    assert.ok(Math.abs(p.at(-1)[1] - nivel(n + 1)) < 1e-9);
    assert.equal(Math.sign(p.at(-1)[0] - p[0][0]), spre(n));
    if (n) assert.ok(Math.abs(p[0][0] - mersPeScara(n - 1).at(-1)[0]) < 1e-9, `rampa ${n}`);
  }
});

test('placa are gol exact deasupra scării și a liftului; peste ultimul etaj, doar al liftului', () => {
  for (const n of [0, 1, 5]) for (let x = -3.17; x < 3.2; x += 0.1) for (let z = -2.17; z < 2.2; z += 0.1) {
    const scara = n < ETAJE && x > SCARA.x0 && x < SCARA.x1 && Math.abs(z - banda(n)) < SCARA.lat / 2;
    assert.equal(placaCuGol(n).some(([a, b, l, w]) => Math.abs(x - a) < l / 2 && Math.abs(z - b) < w / 2), !scara && !inPut(x, z), `${n} ${x} ${z}`);
  }
});

test('scările nu trec prin stâlpi, prin bec sau una prin alta', () => {
  const m = SCARA.lat / 2;
  for (const z of SCARA.benzi) {
    for (const [a, b] of STALPI) assert.ok(a + 0.13 < SCARA.x0 || a - 0.13 > SCARA.x1 || Math.abs(b - z) > m + 0.13, `${a} ${b}`);
    assert.ok(-0.6 - 0.14 > SCARA.x1); // becul
  }
  assert.ok(SCARA.benzi[1] - SCARA.benzi[0] >= SCARA.lat);
});

test('treptele de ales se deosebesc cu ochiul, iar cea bună e printre ele', () => {
  for (const { treapta, pe } of LIPSA) { assert.ok(pe.includes(treapta) && pe.length === 3); pe.forEach((h, i) => { if (i) assert.equal(h - pe[i - 1], 2); }); }
});

test('panoul: drept spre soare dă tot curentul, pieziș mai puțin; fiecare oră cere altă poziție', () => {
  assert.equal(curent(30, 30), 1);
  assert.ok(Math.abs(curent(-52, 8) - 0.5) < 1e-9); // cos 60°
  assert.equal(curent(-52, 52), 0); // la peste 90°, lumina cade pe spate
  SOARE.forEach((s, i) => { assert.ok(Math.abs(s) <= INTORS && vedeSoarele(s, s)); SOARE.forEach((t, j) => { if (i !== j) assert.ok(!vedeSoarele(s, t)); }); });
});

test('curtea: jocurile au picioare diferite, iar rândul de pomi se vede repetat înainte de golurile lui', () => {
  assert.equal(new Set(Object.values(JOACA)).size, 3);
  for (const r of RANDURI) { const p = [1, 2, 3].find((k) => [...r].every((c, i) => c === r[i % k])); assert.ok(p <= 3 && r.length - 2 > p, r); }
});

test('locatarii: fiecare urcă de unde a ajuns, iar butoanele au etajul bun, nu pe cel de acum', () => {
  for (const c of CHEMARI) {
    assert.deepEqual(c.map(({ de }) => de), [0, 0, c[0].la, c[1].la]);
    assert.notEqual(c[0].la, c[1].la);
    for (const x of c) {
      assert.notEqual(x.de, x.la);
      for (const zar of [0, 0.4, 0.9]) { const b = butoane(x, () => zar); assert.equal(new Set(b).size, 3); assert.ok(b.includes(x.la) && !b.includes(x.de) && b.every((n, i) => n >= 0 && n <= ETAJE && (!i || n > b[i - 1]))); }
    }
  }
  // Răspunsul nu stă mereu pe același buton.
  assert.ok(new Set([0, 0.4, 0.9].map((z) => butoane({ de: 0, la: 3 }, () => z).indexOf(3))).size > 1);
});

test('norii: ziua strânge două celule, exact cât le trebuie celor de acasă', () => {
  assert.deepEqual(PERECHI.flat(), Array.from({ length: ETAJE + 1 }, (_, i) => i));
  for (const { ore, nor, acasa } of NORI) { assert.ok(nor >= 0 && nor < ore.length); assert.equal(ore.length - 1, acasa.length); assert.ok(acasa.length < PERECHI.length); }
  assert.equal(urmareLumina([0], [0, 2], 2), 'mai');
  assert.equal(urmareLumina([0, 1], [0, 2], 2), 'gol');
  assert.equal(urmareLumina([2, 0], [0, 2], 2), 'bun');
});

test('liftul: din cei doi care cheamă, exact unul e în drum', () => {
  assert.ok(peDrum({ de: 0, la: 5 }, { n: 3, spre: 1 }));
  assert.ok(!peDrum({ de: 0, la: 5 }, { n: 3, spre: -1 })); // vrea în jos
  assert.ok(!peDrum({ de: 2, la: 5 }, { n: 1, spre: 1 })); // a rămas în urmă
  for (const c of [...CHEAMA.flat(), ...ZILE.map((z) => z.lift)]) {
    assert.equal(c.cheama.filter((x) => peDrum(c, x)).length, 1);
    assert.ok(Math.abs(c.cheama[0].n - c.cheama[1].n) >= 2); // două etaje între ele, ca degetul să le nimerească
    assert.ok(c.cheama.every((x) => x.n > 0 && x.n < ETAJE));
  }
  // Cel bun nu e mereu mai sus.
  for (const t of CHEAMA) assert.equal(new Set(t.map((c) => c.cheama.findIndex((x) => peDrum(c, x)))).size, 2);
});

test('mutarea: tot ce e de dus cere exact două drumuri pline, iar „?” ajunge la capăt de oriunde', () => {
  for (const m of MUTARI) {
    assert.equal(greutatea(m), 2 * INCAPE);
    assert.ok(m.every((f) => GREU[f] <= INCAPE));
    // Din orice încărcătură de început, și din una prea grea.
    for (let masca = 0; masca < 2 ** m.length; masca++) {
      let inauntru = m.filter((_, i) => masca & (2 ** i)), afara = m.filter((_, i) => !(masca & (2 ** i))), pasi = 0;
      while (inauntru.length + afara.length) {
        assert.ok(++pasi < 40, m.join());
        const { scoate, pune } = pasLift(inauntru, afara), muta = (din, f) => din.filter((_, i) => i !== din.indexOf(f));
        if (scoate) { inauntru = muta(inauntru, scoate); afara = [...afara, scoate]; } else if (pune) { afara = muta(afara, pune); inauntru = [...inauntru, pune]; } else { assert.ok(inauntru.length && greutatea(inauntru) <= INCAPE); inauntru = []; }
      }
    }
  }
});

test('umbra: cade în stânga și în spatele copacului, unde o trimite lumina', () => {
  assert.ok(UMBRA.x < 0 && UMBRA.z < 0);
  for (const c of COPACI) {
    assert.ok(eUmbra(umbraLa(c, COROANA.h), [c]));
    assert.ok(!eUmbra(c, [c])); // sub copac, la prânz trecut, e soare
  }
  assert.ok(!eUmbra(umbraLa(COPACI[1], COROANA.h), [COPACI[0]]));
});

test('pana de curent: doi așteaptă, iar podoaba nu', () => {
  assert.equal(Object.values(PANA).filter((p) => p.asteapta).length, 2);
  assert.equal(Object.keys(PANA).length, 3);
});

test('o zi în bloc: câte ore de soare, atâtea perechi de etaje de luminat', () => {
  for (const { ore, acasa } of ZILE) { assert.equal(ore.length, acasa.length); assert.ok(ore.every((o) => SOARE.includes(o))); assert.notEqual(ore[0], ore[1]); }
});

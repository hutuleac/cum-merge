import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, oprire, porneste, mers, zbor, pesteDeal, saritura, DEAL, MAL, BUZA, AX, RAZA, TRAGE, TOLERANTA, TRAMBULINE } from '../js/rampe.js';
import { peDrum } from '../js/roata.js';

const aproape = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('garajul încape pe ecran, iar cele trei opriri se deosebesc clar', () => {
  assert.equal(RUNDE.length, 16);
  for (const r of RUNDE.filter((q) => !q.fel)) {
    const x = r.piese.map(oprire);
    assert.ok(x[r.buna] + 142 <= 1133 && x[r.buna] - 142 > 170, `garaj la ${x[r.buna]}`); // nu peste rampă
    const s = [...x].sort((a, b) => a - b);
    // Ușa garajului e la 98 px de mijloc: la altă oprire, mașina rămâne vizibil afară.
    assert.ok(s[1] - s[0] >= 120 && s[2] - s[1] >= 120, s.join());
    for (const q of x) assert.ok(q > 320 && q < 1100, `oprire la ${q}`);
  }
});

test('răspunsul bun nu e mereu aceeași rampă', () => {
  assert.equal(new Set(RUNDE.slice(0, 8).map((r) => r.buna)).size, 3);
});

test('aceeași rampă: pe gheață mai departe decât pe asfalt, pe nisip cel mai aproape', () => {
  const [nisip, normal, gheata] = ['nisip', 'normal', 'gheata'].map((drum) => oprire({ h: 100, drum }));
  assert.ok(nisip < normal && normal < gheata);
  assert.ok(Math.abs(normal - (300 + 100 / 0.22 - 200)) < 1e-9);
});

test('rampă și drum deodată: nici cea mai înaltă rampă, nici mereu gheața', () => {
  const [a, b] = RUNDE.filter((r) => r.amandoua);
  // De mână: oprirea e la 100 + h/μ, deci 100/0,12 = 833 pe gheață și 180/0,3 = 600 pe nisip.
  aproape(oprire(a.piese[1]), 933.33, 0.01);
  aproape(oprire(a.piese[0]), 700, 0.01);
  for (const r of [a, b]) assert.ok(r.piese[r.buna].h < Math.max(...r.piese.map((p) => p.h)));
  assert.notEqual(a.piese[a.buna].drum, b.piese[b.buna].drum);
});

test('rampa trasă: înălțimea de la „?” ajunge la steag, iar degetul are loc de greșit', () => {
  for (const r of RUNDE.filter((q) => q.fel === 'ridica')) {
    aproape(oprire({ h: r.bun, drum: r.drum }), r.tinta, 5);
    for (const d of [-11, 11]) assert.ok(Math.abs(oprire({ h: r.bun + d, drum: r.drum }) - r.tinta) <= TOLERANTA);
    const sus = oprire({ h: TRAGE.ridica[1], drum: r.drum });
    assert.ok(sus - r.tinta > TOLERANTA + 40 && sus < 1100, `trasă până sus, trece de steag: ${sus}`);
  }
  // Pe nisip, 0,3 × 200 = 60 abia învinge frecarea.
  assert.ok(!porneste(60, 'nisip') && porneste(80, 'nisip'));
});

test('mersul cu frecare: energia se duce pe drum, ca la socoteala de mână', () => {
  // Pantă de 0,5 lungă de 200, apoi drept: 100 = 0,2 × X, deci se oprește la 500.
  aproape(mers({ y: (x) => Math.max(0, 100 - x / 2), x: 0, mu: 0.2 }).x, 500, 2);
  // Vale în V, cu pante de 0,5 și fundul la 200: urcă dincolo până unde 100 − 0,1x = (x − 200) / 2, adică x = 333,3.
  aproape(mers({ y: (x) => Math.abs(x - 200) / 2, x: 0, mu: 0.1 }).varf, 333.3, 2);
  // Fără frecare, de la 50 ajunge jos cu √(2 · 900 · 50) = 300.
  aproape(mers({ y: (x) => Math.max(0, 50 - x / 2), x: 0, mu: 0, pana: 150 }).v, 300, 2);
});

test('aruncarea oblică', () => {
  // La 45°, de pe drum: v²/g = 300² / 900 = 100.
  aproape(zbor({ v: 300, unghi: Math.PI / 4, sus: 0 }).dx, 100, 1e-6);
  // Drept înainte, de la 112,5: cade în 0,5 s, deci 200 × 0,5 = 100.
  const z = zbor({ v: 200, unghi: 0, sus: 112.5 });
  aproape(z.timp, 0.5, 1e-9); aproape(z.dx, 100, 1e-9); aproape(z.la(0.5).y, 0, 1e-9);
});

test('peste deal trece doar cine pornește de mai sus decât el', () => {
  const r = RUNDE.find((q) => q.fel === 'deal');
  r.piese.forEach((h, i) => { assert.equal(pesteDeal(h).trece, i === r.buna, `${h}`); assert.equal(h > DEAL.h, i === r.buna); });
  assert.ok(!pesteDeal(DEAL.h).trece); // la fel de sus: frecarea o oprește înainte
  // Cele care se întorc urcă vizibil diferit, dar niciuna până în vârf.
  const [a, b] = r.piese.map((h) => pesteDeal(h).m.varf);
  assert.ok(b - a > 40 && b < DEAL.x);
});

test('peste pârâu: trambulina plată o udă, cea abruptă o întoarce, cealaltă o trece', () => {
  const r = RUNDE.find((q) => q.fel === 'sari'), [plata, buna, abrupta] = r.piese.map((f) => saritura(r.h, f));
  assert.ok(plata.sare && !plata.trece && buna.trece && !abrupta.sare);
  // Cea abruptă o întoarce înainte ca roata din față să treacă de buză.
  const t = TRAMBULINE.abrupta;
  assert.ok(abrupta.m.varf + AX * Math.cos(Math.atan(t.sus / (BUZA - t.de))) <= BUZA, `${abrupta.m.varf}`);
  assert.ok(buna.jos.x - AX > MAL + 10);
  // Mașina încape în pârâu: are 88 de la mijloc la fiecare capăt.
  assert.ok(MAL - BUZA >= 176);
});

test('săritură și oprire la steag', () => {
  const r = RUNDE.find((q) => q.fel === 'sari-steag'), s = saritura(r.bun, 'buna');
  assert.ok(s.trece); aproape(s.oprire, r.tinta, 6);
  for (const d of [-10, 10]) { const q = saritura(r.bun + d, 'buna'); assert.ok(q.trece && Math.abs(q.oprire - r.tinta) <= TOLERANTA, `${d}`); }
  const [jos, sus] = TRAGE['sari-steag'];
  assert.ok(saritura(sus, 'buna').oprire - r.tinta > TOLERANTA + 40);
  // Oricât de jos e trasă, nu rămâne agățată pe buză: ajunge în apă sau dincolo.
  for (let h = jos; h <= sus; h += 5) assert.ok(saritura(h, 'buna').sare, `${h}`);
  assert.ok(!saritura(150, 'buna').trece);
});

test('la desprindere și în aer, mașina nu sare din loc și nu intră în drum', () => {
  for (const h of [100, 175, 210]) {
    const s = saritura(h, 'buna'), jos = peDrum(s.sol, s.m.x, AX, RAZA), a = s.zbor.la(0);
    aproape(a.y, jos.y - RAZA, 1); aproape(a.unghi, jos.unghi, 0.01);
    for (let t = 0; t <= s.zbor.timp; t += 0.01) {
      const p = s.zbor.la(t);
      for (const k of [-1, 1]) { const x = p.x + k * AX * Math.cos(p.unghi); if (x > MAL || x < BUZA) assert.ok(p.y + k * AX * Math.sin(p.unghi) > -1, `${h}: ${t}`); }
    }
  }
});

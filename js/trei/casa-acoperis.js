// Etapa 7: acoperișul. Forma care nu se strâmbă, folia, apoi țiglele de jos în sus; ploaia arată de ce.
import { T, S, grup, cutie, cilindru, topeste, prinde, mutaPiese, creeazaBucati } from './santier.js';
import { ferma, locFerma, frontoane, folieSus, sipci, randTigle, panta, coama, paletul, pePanta } from './casa-straturi.js';
import { ursul } from './casa-urs.js';
import { ACOPERIS, CASA, STREASINA, ETAJ, inaltAcoperis, ordineTigle, tinePloaia } from '../santier.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), UNGHI = 0.62;
// Locuri pe pământ, în fața camerei, care privește din colț: `k` la stânga sau la dreapta.
const peJos = (k, d = 6.9) => [d * Math.sin(UNGHI) + k * Math.cos(UNGHI), 0, d * Math.cos(UNGHI) - k * Math.sin(UNGHI)];
// Un pătrat din patru scânduri prinse în colțuri; `culca(u)` îl strâmbă, ca un gard fără proptea.
function patrat() {
  const l = 4.2, h = 1.9, bara = (m, loc) => cutie(0.11, m, 0.17, S.scandura, loc), st = [-1, 1].map((k) => { const o = grup(bara(h, [0, h / 2, 0])); o.position.set(0, 0.08, (k * l) / 2); return o; }), sus = cutie(0.11, 0.17, l + 0.17, S.scandura, [0, h, 0]);
  return Object.assign(grup(st, sus, cutie(0.11, 0.17, l + 0.17, S.scandura2, [0, 0.08, 0])), { culca(u) { st.forEach((o) => { o.rotation.x = u; }); sus.position.set(0, 0.08 + h * Math.cos(u), h * Math.sin(u)); } });
}
const FORME = { patrat, triunghi: () => Object.assign(grup(ferma()), { culca() {} }) };

export function acoperisul(A) {
  const { L, scena, bucati, voce } = A, ploaie = creeazaBucati(scena, 90, false);
  let piese = [], tinte = [], pePus = null;
  const muta = mutaPiese(L, { piese: () => piese.filter((p) => !p.pus), tinte: () => tinte.filter((t) => !t.plin), pus: (p, t) => pePus(p, t), atinsLoc: (t) => { if (A.stare === 'tigle') pePus(piese[0], t); }, sus: 0.6, tavan: 9, perete: 4.2, rezerva: 110, aproape: 180 });
  const seteaza = (p, t, f) => { piese = p; tinte = t; pePus = f; };
  const vino = (o, [x, y, z], i = 0, k = 1) => { o.acasa = { x, y, z }; o.position.set(x, y, z); scena.add(o); gsap.fromTo(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: k, y: k, z: k, duration: 0.45, delay: i * 0.1, ease: 'back.out(1.6)' }); return o; };
  const cade = (o, cand, sus = 1.6, suna = sunet.lemn) => { const y = o.position.y; o.visible = false; scena.add(o); gsap.delayedCall(cand, () => { o.visible = true; gsap.fromTo(o.position, { y: y + sus }, { y, duration: 0.35, ease: 'power2.in', onComplete: suna }); }); return o; };
  A.priveste([17, 13.6, 24.4], [1, 3.75, 1.4]);

  // ---- a. forma ----
  {
    const loc = locFerma(0), c = cutie(0.3, 1.7, 4.6, S.loc), t = grup(c);
    c.castShadow = false;
    t.position.set(loc.x, STREASINA + 0.85, 0);
    scena.add(t);
    const lista = amesteca(Object.keys(FORME)).map((fel, i) => { const o = FORME[fel](); o.add(prinde(0.8, 2.4, 5.2, [0, 1, 0])); o.rotation.y = UNGHI - Math.PI / 2; return Object.assign(vino(o, peJos(i ? 2.3 : -2.3), i, 0.62), { fel }); });
    seteaza(lista, [t], (p) => {
      A.sta();
      t.visible = false;
      const fata = p.rotation.y;
      gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 0.5 });
      gsap.to(p.rotation, { y: 0, duration: 0.6 });
      gsap.timeline().to(p.position, { x: loc.x, y: STREASINA + 1.2, z: 0, duration: 0.7, ease: 'power2.inOut' }).to(p.position, { y: STREASINA, duration: 0.3, ease: 'power2.in', onComplete: sunet.lemn });
      gsap.delayedCall(1.3, () => {
        // Vântul, de la dreapta la stânga.
        sunet.fas();
        for (let i = 0; i < 26; i++) gsap.delayedCall(i * 0.04, () => { const y = STREASINA + Math.random() * 2; ploaie.arunca(S.frunza, V(loc.x + 0.4, y, 6), V(loc.x + 0.4, y - 0.6, -7), { arc: 0.3, durata: 0.8, marime: 0.7 }); });
        const u = { a: 0 };
        if (p.fel === 'patrat') {
          gsap.timeline({ onUpdate: () => p.culca(u.a) }).to(u, { a: -0.2, duration: 0.3 }).to(u, { a: -0.08, duration: 0.2 }).to(u, { a: -1.47, duration: 0.7, ease: 'bounce.out', onStart: sunet.scartie });
          gsap.delayedCall(0.9, () => { sunet.poc(); sunet.hihi(); });
          gsap.delayedCall(2.5, () => { sunet.boing(); gsap.to(u, { a: 0, duration: 0.4, onUpdate: () => p.culca(u.a) }); gsap.to(p.scale, { x: 0.62, y: 0.62, z: 0.62, duration: 0.5 }); gsap.to(p.rotation, { y: fata, duration: 0.5 }); muta.inapoi(p); t.visible = true; A.cere('forma', 'casa-patrat', false); });
          return;
        }
        gsap.to(p.rotation, { x: -0.03, duration: 0.12, repeat: 5, yoyo: true, onComplete: () => { p.rotation.x = 0; } });
        gsap.delayedCall(1.1, () => {
          p.pus = true;
          A.bine();
          voce.spune('casa-triunghi', false);
          lista.forEach((o) => { if (o !== p) A.sterge(o); });
          for (let i = 1; i < ACOPERIS.grinzi; i++) { const o = ferma(); o.position.copy(locFerma(i)); cade(o, 0.3 + i * 0.28); }
          const f = frontoane();
          f.position.y = 0;
          cade(f, 2.6, 2.5, sunet.buf);
          gsap.delayedCall(3.4, folia);
        });
      });
    });
    A.cere('forma', 'casa-rama');
  }

  // ---- b. folia ----
  const intinsa = folieSus();
  function folia() {
    A.priveste([14, 15.2, 24.8], [0.9, 3.9, 1.3], 1.4);
    const sul = grup(cilindru(0.34, 3.2, S.folie, [0, 0.34, 0], 'x', 0.34, 24), cilindru(0.1, 3.3, S.scandura, [0, 0.34, 0], 'x', 0.1, 12), prinde(3.4, 1.4, 1.4, [0, 0.4, 0])), mijloc = pePanta(0, 1.8, 0.2), c = cutie(CASA.l, 0.06, 3.2, S.loc), t = grup(c);
    c.castShadow = false;
    c.rotation.x = Math.atan(ACOPERIS.panta);
    t.position.copy(mijloc);
    scena.add(t);
    vino(sul, peJos(0));
    seteaza([sul], [t], () => {
      A.sta();
      sul.pus = true;
      t.visible = false;
      const jos = pePanta(0, 0, 0.1), u = { k: 0 };
      gsap.to(sul.scale, { x: 2.3, duration: 0.6 });
      gsap.to(sul.position, { x: 0, y: jos.y, z: jos.z, duration: 0.7, ease: 'power2.inOut' });
      gsap.delayedCall(0.8, () => {
        intinsa.intinde(0);
        scena.add(intinsa);
        sunet.fas();
        gsap.to(u, { k: 1, duration: 1.5, ease: 'power1.inOut', onUpdate() { intinsa.intinde(u.k); const q = pePanta(0, 3.6 * u.k, 0.1); sul.position.set(0, q.y, q.z); sul.scale.y = sul.scale.z = 1 - 0.8 * u.k; }, onComplete: () => A.sterge(sul) });
      });
      cade(sipci(), 2.5, 1.2);
      gsap.delayedCall(3.3, tigle);
    });
    A.cere('folie', 'casa-invelis');
  }

  // ---- c. țiglele, apoi ploaia ----
  let urs = null;
  function tigle() {
    if (!urs) { urs = ursul(); urs.position.set(1, ETAJ + 0.4, 1.95); scena.add(urs); }
    const palet = () => { const g = topeste(grup(paletul(), [0, 1, 2, 3, 4].map((i) => cutie(1.5, 0.1, 0.9, i % 2 ? S.tigla : S.tigla2, [0, 0.28 + i * 0.13, 0])))); g.add(prinde(2, 1.4, 1.4, [0, 0.5, 0])); return g; };
    const locuri = [true, false].map((jos) => { const c = cutie(CASA.l + 0.7, 0.1, 0.55, S.loc), o = grup(c); c.castShadow = false; c.rotation.x = Math.atan(ACOPERIS.panta); o.position.copy(pePanta(0, jos ? 0.27 : 3.35, 0.24)); scena.add(o); return Object.assign(o, { jos }); });
    const p = vino(grup(palet()), peJos(0));
    seteaza([p], locuri, (_, t) => {
      // Atins, paletul arată unde poate merge; locul îl alege copilul.
      if (!t) { sunet.sus(); muta.inapoi(p); locuri.forEach((o, i) => gsap.fromTo(o.scale, { y: 1, z: 1 }, { y: 2, z: 1.5, duration: 0.25, delay: i * 0.5, repeat: 1, yoyo: true })); return; }
      A.sta();
      locuri.forEach((o) => { o.visible = false; });
      const ordine = ordineTigle(t.jos), bun = tinePloaia(ordine);
      gsap.to(p.position, { x: t.position.x, y: t.position.y + 0.5, z: t.position.z + 0.2, duration: 0.6, ease: 'power2.inOut' });
      gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.8, delay: 0.7 });
      const randuri = ordine.map((r, i) => cade(randTigle(r, !bun), 0.8 + i * 0.32, 1.1));
      gsap.delayedCall(3.5, () => ploua(bun, randuri, () => { [p, ...locuri].forEach(A.sterge); }));
    });
    A.cere('tigle', 'casa-tigle');
  }
  function ploua(bun, randuri, curata) {
    sunet.pompa();
    scena.background.set('#93a9b6');
    const n = 170, cat = 3.4;
    for (let i = 0; i < n; i++) gsap.delayedCall((i * cat) / n, () => {
      const x = (Math.random() - 0.5) * 7.4, s = Math.random() * 3.4, q = pePanta(x, s, 0.3);
      ploaie.arunca(S.apa, V(x + 0.3, q.y + 4, q.z), q, { arc: 0, risipa: 0, durata: 0.35, marime: 1 });
      // Pe țigle bune, apa alunecă până la streașină și cade; altfel se oprește în prima margine.
      gsap.delayedCall(0.35, () => { if (bun) { ploaie.arunca(S.apa, q, pePanta(x, 0, 0.28), { arc: 0, risipa: 0, durata: 0.15 + s * 0.12, marime: 1.1 }); } else ploaie.arunca(S.apa, q, pePanta(x, Math.max(0, s - 0.3), 0.3), { arc: 0.25, risipa: 0.3, durata: 0.3, marime: 1.1 }); });
    });
    gsap.to({}, { duration: cat, onUpdate: () => sunet.bucla('apa', 0.6) });
    const senin = () => scena.background.set('#bfe3f2');
    if (bun) { gsap.delayedCall(1.2, () => urs.saluta()); gsap.delayedCall(cat + 0.5, () => { senin(); restul(); curata(); }); return; }
    // Apa a intrat: iese pe geamurile etajului.
    gsap.delayedCall(1.5, () => {
      sunet.pleosc(); sunet.hihi();
      voce.spune('casa-ploua', false);
      gsap.to(urs.position, { y: '+=0.25', duration: 0.18, repeat: 9, yoyo: true });
      for (let i = 0; i < 60; i++) gsap.delayedCall(i * 0.035, () => { const x = i % 3 ? 1 + (Math.random() - 0.5) * 1.3 : -1.9, y = ETAJ + 1.35; bucati.arunca(S.apa, V(x, y, CASA.a / 2 - 0.1), V(x, 0.1, CASA.a / 2 + 1.8), { arc: 0.6, risipa: 0.8, durata: 0.7, marime: 1.2 }); });
    });
    gsap.delayedCall(cat + 0.8, () => {
      senin();
      sunet.scartie();
      // Țiglele puse pe dos alunecă jos.
      randuri.forEach((o, i) => { gsap.to(o.position, { y: -inaltAcoperis(0) - 1, z: 4.5, duration: 0.9, delay: i * 0.08, ease: 'power2.in', onComplete: () => A.sterge(o) }); });
      gsap.delayedCall(1, sunet.buf);
    });
    gsap.delayedCall(cat + 2.6, () => { curata(); tigle(); });
  }
  // Panta din spate, coama și jgheaburile.
  function restul() {
    A.bine();
    ordineTigle(true).forEach((r, i) => cade(panta(randTigle(r)), 0.1 + i * 0.14, 1.1));
    cade(coama(), 1.4, 1);
    gsap.delayedCall(1.9, () => { A.priveste([6.4, 9, 21.5], [0, 3.6, 0], 2); A.bravo('casa-acoperis', 4); });
  }

  return {
    cadru(s, timp) { S.loc.opacity = 0.4 + 0.2 * Math.sin(timp * 4); },
    jos: (e) => muta.jos(e), misca: (e) => muta.misca(e), sus: (e) => muta.sus(e),
    arata() { const p = piese.filter((o) => !o.pus), t = tinte.filter((o) => !o.plin); if (p.length) arataMana(L.peEcran(p[Math.floor(Math.random() * p.length)]), L.peEcran(t[Math.floor(Math.random() * t.length)])); },
    pas(stare) { pePus(stare === 'forma' ? piese.find((p) => p.fel === 'triunghi') : piese[0], tinte.find((t) => t.jos) ?? null); },
    proba: () => ({ piese: piese.map((p) => ({ pus: !!p.pus, fel: p.fel, ...L.peEcran(p) })), tinte: tinte.map((t) => ({ plin: !!t.plin, bun: t.jos, ...L.peEcran(t) })) }),
  };
}

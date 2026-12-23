// Etapa 6: planșeul și etajul. Sprijinul care ajunge, betonul prin pompă, scara sub gol, apoi zidurile de sus.
import { T, S, grup, cutie, mutaPiese } from './santier.js';
import { scanduri, sprijinul, planseu, fierPlanseu, scara, randul, grinzile, stalpi, centura, stiva } from './casa-straturi.js';
import { turnare } from './casa-jos.js';
import { ursul } from './casa-urs.js';
import { CASA, CARAMIDA, RANDURI, SUS_ZID, CENTURA, ETAJ, SCANDURA, SCARA, LOC_SCARA, SPRIJINE, ZIDURI_ETAJ, cumTine } from '../santier.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), JOS = CASA.podea, SUB = SUS_ZID + CENTURA - SCANDURA;
const LOC_SPRIJIN = [[-0.6, 1.3], [-2.4, 1.3], [1.6, 1.3], [-2.4, -1.2], [-0.4, -1.2]];

export function etajul(A) {
  const { L, scena, facut, voce } = A, fata = facut.ziduri[0];
  let piese = [], tinte = [], pePus = null, turn = null;
  const muta = mutaPiese(L, { piese: () => piese.filter((p) => !p.pus), tinte: () => tinte.filter((t) => !t.plin), pus: (p, t) => pePus(p, t), atinsLoc: (t) => { if (A.stare === 'scara') pePus(piese[0], t); }, sus: 0.6, tavan: 7, perete: 3.6, rezerva: 110, aproape: 190 });
  const seteaza = (p, t, f) => { piese = p; tinte = t; pePus = f; };
  const vino = (o, x, y, z, i = 0, k = 1) => { o.acasa = { x, y, z }; o.position.set(x, y, z); scena.add(o); gsap.fromTo(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: k, y: k, z: k, duration: 0.45, delay: i * 0.1, ease: 'back.out(1.6)' }); return o; };
  const loc = (l, h, a, x, y, z, plus) => { const c = cutie(l, h, a, S.loc), o = grup(c); c.castShadow = false; o.position.set(x, y, z); scena.add(o); return Object.assign(o, plus); };

  // Zidul din față pleacă pentru un timp, ca să se vadă înăuntru.
  A.priveste([1.6, 5.6, 17], [0, 1.7, 0.4]);
  gsap.to(fata.position, { y: 11, duration: 1.1, delay: 0.4, ease: 'power2.in', onStart: sunet.sus, onComplete: () => { fata.visible = false; } });
  const lemn = scanduri(SCANDURA);
  lemn.position.y = SUB + 5;
  scena.add(lemn);
  gsap.to(lemn.position, { y: SUB, duration: 0.7, delay: 1.3, ease: 'bounce.out', onComplete: sunet.lemn });
  gsap.delayedCall(2.1, sprijin);

  // ---- a. sprijinul ----
  const sprijine = [];
  function sprijin() {
    const [x, z] = LOC_SPRIJIN[0], t = loc(0.5, SUB - JOS, 0.5, x, (SUB + JOS) / 2, z);
    // Fără sprijin, scândurile se lasă puțin.
    gsap.to(lemn.rotation, { x: 0.03, duration: 0.25, repeat: 3, yoyo: true });
    const lista = amesteca(SPRIJINE).map((l, i) => Object.assign(vino(grup(sprijinul(l)), (i - 1) * 2.7, 0, 4.7, i), { l, fel: cumTine(l) }));
    seteaza(lista, [t], (p) => {
      A.sta();
      t.visible = false;
      gsap.timeline().to(p.position, { x, y: JOS + 0.1, z: z + 1.6, duration: 0.5, ease: 'power2.inOut' }).to(p.position, { y: JOS, z, duration: 0.3 });
      const { fel } = p, inapoi = (id) => gsap.delayedCall(1.7, () => { sunet.boing(); gsap.to(lemn.position, { y: SUB, duration: 0.4 }); gsap.to(lemn.rotation, { x: 0, z: 0, duration: 0.4 }); gsap.to(p.rotation, { z: 0, duration: 0.3 }); t.visible = true; muta.inapoi(p); A.cere('sprijin', id, false); });
      gsap.delayedCall(0.85, () => {
        if (fel === 'scurt') { sunet.scartie(); gsap.to(lemn.position, { y: SUB - 0.7, duration: 0.6, ease: 'bounce.out', onComplete: sunet.poc }); gsap.to(lemn.rotation, { z: 0.09, duration: 0.5 }); gsap.to(p.rotation, { z: -0.16, duration: 0.5 }); inapoi('casa-scurt'); return; }
        if (fel === 'lung') { sunet.boing(); gsap.to(lemn.position, { y: SUB + 0.62, duration: 0.25, ease: 'back.out(3)' }); gsap.to(lemn.rotation, { z: -0.12, x: 0.05, duration: 0.25 }); inapoi('casa-prealung'); return; }
        sunet.prinde();
        p.pus = true;
        A.bine();
        lista.forEach((o) => { if (o !== p) A.sterge(o); });
        sprijine.push(p);
        LOC_SPRIJIN.slice(1).forEach(([a, b], i) => { const o = grup(sprijinul(p.l)); o.position.set(a, JOS, b); scena.add(o); sprijine.push(o); gsap.from(o.scale, { y: 0.01, duration: 0.35, delay: 0.3 + i * 0.2, ease: 'back.out(1.4)', onComplete: sunet.lemn }); });
        gsap.delayedCall(1.5, betonul);
      });
    });
    A.cere('sprijin', 'casa-sprijin');
  }

  // ---- b. fierul și betonul ----
  function betonul() {
    const ud = S.betonUd.clone(), placa = planseu(ud), fier = fierPlanseu();
    placa.nivel(0);
    scena.add(placa, fier);
    gsap.from(fier.position, { y: 5, duration: 0.6, ease: 'bounce.out', onComplete: sunet.prinde });
    A.priveste([2.4, 9.8, 17.4], [1.1, 2, 0], 1.4);
    turn = turnare(A, {
      sus: ETAJ, durata: 4, pompa: V(0.2, ETAJ + 0.5, 0.7), nivel: (k) => placa.nivel(k),
      gata() {
        A.sterge(fier);
        voce.spune('casa-sprijinit', false);
        gsap.to(ud.color, { r: S.beton.color.r, g: S.beton.color.g, b: S.beton.color.b, duration: 1.8 });
        A.priveste([1.6, 6.4, 17], [0, 1.8, 0.2], 1.6);
        gsap.delayedCall(2.4, () => { sunet.lemn(); [lemn, ...sprijine].forEach((o) => gsap.to(o.position, { z: '+=7', y: '+=0', duration: 0.8, ease: 'power2.in', onComplete: () => A.sterge(o) })); });
        gsap.delayedCall(3.4, () => { turn = null; undeScara(); });
      },
    });
  }

  // ---- c. scara: sub gol sau sub tavan ----
  function undeScara() {
    const urs = ursul(), s = grup(scara());
    urs.position.set(0, JOS, 1.7);
    scena.add(urs);
    gsap.from(urs.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, ease: 'back.out(1.7)' });
    const locuri = LOC_SCARA.map((d) => loc(SCARA.l, 0.9, SCARA.a, d.x, JOS + 0.45, SCARA.z, { d }));
    vino(s, 0, 0, 5, 0, 0.6);
    seteaza([s], locuri, (p, t) => {
      // Atinsă, scara arată unde poate merge; locul îl alege copilul.
      if (!t) { sunet.sus(); muta.inapoi(p); locuri.forEach((o, i) => gsap.fromTo(o.scale, { x: 1, y: 1 }, { x: 1.12, y: 1.3, duration: 0.25, delay: i * 0.5, repeat: 1, yoyo: true })); return; }
      A.sta();
      locuri.forEach((o) => { o.visible = false; });
      const { x, bun } = t.d, h = ETAJ - JOS, jos = [x + SCARA.l / 2 + 0.1, JOS, SCARA.z], laK = (k) => [x + SCARA.l / 2 - SCARA.l * k, JOS + h * k, SCARA.z];
      gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 0.5 });
      gsap.timeline().to(p.position, { x, y: JOS + 0.3, z: 2.6, duration: 0.5 }).to(p.position, { y: JOS, z: SCARA.z, duration: 0.45, ease: 'power2.in', onComplete: sunet.buf });
      // De jos se vede și capul ursului, sub tavan.
      A.priveste([0.6, 1.9, 16.5], [0, 2, 0], 1);
      gsap.delayedCall(1.1, () => {
        // Capul ajunge la tavan înainte de jumătatea scării.
        const d = urs.mergi(bun ? [[jos[0], JOS, 0.4], jos, laK(1), [-0.7, ETAJ, SCARA.z], [-0.7, ETAJ, 0.8]] : [[jos[0], JOS, 0.4], jos, laK(0.5)], 1.9);
        gsap.delayedCall(d, () => {
          if (!bun) {
            sunet.poc(); gsap.delayedCall(0.2, sunet.hihi);
            gsap.to(urs.casca.position, { y: 0.25, duration: 0.15, repeat: 3, yoyo: true });
            gsap.to(urs.casca.rotation, { z: 0.5, duration: 0.3 });
            gsap.delayedCall(1, () => { A.priveste([1.6, 6.4, 17], [0, 1.8, 0.2], 1.4); const i = urs.mergi([jos, [0, JOS, 1.7]], 2.6); gsap.to(urs.casca.rotation, { z: 0, duration: 0.3, delay: i }); gsap.to(urs.rotation, { y: 0, duration: 0.3, delay: i + 0.05 }); gsap.to(p.scale, { x: 0.6, y: 0.6, z: 0.6, duration: 0.5, delay: i }); gsap.delayedCall(i, () => { muta.inapoi(p); locuri.forEach((o) => { o.visible = true; }); A.cere('scara', 'casa-cap', false); }); });
            return;
          }
          p.pus = true;
          gsap.to(urs.rotation, { y: 0, duration: 0.3 });
          urs.saluta();
          A.bine();
          voce.spune('casa-urcat', false);
          gsap.delayedCall(2.4, () => { gsap.to(urs.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, onComplete: () => A.sterge(urs) }); fata.visible = true; gsap.to(fata.position, { y: JOS, duration: 0.8, ease: 'power2.out', onComplete: sunet.buf }); A.priveste([3.4, 9.2, 21], [0, 2.7, 0.4], 1.5); gsap.delayedCall(1.3, zidurile); });
        });
      });
    });
    A.cere('scara', 'casa-scara');
  }

  // ---- d. etajul crește ----
  function cade(o, cand, sus = 1.4) { const y = o.position.y; o.visible = false; scena.add(o); gsap.delayedCall(cand, () => { o.visible = true; gsap.fromTo(o.position, { y: y + sus }, { y, duration: 0.3, ease: 'power2.in', onComplete: sunet.lemn }); }); }
  function zidurile() {
    const p = vino(stiva(), 0, 0, 5.2), t = loc(6.5, 1.4, 0.36, 0, ETAJ + 0.7, CASA.a / 2 - 0.15);
    seteaza([p], [t], () => {
      A.sta();
      p.pus = true;
      t.visible = false;
      gsap.timeline().to(p.position, { y: ETAJ + 0.4, z: 4, duration: 0.6, ease: 'power2.out' }).to(p.position, { x: 0, y: ETAJ, z: 0.4, duration: 0.5 }).to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 1.4, onComplete: () => A.sterge(p) });
      for (let r = 0; r < RANDURI; r++) cade(randul(r, null, ZIDURI_ETAJ, ETAJ), 1.2 + r * 0.3);
      ZIDURI_ETAJ.forEach((z) => grinzile(z.id, ZIDURI_ETAJ, ETAJ).forEach((o) => cade(o, 1.2 + 7.6 * 0.3)));
      gsap.delayedCall(4.6, () => {
        const st = stalpi(ETAJ), ce = centura(ETAJ + RANDURI * CARAMIDA.h), u = { k: 0 };
        st.nivel(0); ce.nivel(0);
        scena.add(st, ce);
        sunet.pompa();
        gsap.to(u, { k: 1, duration: 1.4, onUpdate() { st.nivel(Math.min(1, u.k / 0.7)); ce.nivel(Math.max(0, (u.k - 0.7) / 0.3)); } });
        A.priveste([6.4, 9, 20.5], [0, 2.7, 0], 2.4);
      });
      gsap.delayedCall(6.4, () => A.bravo('casa-etajul', 3.6));
    });
    A.cere('ridica', 'casa-ridica');
  }

  return {
    cadru(s, timp) { S.loc.opacity = 0.4 + 0.2 * Math.sin(timp * 4); turn?.cadru(s); },
    jos(e) { if (A.stare === 'toarna') turn?.jos(e); else muta.jos(e); },
    misca: (e) => muta.misca(e),
    sus(e) { muta.sus(e); turn?.sus(e); },
    arata(stare) {
      if (stare === 'toarna') { turn.arata(); return; }
      const r = piese.filter((p) => !p.pus), t = tinte.filter((o) => !o.plin);
      arataMana(L.peEcran(r[Math.floor(Math.random() * r.length)]), L.peEcran(t[Math.floor(Math.random() * t.length)]));
    },
    pas(stare) { if (stare === 'toarna') turn.pas(); else if (stare === 'scara') pePus(piese[0], tinte.find((t) => t.d.bun)); else pePus(piese.find((p) => !p.pus && (!p.fel || p.fel === 'bun')), null); },
    proba: () => ({ piese: piese.map((p) => ({ pus: !!p.pus, fel: p.fel, ...L.peEcran(p) })), tinte: tinte.map((t) => ({ plin: !!t.plin, bun: t.d?.bun, ...L.peEcran(t) })), ...turn?.proba() }),
  };
}

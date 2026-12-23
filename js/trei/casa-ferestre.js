// Etapa 8: ușa și geamurile. Trei mărimi, fiecare la golul ei, apoi bați la ușă.
import { T, S, grup, cutie, prinde, mutaPiese } from './santier.js';
import { tamplarie, locGol } from './casa-straturi.js';
import { ursul } from './casa-urs.js';
import { CASA, ETAJ, ZIDURI, ZIDURI_ETAJ, marime, cumIntra } from '../santier.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const JOS = CASA.podea, FATA = ZIDURI[0].goluri, SUS = ZIDURI_ETAJ[0].goluri;
const toate = (lista, jos) => lista.flatMap((z) => z.goluri.map((g) => ({ g, ...locGol(z.id, g, jos), fata: z.id === 'fata' })));

export function ferestrele(A) {
  const { L, scena, voce } = A, sticla = S.sticla.clone();
  let piese = [], tinte = [], aleasa = null, usa = null, batai = 0;
  const muta = mutaPiese(L, {
    piese: () => piese.filter((p) => !p.pus), tinte: () => tinte.filter((t) => !t.plin), pus,
    atinsLoc: (t) => { const p = aleasa ?? piese.find((o) => !o.pus); if (p) pus(p, t); }, sus: 0.6, tavan: 7, perete: 3.6, rezerva: 100, aproape: 130,
  });
  const goluri = [...toate(ZIDURI, JOS), ...toate(ZIDURI_ETAJ, ETAJ)];
  const pune = (o, q, z = 0) => { o.position.set(q.x, q.y, q.z + z); o.rotation.y = q.unghi; };
  A.priveste([1.8, 6, 23.5], [0, 3.35, 0.6]);

  tinte = goluri.filter((q) => q.fata).map((q) => { const { l, h } = marime(q.g), c = cutie(l, h, CASA.zid + 0.06, S.loc), o = grup(c); c.castShadow = false; o.position.set(q.x, q.y + h / 2, q.z); scena.add(o); return Object.assign(o, { q }); });
  piese = amesteca([FATA[0], FATA[1], SUS[0]]).map((g, i) => {
    const { l, h } = marime(g), o = tamplarie(g, sticla);
    o.add(prinde(Math.max(1.5, l), Math.max(1.5, h), 0.6, [0, h / 2, 0]));
    o.acasa = { x: (i - 1) * 2.7, y: 0.05, z: 5.4 };
    o.position.set(o.acasa.x, o.acasa.y, o.acasa.z);
    scena.add(o);
    gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, delay: i * 0.12, ease: 'back.out(1.6)' });
    return Object.assign(o, { g });
  });

  function pus(p, t) {
    // Atinsă, piesa sare și golurile clipesc; locul îl alege copilul.
    if (!t) {
      aleasa = p;
      sunet.sus();
      muta.inapoi(p);
      gsap.fromTo(p.scale, { x: 1, y: 1, z: 1 }, { x: 1.18, y: 1.18, z: 1.18, duration: 0.2, repeat: 3, yoyo: true });
      tinte.filter((o) => !o.plin).forEach((o, i) => gsap.fromTo(o.scale, { x: 1, y: 1 }, { x: 1.2, y: 1.2, duration: 0.25, delay: 0.3 + i * 0.3, repeat: 1, yoyo: true }));
      return;
    }
    A.sta();
    aleasa = null;
    const { q } = t, ce = cumIntra(p.g, q.g), { h } = marime(p.g), y = ce === 'bun' ? q.y : t.position.y - h / 2;
    gsap.to(p.position, { x: q.x, y, z: q.z + 0.6, duration: 0.5, ease: 'power2.inOut' });
    if (ce === 'bun') {
      gsap.to(p.position, { z: q.z + 0.06, duration: 0.25, delay: 0.5, ease: 'power2.in' });
      gsap.delayedCall(0.78, () => {
        sunet.prinde();
        p.pus = t.plin = true;
        p.q = q;
        t.visible = false;
        if (p.g.fel === 'usa') usa = p;
        if (piese.every((o) => o.pus)) { A.bine(); gsap.delayedCall(0.4, restul); } else A.cere('potriveste', 'casa-potriveste');
      });
      return;
    }
    if (ce === 'mare') {
      gsap.delayedCall(0.5, () => { sunet.poc(); gsap.to(p.position, { z: q.z + 0.35, duration: 0.12, repeat: 5, yoyo: true }); });
      gsap.delayedCall(1.5, () => { sunet.boing(); muta.inapoi(p); A.cere('potriveste', 'casa-preamare', false); });
      return;
    }
    // Prea mică: trece prin gol și cade în casă, apoi iese pe unde a intrat.
    gsap.to(p.position, { z: q.z - 0.9, duration: 0.4, delay: 0.5, ease: 'power1.in' });
    gsap.to(p.rotation, { x: -1.4, duration: 0.5, delay: 0.75 });
    gsap.to(p.position, { y: (q.y >= ETAJ ? ETAJ : JOS) + 0.1, duration: 0.4, delay: 0.85, ease: 'bounce.out' });
    gsap.delayedCall(1, () => { sunet.poc(); sunet.hihi(); });
    gsap.delayedCall(1.9, () => {
      sunet.boing();
      gsap.to(p.rotation, { x: 0, duration: 0.3 });
      gsap.to(p.position, { y, duration: 0.3 });
      gsap.delayedCall(0.3, () => gsap.to(p.position, { z: q.z + 1, duration: 0.3 }));
      gsap.delayedCall(0.65, () => { muta.inapoi(p); A.cere('potriveste', 'casa-preamic', false); });
    });
  }

  // Celelalte goluri primesc geamuri de aceeași mărime.
  function restul() {
    const libere = goluri.filter((q) => !piese.some((p) => p.q === q));
    tinte.forEach((t) => { t.visible = false; });
    A.priveste([11, 6.4, 21], [0, 3.3, 0], 1.4);
    libere.forEach((q, i) => {
      const o = tamplarie(q.g, sticla);
      pune(o, q, q.fata ? 0.06 : 0);
      o.visible = false;
      scena.add(o);
      gsap.delayedCall(0.5 + i * 0.3, () => { o.visible = true; sunet.prinde(); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, ease: 'back.out(1.8)' }); });
    });
    gsap.delayedCall(0.9 + libere.length * 0.3, () => { A.priveste([-0.6, 2.7, 13], [-0.9, 1.75, 0], 1.6); gsap.delayedCall(1.6, () => A.cere('bate', 'casa-bate')); });
  }

  // ---- cioc, cioc, cioc ----
  const laUsa = () => new T.Vector3(usa.position.x, JOS + 1.1, usa.position.z + 0.1);
  function bate() {
    batai++;
    sunet.cioc();
    gsap.fromTo(usa.position, { z: usa.q.z + 0.06 }, { z: usa.q.z, duration: 0.07, repeat: 1, yoyo: true });
    if (batai < 3) return;
    A.sta();
    const urs = ursul(), x = usa.position.x;
    urs.position.set(x, JOS, 0.6);
    scena.add(urs);
    gsap.delayedCall(0.6, () => { sunet.scartie(); gsap.to(usa.foaie.rotation, { y: 1.75, duration: 0.8, ease: 'power2.inOut' }); });
    // Se aprinde lumina în casă.
    gsap.delayedCall(0.5, () => { sunet.lumina(); sticla.emissive.set('#ffc860'); gsap.fromTo(sticla, { emissiveIntensity: 0 }, { emissiveIntensity: 0.75, opacity: 0.8, duration: 0.6 }); });
    gsap.delayedCall(1.2, () => {
      const d = urs.mergi([[x, JOS, 2.7], [x, 0, 3.1], [x + 0.2, 0, 4]], 1.7);
      gsap.delayedCall(d, () => { gsap.to(urs.rotation, { y: 0, duration: 0.2 }); urs.saluta(); A.priveste([5.4, 6, 23], [0, 3.4, 0], 2.6); A.bravo('casa-acasa', 5); });
    });
  }

  A.cere('potriveste', 'casa-potriveste');
  return {
    cadru(s, timp) { S.loc.opacity = 0.4 + 0.2 * Math.sin(timp * 4); },
    jos(e) { if (A.stare === 'bate') { if (L.ceAtinge(e, [usa], 170)) bate(); } else muta.jos(e); },
    misca: (e) => muta.misca(e), sus: (e) => muta.sus(e),
    arata(stare) {
      if (stare === 'bate') { arataMana(L.peEcran(laUsa())); return; }
      const p = piese.filter((o) => !o.pus), t = tinte.filter((o) => !o.plin);
      arataMana(L.peEcran(p[Math.floor(Math.random() * p.length)]), L.peEcran(t[Math.floor(Math.random() * t.length)]));
    },
    pas(stare) { if (stare === 'bate') { bate(); return; } const p = piese.find((o) => !o.pus); pus(p, tinte.find((t) => !t.plin && cumIntra(p.g, t.q.g) === 'bun')); },
    proba: () => ({ piese: piese.map((p) => ({ pus: !!p.pus, fel: p.g.fel, ...L.peEcran(p) })), tinte: tinte.map((t) => ({ plin: !!t.plin, fel: t.q.g.fel, ...L.peEcran(t) })), usa: usa && L.peEcran(laUsa()) }),
  };
}

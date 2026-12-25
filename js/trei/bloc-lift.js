// Etapele 7 și 10 ale blocului: contragreutatea liftului, apoi vecinii duși la etajul lor.
import { T, grup, prinde, vino, camp } from './santier.js';
import { lift, greutateLift, CABLU } from './bloc-straturi.js';
import { ursul } from './casa-urs.js';
import { banc, cifre } from './bloc-banc.js';
import { BLOC, ETAJE, TINTE, CONTRA, CABINA, nivel, contraLa, pornire } from '../bloc.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), JOS = nivel(0), SUS = nivel(ETAJE), etajul = (y) => Math.round((y - JOS) / BLOC.h);
const VEDE = [[2.2, 7.4, 29], [0.9, 5.7, 0]];

// Liftul dus cu degetul: urmează degetul, apoi se oprește la cea mai apropiată dintre `opriri`. O atingere îl cheamă la fel.
export function manaLift(A, F, nr, opriri, laEtaj) {
  let tinta = null, ultim = etajul(F.y);
  const semn = nr.pune(ultim, () => V(3.75, F.y + 0.6, 2.1), { fond: '#ffc42e' });
  const unde = (e) => Math.max(JOS, Math.min(SUS, A.L.peSol(e, -40, 2.2).y - 0.6));
  const M = {
    du(n, gata = laEtaj) {
      A.sta();
      const u = { y: F.y };
      gsap.to(u, { y: nivel(n), duration: Math.max(0.35, Math.abs(F.y - nivel(n)) * 0.22), ease: 'power1.inOut', onUpdate: () => { F.pune(u.y); sunet.bucla('motor', 0.25); }, onComplete: () => gata(n) });
    },
    jos(e) { tinta = unde(e); },
    misca(e) { if (tinta !== null) tinta = unde(e); },
    sus(e) {
      if (tinta === null) return;
      const y = unde(e);
      tinta = null;
      if (e.type === 'pointercancel') return;
      M.du([...opriri].sort((a, b) => Math.abs(nivel(a) - y) - Math.abs(nivel(b) - y))[0]);
    },
    cadru(s) {
      if (tinta !== null) { const d = tinta - F.y; F.pune(F.y + Math.max(-7 * s, Math.min(7 * s, d * 8 * s))); if (Math.abs(d) > 0.05) sunet.bucla('motor', 0.25); }
      // Fiecare etaj trecut se aude și se numără.
      const n = etajul(F.y);
      if (n !== ultim) { ultim = n; semn.scrie(n); semn.sare(); sunet.cioc(); }
    },
    // Mâna arată doar că liftul se duce în sus, nu și până unde.
    arata() { const q = A.L.peEcran(V(CABLU.cabina, F.y + 0.6, 2.2)); arataMana(q, { x: q.x, y: q.y - 60 }); },
  };
  return M;
}

// ---- 7. cabina și contragreutatea ----
export function liftul(A) {
  const { scena } = A, B = banc(A, { tavan: 9.5, sus: 0.6, aproape: 200, rezerva: 130 }), nr = cifre(A), F = lift(null), urs = ursul(), Y0 = nivel(2.5), MARE = 1.7;
  A.priveste(...VEDE);
  scena.add(F);
  F.cabina.add(urs);
  urs.scale.setScalar(0.72);
  urs.position.set(0, 0.07, 0.08);
  F.pune(Y0);
  const loc = B.loc(0.5, 1.3, 0.7, CABLU.contra, contraLa(Y0) + 0.55, 1.5);
  let mers = null, mana = null;
  const piese = amesteca(CONTRA).map((m, i) => Object.assign(B.vino(grup(greutateLift(m), prinde(0.75, 1.1, 0.7, [0, 0.55, 0])), -3 + i * 2, 0.05, 4.6, i, MARE), { fel: m, inalt: m * 0.34 }));
  const brate = (z) => urs.brate.forEach((b, i) => gsap.to(b.rotation, { z: (i ? 1 : -1) * z, duration: 0.2 }));
  B.seteaza(piese, [loc], (p) => {
    A.sta();
    loc.visible = false;
    B.du(p, V(CABLU.contra, contraLa(Y0), 1.5), () => {
      p.pus = true;
      F.prinde(p);
      F.pune(Y0);
      sunet.prinde();
      if (p.fel === CABINA) {
        const u = { y: Y0 };
        gsap.to(u, { y: Y0 + 0.14, duration: 0.35, repeat: 3, yoyo: true, ease: 'sine.inOut', onUpdate: () => F.pune(u.y) });
        A.bine(V(CABLU.contra, contraLa(Y0) + 0.5, 2.3));
        gsap.delayedCall(1.8, plimbarea);
        return;
      }
      // Lăsat liber: cade sau zboară, după greutăți.
      gsap.delayedCall(0.4, () => { mers = { v: 0, a: pornire(p.fel) * 0.8 }; brate(2.7); if (p.fel > CABINA) sunet.sus(); else sunet.jos(); });
      gsap.delayedCall(3, () => {
        mers = null;
        brate(0.35);
        sunet.hihi();
        F.prinde(null);
        const u = { y: F.y };
        gsap.to(u, { y: Y0, duration: 1, ease: 'power1.inOut', onUpdate: () => F.pune(u.y) });
        p.pus = false;
        gsap.to(p.scale, { x: MARE, y: MARE, z: MARE, duration: 0.5 });
        B.muta.inapoi(p);
        gsap.delayedCall(1, () => { loc.visible = true; A.cere('contra', p.fel < CABINA ? 'bloc-cade' : 'bloc-zboara', false); });
      });
    }, 0.3);
  });
  function plimbarea() {
    A.sterge(loc);
    piese.forEach((p) => { if (!p.pus) A.sterge(p); });
    B.seteaza([], [], () => {});
    const sus = B.loc(1.3, 1.4, 1.2, 2.55, nivel(ETAJE) + 0.68, 1.6);
    const cere = () => A.cere('lift', 'bloc-lift');
    mana = manaLift(A, F, nr, [0, ETAJE], (n) => {
      if (!n) { cere(); return; }
      A.sterge(sus);
      sunet.sonerie();
      A.bine(V(2.5, SUS + 0.7, 2.4));
      urs.sare();
      A.bravo('bloc-merge', 3.6);
    });
    mana.du(0, cere);
  }
  A.cere('contra', 'bloc-contra');
  const alLiftului = () => A.stare === 'lift';
  return {
    cadru(s, timp) {
      B.cadru(s, timp);
      nr.cadru();
      mana?.cadru(s);
      if (!mers) return;
      mers.v += mers.a * s;
      let y = F.y + mers.v * s;
      if (y < JOS || y > SUS) { y = Math.max(JOS, Math.min(SUS, y)); if (Math.abs(mers.v) > 0.8) sunet.boing(); mers.v *= -0.4; }
      F.pune(y);
    },
    jos(e) { (alLiftului() ? mana : B.muta).jos(e); }, misca(e) { (alLiftului() ? mana : B.muta).misca(e); }, sus(e) { (alLiftului() ? mana : B.muta).sus(e); },
    arata() { if (alLiftului()) mana.arata(); else B.arata(); },
    pas(stare) { if (stare === 'lift') mana.du(ETAJE); else B.muta.apasa(piese.find((p) => p.fel === CABINA)); },
    proba: () => ({ ...B.proba(), y: F.y }),
  };
}

// ---- 10. vecinii se mută ----
const VECINI = [{ blana: '#6b4a34', vesta: '#3f8fd0' }, { blana: '#c99a5c', vesta: '#d6447f' }, { blana: '#8d9299', vesta: '#4c9a4a' }];
export function vecinii(A) {
  const { L, scena, facut } = A, F = facut.lift, nr = cifre(A);
  A.priveste(...VEDE);
  camp.iarba.value = 1;
  facut.recuzita.visible = false;
  const etaje = amesteca(TINTE), usi = TINTE.map((n) => banc(A).loc(1.3, 1.4, 0.1, 2.55, nivel(n) + 0.68, 2.34, { fel: n }));
  const vecini = VECINI.map((haine, i) => {
    const o = vino(scena, ursul({ ...haine, mic: true }), 4.6 + i * 1.6, 0.02, 3.2, i, 0.72), n = etaje[i];
    o.casca.visible = false;
    return { o, n, semn: nr.pune(n, () => o.getWorldPosition(new T.Vector3()).add(o.parent === F.cabina ? V(-1, 0.5, 0.9) : V(0, 1.3, 0.55)), { marime: 0.8 }) };
  });
  let k = -1;
  const mana = manaLift(A, F, nr, TINTE, (n) => {
    const { o, n: acasa, semn } = vecini[k];
    sunet.sonerie();
    if (n !== acasa) {
      // Aici stă altcineva: se uită în jur și râde.
      semn.sare();
      gsap.to(o.rotation, { y: 0.6, duration: 0.18, repeat: 5, yoyo: true, onComplete() { o.rotation.y = 0; } });
      gsap.delayedCall(0.5, sunet.hihi);
      gsap.delayedCall(1.2, () => A.cere('vecin', 'bloc-nuacasa', false));
      return;
    }
    semn.sterge();
    gsap.to(o.rotation, { y: -Math.PI / 2, duration: 0.25 });
    gsap.to(o.position, { x: -1.1, duration: 0.6, delay: 0.25, onComplete() { o.visible = false; } });
    gsap.delayedCall(0.9, () => { aprinde(n); A.bine(V(-0.7, nivel(n) + 0.7, 2.5)); A.voce.spune('bloc-acasa', false); });
    gsap.delayedCall(1.9, () => mana.du(0, urmatorul));
  });
  const aprinde = (n) => { const u = { k: 0 }; sunet.lumina(); gsap.to(u, { k: 1, duration: 0.4, onUpdate: () => facut.panouri[n].aprinde(u.k) }); };
  function urmatorul() {
    if (++k === vecini.length) { seara(); return; }
    const { o } = vecini[k];
    gsap.delayedCall(o.mergi([[2.36, 0.1, 3.6], [2.36, JOS, 2.4]], 2.2), () => {
      F.cabina.add(o);
      o.position.set(0, 0.07, 0.3);
      o.rotation.y = Math.PI;
      gsap.to(o.rotation, { y: 0, duration: 0.3 });
      A.cere('vecin', 'bloc-vecin');
    });
  }
  function seara() {
    usi.forEach(A.sterge);
    L.cerul.vreme('amurg', 1.6);
    gsap.delayedCall(1.7, () => L.cerul.vreme('noapte', 2));
    [0, 2, 4].forEach((n, i) => gsap.delayedCall(1.6 + i * 0.6, () => aprinde(n)));
    gsap.delayedCall(4, () => A.bravo('bloc-mutat', 4.4));
  }
  gsap.delayedCall(0.8, () => mana.du(0, urmatorul));
  return {
    cadru(s, timp) { mana.cadru(s); nr.cadru(); usi.forEach((u) => { u.children[0].material.opacity = 0.35 + 0.2 * Math.sin(timp * 4); }); },
    jos: (e) => mana.jos(e), misca: (e) => mana.misca(e), sus: (e) => mana.sus(e), arata: () => mana.arata(),
    pas: () => mana.du(vecini[k].n),
    proba: () => ({ y: F.y, acasa: vecini[k]?.n, k, tinte: usi.map((u) => ({ id: u.fel, ...L.peEcran(u) })) }),
  };
}

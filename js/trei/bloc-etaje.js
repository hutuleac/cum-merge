// Etapele 4 și 5 ale blocului: ordinea unui etaj, apoi etajele care cresc odată cu macaraua.
import { T, S, grup } from './santier.js';
import { schelet, fierEtaj, cofrajEtaj, bena } from './bloc-straturi.js';
import { tronson } from './macara.js';
import { banc, cifre } from './bloc-banc.js';
import { BLOC, ETAJE, TRONSOANE, PASI_ETAJ, urmareEtaj, ajunge, nivel, inaltMacara } from '../bloc.js';
import { amesteca } from '../logica.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), MIC = 0.34, vede = [[2.2, 5.4, 19.5], [-0.2, 2.9, 0]];
const obisnuit = (A, B, plus) => ({
  jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: () => B.arata(), proba: () => B.proba(), ...plus,
});
// Betonul curge din benă în cofraj: scheletul crește, iar culoarea se usucă.
function seToarna(A, n, durata, gata) {
  const ud = S.betonUd.clone(), s = schelet(n, ud), y = nivel(n);
  s.scale.y = 0.01;
  A.scena.add(s);
  gsap.to(s.scale, { y: 1, duration: durata, ease: 'none', onUpdate() {
    sunet.bucla('apa', 0.6);
    if (Math.random() < 0.6) A.bucati.arunca(S.betonUd, V(0, y + BLOC.h + 0.9, 0.4), V(0, y + BLOC.h, 0.4), { arc: 0.1, risipa: 2.4, durata: 0.35, marime: 0.8 });
  }, onComplete() { gsap.to(ud.color, { r: S.beton.color.r, g: S.beton.color.g, b: S.beton.color.b, duration: 1 }); gata(s); } });
  return s;
}

// ---- 4. un etaj: fier, cofraj, beton, jos cofrajul ----
export function primulEtaj(A) {
  const { scena, facut, bucati, voce } = A, M = facut.macara, B = banc(A, { macara: M, aproape: 230, rezerva: 120 });
  A.priveste(...vede);
  const FA = { fier: fierEtaj, cofraj: cofrajEtaj, beton: bena }, LOC = V(0, BLOC.sol, 0);
  const piese = amesteca(PASI_ETAJ).map((fel, i) => { const o = B.vino(grup(FA[fel]()), (i - 1) * 3.1, 0.1, 4.6, i, fel === 'beton' ? 1 : MIC); return Object.assign(o, { fel, sus: fel === 'beton' ? 1.45 : BLOC.h * MIC + 0.1 }); });
  const loc = B.loc(BLOC.l + 0.2, BLOC.h, BLOC.a + 0.2, 0, BLOC.sol + BLOC.h / 2, 0);
  let n = 0, lemn = null;
  B.seteaza(piese, [loc], (p) => {
    A.sta();
    const ce = urmareEtaj(p.fel, n), beton = p.fel === 'beton';
    gsap.to(p, { sus: beton ? 1.45 : BLOC.h, duration: 0.8 });
    loc.visible = false;
    const inapoi = (id) => gsap.delayedCall(1, () => { gsap.to(p.scale, { x: beton ? 1 : MIC, y: beton ? 1 : MIC, z: beton ? 1 : MIC, duration: 0.5 }); gsap.to(p, { sus: beton ? 1.45 : BLOC.h * MIC + 0.1, duration: 0.5 }); B.muta.inapoi(p); loc.visible = true; A.cere('etaj', id, false); });
    if (ce === 'bun' && !beton) {
      p.pus = true;
      B.du(p, LOC, () => { sunet.prinde(); A.bine(V(0, 1.8, 2.2)); n++; if (p.fel === 'cofraj') lemn = p; loc.visible = true; A.cere('etaj', 'bloc-etaj'); });
    } else if (ce === 'bun') {
      p.pus = true;
      B.du(p, V(0, nivel(1) + 0.9, 0.4), () => {
        A.sterge(loc);
        p.zboara = true;
        seToarna(A, 0, 3, (s) => { p.zboara = false; A.sterge(p); piese.find((q) => q.fel === 'fier').visible = false; gata(s); });
      }, 0.8);
    } else if (ce === 'curge') {
      // Fără cofraj, betonul curge pe jos.
      B.du(p, V(0, nivel(1) + 0.9, 0.4), () => {
        sunet.pleosc();
        for (let i = 0; i < 40; i++) gsap.delayedCall(i * 0.02, () => bucati.arunca(S.betonUd, V(0, nivel(1) + 0.9, 0.4), V(0, 0.2, 1), { arc: 0.2, risipa: 6, durata: 0.6, marime: 1.4 }));
        gsap.delayedCall(0.7, sunet.hihi);
        inapoi('bloc-curge');
      }, 0.8);
    } else {
      // Cofrajul gol e deja la loc? Fierul nu mai are pe unde intra: se pune primul.
      B.du(p, V(0, BLOC.sol + 0.5, 0), () => { sunet.boing(); gsap.to(p.position, { y: '+=0.25', duration: 0.12, repeat: 3, yoyo: true }); inapoi('bloc-nuincape'); });
    }
  });
  function gata(s) {
    voce.spune('bloc-tare', false);
    gsap.delayedCall(1.1, () => {
      // Cofrajul se scoate abia după ce betonul s-a întărit: îl trage copilul.
      const jos = B.loc(5, 0.5, 1.6, 0, 0.3, 5);
      lemn.pus = false;
      lemn.acasa = { x: 0, y: BLOC.sol, z: 0 };
      B.seteaza([lemn], [jos], (p) => {
        A.sta();
        p.pus = true;
        A.sterge(jos);
        gsap.killTweensOf(p.position);
        gsap.to(p.position, { z: 6, y: 1, duration: 0.8, ease: 'power2.inOut', onStart: sunet.lemn });
        gsap.to(p.position, { y: -0.2, x: 14, duration: 1.1, delay: 0.9, ease: 'power2.in', onComplete: () => A.sterge(p) });
        gsap.delayedCall(0.9, () => { A.bine(V(0, 1.8, 2.2)); A.bravo('bloc-podea', 3.4); });
      });
      A.cere('cofraj', 'bloc-cofraj');
    });
    return s;
  }
  A.cere('etaj', 'bloc-etaj');
  return obisnuit(A, B, {
    cadru: (s, timp) => B.cadru(s, timp),
    pas(stare) { B.muta.apasa(stare === 'cofraj' ? B.libere()[0] : B.libere().find((p) => p.fel === PASI_ETAJ[n])); },
    arata(stare) { if (stare === 'cofraj') B.arata(); else B.arata(); },
  });
}

// ---- 5. etajele cresc, numărate; la al patrulea, macaraua nu mai ajunge ----
export function etajele(A) {
  const { scena, facut } = A, M = facut.macara, B = banc(A, { macara: M, tavan: 13, aproape: 200, rezerva: 140 }), nr = cifre(A);
  let n = 1;
  const vedere = (d) => A.priveste([2, 4.6 + n * 0.75, 19.5 + n * 1.35], [-0.2, 2.5 + n * 0.62, 0], d);
  vedere(0);
  function aduce() {
    // Fier și cofraj legate împreună: un etaj întreg, gata de turnat.
    const p = Object.assign(B.vino(grup(fierEtaj(), cofrajEtaj()), 0.2, 0.05, 5, 0, 0.42), { sus: BLOC.h * 0.42 + 0.1 }), k = n;
    if (!ajunge(M.tronsoane(), k)) { gsap.delayedCall(0.9, () => loveste(p)); return; }
    const loc = B.loc(BLOC.l + 0.1, BLOC.h, BLOC.a + 0.1, 0, nivel(k) + BLOC.h / 2, 0);
    B.seteaza([p], [loc], () => {
      A.sta();
      p.pus = true;
      gsap.to(p, { sus: BLOC.h, duration: 0.8 });
      B.du(p, V(0, nivel(k), 0), () => {
        A.sterge(loc);
        sunet.prinde();
        seToarna(A, k, 1.1, () => {
          A.sterge(p);
          sunet.cioc();
          nr.pune(k, V(-BLOC.l / 2 - 0.5, nivel(k) + 0.7, 2.2), { fond: '#ffc42e', marime: 0.8 });
          A.L.lumineaza(0, k > 2 ? 3 : 0);
          n++;
          if (n > ETAJE) { A.priveste([3.4, 9.6, 32], [0, 6.6, 0], 1.6); A.bine(V(0, nivel(6), 2)); A.bravo('bloc-cinci', 4); return; }
          A.bine(V(0, nivel(n), 2));
          vedere(1);
          gsap.delayedCall(0.6, aduce);
        });
      }, 0.75);
    });
    A.cere('creste', 'bloc-creste');
  }
  // Încearcă și se lovește de braț: macaraua trebuie să crească și ea.
  function loveste(p) {
    B.seteaza([p], [], () => {});
    gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 1 });
    gsap.to(p, { sus: BLOC.h, duration: 1 });
    p.zboara = true;
    gsap.timeline().to(p.position, { y: inaltMacara(M.tronsoane()) - BLOC.h - 0.75, duration: 1.7, ease: 'power1.in', onComplete() { sunet.boing(); sunet.claxon(); } })
      .to(p.position, { y: '-=0.35', duration: 0.15, repeat: 3, yoyo: true })
      .to(p.position, { y: 0.05, duration: 1.1, ease: 'power1.inOut', onComplete() { p.zboara = false; A.sterge(p); tronsoane(); } });
    gsap.to(p.scale, { x: 0.42, y: 0.42, z: 0.42, duration: 0.8, delay: 2.6 });
  }
  function tronsoane() {
    const piese = [0, 1].map((i) => Object.assign(B.vino(grup(tronson()), -0.6 + i * 2.6, 0, 4.6, i), { sus: 2 }));
    const urmatorul = () => {
      // Brațul se ridică și lasă loc sub el.
      const v = M.varf(), y = 0.24 + M.tronsoane() * 2;
      gsap.to(M.cap.position, { y: inaltMacara(M.tronsoane()) + 2, duration: 0.8, ease: 'power1.inOut', onStart: sunet.sus });
      const loc = B.loc(0.85, 2, 0.85, v.x, y + 1, v.z);
      B.seteaza(piese, [loc], (p) => {
        A.sta();
        p.pus = true;
        const t = B.du(p, V(v.x, y, v.z), () => {
          A.sterge(loc);
          M.pune(p);
          sunet.prinde();
          A.bine(M.varf());
          if (M.tronsoane() < TRONSOANE.mare) { urmatorul(); A.cere('tronson', 'bloc-maisus'); } else { vedere(1); gsap.delayedCall(0.8, aduce); }
        }, 0.6);
        return t;
      });
    };
    urmatorul();
    A.cere('tronson', 'bloc-maisus');
  }
  gsap.delayedCall(0.3, aduce);
  return obisnuit(A, B, { cadru(s, timp) { B.cadru(s, timp); nr.cadru(); }, pas: () => B.muta.apasa(B.libere()[0]), proba: () => ({ ...B.proba(), etaj: n, tronsoane: M.tronsoane() }) });
}

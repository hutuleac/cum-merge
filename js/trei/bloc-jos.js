// Etapele 1–3 ale blocului: groapa adâncă, fundația dintr-o singură placă, macaraua.
import { T, S, grup } from './santier.js';
import { groapa, turnare } from './casa-jos.js';
import { radier, plasa, mustati, subsol, umplutura, FUND, GROS, RL, RA } from './bloc-straturi.js';
import { macara, tronson, contragreutate } from './macara.js';
import { banc, cifre } from './bloc-banc.js';
import { ADANC, MACARA, TRONSOANE, GREUTATI, aplecare, inaltMacara } from '../bloc.js';
import { apropie } from '../dinamica.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

// ---- 1. groapa: patru camioane, nu unul, ca la casă ----
export function groapaAdanca(A) {
  const nr = cifre(A), e = groapa(A, {
    cupe: 1, adanc: ADANC, cere: ['bloc-sapa', 'bloc-incarca'],
    plecat(n) { sunet.cioc(); nr.pune(n, V(-3.6 + n * 1.45, 0.2, 4), { fond: '#ffc42e' }); },
    gata: () => A.bravo('bloc-plin', 2.6),
  });
  return { ...e, cadru(s) { e.cadru(s); nr.cadru(); } };
}

// ---- 2. fundația: două plase și mustățile, apoi două betoniere ----
export function fundatiaMare(A) {
  const { L, scena, bucati } = A, ud = S.betonUd.clone(), beton = radier(ud), B = banc(A, { sus: 0.6, tavan: 4, perete: -8, aproape: 260 });
  beton.nivel(0);
  scena.add(beton);
  A.priveste([1.2, 14.8, 15.6], [0.2, -0.4, 0.7]);
  const straturi = [plasa(), plasa(), mustati()], inalt = [FUND + 0.1, FUND + GROS - 0.12, FUND + 0.12];
  const piese = straturi.map((o, i) => Object.assign(B.vino(grup(o), i === 2 ? 0 : (i ? 3.4 : -3.4), 0.2, i === 2 ? 5 : 5.7, i, i === 2 ? 0.5 : 0.42), { fel: i < 2 ? 'plasa' : 'mustati' }));
  const loc = B.loc(RL, 0.12, RA, 0, FUND + 0.15, 0);
  let turn = null, puse = 0, plasePuse = 0;
  B.seteaza(piese, [loc], (p) => {
    A.sta();
    p.pus = true;
    const y = p.fel === 'plasa' ? inalt[plasePuse++] : inalt[2];
    B.du(p, V(0, y, 0), () => {
      sunet.prinde(); sunet.buf();
      bucati.praf(V(0, FUND + 0.2, 0), { cat: 14, raza: 3, marime: 1.3, culoare: '#8a6446' });
      if (++puse < 3) { A.cere('fier', 'bloc-fier'); return; }
      A.sterge(loc);
      A.priveste([3.4, 11, 15.4], [-0.2, -0.2, -1], 1.5);
      toarna(0);
    }, 2.6);
  });
  // O placă groasă cere mult beton: două betoniere, una după alta.
  function toarna(i) {
    turn = turnare(A, { nivel: (k) => beton.nivel((i + k) / 2), sus: FUND + GROS + 0.1, durata: 2.8, cere: 'bloc-toarna', gata() { if (i) gsap.delayedCall(1, intareste); else gsap.delayedCall(2.3, () => toarna(1)); } });
  }
  function intareste() {
    gsap.to(ud.color, { r: S.beton.color.r, g: S.beton.color.g, b: S.beton.color.b, duration: 1.4 });
    const s = subsol(), u = umplutura();
    s.position.y = 5;
    u.position.y = -1.5;
    gsap.delayedCall(1.3, () => {
      piese.forEach((p) => { p.visible = false; });
      scena.add(s, u);
      gsap.to(s.position, { y: 0, duration: 0.9, ease: 'power2.in', onComplete() { sunet.buf(); bucati.praf(V(0, 0, 2.5), { cat: 18, raza: 3.4, marime: 1.5, culoare: '#c9b7a0' }); gsap.to(u.position, { y: 0, duration: 0.8 }); } });
    });
    gsap.delayedCall(2.2, () => { A.priveste([2.6, 8, 15], [0, 0, 0], 1.6); A.bravo('bloc-placa', 2.6); });
  }
  A.cere('fier', 'bloc-fier');
  return {
    cadru(s, timp) { B.cadru(s, timp); turn?.cadru(s); },
    jos(e) { if (A.stare === 'fier') B.muta.jos(e); else turn?.jos(e); },
    misca: (e) => B.muta.misca(e),
    sus(e) { B.muta.sus(e); turn?.sus(e); },
    arata(stare) { if (stare === 'fier') B.arata(); else turn.arata(); },
    pas(stare) { if (stare === 'fier') { const p = B.libere()[0]; B.muta.apasa(p); } else turn.pas(); },
    proba: () => ({ ...B.proba(), ...turn?.proba() }),
  };
}

// ---- 3. macaraua: tronsoanele, apoi contragreutatea ----
export function macaraua(A) {
  const { L, scena } = A, M = macara(2, { cuBrat: false }), B = banc(A, { sus: 1, tavan: 9.5, perete: 3, aproape: 190 }), nr = cifre(A);
  scena.add(M.tot);
  A.priveste([1.2, 6.6, 23], [-0.4, 4.1, 0]);
  let tinta = 0, sarcina = null, atarna = false, loc = null, cate = null;
  const inclinat = { x: 0, v: 0 };

  function tronsoane() {
    const piese = [0, 1].map((i) => B.vino(grup(tronson(), cutieNevazuta(1, 2, 1, 1)), 0.6 + i * 2.6, 0, 3.6, i));
    urmatorul(piese);
  }
  function urmatorul(piese) {
    const v = M.varf();
    loc = B.loc(0.85, 2, 0.85, v.x, 0.24 + M.tronsoane() * MACARA.tronson + 1, v.z);
    B.seteaza(piese, [loc], (p) => {
      A.sta();
      p.pus = true;
      B.du(p, V(v.x, 0.24 + M.tronsoane() * MACARA.tronson, v.z), () => {
        A.sterge(loc);
        M.pune(p);
        sunet.prinde();
        A.bine(M.varf());
        if (M.tronsoane() < TRONSOANE.mica) { urmatorul(piese); A.cere('tronson', 'bloc-tronson'); } else gsap.delayedCall(0.8, bratul);
      }, 1.2);
    });
  }
  function bratul() {
    // Brațul vine de sus și se așază pe turn.
    M.montezBratul();
    M.odihna.set(MACARA.x + GREUTATI.laDistanta, 0, 0.6);
    M.cadru(9);
    gsap.from(M.cap.position, { y: inaltMacara(4) + 7, duration: 1.2, ease: 'bounce.out', onComplete: sunet.prinde });
    gsap.delayedCall(1.7, () => {
      // Prinde o sarcină grea: fără contragreutate, se apleacă.
      sarcina = grup(contragreutate());
      sarcina.children[0].scale.set(1.9, 1.5, 1.6);
      sarcina.position.set(MACARA.x + GREUTATI.laDistanta, 0.65, 0.6);
      scena.add(sarcina);
      atarna = true;
      tinta = aplecare(0);
      sunet.scartie();
    });
    gsap.delayedCall(3.1, greutatile);
  }
  function greutatile() {
    const piese = [0, 1, 2].map((i) => B.vino(grup(contragreutate(), cutieNevazuta(1.2, 1.2, 1.2, 0)), -2.6 + i * 1.9, 0.45, 4.2, i));
    const pune = () => {
      const q = M.cap.localToWorld(M.locGreutate(M.greutati()));
      loc = B.loc(0.7, 0.95, 0.95, q.x, q.y, q.z);
      B.seteaza(piese, [loc], (p) => {
        A.sta();
        p.pus = true;
        const la = M.cap.localToWorld(M.locGreutate(M.greutati()));
        B.du(p, la, () => {
          A.sterge(loc);
          p.children[1].removeFromParent();
          M.greutate(p);
          sunet.buf(); sunet.scartie();
          const n = M.greutati();
          tinta = aplecare(n);
          cate?.sterge();
          cate = nr.pune(n, () => M.cap.localToWorld(M.locGreutate(1).add(V(0, -1.15, 0))), { fond: '#ffc42e' });
          if (n < GREUTATI.cate) gsap.delayedCall(1.1, () => { pune(); A.cere('greutate', 'bloc-greutate'); }); else gsap.delayedCall(1.2, ridica);
        }, 1.2);
      });
    };
    pune();
    A.cere('greutate', 'bloc-greutate');
  }
  function ridica() {
    // Acum ridică drept.
    A.bine(M.varf());
    sunet.sus();
    M.odihna.y = 1;
    gsap.to(sarcina.position, { y: 4.6, duration: 1.6, ease: 'power1.inOut' });
    gsap.delayedCall(1.8, () => { gsap.to(sarcina.position, { y: 0.65, duration: 1.8, delay: 1.4, ease: 'power1.inOut' }); A.bravo('bloc-drept', 2.8); });
  }
  tronsoane();
  A.cere('tronson', 'bloc-tronson');
  return {
    cadru(s, timp) {
      B.cadru(s, timp);
      apropie(inclinat, tinta * 0.017, 4, s);
      M.turn.rotation.z = -inclinat.x;
      if (atarna) {
        // Cârligul rămâne prins de sarcină, chiar dacă turnul se apleacă.
        M.turn.updateMatrixWorld(true);
        const q = M.turn.worldToLocal(V(sarcina.position.x, sarcina.position.y + 0.95, sarcina.position.z));
        M.carlig.set(q.x + MACARA.x, q.y, q.z + MACARA.z);
        M.aseaza();
      }
      nr.cadru();
    },
    jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    arata: () => B.arata(),
    pas: () => B.muta.apasa(B.libere()[0]),
    proba: () => ({ ...B.proba(), tronsoane: M.tronsoane(), greutati: M.greutati() }),
  };
}
const cutieNevazuta = (l, h, a, y) => { const o = grup(contragreutate()).children[0]; o.scale.set(l / 0.62, h / 0.85, a / 0.85); o.position.y = y; o.visible = false; return o; };

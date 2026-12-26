// Etapa 13 a blocului: locul de joacă. Fiecare joacă intră în urmele care au tot atâtea găuri câte picioare are ea; apoi rândul de pomi.
import { S, T, grup, corp, cutie, cilindru, prinde, sir, topeste } from './santier.js';
import { bara, macara } from './macara.js';
import { locuit } from './bloc-scari.js';
import { banc } from './bloc-banc.js';
import { ursul } from './casa-urs.js';
import { strada, copac, parcul } from './bloc-parc.js';
import { COPACI, JOACA, POMI, RANDURI, TRONSOANE } from '../bloc.js';
import { amesteca } from '../logica.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), MACARAUA = { x: 4.5, z: -3.4 }, MIC = 0.55;
export const VECINI = [{ blana: '#6b4a34', vesta: '#3f8fd0' }, { blana: '#c99a5c', vesta: '#d6447f' }, { blana: '#8d9299', vesta: '#4c9a4a' }, { blana: '#a5673a', vesta: '#f0b429' }];
export const vecin = (i) => { const u = ursul({ ...VECINI[i], mic: true }); u.casca.visible = false; return u; };
const cauciuc = new T.MeshStandardMaterial({ color: '#c96a4a', roughness: 0.95, metalness: 0 }), mov = new T.MeshStandardMaterial({ color: '#8a5cc0', roughness: 0.5, metalness: 0 });

// ---- jocurile ---- Originea e pe pământ, la mijloc; `PICIOARE` spune unde calcă fiecare.
const PICIOARE = { balansoar: [[0, 0]], tobogan: [[-0.95, 0.3], [-0.95, -0.3], [1.05, 0]], leagan: [[-0.98, 0.5], [-0.98, -0.5], [0.98, 0.5], [0.98, -0.5]] };
export const LOC = { balansoar: V(5.6, 0, 4.4), leagan: V(8.2, 0, 2.6), tobogan: V(10.9, 0, 4) }, CARLIG = { balansoar: 1.15, leagan: 2, tobogan: 2 };
const TOP = 1.8, LANT = 1.32; // bara leagănului și cât de jos atârnă scaunul
export const FACE = {
  balansoar() {
    const scandura = topeste(grup(cutie(2.5, 0.07, 0.3, S.galben), [-1, 1].map((k) => [cutie(0.34, 0.05, 0.36, S.rosu, [k * 1.02, 0.06, 0]), cilindru(0.022, 0.3, S.negru, [k * 0.7, 0.18, 0], 'y', 0.022, 8), cilindru(0.025, 0.34, S.negru, [k * 0.7, 0.33, 0], 'z', 0.025, 8)])));
    scandura.position.y = 0.52;
    return Object.assign(grup(topeste(grup(cilindru(0.16, 0.5, S.joaca, [0, 0.25, 0], 'y', 0.09, 16), cilindru(0.06, 0.4, S.joaca, [0, 0.47, 0], 'z', 0.06, 12))), scandura), { misca: scandura });
  },
  leagan() {
    const scaun = topeste(grup(cutie(0.62, 0.05, 0.3, S.rosu, [0, -LANT, 0]), [-1, 1].map((k) => cilindru(0.016, LANT, S.negru, [k * 0.28, -LANT / 2, 0], 'y', 0.016, 6))));
    scaun.position.y = TOP;
    return Object.assign(grup(topeste(grup(PICIOARE.leagan.map(([x, z]) => bara([x, 0, z], [x * 0.96, TOP + 0.03, 0], 0.09, S.joaca)), cilindru(0.055, 2.05, S.joaca, [0, TOP, 0], 'x', 0.055, 12))), scaun), { misca: scaun });
  },
  tobogan() {
    const l = Math.hypot(1.55, 0.93), u = -Math.atan2(0.93, 1.55), jgheab = (z, g, h, y, m) => cutie(l, h, g, m, [0.17, 0.695 + y, z], [0, 0, u]);
    return topeste(grup(
      PICIOARE.tobogan.slice(0, 2).map(([x, z]) => bara([x, 0, z], [x, 1.72, z], 0.08, S.joaca)), sir(5, (i) => cilindru(0.025, 0.6, S.galben, [-0.95, 0.2 + i * 0.2, 0], 'z', 0.025, 8)),
      cutie(0.42, 0.06, 0.66, S.galben, [-0.78, 1.15, 0]), [-1, 1].map((k) => [bara([-0.95, 1.7, k * 0.3], [-0.5, 1.32, k * 0.3], 0.05, S.joaca), jgheab(k * 0.24, 0.05, 0.17, 0.06, S.rosu)]),
      jgheab(0, 0.46, 0.05, 0, S.portocaliu), cutie(0.36, 0.05, 0.46, S.portocaliu, [1.1, 0.225, 0]), [-1, 1].map((k) => cutie(0.36, 0.12, 0.05, S.rosu, [1.1, 0.26, k * 0.24])), cutie(0.1, 0.22, 0.3, S.joaca, [1.05, 0.11, 0]),
    ));
  },
};
// Covorul de cauciuc, același la toate, cu câte o gaură pentru fiecare picior.
const covorul = (fel) => { const g = topeste(grup(cutie(2.5, 0.05, 1.6, cauciuc, [0, 0.025, 0]), PICIOARE[fel].map(([x, z]) => [cilindru(0.24, 0.04, S.beton, [x, 0.065, z], 'y', 0.24, 20), cilindru(0.15, 0.02, S.negru, [x, 0.08, z], 'y', 0.15, 18)]))); return g; }, covor = (fel) => { const g = covorul(fel); g.position.copy(LOC[fel]); return g; };

// ---- pomii ----
const bila = (r, m, loc) => corp(new T.SphereGeometry(r, r > 0.1 ? 18 : 9, r > 0.1 ? 13 : 7), m, loc); // de departe ajung bile mai simple
const POM = {
  brad: () => topeste(grup(cilindru(0.09, 0.4, S.trunchi, [0, 0.2, 0], 'y', 0.08, 10), sir(3, (i) => cilindru(0.62 - i * 0.14, 0.75, S.frunze, [0, 0.65 + i * 0.42, 0], 'y', 0.03, 18)))),
  mar: () => topeste(grup(cilindru(0.1, 0.85, S.trunchi, [0, 0.42, 0], 'y', 0.07, 10), [[0, 1.3, 0, 0.5], [0.33, 1.1, 0.08, 0.34], [-0.33, 1.12, 0.02, 0.34]].map(([x, y, z, r]) => bila(r, S.frunze2, [x, y, z])), [[-0.3, 1.2, 0.36], [0.05, 1.5, 0.43], [0.38, 1.14, 0.38], [0.08, 1.12, 0.48], [-0.12, 1.36, 0.47]].map((p) => bila(0.075, S.rosu, p)))),
  tufa: () => topeste(grup([[0, 0.32, 0, 0.36], [0.3, 0.24, 0.04, 0.26], [-0.3, 0.24, 0.02, 0.26]].map(([x, y, z, r]) => bila(r, S.tufa, [x, y, z])), [[-0.32, 0.36, 0.24], [-0.05, 0.5, 0.29], [0.2, 0.34, 0.31], [0.38, 0.34, 0.24], [0, 0.26, 0.35]].map((p) => bila(0.065, mov, p)))),
};
const locPom = (i) => V(5.8 + i * 1.35, 0, -1.7);
let alesi = [...RANDURI[0]].map((c) => POMI['AB'.indexOf(c)]); // rândul copilului rămâne și la mutarea locatarilor
const pune = (o, v) => { o.position.copy(v); return o; };
const randul = () => topeste(grup(alesi.map((f, i) => pune(POM[f](), locPom(i)))));
export const leaganul = () => { const o = FACE.leagan(); return Object.assign(grup(covorul('leagan'), o), { misca: o.misca }); };
// Curtea gata făcută; `joaca` sunt jocurile ei, după nume. `fel`: 'joaca' = cum o lasă etapa 13, 'gol' = parcul de la începutul etapei 18, fără leagăn, 'parc' = cu tot ce pune ea.
export function curtea(fel = 'joaca') {
  const feluri = Object.keys(JOACA).filter((f) => fel !== 'gol' || f !== 'leagan'), joaca = Object.fromEntries(feluri.map((f) => [f, pune(FACE[f](), LOC[f])]));
  return Object.assign(grup(topeste(grup(feluri.map(covor))), Object.values(joaca), randul(), fel === 'gol' ? [strada(), copac(COPACI[0])] : [], fel === 'parc' ? parcul() : []), { joaca });
}

// Un urs așezat: picioarele înainte, mâinile spre lanț sau spre mâner.
export const asezat = (u, brate) => { u.scale.setScalar(MIC); u.picioare.forEach((p) => { p.rotation.x = -1.35; }); u.brate.forEach((b, i) => { b.rotation.set(brate === 'sus' ? 0 : -1.25, 0, brate === 'sus' ? (i ? 1 : -1) * 2.5 : 0); }); return u; };

// Toată lumea la joacă: unul în leagăn, doi pe balansoar, unul pe tobogan. Cine nu e deja afară iese pe ușă. Întoarce ce se mișcă la fiecare cadru.
export function laJoaca({ scena }, joaca, ursi = sir(4, vecin)) {
  const seJoaca = [];
  const usa = [1.05, 0.1, 2.75], drum = (i, la) => { const u = ursi[i]; if (!u.parent) { scena.add(u); u.position.set(...usa); u.visible = false; } u.scale.setScalar(MIC); gsap.delayedCall(0.6 + i * 0.5, () => { u.visible = true; }); return new Promise((gata) => gsap.delayedCall(0.6 + i * 0.5, () => gsap.delayedCall(u.mergi([[1.05 + i * 0.2, 0.05, 5.6], ...la], 3.4), gata))); };
  const t0 = LOC.tobogan, b0 = LOC.balansoar, l0 = LOC.leagan;
  drum(0, [[l0.x - 0.6, 0.05, 5.4], [l0.x, 0.05, l0.z + 0.7]]).then(() => {
    const u = asezat(ursi[0], 'sus'), s = joaca.leagan.misca;
    s.add(u); u.position.set(0, -LANT - 0.08, 0.02); u.rotation.y = 0;
    seJoaca.push((t) => { s.rotation.x = 0.55 * Math.min(1, t / 3) * Math.sin(t * 2.6); });
  });
  Promise.all([drum(1, [[b0.x - 1, 0.05, b0.z + 0.7]]), drum(2, [[b0.x + 1, 0.05, 5.8], [b0.x + 1, 0.05, b0.z + 0.7]])]).then(() => {
    const s = joaca.balansoar.misca;
    [1, 2].forEach((i, k) => { const u = asezat(ursi[i]), x = k ? 1.02 : -1.02; s.add(u); u.position.set(x, -0.02, 0); u.rotation.y = k ? -Math.PI / 2 : Math.PI / 2; });
    seJoaca.push((t) => { s.rotation.z = 0.24 * Math.min(1, t) * Math.sin(t * 2.4); });
  });
  const u = ursi[3], scara = [t0.x - 1.3, 0.05, t0.z];
  const jos = () => {
    const m = u.mergi([scara], 3.2);
    gsap.delayedCall(m, () => {
      gsap.to(u.rotation, { y: Math.PI / 2, duration: 0.1 });
      gsap.timeline().to(u.position, { x: t0.x - 1.12, y: 1.18, duration: 1, ease: 'none', onUpdate() { u.picioare.forEach((p, i) => { p.rotation.x = -0.5 + (i ? 1 : -1) * 0.5 * Math.sin(this.progress() * 15); }); u.brate.forEach((b) => { b.rotation.x = -1.6; }); } })
        .to(u.position, { x: t0.x - 0.62, duration: 0.3, onComplete() { asezat(u, 'sus'); u.position.y = 1.12; sunet.aer(); } })
        .to(u.position, { x: t0.x + 0.95, y: 0.17, duration: 0.75, ease: 'power2.in' }).to(u.position, { x: t0.x + 1.35, y: 0.1, duration: 0.2 })
        .call(() => { sunet.hihi(); u.picioare.forEach((p) => { p.rotation.x = 0; }); u.brate.forEach((b, i) => b.rotation.set(0, 0, (i ? 1 : -1) * 0.35)); u.position.y = 0.05; u.sare(1); gsap.delayedCall(0.5, () => { gsap.delayedCall(u.mergi([[t0.x + 1.1, 0.05, t0.z + 1.1], [t0.x - 1.3, 0.05, t0.z + 1.1]], 3.2), jos); }); });
    });
  };
  drum(3, [[t0.x - 1.4, 0.05, 5.9]]).then(jos);
  return (s) => seJoaca.forEach((f) => f((f.t = (f.t ?? 0) + s)));
}

export function curteaNoua(A) {
  const { scena } = A, M = macara(TRONSOANE.mica, MACARAUA), B = banc(A, { macara: M, tavan: 6.4, sus: 1, perete: -1.8, aproape: 190, rezerva: 130 }), feluri = Object.keys(JOACA), rand = amesteca(RANDURI)[0], doi = amesteca(POMI);
  alesi = [...rand].map((c) => doi['AB'.indexOf(c)]);
  locuit(A);
  A.L.lumineaza(3.5);
  A.priveste([3.7, 9, 27], [3.7, 4, 0]);
  M.odihna.set(8.5, 0, 0.5);
  M.tot.position.x = 34;
  scena.add(M.tot);
  sunet.camion();
  gsap.to(M.tot.position, { x: MACARAUA.x, duration: 1.5, ease: 'power2.out' });
  feluri.forEach((f, i) => { const c = covor(f); scena.add(c); gsap.from(c.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: 0.5 + i * 0.15, ease: 'back.out(1.5)' }); });
  let bun = () => B.libere()[0], pomi = [], n = rand.length - 2;
  const inapoi = (p, loc, stare, id) => { sunet.hihi(); B.muta.inapoi(p); gsap.delayedCall(0.9, () => { loc.visible = true; A.cere(stare, id, false); }); };

  // ---- jocurile ----
  const locuri = feluri.map((f) => { const o = B.loc(2.5, 0.06, 1.6, LOC[f].x, 0.13, LOC[f].z, { fel: f }); return o; }), joaca = {};
  const piese = amesteca(feluri).map((f, i) => Object.assign(B.vino(grup(joaca[f] = FACE[f](), prinde(2.2, 1.6, 0.8, [0, 0.8, 0])), -2.6 + i * 2.7, 0.03, 5.6, i + 5, 0.92), { fel: f, sus: CARLIG[f] }));
  B.seteaza(piese, locuri, (p, t) => {
    const loc = t ?? B.goale()[0];
    A.sta();
    loc.visible = false;
    B.du(p, LOC[loc.fel], () => {
      if (p.fel === loc.fel) {
        sunet.prinde();
        p.pus = loc.plin = true;
        A.bucati.praf(LOC[p.fel], { cat: 8, raza: 1, tare: 0.4 });
        A.bine(V(LOC[p.fel].x, 1.4, LOC[p.fel].z + 0.6));
        gsap.delayedCall(1, B.libere().length ? () => A.cere('joaca', 'bloc-joaca') : () => { locuri.forEach(A.sterge); A.alege('joaca', LOC.leagan, pomii); });
        return;
      }
      // Picioarele nu nimeresc găurile: se clatină.
      sunet.boing();
      gsap.to(p.rotation, { z: 0.16, duration: 0.16, repeat: 5, yoyo: true, onComplete() { p.rotation.z = 0; } });
      gsap.delayedCall(1.1, () => inapoi(p, loc, 'joaca', 'bloc-picioare'));
    }, 1.2);
  });
  gsap.delayedCall(1.8, () => A.cere('joaca', 'bloc-joaca'));

  // ---- pomii ---- Rândul „cântă”: fiecare fel sare cu sunetul lui.
  const canta = () => pomi.forEach((o, i) => gsap.to(o.position, { y: 0.35, duration: 0.14, delay: i * 0.24, repeat: 1, yoyo: true, onStart: () => sunet.ton(rand[i] === 'A' ? 392 : 587) }));
  function pomii() {
    pomi = alesi.slice(0, n).map((f, i) => { const o = pune(POM[f](), locPom(i)); scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, delay: i * 0.2, ease: 'back.out(1.8)', onStart: () => sunet.ton(rand[i] === 'A' ? 392 : 587) }); return o; });
    gsap.delayedCall(1.4, urmatorulPom);
  }
  function urmatorulPom() {
    const la = locPom(n), loc = B.loc(1.1, 1.7, 0.6, la.x, 0.85, la.z), pe = amesteca(POMI).map((f, i) => Object.assign(B.vino(grup(POM[f](), prinde(1.3, 1.6, 0.8, [0, 0.8, 0])), -2.2 + i * 2.3, 0.03, 5.4, i, 1.1), { fel: f, sus: f === 'tufa' ? 0.8 : 1.9 }));
    bun = () => pe.find((p) => p.fel === alesi[n]);
    B.seteaza(pe, [loc], (p) => {
      A.sta();
      loc.visible = false;
      B.du(p, la, () => {
        if (p.fel === alesi[n]) {
          sunet.prinde();
          p.pus = true;
          pe.forEach((o) => { if (o !== p) A.sterge(o); });
          A.sterge(loc);
          pomi.push(p);
          A.bine(V(la.x, 1.5, la.z + 0.6));
          gsap.delayedCall(1, ++n < rand.length ? urmatorulPom : final);
          return;
        }
        pomi.push(p);
        canta();
        pomi.pop();
        gsap.delayedCall(0.5 + n * 0.24, () => { gsap.to(p.scale, { x: 1.1, y: 1.1, z: 1.1, duration: 0.5 }); inapoi(p, loc, 'pomi', 'bloc-altpom'); });
      }, 1.2);
    });
    A.cere('pomi', 'bloc-pom');
  }

  // ---- toată lumea la joacă ----
  let seJoaca = null;
  function final() {
    A.sta();
    B.seteaza([], [], () => {});
    // De aici rândul nu se mai mișcă: dintr-o singură bucată se desenează mai repede.
    pomi.forEach(A.sterge);
    scena.add(randul());
    M.odihna.set(20, 0, -8);
    sunet.camion();
    gsap.to(M.tot.position, { x: 36, duration: 2.2, delay: 0.5, ease: 'power1.in', onComplete() { A.sterge(M.tot); } });
    seJoaca = laJoaca(A, joaca);
    gsap.delayedCall(4.6, () => A.bine(V(LOC.leagan.x, 2.4, LOC.leagan.z + 1)));
    gsap.delayedCall(6, () => A.bravo('bloc-curte', 5.2));
  }
  return {
    cadru(s, timp) { B.cadru(s, timp); if (M.tot.parent) M.cadru(s); seJoaca?.(s); },
    jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: () => B.arata(),
    pas() { const p = bun(); if (p) B.pune(p, B.goale().find((l) => l.fel === p.fel) ?? null); },
    proba: () => ({ ...B.proba(), bun: bun()?.fel, n }),
  };
}

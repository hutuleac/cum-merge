// Etapa 18 a blocului: parcul. Nisipul la umbră, leagănul cu loc în jur, gardul spre stradă, apoi aleea trasă cu degetul.
import { S, T, grup, corp, cutie, cilindru, sir, topeste, prinde, intins } from './santier.js';
import { banc, insira } from './bloc-banc.js';
import { locuit } from './bloc-scari.js';
import { vecin, leaganul, laJoaca, LOC, asezat } from './bloc-curte.js';
import { COPACI, COROANA, umbraLa, eUmbra } from '../bloc.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
export const CURTE_MIJLOC = 9.4; // mijlocul străzii
const laUmbra = (c) => { const u = umbraLa(c, COROANA.h); return V(u.x, 0, u.z); };
export const NISIP = laUmbra(COPACI[0]), BANCA = laUmbra(COPACI[1]), GARD = 6.7;
export const VEDE_PARCUL = [[8.2, 11, 22.5], [8, 0.4, 3.6]];

// ---- ce e în parc ----
export const mic = (r, m, loc) => corp(new T.SphereGeometry(r, 16, 11), m, loc);
export const copac = (c) => { const g = topeste(grup(cilindru(0.16, 1.9, S.trunchi, [0, 0.95, 0], 'y', 0.11, 12), [[0, 2.5, 0, 0.78], [0.42, 2.25, 0.1, 0.5], [-0.42, 2.28, 0.05, 0.5], [0, 2.3, -0.35, 0.5]].map(([x, y, z, r]) => mic(r, S.frunze2, [x, y, z])))); g.position.set(c.x, 0, c.z); return g; };
export const nisipar = () => topeste(grup(cutie(1.7, 0.14, 1.3, S.nisip, [0, 0.09, 0]), [-1, 1].map((k) => [cutie(1.86, 0.24, 0.14, S.usa2, [0, 0.12, k * 0.68]), cutie(0.14, 0.24, 1.36, S.usa2, [k * 0.86, 0.12, 0])]), cilindru(0.2, 0.2, S.nisip, [0.45, 0.24, 0.1], 'y', 0.12, 14), cilindru(0.13, 0.2, S.rosu, [-0.5, 0.26, 0.25], 'y', 0.16, 14)));
export const banca = () => topeste(grup(sir(3, (i) => cutie(1.5, 0.05, 0.13, S.scandura, [0, 0.42, -0.15 + i * 0.16])), [0, 1].map((i) => cutie(1.5, 0.13, 0.05, S.scandura, [0, 0.62 + i * 0.2, -0.27])), [-1, 1].map((k) => [cutie(0.08, 0.42, 0.42, S.negru, [k * 0.58, 0.21, 0]), cutie(0.08, 0.5, 0.06, S.negru, [k * 0.58, 0.63, -0.31])])));
export const gardul = (l) => topeste(grup([0.32, 0.62].map((y) => cutie(l, 0.08, 0.06, S.toc, [0, y, 0])), sir(Math.round(l / 0.36), (i) => cutie(0.13, 0.86, 0.05, S.toc, [-l / 2 + 0.18 + i * 0.36, 0.43, 0.05]))));
export const peLangaStrada = (z) => Math.abs(z - CURTE_MIJLOC) > 2;
export function strada() {
  const asfalt = new T.MeshStandardMaterial({ color: '#5d6468', roughness: 0.95, metalness: 0 }), g = grup(intins(90, 2.6, asfalt, 0, 0.035, CURTE_MIJLOC), intins(90, 0.5, S.beton, 0, 0.045, CURTE_MIJLOC - 1.55), topeste(grup(sir(24, (i) => intins(1.1, 0.12, S.toc, -30 + i * 2.7, 0.05, CURTE_MIJLOC)))));
  g.traverse((o) => { o.castShadow = false; });
  return g;
}
export function masinuta(m = S.rosu) {
  const roti = [-0.62, 0.62].flatMap((x) => [-0.46, 0.46].map((z) => { const o = topeste(grup(cilindru(0.24, 0.16, S.negru, [0, 0, 0], 'z', 0.24, 16), cutie(0.26, 0.07, 0.18, S.tabla))); o.position.set(x, 0.24, z); return o; })), g = grup(topeste(grup(cutie(2.05, 0.42, 1, m, [0, 0.48, 0]), cutie(1.1, 0.4, 0.88, S.sticla, [0.1, 0.86, 0]), cutie(1, 0.07, 0.9, m, [0.1, 1.08, 0]), [-1, 1].map((k) => cutie(0.05, 0.13, 0.2, S.galben, [-1.03, 0.52, k * 0.32])))), ...roti);
  let x = null;
  return Object.assign(g, { cadru() { if (x !== null) roti.forEach((r) => { r.rotation.z -= (g.position.x - x) / 0.24; }); x = g.position.x; } });
}
// Dalele aleii: puse de copil sau, la o pornire directă, drumul de aici.
const DALE = 170;
let alee = [];
const ALEEA = [[1.05, 5.5], [3.9, 5.5], [5.6, 5.6], [8.2, 5.6], [10.9, 5.6]], RAMURI = [[[3.9, 5.5], [3.9, 1.6]], [[8.2, 5.6], [8.2, 4]]];
const intre = (a, b) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.52)); return sir(n, (i) => [a[0] + ((b[0] - a[0]) * (i + 1)) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n]); };
const drumul = () => [...ALEEA.slice(1).flatMap((p, i) => intre(ALEEA[i], p)), ...RAMURI.flatMap(([a, b]) => intre(a, b))];
export function dalele(puncte = []) {
  const o = new T.InstancedMesh(new T.CylinderGeometry(0.25, 0.27, 0.07, 14), S.beton, DALE), m = new T.Matrix4();
  o.count = 0; o.receiveShadow = true; o.frustumCulled = false;
  o.adauga = ([x, z]) => { if (o.count === DALE) return; m.makeRotationY(x * 7 + z); m.setPosition(x, 0.06, z); o.setMatrixAt(o.count++, m); o.instanceMatrix.needsUpdate = true; };
  puncte.forEach(o.adauga);
  return o;
}
// Tot ce adaugă etapa 18 curții.
export function parcul() {
  const n = nisipar(), g = gardul(8.6);
  n.position.copy(NISIP);
  g.position.set(8.6, 0, GARD);
  return grup(strada(), copac(COPACI[0]), n, g, dalele(alee.length ? alee : drumul()));
}

// ---- unde se pune o piesă ---- `locuri`: [{ id, la, bun }]; la un loc nepotrivit, `urmare(p, id)` arată ce se întâmplă și întoarce cât durează.
export function asaza(A, { piesa, locuri, marime = [2, 0.06, 1.5], id, urmare, bine, gata, de = [2.2, 6.1], perete = -4 }) {
  const B = banc(A, { tavan: 3, sus: 0.4, perete, aproape: 150, rezerva: 130 }), tinte = locuri.map((l) => B.loc(marime[0], marime[1], marime[2], l.la.x, 0.1, l.la.z, { fel: l.id, l }));
  const p = Object.assign(B.vino(grup(piesa, prinde(2, 1.2, 1, [0, 0.5, 0])), de[0], 0.03, de[1], 5, 0.8), { fel: 'piesa' });
  B.seteaza([p], tinte, (_, t) => {
    const loc = t ?? tinte[0];
    A.sta();
    loc.visible = false;
    B.du(p, loc.l.la, () => {
      if (loc.l.bun) {
        p.pus = true;
        sunet.prinde();
        A.bucati.praf(loc.l.la, { cat: 8, raza: 0.9, tare: 0.4 });
        A.bine(loc.l.la.clone().add(V(0, 1.2, 0.6)));
        tinte.forEach(A.sterge);
        B.seteaza([], [], () => {});
        gsap.delayedCall(bine?.(p) ?? 1, gata);
        return;
      }
      gsap.delayedCall(urmare(p, loc.l), () => { B.muta.inapoi(p); gsap.to(p.scale, { x: 0.8, y: 0.8, z: 0.8, duration: 0.5 }); gsap.delayedCall(0.9, () => { loc.visible = true; A.cere('parc', id[1], false); }); });
    }, 1.2);
  });
  gsap.delayedCall(0.9, () => A.cere('parc', id[0]));
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    // Mâna ia piesa și trece pe deasupra locurilor, fără să se oprească la cel bun.
    arata: () => arataMana(L2(A, p), L2(A, tinte[1] ?? tinte[0])),
    pas() { B.pune(p, tinte.find((t) => t.l.bun)); },
    proba: () => ({ ...B.proba(), bun: locuri.find((l) => l.bun).id }),
  };
}
const L2 = (A, o) => A.L.peEcran(o);
// Ceva pentru stat: la soare, ursul sare ars; la umbră rămâne.
const laLocUmbrit = (A, { piesa, copaci, locuri, id, copil, sta }) => (gata) => asaza(A, {
  piesa, id, gata, locuri: amesteca(locuri).map((la, i) => ({ id: i, la, bun: eUmbra(la, copaci) })),
  bine(p) { const t = copil.mergi([[p.position.x + 1.3, 0.05, p.position.z + 0.5]], 4.5) + 0.15; gsap.delayedCall(t, () => sta(copil, p)); return t + 0.8; },
  urmare(p) {
    const la = p.position, t = copil.mergi([[la.x + 1.2, 0.05, la.z + 0.4], [la.x, 0.2, la.z + 0.1]], 4.5);
    gsap.delayedCall(t, () => { sunet.boing(); copil.sare(2); A.bucati.praf(la, { cat: 6, raza: 0.6, tare: 0.5 }); });
    gsap.delayedCall(t + 0.7, () => { sunet.hihi(); copil.mergi([[la.x + 1.6, 0.05, la.z + 1]], 4); });
    return t + 1.3;
  },
});
const inNisip = (u, p) => { asezat(u); u.position.set(p.position.x - 0.1, 0.02, p.position.z + 0.05); u.rotation.y = 0; };
export const puneNisipul = (A, copil) => laLocUmbrit(A, { piesa: nisipar(), copaci: [COPACI[0]], locuri: [NISIP, BANCA, V(8.3, 0, 0.8)], id: ['bloc-nisip', 'bloc-frige'], copil, sta: inNisip });
export const puneBanca = (A, copil) => laLocUmbrit(A, { piesa: banca(), copaci: COPACI, locuri: [BANCA, V(8.3, 0, 0.6), V(12.3, 0, 5.4)], id: ['bloc-banca', 'bloc-frige'], copil, sta: (u, p) => { asezat(u); u.position.set(p.position.x, 0.26, p.position.z + 0.1); u.rotation.y = 0; } });

// Leagănul: scaunul se mișcă înainte și înapoi, deci are nevoie de loc.
const puneLeaganul = (A) => (gata) => {
  const o = leaganul(), balans = (tare, durata) => { const u = { t: 0 }; gsap.to(u, { t: durata, duration: durata, ease: 'none', onUpdate() { o.misca.rotation.x = tare * Math.sin(u.t * 3.2); }, onComplete: () => gsap.to(o.misca.rotation, { x: 0, duration: 0.3 }) }); };
  return asaza(A, {
    piesa: o, id: ['bloc-loc', 'bloc-loveste'], gata() { A.facut.curte.joaca.leagan = o; gata(); }, marime: [2.4, 0.06, 1.7],
    locuri: amesteca([{ id: 'liber', la: LOC.leagan, bun: true }, { id: 'pomi', la: V(11.3, 0, -0.75) }, { id: 'tobogan', la: V(10.9, 0, 5.25) }]),
    bine() { balans(0.75, 2); return 2.3; },
    urmare(p, l) {
      const spre = l.id === 'pomi' ? 1 : -1;
      gsap.timeline().to(o.misca.rotation, { x: -0.35 * spre, duration: 0.45, ease: 'sine.out' }).to(o.misca.rotation, { x: 0.62 * spre, duration: 0.45, ease: 'sine.in', onComplete() { sunet.boing(); A.bucati.scantei(p.position.clone().add(V(0, 0.8, -0.9 * spre))); } }).to(o.misca.rotation, { x: 0, duration: 0.7, ease: 'bounce.out' });
      gsap.delayedCall(1.3, sunet.hihi);
      return 1.9;
    },
  });
};

// Gardul: mingea fuge spre stradă.
const puneGardul = (A) => (gata) => {
  const minge = mic(0.24, S.rosu, [7.6, 0.28, 5.7]), masina = masinuta(S.albastru), piesa = gardul(2.2);
  minge.add(cutie(0.1, 0.5, 0.1, S.toc));
  masina.position.set(24, 0, CURTE_MIJLOC);
  A.scena.add(minge, masina);
  gsap.from(minge.position, { y: 3, duration: 0.7, ease: 'bounce.out' });
  const mare = (p, l) => { p.children[0].visible = false; const g = gardul(l.l); g.rotation.y = l.u; p.add(g); return g; };
  const ruleaza = (z, durata, ease = 'power1.in') => { gsap.to(minge.position, { z, duration: durata, ease }); gsap.to(minge.rotation, { x: `+=${(z - minge.position.z) / 0.24}`, duration: durata, ease }); };
  const parte = asaza(A, {
    piesa, id: ['bloc-gard', 'bloc-minge'], gata() { gsap.to(minge.position, { x: 9.6, z: 1.4, duration: 0.9 }); gata(); }, marime: [3, 0.06, 0.7],
    locuri: amesteca([{ id: 'strada', la: V(8.6, 0, GARD), bun: true, l: 8.6, u: 0 }, { id: 'bloc', la: V(4.1, 0, -0.6), l: 3, u: Math.PI / 2 }, { id: 'pomi', la: V(9.4, 0, -2.6), l: 6, u: 0 }]),
    bine(p) {
      mare(p, { l: 8.6, u: 0 });
      p.scale.setScalar(1);
      gsap.delayedCall(0.5, () => ruleaza(GARD - 0.35, 0.5));
      gsap.delayedCall(1, () => { sunet.poc(); ruleaza(4.9, 0.9, 'power2.out'); });
      gsap.to(masina.position, { x: -30, duration: 3.2, ease: 'none' });
      return 2.4;
    },
    urmare(p, l) {
      const g = mare(p, l);
      gsap.delayedCall(0.4, () => ruleaza(CURTE_MIJLOC - 0.2, 1.2));
      gsap.to(masina.position, { x: 9.9, duration: 1.5, delay: 0.3, ease: 'power2.out', onStart: sunet.frane });
      gsap.delayedCall(1.7, sunet.claxonDeJoaca);
      gsap.delayedCall(2.4, () => { ruleaza(5.7, 0.9, 'power2.out'); gsap.to(masina.position, { x: 24, duration: 1.4, ease: 'power1.in' }); });
      gsap.delayedCall(3.2, () => { A.sterge(g); p.children[0].visible = true; });
      return 3.2;
    },
  });
  return { ...parte, cadru(s, t) { parte.cadru(s, t); masina.cadru(); } };
};

// Aleea: dalele cresc sub deget, de la ultima pusă. E gata când ajunge la toate.
const JOCURI = [['nisip', [3.95, 1.5]], ['balansoar', [5.6, 5.3]], ['leagan', [8.2, 3.9]], ['tobogan', [10.9, 5.3]]];
const DREPTUNGHI = { x0: 0.6, x1: 12.6, z0: -0.4, z1: GARD - 0.5 };
const traseaza = (A) => (gata) => {
  const { L, scena } = A, dale = dalele(), pus = [], atinse = new Set(), inele = JOCURI.map(([, [x, z]]) => { const o = new T.Mesh(new T.TorusGeometry(0.62, 0.07, 8, 30), S.loc); o.rotation.x = -Math.PI / 2; o.position.set(x, 0.12, z); scena.add(o); return o; });
  let capat = [1.05, 5.5], trage = false, terminat = false;
  scena.add(dale);
  const pune = (p) => { capat = p; if (pus.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.4) || pus.length >= DALE - 40) return; pus.push(p); dale.adauga(p); sunet.cioc(); };
  pune(capat);
  // De la cea mai apropiată dală până la punct, din aproape în aproape.
  function du(p) {
    if (terminat) return;
    const q = pus.reduce((a, b) => (Math.hypot(b[0] - p[0], b[1] - p[1]) < Math.hypot(a[0] - p[0], a[1] - p[1]) ? b : a)), din = Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(capat[0] - p[0], capat[1] - p[1]) ? q : capat;
    if (Math.hypot(din[0] - p[0], din[1] - p[1]) < 0.45) return;
    const inainte = atinse.size;
    for (const d of intre(din, p)) {
      pune(d);
      JOCURI.forEach(([, j], i) => { if (atinse.has(i) || Math.hypot(d[0] - j[0], d[1] - j[1]) > 0.85) return; atinse.add(i); inele[i].visible = false; A.bine(V(j[0], 0.9, j[1])); });
    }
    if (atinse.size === JOCURI.length) { terminat = true; alee = pus; A.sta(); inele.forEach(A.sterge); gsap.delayedCall(0.9, gata); } else if (atinse.size > inainte) A.atins();
  }
  const punct = (e) => { const q = L.peSol(e, 0.06, -30), D = DREPTUNGHI; return [Math.max(D.x0, Math.min(D.x1, q.x)), Math.max(D.z0, Math.min(D.z1, q.z))]; };
  const urmatorul = () => JOCURI.map(([, j], i) => ({ j, i })).filter(({ i }) => !atinse.has(i)).sort((a, b) => Math.hypot(a.j[0] - capat[0], a.j[1] - capat[1]) - Math.hypot(b.j[0] - capat[0], b.j[1] - capat[1]))[0].j;
  gsap.delayedCall(0.4, () => A.cere('alee', 'bloc-alee'));
  return {
    cadru(s, t) { S.loc.opacity = 0.35 + 0.2 * Math.sin(t * 4); },
    // Atins un inel, aleea ajunge exact la el; în rest, urmează degetul.
    jos(e) { trage = true; const p = punct(e), l = JOCURI.find(([, j], i) => !atinse.has(i) && Math.hypot(j[0] - p[0], j[1] - p[1]) < 1.1); du(l ? l[1] : p); },
    misca(e) { if (trage) du(punct(e)); },
    sus() { trage = false; },
    arata() { const a = L.peEcran(V(capat[0], 0.1, capat[1])), j = urmatorul(); arataMana(a, L.peEcran(V(j[0], 0.1, j[1]))); },
    pas() { du(urmatorul()); },
    proba: () => ({ dale: pus.length, tinte: JOCURI.map(([id, j], i) => ({ id, pus: atinse.has(i), ...L.peEcran(V(j[0], 0.1, j[1])) })) }),
  };
};

export function parcNou(A) {
  const { scena, facut } = A, copil = vecin(3);
  locuit(A);
  A.L.lumineaza(7);
  A.priveste(...VEDE_PARCUL);
  copil.scale.setScalar(0.6);
  copil.position.set(3.4, 0.05, 5);
  scena.add(copil);
  let joaca = null;
  const S1 = insira(A, [puneNisipul(A, copil), puneLeaganul(A), puneGardul(A), traseaza(A)], () => {
    // Cine a stat în nisip rămâne acolo; ceilalți patru ies la joacă.
    joaca = laJoaca(A, facut.curte.joaca);
    gsap.delayedCall(4.4, () => A.bine(V(8.2, 2.6, 3.6)));
    gsap.delayedCall(5.6, () => A.bravo('bloc-parc', 4));
  });
  return { ...S1, cadru(s, t) { S1.cadru(s, t); joaca?.(s); } };
}

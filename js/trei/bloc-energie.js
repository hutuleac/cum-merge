// Etapele 15 și 19 ale blocului: bateria care se umple și se golește, apoi pana de curent.
import { S, T, grup, cilindru, sir, topeste } from './santier.js';
import { dupaSoare } from './bloc-soare.js';
import { locuit } from './bloc-scari.js';
import { insira, strat, insigna } from './bloc-banc.js';
import { vecin } from './bloc-curte.js';
import { masinuta, mic as bila, CURTE_MIJLOC } from './bloc-parc.js';
import { NORI, PERECHI, PANA, ACOPERIS, ETAJE, nivel, urmareLumina } from '../bloc.js';
import { amesteca } from '../logica.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import { URS, LIFT_MIC, FELINAR, BECULETE } from '../cerinte-bloc.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
export const VEDE_ACOPERISUL = [[0.2, 12.9, 21], [-0.6, 11.7, 0]], VEDE_BLOCUL = [[1.4, 7.4, 29], [0, 5.7, 0]];
const trece = (de, la, durata, f, gata) => { const u = { k: de }; gsap.to(u, { k: la, duration: durata, onUpdate: () => f(u.k), onComplete: gata }); };

// Seara: câte o celulă pentru două etaje. Copilul aprinde unde e cineva; dacă bateria se golește degeaba, a doua zi soarele o umple la loc.
export function aprindeLa(A, { acasa, bat, celule = acasa.length, gata }) {
  const { L, facut } = A, S1 = strat(A), mijloc = (k) => V(-4.7, nivel(PERECHI[k][0]) + 1.5, 2.3), capete = acasa.map((k) => insigna(S1, URS, () => mijloc(k)));
  let aprinse = [], apasat = null;
  const lumina = (k, din, la) => PERECHI[k].forEach((n) => trece(din, la, 0.4, (v) => facut.panouri[n].aprinde(v)));
  const cere = () => A.cere('lumini', 'bloc-acasa-lumina');
  function aprinde(k) {
    if (aprinse.includes(k)) { sunet.clic(); return; }
    A.sta();
    const ramase = celule - aprinse.length;
    aprinse.push(k);
    sunet.lumina();
    lumina(k, 0, 1);
    trece(ramase / 3, (ramase - 1) / 3, 0.6, bat.plin);
    const c = capete[acasa.indexOf(k)];
    if (c) { c.sare(); A.bine(V(-3, nivel(PERECHI[k][0]) + 1.5, 2.6)); } else gsap.delayedCall(0.4, sunet.hihi);
    const ce = urmareLumina(aprinse, acasa, celule);
    if (ce === 'bun') { gsap.delayedCall(1.2, gata); return; }
    if (ce === 'mai') { gsap.delayedCall(0.8, () => A.cere('lumini', 'bloc-acasa-lumina')); return; }
    // Gol, iar cineva stă pe întuneric: vine altă zi.
    gsap.delayedCall(1, () => { sunet.jos(); A.voce.spune('bloc-gol', false); capete.forEach((o, i) => { if (!aprinse.includes(acasa[i])) o.clatina(); }); });
    gsap.delayedCall(2.4, () => { aprinse.forEach((q) => lumina(q, 1, 0)); aprinse = []; L.cerul.vreme('zi', 1); sunet.clopot(); trece(0, celule / 3, 1.6, bat.plin); });
    gsap.delayedCall(4.4, () => L.cerul.vreme('noapte', 1));
    gsap.delayedCall(5.2, cere);
  }
  const unde = (e) => { const p = L.peSol(e, -40, 2.3); return p.x > -6.4 && p.x < 3.6 && p.y > nivel(0) - 0.6 && p.y < ACOPERIS + 0.6 ? Math.max(0, Math.min(2, Math.floor((p.y - nivel(0)) / (nivel(2) - nivel(0))))) : null; };
  bat.plin(celule / 3);
  gsap.delayedCall(0.2, cere);
  return {
    cadru: S1.cadru,
    jos(e) { apasat = unde(e); }, misca() {},
    sus(e) { const k = apasat; apasat = null; if (k !== null && e.type !== 'pointercancel' && unde(e) === k) aprinde(k); },
    // Mâna trece pe la toate etajele, fără să spună unde.
    arata() { arataMana(L.peEcran(V(-1, nivel(0) + 0.7, 2.3)), L.peEcran(V(-1, nivel(ETAJE) + 0.7, 2.3))); },
    pas() { aprinde(acasa.find((k) => !aprinse.includes(k))); },
    proba: () => ({ aprinse, celule, perechi: PERECHI.map((_, k) => ({ id: k, ...L.peEcran(V(-1, nivel(PERECHI[k][0]) + 1.5, 2.3)) })) }),
  };
}

// O zi cu soarele ei, apoi trecerea spre seară.
export const ziua = (A, cum) => (gata) => {
  const { baterie: bat, panouri } = A.facut.solar, zi = dupaSoare(A, { panouri, bat, ...cum, gata() { A.priveste(...VEDE_BLOCUL, 2.2); gsap.delayedCall(1, gata); } });
  gsap.delayedCall(0.9, zi.porneste);
  return zi;
};

// ---- 15. norii ----
export function norii(A) {
  const { ore, nor, acasa } = amesteca(NORI)[0], bat = A.facut.solar.baterie;
  locuit(A);
  A.priveste(...VEDE_ACOPERISUL);
  let zi = null;
  return insira(A, [
    (gata) => (zi = ziua(A, { ore, nor })(gata)),
    (gata) => { zi.apune(); let c = null; gsap.delayedCall(4.4, () => { c = aprindeLa(A, { acasa, bat, gata }); }); return amanat(() => c); },
  ], () => gsap.delayedCall(0.4, () => A.bravo('bloc-economie', 4)));
}
// O parte care pornește mai târziu: până atunci nu face nimic.
export const amanat = (care) => ({ cadru: (s, t) => care()?.cadru?.(s, t), jos: (e) => care()?.jos(e), misca: (e) => care()?.misca(e), sus: (e) => care()?.sus(e), arata: () => care()?.arata(), pas: () => care()?.pas(), proba: () => care()?.proba() ?? {} });

// ---- 19. pana de curent ----
const BUTON = { x: 112, y: [480, 330, 180], r: 62 }, DESEN = { lift: LIFT_MIC, felinar: FELINAR, beculete: BECULETE };
const STALP = V(4.5, 0, 6), BLOCAT = nivel(2) + 0.8;
function felinar() {
  const m = new T.MeshStandardMaterial({ color: '#fff6da', emissive: '#ffd27a', emissiveIntensity: 0 }), pata = new T.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0, depthWrite: false }), jos = new T.Mesh(new T.CircleGeometry(1.7, 30), pata), con = new T.Mesh(new T.CylinderGeometry(0.16, 1.5, 2.5, 24, 1, true), pata.clone());
  jos.rotation.x = -Math.PI / 2; jos.position.y = 0.09; con.position.y = 1.3;
  const g = grup(topeste(grup(cilindru(0.06, 2.6, S.negru, [0, 1.3, 0], 'y', 0.05, 10), cilindru(0.16, 0.12, S.negru, [0, 0.06, 0], 'y', 0.2, 14), cilindru(0.24, 0.16, S.negru, [0, 2.86, 0], 'y', 0.06, 14))), bila(0.17, m, [0, 2.68, 0]), jos, con);
  g.position.copy(STALP);
  return Object.assign(g, { aprinde(k) { m.emissiveIntensity = 2 * k; pata.opacity = 0.34 * k; con.material.opacity = 0.13 * k; } });
}
// Beculețele colorate de pe marginea acoperișului.
function beculete() {
  const culori = ['#ff5a4a', '#ffd23d', '#4fd66a', '#4fa8ff'].map((c) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0 })), n = 17;
  const g = topeste(grup(sir(n, (i) => bila(0.11, culori[i % 4], [-3.1 + (i * 6.2) / (n - 1), ACOPERIS + 0.12 - 0.16 * Math.abs(Math.sin((i * Math.PI) / 4)), 2.42]))));
  return Object.assign(g, { aprinde(k) { culori.forEach((m) => { m.emissiveIntensity = 1.6 * k; }); } });
}
export function pana(A) {
  const { L, scena, facut, svg } = A, F = facut.lift, bat = facut.solar.baterie, stalp = felinar(), podoabe = beculete(), inLift = vecin(0), mic = vecin(1), panou = strat(A), ordine = amesteca(Object.keys(PANA)), pornite = [];
  let plin = 0.9, apasat = -1;
  locuit(A);
  A.priveste([3.4, 7.2, 28.5], [2.6, 5.1, 0]);
  L.lumineaza(3);
  L.cerul.vreme('amurg');
  scena.add(stalp, podoabe, mic);
  F.cabina.add(inLift);
  inLift.scale.setScalar(0.72);
  inLift.position.set(0, 0.07, 0.25);
  mic.scale.setScalar(0.62);
  mic.position.set(STALP.x + 0.75, 0.05, STALP.z + 0.3);
  bat.plin(plin);
  const peste = (k) => { facut.panouri.forEach((p) => p.aprinde(k)); podoabe.aprinde(k); };
  peste(1); stalp.aprinde(1);
  F.pune(nivel(0));
  const agita = () => { if (!pornite.includes('lift')) inLift.brate.forEach((b, i) => gsap.fromTo(b.rotation, { z: (i ? 1 : -1) * 2.2 }, { z: (i ? 1 : -1) * 2.8, duration: 0.22, repeat: 5, yoyo: true })); if (!pornite.includes('felinar')) gsap.fromTo(mic.position, { x: STALP.x + 0.72 }, { x: STALP.x + 0.78, duration: 0.07, repeat: 15, yoyo: true }); };
  const semne = [[() => V(3.9, F.y + 0.7, 2.1), 'lift'], [() => V(STALP.x + 0.75, 1.75, STALP.z + 0.3), 'felinar']].map(([unde, fel]) => Object.assign(insigna(panou, '<text y="25" text-anchor="middle" font-size="72" font-weight="800" font-family="-apple-system, system-ui, sans-serif" fill="#d8382a">!</text>', unde, 0.62), { fel }));
  semne.forEach((o) => o.ascunde(true));
  // Liftul urcă, fulgeră și totul se stinge.
  const u = { y: nivel(0) };
  gsap.to(u, { y: BLOCAT, duration: 2, ease: 'none', onUpdate: () => { F.pune(u.y); sunet.bucla('motor', 0.25); }, onComplete() {
    sunet.zap();
    L.cerul.vreme('ploaie', 0.05);
    gsap.delayedCall(0.14, () => { L.cerul.vreme('noapte', 0.4); peste(0); stalp.aprinde(0); sunet.jos(); });
    gsap.delayedCall(1.3, () => { semne.forEach((o) => o.ascunde(false)); agita(); arataButoanele(); cere(); });
  } });
  const cere = (id = 'bloc-pana') => A.cere('pana', id, id === 'bloc-pana');
  function arataButoanele() {
    panou.el.insertAdjacentHTML('beforeend', `<g class="butoane">${ordine.map((f, i) => `<g transform="translate(${BUTON.x} ${BUTON.y[i]})"><g class="butonul"><circle class="fond" r="${BUTON.r}" fill="#fff" stroke="#23404a" stroke-width="5"/><g transform="scale(.8)">${DESEN[f]}</g></g></g>`).join('')}</g>`);
    gsap.from(svg.querySelectorAll('.butonul'), { scale: 0, svgOrigin: '0 0', duration: 0.4, stagger: 0.08, ease: 'back.out(1.8)' });
  }
  const fond = (f, c) => panou.el.querySelector('.butoane').children[ordine.indexOf(f)].querySelector('.fond').setAttribute('fill', c);
  const scade = (cu) => { const din = plin; plin = Math.max(0, plin - cu); trece(din, plin, 0.6, bat.plin); };
  function porneste(f) {
    if (pornite.includes(f)) { sunet.clic(); return; }
    A.sta();
    sunet.clic();
    if (!PANA[f].asteapta) {
      // Frumos, dar cineva încă așteaptă: se sting singure, iar bateria pierde doar puțin.
      sunet.lumina();
      podoabe.aprinde(1);
      fond(f, '#ffe9a8');
      if (plin > 0.72) scade(0.04);
      gsap.delayedCall(1.1, () => { agita(); sunet.hihi(); semne.forEach((o) => o.clatina()); });
      gsap.delayedCall(2.2, () => { podoabe.aprinde(0); fond(f, '#fff'); cere('bloc-mai-intai'); });
      return;
    }
    pornite.push(f);
    fond(f, '#bfe8b4');
    semne.find((o) => o.fel === f).ascunde(true);
    scade(1 / 3);
    const dupa = () => gsap.delayedCall(0.6, pornite.length < 2 ? cere : electricianul);
    if (f === 'felinar') {
      sunet.lumina();
      trece(0, 1, 0.5, stalp.aprinde);
      A.bine(V(STALP.x, 2, STALP.z + 0.4));
      mic.sare(2);
      gsap.delayedCall(1, dupa);
      return;
    }
    gsap.to(u, { y: nivel(0), duration: 1.6, ease: 'power1.inOut', onUpdate: () => { F.pune(u.y); sunet.bucla('motor', 0.25); }, onComplete() {
      sunet.sonerie();
      A.bine(V(2.5, 1.2, 2.8));
      scena.attach(inLift);
      gsap.delayedCall(inLift.mergi([[2.36, 0.1, 4.8], [3.6, 0.05, 6.4]], 2.8), () => { inLift.sare(2); dupa(); });
    } });
  }
  // Electricianul leagă firul rupt; acum e curent pentru toate.
  function electricianul() {
    A.sta();
    panou.el.querySelector('.butoane').remove();
    const m = masinuta(S.galben);
    m.position.set(26, 0, CURTE_MIJLOC);
    scena.add(m);
    A.priveste([4.6, 6.6, 31], [4.4, 3.9, 0], 1.6);
    sunet.camion();
    gsap.to(m.position, { x: 8.4, duration: 2, ease: 'power2.out' });
    gsap.delayedCall(2.6, () => { sunet.zap(); A.bucati.scantei(V(7, 1.2, CURTE_MIJLOC)); });
    gsap.delayedCall(3.3, () => { sunet.lumina(); trece(0, 1, 0.8, peste); });
    gsap.delayedCall(4, () => { mic.sare(2); inLift.sare(2); A.bravo('bloc-revenit', 4.4); });
  }
  const tinte = () => ({ lift: V(2.36, F.y + 0.6, 2.2), felinar: V(STALP.x + 0.3, 1.4, STALP.z), beculete: V(-0.6, ACOPERIS, 2.4) });
  // Se atinge butonul sau chiar lucrul din scenă.
  const ce = (e) => { const p = punctSvg(svg, e.clientX, e.clientY), i = BUTON.y.findIndex((y) => Math.hypot(p.x - BUTON.x, p.y - y) < BUTON.r + 8); if (i >= 0) return i; const l = Object.entries(tinte()).map(([f, v]) => { const q = L.peEcran(v); return { f, d: Math.hypot(q.x - p.x, q.y - p.y) }; }).sort((a, b) => a.d - b.d)[0]; return l.d < 85 ? ordine.indexOf(l.f) : -1; };
  return {
    cadru: () => panou.cadru(),
    jos(e) { apasat = ce(e); }, misca() {},
    sus(e) { const i = apasat; apasat = -1; if (i >= 0 && e.type !== 'pointercancel' && ce(e) === i) porneste(ordine[i]); },
    arata: () => arataMana({ x: BUTON.x, y: BUTON.y[0] }, { x: BUTON.x, y: BUTON.y[2] }),
    pas: () => porneste(Object.keys(PANA).find((f) => PANA[f].asteapta && !pornite.includes(f))),
    proba: () => ({ plin, pornite, butoane: ordine.map((id, i) => ({ id, x: BUTON.x, y: BUTON.y[i] })) }),
  };
}

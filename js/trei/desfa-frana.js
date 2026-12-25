// Runda 13 din „Desfă motorul”: plăcuțele de frână, după ce roata e jos. Scoți etrierul, apoi plăcuțele tocite, le alegi pe cele groase,
// pui etrierul la loc și încerci frâna: discul se învârte, plăcuțele îl strâng și îl opresc.
import { M, cilindru, rotunjit, strunjit, surub, grup, corp, sir, deJur, topeste } from './unelte.js';
import { surubMare } from './motoare.js';
import { aproape, roataMasina, piulitaRoata, locPiulita } from './desfa-roata.js';
import { PIULITE } from './date.js';
import { inelul } from './interior.js';
import { arataMana } from '../mana.js';
import { raspunsBun } from '../sarbatoare.js';
import { PEDALA } from '../cerinte-bucati.js';
import * as sunet from '../sunet.js';
import * as T from '../../lib/three.min.js';

// Totul e în raze de roată, în jurul butucului; etrierul stă în spatele axului, la stânga. Discul e între z = −0,2 și −0,1.
const X = -0.46, DISC = [-0.1, -0.2], GROS = { noua: 0.075, tocita: 0.014 }, SPATE = 0.025, PEDALA_LA = { x: 985, y: 560 };
// Pe tavă, cu materialul de frecare spre noi: acolo se vede care e groasă.
const CU_FATA = new T.Quaternion().setFromEuler(new T.Euler(0.2, Math.PI - 0.7, 0));
const FRICTIUNE = Object.assign(M.fier.clone(), { roughness: 0.95, metalness: 0.05 });
FRICTIUNE.color.set('#7a5c46');

// Plăcuța: suportul de oțel, cu urechi, și materialul care freacă (spre −z). Cea nouă are o dungă la mijloc; cea tocită nu mai are aproape nimic.
function placuta(fel) {
  const g = GROS[fel];
  return topeste(grup(rotunjit(0.23, 0.5, SPATE, 0.01, M.otelInchis, [0, 0, SPATE / 2]), [-1, 1].map((k) => rotunjit(0.1, 0.05, SPATE, 0.01, M.otelInchis, [0, k * 0.27, SPATE / 2])),
    [-1, 1].map((k) => rotunjit(0.2, 0.225, g, 0.012, FRICTIUNE, [0, k * 0.118, -g / 2])), rotunjit(0.2, 0.02, g * 0.4, 0.004, FRICTIUNE, [0, 0, -g * 0.2])));
}
// Sabotul de la o frână cu tambur: curbat, nu se potrivește pe disc.
const sabot = () => topeste(grup(sir(7, (i) => { const a = -0.75 + i * 0.25; return [rotunjit(0.05, 0.12, 0.17, 0.01, FRICTIUNE, [0.34 * Math.cos(a) - 0.26, 0.34 * Math.sin(a), 0], [0, 0, a]), rotunjit(0.1, 0.12, 0.03, 0.01, M.galben, [0.27 * Math.cos(a) - 0.26, 0.27 * Math.sin(a), 0], [0, 0, a])]; })));

function etrier() {
  const g = topeste(grup(rotunjit(0.27, 0.46, 0.13, 0.05, M.rosu, [0, 0, 0.09]), rotunjit(0.27, 0.46, 0.13, 0.05, M.rosu, [0, 0, -0.39]), [-1, 1].map((k) => rotunjit(0.1, 0.17, 0.5, 0.03, M.rosu, [-0.18, k * 0.145, -0.15])),
    cilindru(0.085, 0.03, M.prelucrat, [0.02, 0, 0.155], 'z'), [-1, 1].map((k) => rotunjit(0.17, 0.13, 0.05, 0.025, M.rosu, [-0.02, k * 0.27, 0.06])), cilindru(0.08, 0.08, M.crom, [0.02, 0, -0.31], 'z'), surub(0.022, M.auriu, [-0.1, 0.12, 0.155], [0, 0, 1])));
  return g;
}
// Căruciorul de scule de lângă roată: pe el stă etrierul cât lucrăm.
const carucior = () => topeste(grup(rotunjit(1.0, 0.56, 0.46, 0.04, M.rosu, [0, 0.46, 0]), rotunjit(1.06, 0.05, 0.52, 0.02, M.negru, [0, 0.76, 0]), sir(3, (i) => [rotunjit(0.9, 0.15, 0.02, 0.01, M.rosu, [0, 0.28 + i * 0.18, 0.235]), rotunjit(0.5, 0.025, 0.04, 0.01, M.crom, [0, 0.32 + i * 0.18, 0.255])]), [-1, 1].flatMap((a) => [-1, 1].map((b) => cilindru(0.075, 0.05, M.otelInchis, [a * 0.4, 0.09, b * 0.17], 'z')))));
// Capra pe care stă mașina, cu picioarele depărtate.
const capra = (h) => topeste(grup(cilindru(0.06, h - 0.1, M.otelInchis, [0, (h - 0.1) / 2 + 0.05, 0]), rotunjit(0.24, 0.06, 0.16, 0.02, M.otelInchis, [0, h - 0.03, 0]), deJur(4, 0.16, (x, z, a) => rotunjit(0.34, 0.05, 0.05, 0.015, M.galben, [x, 0.12, z], [0, -a, -0.55]))));

export function frana(A) {
  const { svg, L, voce, indiciu, scena } = A;
  let K = null, C = null, suruburi = [], placute = [], loc = null, tinuta = null, furtun = null, pedala = null, desprinse = 0, stranse = 0, vit = 0, apasa = 0, incearca = false, oprit = false;
  const v3 = (...p) => new T.Vector3(...p), LA_LOC = v3(X, 0, 0);
  const zPlacuta = (i, gros, joc) => (i ? DISC[1] - gros - joc : DISC[0] + gros + joc);
  // Plăcuța i: 0 = cea din față, 1 = cea din spatele discului, întoarsă cu fața la el.
  function prinde(p, i, gros, joc = 0.012) { p.gros = gros; p.i = i; p.rotation.set(0, i ? Math.PI : 0, 0); p.position.set(X, 0, zPlacuta(i, gros, joc)); }
  // Furtunul de frână urmează etrierul: nu se desface, altfel curge lichidul.
  function intinde() {
    const de = K.colt.worldToLocal(C.localToWorld(v3(-0.08, 0.2, -0.39))), la = v3(-0.34, 0.86, -0.75), m = de.clone().lerp(la, 0.5).add(v3(-0.16, 0.12, 0.05));
    furtun.geometry.dispose();
    furtun.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([de, de.clone().add(v3(-0.03, 0.12, -0.02)), m, la]), 26, 0.022, 8);
  }
  const PE_MASA = () => K.colt.worldToLocal(v3(-1.42, 0.79 + 0.23 * K.raza, K.z + 0.3));

  function desprinde(s) {
    if (A.stare !== 'desprinde' || !s) return;
    suruburi = suruburi.filter((q) => q !== s);
    s.scos = true;
    sunet.pistol();
    voce.spune(`nr-${++desprinse}`, false);
    gsap.to(s.rotation, { z: 4 * Math.PI, duration: 0.6, ease: 'none' });
    gsap.timeline().to(s.position, { z: '+=0.3', duration: 0.5 }).call(() => scena.attach(s)).to(s.position, { x: -1.0 - desprinse * 0.14, y: 0.8, z: K.z + 0.48, duration: 0.5, ease: 'power2.inOut', onComplete: () => sunet.cioc() });
    if (suruburi.length) { indiciu().asteapta(); return; }
    A.sta();
    gsap.delayedCall(1.1, () => A.cere('etrier-jos', 'desfa-etrier'));
  }
  function scoateEtrierul() {
    if (A.stare !== 'etrier-jos') return;
    A.sta();
    sunet.ia();
    const la = PE_MASA();
    gsap.timeline().to(C.position, { x: X - 0.3, z: 0.35, duration: 0.45, ease: 'power2.out' }).to(C.position, { x: la.x, y: la.y, z: la.z, duration: 0.6, ease: 'power2.inOut', onComplete: () => sunet.buf() });
    gsap.to(C.rotation, { x: 0, z: 0.12, duration: 0.6, delay: 0.4 });
    gsap.delayedCall(1.2, () => { raspunsBun(); A.cere('placute-jos', 'desfa-placute'); });
  }
  // Cea din spate iese întâi în lateral, pe lângă disc.
  function scoatePlacuta() {
    if (A.stare !== 'placute-jos' || !placute.length) return;
    const p = placute.shift(), n = 2 - placute.length;
    sunet.ia();
    voce.spune(`nr-${n}`, false);
    gsap.timeline().to(p.position, p.i ? { x: -0.95, duration: 0.35 } : { z: 0.3, duration: 0.35 }).call(() => scena.attach(p)).to(p.position, { x: -1.85 + n * 0.1, y: 0.95, z: K.z + 0.3 + n * 0.1, duration: 0.5, ease: 'power2.inOut' })
      .to(p.position, { x: -5, y: 0.2, duration: 0.6, delay: 0.5, ease: 'power2.in', onStart: () => sunet.cioc(), onComplete: () => { p.visible = false; } });
    if (placute.length) { indiciu().asteapta(); return; }
    A.sta();
    gsap.delayedCall(1.7, () => {
      loc = Object.assign(new T.Group(), { fel: 'placuta-noua', raza: 0.3, gol: true, lumina: inelul(0.36) });
      loc.position.set(X, 0, zPlacuta(0, GROS.noua, 0.012));
      loc.lumina.visible = true;
      loc.add(loc.lumina);
      K.colt.add(loc);
      const FA = { 'placuta-noua': () => placuta('noua'), 'placuta-tocita': () => placuta('tocita'), sabot };
      A.ofera(loc, Object.keys(FA), 'desfa-placuta', (fel) => Object.assign(grup(FA[fel]()), { fel, mare: 0.27, muta: [0, 0], intors: CU_FATA }));
    });
  }
  function puneEtrierul() {
    if (A.stare !== 'etrier-sus') return;
    A.sta();
    if (C.parent !== K.colt) K.colt.attach(C);
    sunet.ia();
    gsap.to(C.rotation, { x: 0, y: 0, z: 0, duration: 0.5 });
    gsap.timeline().to(C.position, { x: X - 0.3, y: 0, z: 0.3, duration: 0.6, ease: 'power2.inOut' }).to(C.position, { x: X, y: 0, z: 0, duration: 0.4, ease: 'power2.in', onComplete: () => sunet.buf() }).call(() => {
      raspunsBun();
      suruburi = toateSuruburile.slice();
      suruburi.forEach((s, i) => { K.colt.attach(s); gsap.to(s.position, { x: s.loc.x, y: s.loc.y, z: s.loc.z + 0.22, duration: 0.5, delay: i * 0.1 }); gsap.to(s.rotation, { x: 0, y: 0, z: 0, duration: 0.5, delay: i * 0.1 }); });
      gsap.delayedCall(0.7, () => A.cere('prinde', 'desfa-etrier-strange'));
    });
  }
  let toateSuruburile = [];
  function strange(s) {
    if (A.stare !== 'prinde' || !s) return;
    suruburi = suruburi.filter((q) => q !== s);
    sunet.pistol();
    voce.spune(`nr-${++stranse}`, false);
    gsap.killTweensOf([s.position, s.rotation]);
    gsap.to(s.rotation, { z: -4 * Math.PI, duration: 0.6, ease: 'none' });
    gsap.to(s.position, { x: s.loc.x, y: s.loc.y, z: s.loc.z, duration: 0.6 });
    if (suruburi.length) { indiciu().asteapta(); return; }
    A.sta();
    gsap.delayedCall(1, laPedala);
  }

  // ---- proba: discul se învârte, apeși pedala ----
  function laPedala() {
    pedala = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    pedala.setAttribute('transform', `translate(${PEDALA_LA.x} ${PEDALA_LA.y})`);
    pedala.innerHTML = `<g><circle r="92" fill="#fff" stroke="#23404a" stroke-width="6"/><g data-p transform="scale(1.9)">${PEDALA}</g></g>`;
    svg.querySelector('#mana').before(pedala);
    gsap.from(pedala.firstChild, { scale: 0, svgOrigin: '0 0', duration: 0.4, ease: 'back.out(1.6)' });
    incearca = true;
    gsap.delayedCall(1, () => A.cere('pedala', 'desfa-pedala'));
  }
  function franeaza() {
    if (A.stare !== 'pedala') return;
    A.sta();
    sunet.clic();
    gsap.to(pedala.firstChild, { scale: 0.88, svgOrigin: '0 0', duration: 0.15, yoyo: true, repeat: 1, repeatDelay: 1.3 });
    const t = { v: 0 };
    gsap.to(t, { v: 1, duration: 0.25, onUpdate: () => { apasa = t.v; } });
    gsap.delayedCall(0.2, () => sunet.frane());
    oprit = true;
  }
  function gataFrana() {
    raspunsBun();
    gsap.to(pedala, { autoAlpha: 0, duration: 0.4, onComplete: () => pedala.remove() });
    const t = { v: 1 };
    gsap.to(t, { v: 0, duration: 0.4, delay: 0.7, onUpdate: () => { apasa = t.v; } });
    // Roata și piulițele ei se pun la loc, apoi mașina coboară.
    const r = roataMasina(K.o.d.id);
    r.position.set(3.4, -0.1, 1.1);
    K.colt.add(r);
    r.add(...sir(PIULITE, (i) => { const n = piulitaRoata(); n.position.copy(locPiulita(i)); return n; }));
    K.vezi(-0.7, 0.05, 6.1, 1);
    gsap.to(r.position, { x: 0, y: 0, duration: 0.8, delay: 0.7, ease: 'power2.out' });
    gsap.to(r.position, { z: 0, duration: 0.4, delay: 1.5, ease: 'power2.in', onComplete() { sunet.pistol(); K.c.disc.rotation.z = 0; r.userData.roata = K.raza / K.marit; } });
    gsap.to([masa.position], { x: -7, duration: 0.8, delay: 0.6, ease: 'power2.in', onComplete: () => { masa.visible = false; } });
    const u = { v: 1 };
    gsap.to(u, { v: 0, duration: 0.9, delay: 2.4, ease: 'power1.inOut', onStart: () => { gsap.to(sprijin.position, { x: -7, duration: 0.6 }); sunet.aer(); }, onUpdate: () => K.inclina(u.v), onComplete: () => { sunet.buf(); K.gata(); } });
  }
  let masa = null, sprijin = null;
  // Roșu încins: doar fața pe care freacă plăcuțele.
  const incins = new T.MeshBasicMaterial({ color: '#ff5a1a', transparent: true, opacity: 0, depthWrite: false });

  const deLuat = () => ({ desprinde: suruburi, prinde: suruburi, 'etrier-jos': [C], 'etrier-sus': [C], 'placute-jos': placute })[A.stare];
  const fa = { desprinde, prinde: strange, 'etrier-jos': scoateEtrierul, 'etrier-sus': puneEtrierul, 'placute-jos': scoatePlacuta };
  return {
    motor() { return { tot: new T.Group(), locuri: [], rot: { y: 0, x: 0 } }; },
    aseaza() {
      K = aproape(A, { moale: null });
      C = etrier();
      C.position.copy(LA_LOC);
      placute = [0, 1].map((i) => { const p = placuta('tocita'); prinde(p, i, GROS.tocita, 0.004); K.colt.add(p); return p; });
      toateSuruburile = [1, -1].map((k) => { const s = surubMare(M.auriu); s.scale.setScalar(0.62); s.loc = v3(X - 0.02, k * 0.27, 0.085); s.position.copy(s.loc); return s; });
      suruburi = toateSuruburile.slice();
      // Suportul etrierului: rama care ține plăcuțele, prinsă de braț; aici intră și cele două șuruburi.
      const rama = topeste(grup([-1, 1].map((k) => [rotunjit(0.2, 0.09, 0.42, 0.02, M.fier, [X - 0.02, k * 0.33, -0.17])]), rotunjit(0.1, 0.72, 0.07, 0.02, M.fier, [X + 0.06, 0, -0.36])));
      furtun = corp(new T.BufferGeometry(), M.cauciuc);
      const cald = corp(new T.RingGeometry(0.31, 0.6, 64), incins, [0, 0, DISC[0] + 0.004]);
      cald.castShadow = cald.receiveShadow = false;
      K.colt.add(C, ...suruburi, rama, furtun, cald);
      masa = carucior();
      masa.position.set(-6, 0, K.z + 0.32);
      scena.add(masa);
      gsap.to(masa.position, { x: -1.5, duration: 0.9, delay: 0.9, ease: 'power2.out' });
      const u = { v: 0 };
      gsap.to(u, { v: 1, duration: 0.6, delay: 0.5, onUpdate: () => K.inclina(u.v) });
      K.vezi(-0.5, 0.05, 4.3, 1.2);
    },
    incepe() {
      const h = K.prag(-1.15, K.z - 0.3);
      sprijin = capra(h);
      sprijin.position.set(-1.15, 0, K.z - 0.3);
      scena.add(sprijin);
      K.vezi(-1.2, 0.02, 4.1, 0.8, () => A.cere('desprinde', 'desfa-etrier-suruburi'));
    },
    pusa(p) {
      if (p.fel !== 'placuta-noua') return false;
      K.colt.attach(p);
      prinde(p, 0, GROS.noua);
      loc.lumina.visible = false;
      raspunsBun();
      A.stare = 'asteapta';
      // Perechea ei intră singură în spatele discului.
      const q = placuta('noua');
      prinde(q, 1, GROS.noua);
      q.position.x = -1.3;
      K.colt.add(q);
      gsap.to(q.position, { x: X, duration: 0.6, delay: 0.5, ease: 'power2.inOut', onStart: sunet.ia, onComplete: () => { sunet.prinde(); A.cere('etrier-sus', 'desfa-etrier-pune'); } });
      placute = [p, q];
      return true;
    },
    cadru(s) {
      if (!K) return;
      intinde();
      if (!incearca) return;
      // Discul prinde viteză; strâns de plăcuțe, se oprește într-o secundă și ceva, iar banda de frecare se încinge.
      vit = oprit ? Math.max(0, vit - 9 * apasa * s) : Math.min(11, vit + 8 * s);
      K.c.disc.rotation.z -= vit * s;
      placute.forEach((p) => { p.position.z = zPlacuta(p.i, p.gros, 0.012 * (1 - apasa)); });
      incins.opacity += ((oprit && vit > 0 ? 0.6 : 0) - incins.opacity) * Math.min(1, s * (vit > 0 ? 4 : 1.2));
      if (vit > 0) sunet.bucla(oprit ? 'placute' : 'rulare', vit / 14);
      if (oprit && vit === 0 && incearca) { incearca = false; gsap.to(incins, { opacity: 0, duration: 1.2 }); gataFrana(); }
    },
    jos(e) {
      if (A.stare === 'pedala') { const m = svg.getScreenCTM(); if (Math.hypot((e.clientX - m.e) / m.a - PEDALA_LA.x, (e.clientY - m.f) / m.d - PEDALA_LA.y) < 120) franeaza(); return; }
      const l = deLuat();
      tinuta = l?.length ? L.ceAtinge(e, l, 170) : null;
      if (tinuta) sunet.ia();
    },
    misca(e) {
      if (!tinuta || (A.stare !== 'etrier-jos' && A.stare !== 'etrier-sus')) return;
      const p = K.colt.worldToLocal(v3(...Object.values(L.peSol(e, -99, K.z + 0.5))));
      C.position.set(p.x, Math.max(-0.75, p.y), 0.5);
    },
    sus() { const p = tinuta; tinuta = null; if (p) fa[A.stare]?.(p); },
    arata() {
      if (A.stare === 'pedala') { arataMana(PEDALA_LA); return; }
      const l = deLuat();
      if (!l?.length) return;
      const p = L.peEcran(l[0]);
      if (A.stare === 'etrier-jos' || A.stare === 'placute-jos') arataMana(p, { x: p.x - 210, y: p.y + 60 });
      else if (A.stare === 'etrier-sus') arataMana(p, L.peEcran(K.colt.localToWorld(LA_LOC.clone())));
      else arataMana(p);
    },
    pas() { tinuta = null; if (A.stare === 'pedala') franeaza(); else fa[A.stare]?.(deLuat()[0]); },
    proba: () => ({ puncte: (deLuat() ?? []).map((q) => L.peEcran(q)), pedala: PEDALA_LA }),
  };
}

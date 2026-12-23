// Runda 8 din „Desfă motorul”: mașina e de sticlă, iar motorul atârnă de macara. Alegi unde intră, îl cobori și îl prinzi în șuruburi.
import { M, cutie, cilindru, rotunjit, teava, grup } from './unelte.js';
import { motor, surubMare, deSticla } from './motoare.js';
import { LOC_MOTOR } from './masini.js';
import { LOCURI_MASINA, POTRIVITE, SURUBURI } from './date.js';
import { inelul } from './interior.js';
import { arataMana } from '../mana.js';
import { raspunsBun } from '../sarbatoare.js';
import { arc } from '../dinamica.js';
import * as sunet from '../sunet.js';

const SUS = 2.4, GRINDA = 3.5, MARE = 0.32;
// Cum stă motorul în mașină, cu botul ei spre +x: boxerul cu ventilatorul în spate, șase în linie cu curelele în față, cel electric cu osia de-a latul.
const CULORI = { sport: '#4f86dd', berlina: '#e8645c', otel: '#8d9aa0' };
const INTORS = { sport: Math.PI / 2, berlina: Math.PI, otel: Math.PI / 2 };

export function montaj(A) {
  const { svg, L, voce, indiciu, suport, scena } = A, { ochi, tinta } = L;
  // `pe`: arcurile mașinii. `leagan`: motorul atârnat se leagănă când macaraua pornește sau se oprește.
  const pe = arc(14, 0.25), leagan = { x: 0, v: 0, de: 0, iute: 0 };
  let caroserie = null, d = null, o = null, refa = null, inele = [], suruburi = [], stranse = 0, tras = false, gresite = 0;
  const cablu = cilindru(0.022, 1, M.otelInchis), carucior = grup(rotunjit(0.5, 0.16, 0.34, 0.04, M.rosu), [-1, 1].map((k) => cilindru(0.07, 0.38, M.otelInchis, [k * 0.15, 0.1, 0], 'z')));
  const carlig = grup(cilindru(0.05, 0.1, M.galben, [0, 0.12, 0]), teava([[0, 0.08, 0], [0.07, 0.02, 0], [0.06, -0.06, 0], [-0.02, -0.08, 0], [-0.06, -0.03, 0]], 0.02, M.otelInchis, 20, 10), [-1, 1].map((k) => teava([[0, -0.07, 0], [k * 0.3, -0.3, 0]], 0.014, M.otelInchis, 4, 8)));
  const macara = grup(cutie(9, 0.14, 0.2, M.galben, [0, GRINDA + 0.18, 0]), cablu, carucior, carlig);
  macara.children[0].castShadow = false; // altfel lasă o dungă pe toată podeaua
  const locul = (i) => { const [x, y, z] = LOC_MOTOR[d.id]; return o.g.localToWorld(suport.position.clone().set(Math.abs(LOCURI_MASINA[i] - x) < 0.2 ? x : LOCURI_MASINA[i], y, z)); };

  function coboara(i) {
    if (A.stare !== 'du') return;
    A.sta();
    sunet.ia();
    const la = locul(i), bun = POTRIVITE[d.id].includes(i), acolo = Math.min(0.7, 0.2 + Math.abs(suport.position.x - la.x) * 0.3);
    gsap.killTweensOf(suport.position);
    const tl = gsap.timeline().to(suport.position, { x: la.x, y: SUS, duration: acolo, ease: 'power2.inOut' });
    if (!bun) {
      // Se lovește de ce e deja acolo, mașina se lasă pe arcuri și îl aruncă înapoi.
      tl.to(suport.position, { y: i === 1 ? 1.75 : 1.4, duration: 0.7, ease: 'power1.in' }).call(() => {
        sunet.boing();
        if (i === 1) sunet.claxon();
        pe.v -= 1.6;
        voce.spune('desfa-nu-aici', false);
        inele[i].visible = false;
        gresite++;
      }).to(suport.position, { y: SUS, duration: 0.5, ease: 'back.out(1.6)' }).call(() => { A.stare = 'du'; indiciu().asteapta(); }, null, '+=0.5');
      return;
    }
    tl.to(suport.position, { y: la.y, duration: 1.1, ease: 'power1.inOut', onStart: sunet.jos }).call(() => {
      sunet.buf();
      pe.v -= 0.9;
      inele.forEach((q) => { q.visible = false; });
      raspunsBun();
      gsap.to(ochi.position, { x: la.x, y: 1.5, z: 5.2, duration: 1, delay: 0.4, ease: 'power2.inOut' });
      gsap.to(tinta, { x: la.x, y: la.y - 0.05, duration: 1, delay: 0.4, ease: 'power2.inOut', onComplete: laSuruburi });
    });
  }
  function laSuruburi() {
    suruburi = Array.from({ length: SURUBURI }, (_, i) => {
      const s = surubMare(M.galben), { x, y } = suport.position;
      s.strans = 0.62;
      s.position.set(x + (i % 2 ? 0.52 : -0.52), y + (i < 2 ? 0.34 : -0.3), 1.05);
      s.scale.setScalar(0.01);
      gsap.to(s.scale, { x: 1, y: 1, z: 1, duration: 0.35, delay: i * 0.1, ease: 'back.out(1.6)' });
      scena.add(s);
      return s;
    });
    A.cere('prinde', 'desfa-strange');
  }
  function strange(s) {
    if (A.stare !== 'prinde') return;
    suruburi = suruburi.filter((q) => q !== s);
    sunet.pistol();
    voce.spune(`nr-${++stranse}`, false);
    gsap.killTweensOf(s.scale);
    s.scale.setScalar(1);
    gsap.to(s.rotation, { z: -4 * Math.PI, duration: 0.6, ease: 'none' });
    gsap.to(s.position, { z: s.strans, duration: 0.6, onComplete: () => { A.masina().g.attach(s); } });
    if (suruburi.length) { indiciu().asteapta(); return; }
    A.sta();
    gsap.delayedCall(1, gataMontat);
  }
  // Macaraua urcă goală, iar mașina se închide peste motor.
  function gataMontat() {
    gsap.to(ochi.position, { x: 0, y: 2.3, z: 9, duration: 0.9, ease: 'power2.inOut' });
    gsap.to(tinta, { x: 0, y: 1.25, duration: 0.9, ease: 'power2.inOut' });
    desprins = suport.position.y + 0.45;
    gsap.to(macara.position, { y: 3, duration: 1, delay: 0.3, ease: 'power2.in' });
    gsap.delayedCall(1, () => { refa(); refa = null; suport.visible = macara.visible = false; o.g.children.filter((q) => q.strans).forEach((q) => { q.visible = false; }); A.gataMasina(); });
  }
  let desprins = 0;

  const aproapeDe = (e) => { const p = L.peSol(e, -99, 0); return { ...p, i: LOCURI_MASINA.reduce((b, _, i) => (inele[i].visible && Math.abs(locul(i).x - p.x) < Math.abs((b < 0 ? 99 : locul(b).x) - p.x) ? i : b), -1) }; };

  return {
    motor(q) {
      d = q;
      const tot = motor(d, []).tot;
      return { tot, locuri: [], rot: { y: INTORS[d.id], x: 0 } };
    },
    // Mașina vine în față, mare și din lateral, și se face de sticlă.
    aseaza() {
      o = A.masina();
      caroserie = o.g.getObjectByName('caroserie');
      gsap.to(o.position, { x: 0, z: 0, duration: 0.9, ease: 'power2.inOut' });
      gsap.to(o.g.rotation, { y: 0, duration: 0.9, ease: 'power2.inOut' });
      gsap.to(o.g.scale, { x: 0.95, y: 0.95, z: 0.95, duration: 0.9 });
      gsap.to(o.children[0].scale, { x: 1.9, z: 1.9, duration: 0.9 });
      gsap.to(ochi.position, { x: 0, y: 2.3, z: 9.4, duration: 0.9, ease: 'power2.inOut' });
      gsap.to(tinta, { y: 1.62, duration: 0.9 });
      suport.scale.setScalar(MARE);
      suport.position.set(0, SUS + 2.2, 0);
      scena.add(macara);
      gsap.to(suport.position, { y: SUS, duration: 0.9, delay: 0.9, ease: 'power2.out', onStart: sunet.jos });
      gsap.delayedCall(1, () => { refa = deSticla(o.g, CULORI[d.id]); sunet.lumina(); });
    },
    incepe() {
      inele = LOCURI_MASINA.map((_, i) => { const l = inelul(0.42); l.position.copy(locul(i)); l.visible = true; scena.add(l); return l; });
      A.cere('du', 'desfa-unde-motor');
    },
    cadru(s) {
      if (!o) return;
      caroserie.position.y = pe.pas(s);
      const { x, y } = suport.position, jos = desprins || y + 0.45;
      const lung = Math.max(0.5, GRINDA - jos), iute = s ? (x - leagan.de) / s : 0, liber = A.stare === 'du';
      // Pendul: greutatea rămâne în urma căruciorului. Când coboară la loc, o ținem să nu se mai legene.
      leagan.v = Math.max(-1.2, Math.min(1.2, leagan.v - ((iute - leagan.iute) / lung) * 0.5));
      leagan.v -= ((liber ? 9.8 / lung : 40) * leagan.x + (liber ? 1.2 : 12) * leagan.v) * s;
      leagan.x = Math.max(-0.22, Math.min(0.22, leagan.x + leagan.v * s));
      leagan.de = x; leagan.iute = iute;
      const u = desprins ? 0 : leagan.x, din = lung * Math.sin(u);
      suport.rotation.z = u;
      suport.children[0].position.x = din / MARE;
      carucior.position.set(x, GRINDA, 0);
      carlig.position.set(x + din, jos, 0);
      cablu.position.set(x + din / 2, (GRINDA + jos) / 2, 0);
      cablu.scale.y = Math.max(0.01, (GRINDA - jos) / Math.cos(u));
      cablu.rotation.z = carlig.rotation.z = u;
      inele.forEach((l) => { l.material.opacity = 0.6 + 0.4 * Math.sin(performance.now() / 160); });
    },
    jos(e) {
      if (A.stare === 'prinde') { const s = L.ceAtinge(e, suruburi, 110); if (s) strange(s); }
      if (A.stare !== 'du') return;
      const p = aproapeDe(e);
      tras = p.y > SUS - 0.75 && Math.abs(p.x - suport.position.x) < 1;
      if (tras) sunet.ia();
    },
    misca(e, miscat) {
      if (!tras || !miscat || A.stare !== 'du') return;
      const p = L.peSol(e, -99, 0);
      suport.position.x = Math.max(-2.2, Math.min(2.2, p.x));
      suport.position.y = Math.max(1.9, Math.min(SUS, p.y));
    },
    sus(e, miscat, intrerupt) {
      if (A.stare !== 'du') { tras = false; return; }
      const p = aproapeDe(e), langa = p.i >= 0 && Math.abs(locul(p.i).x - p.x) < 0.7;
      if (!intrerupt && langa && (tras ? miscat : !miscat)) coboara(p.i);
      else if (tras) gsap.to(suport.position, { y: SUS, duration: 0.3 });
      tras = false;
    },
    arata() {
      if (A.stare === 'prinde') { arataMana(L.peEcran(suruburi[0])); return; }
      const libere = inele.map((l, i) => i).filter((i) => inele[i].visible && (!gresite || POTRIVITE[d.id].includes(i)));
      arataMana(L.peEcran(suport), L.peEcran(locul(libere[Math.floor(Math.random() * libere.length)])));
    },
    pas() { if (A.stare === 'du') coboara(POTRIVITE[d.id][0]); else if (A.stare === 'prinde') strange(suruburi[0]); },
    proba: () => ({ motor: L.peEcran(suport), locuri: o ? inele.map((l, i) => ({ ...L.peEcran(l), bun: POTRIVITE[d.id].includes(i), liber: l.visible })) : [], suruburi: suruburi.map((s) => L.peEcran(s)) }),
  };
}

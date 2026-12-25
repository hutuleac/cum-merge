// Etapa 16 a casei: căldura. Țeava pleacă de la pompa de afară, trece prin fiecare cameră și se întoarce la pompă: un cerc închis.
import { S, T, grup, cutie, cilindru, sir, topeste } from './santier.js';
import { aparatele } from './casa-energie.js';
import { locuita } from './casa-stare.js';
import { vecin } from './bloc-curte.js';
import { pompaCaldura, calorifer, Z_CALDURA } from './casa-gradina.js';
import { CASA, ETAJ } from '../santier.js';
import { POMPA, CALORIFERE, urmareTeava, cotitura } from '../casa-locuita.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const RECE = new T.Color('#3f86d8'), CALD = new T.Color('#f0502a');

export function caldura(A) {
  const { L, scena } = A, pompa = pompaCaldura(), calorifere = CALORIFERE.map((c) => Object.assign(calorifer(), { camera: c.id, c })), prin = [], bucati = [];
  locuita(A);
  aparatele(A);
  L.cerul.vreme('frig');
  L.lumineaza(1);
  A.priveste([2.5, 4, 18.2], [2.5, 3, 0]);
  A.fata(1);
  scena.add(pompa);
  calorifere.forEach((o) => { o.position.set(o.c.x, o.c.y - 0.42, Z_CALDURA); scena.add(o); });
  // Câte un urs în fiecare cameră: tremură până vine căldura.
  const ursi = CALORIFERE.map((c, i) => { const u = vecin(i); u.position.set(c.x + (c.x > 0 ? -1.15 : 1.05), (c.y > 2 ? ETAJ : CASA.podea) + 0.03, 1.5); u.scale.setScalar(0.85); scena.add(u); return Object.assign(u, { camera: c.id, x0: u.position.x }); });
  const punct = (id) => (id === 'pompa' ? POMPA : CALORIFERE.find((c) => c.id === id)), tinta = (id) => V(punct(id).x, punct(id).y, Z_CALDURA + 0.15);
  const teava = (de, la, i) => {
    const p = cotitura(punct(de), punct(la)), z = Z_CALDURA + 0.2 + i * 0.07, m = new T.MeshStandardMaterial({ color: '#d98a4a', roughness: 0.35, metalness: 0.5 });
    const g = grup(p.slice(1).map((q, k) => { const a = p[k], l = Math.hypot(q.x - a.x, q.y - a.y), o = cilindru(0.075, l + 0.1, m, [(a.x + q.x) / 2, (a.y + q.y) / 2, z], 'y', 0.075, 12); o.rotation.z = -Math.atan2(q.x - a.x, q.y - a.y); return o; }));
    scena.add(g);
    return Object.assign(g, { m, p: p.map((q) => V(q.x, q.y, z)) });
  };
  const capat = () => prin.at(-1) ?? 'pompa';
  const incalzeste = (id) => { const o = calorifere.find((c) => c.camera === id), u = ursi.find((b) => b.camera === id); gsap.to(o.m.color, { r: CALD.r, g: CALD.g, b: CALD.b, duration: 0.8 }); if (!u.cald) { u.cald = true; u.sare(1); } };
  const raceste = () => { calorifere.forEach((o) => o.m.color.set('#eceae2')); ursi.forEach((u) => { u.cald = false; }); };
  // Bobițele de apă caldă merg pe toată țeava; pe drum se răcesc.
  const bobite = sir(16, () => { const o = new T.Mesh(new T.SphereGeometry(0.13, 12, 8), new T.MeshBasicMaterial({ color: '#f0502a', toneMapped: false })); o.visible = false; scena.add(o); return o; });
  let mers = -1, drum = [], lung = 0;
  const pleaca = () => { drum = bucati.flatMap((b) => b.p); lung = drum.slice(1).reduce((s, p, i) => s + p.distanceTo(drum[i]), 0); mers = 0; };
  function leaga(id) {
    const ce = urmareTeava(prin, id);
    if (ce === 'nimic') { A.atins(); return; }
    A.sta();
    const g = teava(capat(), id, bucati.length);
    bucati.push(g);
    if (ce === 'camera') {
      prin.push(id);
      sunet.prinde();
      A.bucati.scantei(tinta(id));
      gsap.delayedCall(0.25, () => A.cere('teava', 'casa-caldura', false));
      return;
    }
    sunet.pompa?.();
    pleaca();
    prin.forEach((c, i) => gsap.delayedCall(0.6 + i * 0.5, () => incalzeste(c)));
    if (ce === 'bun') {
      bucati.forEach((b, i) => gsap.to(b.m.color, { ...new T.Color(CALD).lerp(RECE, i / 4), duration: 0.6, delay: i * 0.4 }));
      gsap.delayedCall(2.8, () => { A.bine(V(0, 3.4, 2.6)); ursi.forEach((u) => u.sare(2)); });
      gsap.delayedCall(4, () => A.bravo('casa-cald', 5));
      return;
    }
    // Cercul s-a închis prea devreme: o cameră a rămas rece.
    gsap.delayedCall(0.6 + prin.length * 0.5, () => { sunet.hihi(); ursi.filter((u) => !u.cald).forEach((u) => gsap.fromTo(u.rotation, { z: -0.13 }, { z: 0.13, duration: 0.07, repeat: 13, yoyo: true, onComplete: () => { u.rotation.z = 0; } })); });
    gsap.delayedCall(2.2 + prin.length * 0.5, () => { mers = -1; bobite.forEach((o) => { o.visible = false; }); bucati.pop(); A.sterge(g); raceste(); A.cere('teava', 'casa-rece', false); });
  }
  const LISTA = ['pompa', ...CALORIFERE.map((c) => c.id)];
  const langa = (e, cat) => { const r = L.ceAtinge(e, LISTA.map((id) => Object.assign(id === 'pompa' ? pompa : calorifere.find((c) => c.camera === id), { cheie: id })), cat); return r?.cheie ?? null; };
  let tras = false, deLa = null, plecat = false;
  gsap.delayedCall(1.6, () => A.cere('teava', 'casa-caldura'));
  return {
    cadru(s, t) {
      ursi.forEach((u, i) => { u.position.x = u.x0 + (u.cald ? 0 : 0.018 * Math.sin(t * 46 + i)); });
      pompa.elice.rotation.z += s * (mers >= 0 ? 9 : 1);
      calorifere.forEach((o) => { o.semn.visible = A.stare === 'teava' && !prin.includes(o.camera); });
      if (mers < 0) return;
      mers += s * 5;
      bobite.forEach((o, i) => {
        let d = mers - i * 0.55;
        if (d < 0) { o.visible = false; return; }
        d %= lung;
        o.material.color.copy(CALD).lerp(RECE, d / lung);
        let k = 0;
        while (k < drum.length - 2 && d > drum[k].distanceTo(drum[k + 1])) { d -= drum[k].distanceTo(drum[k + 1]); k++; }
        const l = drum[k].distanceTo(drum[k + 1]);
        o.position.copy(drum[k]).lerp(drum[k + 1], l ? Math.min(1, d / l) : 0);
        o.position.z += 0.1;
        o.visible = true;
      });
    },
    // Trasă cu degetul, țeava se prinde de fiecare calorifer peste care trece; la pompă se întoarce abia după ce a plecat de la ea.
    jos(e) { tras = true; plecat = false; deLa = langa(e, 130); if (deLa !== 'pompa' || prin.length) { if (deLa && deLa !== 'pompa' && A.stare === 'teava') { leaga(deLa); plecat = true; } } },
    misca(e) { if (!tras || A.stare !== 'teava') return; const id = langa(e, 80); if (id === 'pompa' && !plecat && deLa === 'pompa') return; if (id !== 'pompa') plecat = true; if (id) leaga(id); },
    sus(e) { if (tras && !plecat && deLa === 'pompa' && prin.length && e.type !== 'pointercancel' && A.stare === 'teava') leaga('pompa'); tras = false; },
    arata: () => arataMana(L.peEcran(tinta(capat())), L.peEcran(V(0, 2.4, Z_CALDURA))),
    pas: () => leaga(CALORIFERE.find((c) => !prin.includes(c.id))?.id ?? 'pompa'),
    proba: () => ({ prin: [...prin], tinte: LISTA.map((id) => ({ id, ...L.peEcran(tinta(id)) })) }),
  };
}

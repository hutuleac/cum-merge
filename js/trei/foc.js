// Casa care arde la capătul drumului cu focul și jetul de apă al pompierilor.
import * as T from '../../lib/three.min.js';
import { M, cutie, cilindru, corp, grup, teava, sir } from './unelte.js';
import { F } from './pista.js';
import * as sunet from '../sunet.js';
import { creeazaPraful } from './particule.js';

const lumina = (color, tare) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: tare, roughness: 1 });

export function creeazaFocul(scena) {
  const praf = creeazaPraful(scena, 120, { fum: true }), stropi = creeazaPraful(scena, 90);
  const perete = new T.MeshStandardMaterial({ color: '#ffe7a8', roughness: 0.9 });
  const foc = (color) => new T.MeshBasicMaterial({ color, toneMapped: false });
  const portocaliu = foc('#ff5a00'), galben = foc('#ffd21f'), apa = lumina('#8fd4ff', 0.35);
  let casa = null, jet = null, flacari = [], tare = 1, ceas = 0;
  // Un foc: un con portocaliu cu unul galben în el.
  const flacara = ([x, y, z], m) => {
    const o = grup(corp(new T.CylinderGeometry(0, 0.75, 2.2, 10), portocaliu, [0, 1.1, 0]), corp(new T.CylinderGeometry(0, 0.42, 1.4, 8), galben, [-0.45, 0.7, 0]));
    o.position.set(x, y, z);
    o.userData.m = m;
    return o;
  };
  const arunca = (o) => { o?.traverse((q) => q.geometry?.dispose()); o?.removeFromParent(); };
  function sterge() {
    arunca(casa); arunca(jet);
    casa = jet = null;
    flacari = [];
  }
  return {
    sterge,
    arde(x) {
      sterge();
      tare = 1;
      // Fața cu ușa și ferestrele privește spre cine vine (spre -x) și spre cameră (spre +z).
      flacari = [[[-2.6, 5.4, 2], 1], [[0.4, 6.6, 0], 1.3], [[2.6, 5.4, -1.6], 0.9], [[-4.3, 2.4, -2], 0.7], [[-1.8, 2.3, 3.7], 0.7]].map(([p, m]) => flacara(p, m));
      casa = grup(
        cutie(8, 4.4, 7, perete, [0, 2.2, 0]),
        corp(new T.CylinderGeometry(0, 6.4, 3.2, 4), F.rosu, [0, 6, 0], [0, Math.PI / 4, 0]),
        cutie(0.1, 2.6, 1.5, F.noroi, [-4.04, 1.3, 0.8]),
        sir(2, (i) => cutie(0.1, 1.2, 1.3, M.geam, [-4.04, 2.6, i ? 2.6 : -2])),
        sir(2, (i) => cutie(1.6, 1.3, 0.1, M.geam, [i ? 2 : -1.8, 2.3, 3.54])),
        cilindru(0.45, 2, F.noroi, [2.4, 6, -1.4], 'y', 0.45, 10),
        flacari,
      );
      casa.position.x = x;
      scena.add(casa);
    },
    // Jetul pleacă de sus de pe mașină și cade, în arc, pe foc.
    stropeste(de) {
      const la = casa.position.x - 2.5, puncte = sir(9, (i) => {
        const u = i / 8;
        return [de.x + (la - de.x) * u, de.y + (6 - de.y) * u + Math.sin(u * Math.PI) * 2.6, de.z * (1 - u)];
      });
      jet = teava(puncte, 0.2, apa, 32, 8);
      jet.castShadow = false;
      scena.add(jet);
      const t = { v: 1 };
      return gsap.to(t, {
        v: 0, duration: 3, ease: 'power1.in',
        onUpdate() { tare = t.v; sunet.bucla('apa', 0.8); stropi.pune({ x: la, y: 5.6, z: 0 }, { cat: 2, raza: 1.6, marime: 0.6, culoare: '#bfe8ff', tare: 0.8, sus: 1, durata: 0.5, iute: 2 }); },
        onComplete: () => { arunca(jet); jet = null; praf.pune({ x: casa.position.x - 1, y: 5.5, z: 1 }, { cat: 30, raza: 3, marime: 2.2, culoare: '#f4f6f7', tare: 0.6, sus: 1.6, durata: 1.6 }); },
      });
    },
    cadru(s) {
      praf.cadru(s);
      stropi.cadru(s);
      if (!casa) return;
      ceas += s;
      flacari.forEach((o, i) => {
        const k = o.userData.m * tare * (1 + 0.18 * Math.sin(ceas * 11 + i * 2.1) + 0.12 * Math.sin(ceas * 23 + i));
        o.visible = tare > 0.03;
        o.scale.set(k, k * (1 + 0.15 * Math.sin(ceas * 17 + i * 3)), k);
      });
      if (tare > 0.03 && Math.random() < s * 9) praf.pune({ x: casa.position.x, y: 8, z: 0 }, { cat: 1, raza: 1.5, marime: 2.4, culoare: '#4a4a4e', tare: 0.45 * tare, sus: 2.2, durata: 2, iute: 0.5 });
    },
  };
}

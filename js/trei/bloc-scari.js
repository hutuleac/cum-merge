// Scările blocului și balustradele lor, plus fața care se deschide ca să se vadă înăuntru.
import { S, T, grup, cutie, sir, topeste, camp } from './santier.js';
import { bara } from './macara.js';
import { SCARA, TREAPTA, BLOC, ETAJE, nivel, banda, spre } from '../bloc.js';

const TRUP = new T.MeshStandardMaterial({ color: '#f2b661', roughness: 0.7, metalness: 0 }); // cald, ca să se desprindă de beton
const { l: L, h: H } = TREAPTA, LUNG = SCARA.x1 - SCARA.x0, MIJLOC = (SCARA.x0 + SCARA.x1) / 2, INALT = 0.5, COLT = Math.atan2(BLOC.h, LUNG);
// O treaptă plină, înaltă de `k` trepte, cu scândura ei deasupra; originea e jos, la mijloc. `gros`: cât coboară sub scândură, ca scara de la etaj să fie subțire.
export const treapta = (k, x = 0, gros = k * H) => [cutie(L - 0.006, gros - 0.04, SCARA.lat, TRUP, [x, k * H - 0.04 - (gros - 0.04) / 2, 0]), cutie(L + 0.01, 0.04, SCARA.lat + 0.03, S.toc, [x, k * H - 0.02, 0])];
export const xTreapta = (k) => (k - 0.5) * L - LUNG / 2; // mijlocul treptei `k`, față de mijlocul scării
// Rampa întreagă, cu originea jos, la mijloc. `s`: 1 urcă spre dreapta, −1 spre stânga.
export const rampa = (s, plina = false) => topeste(grup(sir(SCARA.trepte, (i) => treapta(i + 1, s * xTreapta(i + 1), plina ? undefined : Math.min(i + 1, 2) * H))));
export const locRampa = (n) => new T.Vector3(MIJLOC, nivel(n), banda(n));
const pus = (o, v) => { o.position.copy(v); return o; };
export const scara = (n) => pus(rampa(spre(n), !n), locRampa(n));
export const scarile = () => topeste(grup(sir(ETAJE, scara)));

// Balustrada, cu originea la mijlocul ei: `s` = 1 sau −1 pe scară, 0 pe marginea golului.
export function balustrada(s) {
  const y = (x) => (s * x * BLOC.h) / LUNG - INALT / 2, X = LUNG / 2, m = S.usa2, jos = (x) => [x, y(x), 0], sus = (x) => [x, y(x) + INALT, 0];
  return topeste(grup(bara(sus(-X - 0.05), sus(X + 0.05), 0.1, m), bara([-X, y(-X) + INALT / 2, 0], [X, y(X) + INALT / 2, 0], 0.05, m), sir(8, (i) => { const x = -X + ((i + 0.5) * LUNG) / 8; return bara(jos(x), sus(x), i % 7 ? 0.045 : 0.08, m); })));
}
const FATA = SCARA.lat / 2 - 0.03;
export const locBalustrada = (n, s = spre(n)) => (s ? new T.Vector3(MIJLOC, nivel(n) + BLOC.h / 2 + H / 2 + INALT / 2, banda(n) + FATA) : new T.Vector3(MIJLOC, nivel(n) + INALT / 2, banda(n - 1) + FATA + 0.06));
export const inclinare = (s) => s * COLT;
// Toate, sau fără cele puse de copil: `fara(n, s)`.
export const balustradele = (fara = () => false) => topeste(grup(sir(ETAJE, (n) => [[n, spre(n)], [n + 1, 0]].filter(([k, s]) => !fara(k, s)).map(([k, s]) => pus(balustrada(s), locBalustrada(k, s))))));

// De la etapa 11, șantierul s-a mutat: iarbă peste tot, fără scule pe jos.
export function locuit({ facut }) { camp.iarba.value = 1; facut.recuzita.visible = false; }
// Panourile din față ies puțin și alunecă la stânga, unul după altul; la închidere, invers. Întoarce cât durează.
export function fata({ facut }, deschide) {
  facut.inauntru.forEach((o) => { o.visible = true; });
  gsap.to(facut.verde.scale, { x: deschide ? 0.01 : 1, y: deschide ? 0.01 : 1, z: deschide ? 0.01 : 1, duration: 0.6, delay: deschide ? 0 : 1.2, onStart() { facut.verde.visible = true; }, onComplete() { facut.verde.visible = !deschide; } });
  facut.panouri.forEach((p, i) => {
    const t = gsap.timeline({ delay: i * 0.12 });
    if (deschide) t.to(p.position, { z: 1.4, duration: 0.35, ease: 'power1.out' }).to(p.position, { x: -24, duration: 1, ease: 'power2.in', onComplete() { p.visible = false; } });
    else t.call(() => { p.visible = true; }).to(p.position, { x: 0, duration: 1, ease: 'power2.out' }).to(p.position, { z: 0, duration: 0.35, ease: 'power1.in' });
  });
  return 1.35 + facut.panouri.length * 0.12;
}

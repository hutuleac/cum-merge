// Sărbătorirea: confetti din locul atins la un răspuns bun; cântec, claxoane și două pocnitori la o rundă terminată.
// Ploaia cu baloane și artificiile sunt un bonus rar, la întâmplare: dacă vin mereu, nu mai bucură.
// Se cheamă în clipa reușitei, peste ce se mișcă deja, nu din `gata()`: acolo vehiculul a plecat.
import { punctSvg } from './atinge.js';
import * as sunet from './sunet.js';

const CULORI = ['#e2402f', '#ffc42e', '#2f7fc1', '#3fbf62', '#f08cc0'];
export const DURATA = 2.5; // cât ține o rundă terminată, în secunde
const intre = (a, b, rnd) => a + (b - a) * rnd();
const BUCATA = { x: 0, y: 0, vx: 0, vy: 0, g: 0, start: 0, viata: DURATA, rot: 0, vr: 0, legana: 0 };

// Unde e o bucată la clipa t; null, dacă nu se vede (încă sau deja).
export function locul(p, t) {
  const a = t - p.start;
  if (a < 0 || a > p.viata) return null;
  return { x: p.x + p.vx * a + p.legana * Math.sin(a * 5), y: p.y + p.vy * a + (p.g * a * a) / 2, rot: p.rot + p.vr * a, opac: Math.min(1, (p.viata - a) / 0.3) };
}

const hartie = (i, k = 1) => (i % 3 ? `<rect x="${-7 * k}" y="${-10 * k}" width="${14 * k}" height="${20 * k}" rx="3" fill="${CULORI[i % 5]}"/>` : `<circle r="${8 * k}" fill="${CULORI[i % 5]}"/>`);
const balon = (i) => `<path fill="none" stroke="#23404a" stroke-width="3" d="M0 44Q10 70 0 96"/><ellipse rx="34" ry="44" fill="${CULORI[i % 5]}"/><ellipse cx="-11" cy="-15" rx="7" ry="12" fill="#fff" opacity=".45"/>`;

// Țâșnește din p și cade. `raza`: cât de departe ajunge.
export const tasnire = (p, n, { raza = 1, start = 0, viata = 1.1, g = 1100 } = {}, rnd = Math.random) => Array.from({ length: n }, (_, i) => {
  const u = (i / n) * 2 * Math.PI, v = intre(260, 520, rnd) * raza;
  return { ...BUCATA, ...p, vx: v * Math.cos(u), vy: v * Math.sin(u) - 240 * raza, g, start, viata, rot: intre(0, 360, rnd), vr: intre(-500, 500, rnd), desen: hartie(i) };
});
// Peste toată zona văzută z: hârtiile cad, baloanele urcă, iar la sfârșit au ieșit toate.
export const ploaie = (z, n, rnd = Math.random) => Array.from({ length: n }, (_, i) => ({
  ...BUCATA, x: intre(z.x0, z.x1, rnd), y: z.y0 - 30 - intre(0, 0.6, rnd) * (z.y1 - z.y0), vy: (1.65 * (z.y1 - z.y0) + 90) / DURATA, legana: intre(10, 34, rnd), rot: intre(0, 360, rnd), vr: intre(-300, 300, rnd), viata: DURATA + 1, desen: hartie(i, 1.2),
}));
export const baloane = (z, n, rnd = Math.random) => Array.from({ length: n }, (_, i) => ({
  ...BUCATA, x: z.x0 + ((i + intre(0.25, 0.75, rnd)) / n) * (z.x1 - z.x0), y: z.y1 + intre(50, 220, rnd), vy: -(z.y1 - z.y0 + 420) / DURATA, legana: intre(8, 20, rnd), viata: DURATA + 1, desen: balon(i),
}));

// Cam o dată la cinci sărbători, dar niciodată de două ori la rând.
let abiaAFost = false;
export function eBonus(rnd = Math.random) {
  abiaAFost = !abiaAFost && rnd() < 0.2;
  return abiaAFost;
}

// Ce se vede pe ecran, în unitățile desenului: la alte proporții se vede și dincolo de 1133 × 744.
function zona(svg) {
  const a = punctSvg(svg, 0, 0), b = punctSvg(svg, innerWidth, innerHeight);
  return { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
}

// Toate bucățile se mută dintr-o singură animație. Nu opresc degetul: jocul de dedesubt răspunde în continuare.
function arata(svg, fel, bucati, durata) {
  svg.querySelector(`[data-sarbatoare="${fel}"]`)?.remove();
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.dataset.sarbatoare = fel;
  g.setAttribute('pointer-events', 'none');
  g.innerHTML = bucati.map((p) => `<g visibility="hidden">${p.desen}</g>`).join('');
  svg.append(g);
  const el = [...g.children];
  gsap.to({}, {
    duration: durata, ease: 'none',
    onUpdate() {
      const t = this.time();
      bucati.forEach((p, i) => {
        const q = locul(p, t);
        el[i].setAttribute('visibility', q ? 'visible' : 'hidden');
        if (!q) return;
        el[i].setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${q.rot.toFixed(0)})`);
        el[i].setAttribute('opacity', q.opac.toFixed(2));
      });
    },
    onComplete: () => g.remove(),
  });
  return g;
}

export function raspunsBun(svg, { x, y }) {
  sunet.bravo();
  arata(svg, 'mica', tasnire({ x, y }, 24), 1.1);
}

// Cu `gata`, o atingere trece mai departe. Abia după o secundă: altfel bucuria ar opri-o imediat.
export function rundaGata(svg, gata, rnd = Math.random) {
  sunet.bravo();
  gsap.delayedCall(0.5, sunet.claxon);
  gsap.delayedCall(0.95, sunet.claxonMare);
  gsap.delayedCall(1.6, sunet.claxon);
  const z = zona(svg), pocnitoare = (x) => tasnire({ x, y: z.y0 + 0.55 * (z.y1 - z.y0) }, 14);
  const g = arata(svg, 'mare', eBonus(rnd) ? [...ploaie(z, 60), ...baloane(z, 6)] : [...pocnitoare(z.x0 + 120), ...pocnitoare(z.x1 - 120)], DURATA);
  if (!gata) return;
  gsap.delayedCall(1, () => {
    g.insertAdjacentHTML('beforeend', `<rect x="${z.x0}" y="${z.y0}" width="${z.x1 - z.x0}" height="${z.y1 - z.y0}" fill="none" pointer-events="all"/>`);
    let apasat = false;
    g.lastElementChild.addEventListener('pointerdown', (e) => { e.stopPropagation(); apasat = true; });
    g.lastElementChild.addEventListener('pointerup', (e) => { e.stopPropagation(); if (apasat) { apasat = false; gata(); } });
  });
}

// Peste buline, după ultima rundă: cântecul mereu, artificiile doar ca bonus.
export function artificii(svg, rnd = Math.random) {
  const z = zona(svg), lat = z.x1 - z.x0, sus = z.y1 - z.y0;
  sunet.bravo();
  if (!eBonus(rnd)) return;
  arata(svg, 'mare', [[0.2, 0.3], [0.78, 0.24], [0.5, 0.2], [0.12, 0.6], [0.88, 0.55], [0.35, 0.4], [0.65, 0.38]].flatMap(([x, y], i) => {
    const start = 0.2 + i * 0.42;
    gsap.delayedCall(start, sunet.poc);
    return tasnire({ x: z.x0 + x * lat, y: z.y0 + y * sus }, 20, { raza: 0.8, start, viata: 1.3, g: 420 });
  }), 4.3);
}

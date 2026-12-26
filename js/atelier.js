// Atelierul văzut de sus: podeaua, sosirea vehiculului și plecarea lui.
import { desenTractor } from './desen-sus.js';
import { variante } from './logica.js';
import { virare, osiaFixa } from './vehicule.js';
import { piese, apar } from './atinge.js';
import { virajNou } from './progres.js';
import * as sunet from './sunet.js';
import { glas } from './glas.js';
import { deAles } from './alegere.js';

export const CX = 566, CY = 290;
export const LAZI = [270, 566, 862], LADA_Y = 640;
export const NUMERE = Array.from({ length: 12 }, (_, i) => `nr-${i + 1}`);
export const REPLICI_TOTAL = ['total-cate', 'total-numara'];
export const REPLICI_PLECARE = ['cate-vira', 'cate-vira-doua', 'cate-tractor'];

export const PODEA = `<g id="podea">
  <rect class="podea" x="-2000" y="-1500" width="5200" height="4000"/>
  <path class="marcaj" d="M-2000 250H3200M-2000 494H3200"/></g>`;
export const BANC = `<g id="bancul"><rect class="banc" x="-2000" y="544" width="5200" height="2000"/><rect class="muchie" x="-2000" y="544" width="5200" height="10"/></g>`;

export const lada = (n) => `<rect class="atins" x="-110" y="-84" width="220" height="180"/>
  <rect class="lada" x="-96" y="-72" width="192" height="156" rx="14"/>
  <path class="scanduri" d="M-96 -20H96M-96 32H96"/>
  <rect class="eticheta" x="-72" y="-60" width="144" height="132" rx="16"/><text class="cifra" y="8" dy=".35em">${n}</text>`;

// Vehiculul rundei: la întâmplare, dar la rejucare vine altul.
const ultimele = new Map();
export function altul(lista, rnd = Math.random) {
  const libere = lista.filter((v) => v !== ultimele.get(lista));
  const v = libere[Math.floor(rnd() * libere.length)] ?? lista[0];
  ultimele.set(lista, v);
  return v;
}

// Unde stă vehiculul. Roțile rulează cât înaintează el, nu și când se mișcă doar privirea noastră (`privirea`).
export function asazaVehiculul(svg, poz, el = svg.querySelector('#vehicul')) {
  if (!poz.privirea) poz.rulat = (poz.rulat ?? 0) + (poz.x - (poz.fost ?? poz.x)) / poz.s;
  poz.fost = poz.x;
  el.setAttribute('transform', `translate(${poz.x} ${poz.y}) rotate(${poz.rot}) scale(${poz.s})`);
  el.style.strokeDashoffset = -(poz.rulat % 1500);
}
// Văzut de sus, un salt de bucurie e spre noi: vehiculul se vede mai mare, nu alunecă în lateral.
export const salta = (poz, aseaza) => gsap.to(poz, { s: 1.05, duration: 0.15, repeat: 3, yoyo: true, ease: 'power2.out', onUpdate: aseaza });

// Vehiculul intră singur din stânga și oprește la mijloc.
export function intraVehiculul(poz, aseaza, fel) {
  Object.assign(poz, { x: -700, y: CY, rot: 0, s: 1 });
  aseaza();
  glas(fel).pleaca(1.1);
  gsap.to(poz, { x: CX, duration: 1.1, ease: 'power2.out', onUpdate: aseaza, onComplete: sunet.prinde });
}

// După ce toate roțile sunt puse, copilul alege totalul. Jocul nu îl spune înainte.
// locuri: [{ x, y, cate }], în ordinea numărării. La greșeală le numărăm împreună, cu cifra pe roți.
// Întoarce funcția care răspunde corect (pentru probe).
export function alegeTotalul(svg, locuri, { voce, indiciu, corect }) {
  const total = locuri.reduce((t, l) => t + l.cate, 0);
  const cutie = svg.querySelector('#lazile');
  let activ = false;
  const ordine = variante(total, Math.random, 4, 14);
  cutie.innerHTML = ordine.map((c) => `<g class="piesa" data-cifra="${c}">${lada(c)}</g>`).join('');
  const lazi = [...cutie.children].map((el, i) => ({ el, cifra: ordine[i], acasa: { x: LAZI[i], y: LADA_Y } }));
  const intreaba = () => { activ = true; voce.spune('total-cate'); indiciu.asteapta(); };

  function numara() {
    svg.querySelector('#cifre')?.remove();
    svg.querySelector('#vehicul').insertAdjacentHTML('beforeend', '<g id="cifre"></g>');
    voce.spune('total-numara', false);
    let n = 0;
    locuri.forEach((l, i) => gsap.delayedCall(1.8 + i * 0.75, () => {
      n += l.cate;
      svg.querySelector('#cifre').insertAdjacentHTML('beforeend', `<g transform="translate(${l.x} ${l.y})"><circle class="disc" r="27"/><text class="cifra mica" dy=".35em">${n}</text></g>`);
      voce.spune(`nr-${n}`, false);
    }));
    gsap.delayedCall(1.8 + locuri.length * 0.75 + 0.5, intreaba);
  }

  function raspuns(p) {
    activ = false;
    indiciu.opreste();
    gsap.to(p.el, { ...p.acasa, duration: 0.3 });
    if (p.cifra !== total) { numara(); return; }
    sunet.prinde();
    svg.querySelector('#cifre')?.remove();
    gsap.to(lazi.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
    svg.querySelector('#total text').textContent = total;
    gsap.set('#total', { autoAlpha: 1 });
    gsap.fromTo('#total', { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3 });
    corect(total);
  }

  apar(lazi);
  piese(svg, lazi, { activ: () => activ, ridica: sunet.ia, laTinta: ({ y }) => y < 500, pus: raspuns });
  intreaba();
  return () => { if (activ) raspuns(lazi.find((p) => p.cifra === total)); };
}

// Roțile din față virează, apoi vehiculul iese. Platformele sunt luate de un cap tractor.
export function pleaca(svg, v, poz, aseaza, spune, gata) {
  svg.querySelector('#lazile').replaceChildren();
  svg.querySelector('#degete').replaceChildren(); // altfel ar acoperi următoarea alegere
  deAles(svg, { vehicul: v.camion?.id ?? v.id, tinta: { x: poz.x + poz.s * (v.lung / 2 - 90), y: poz.y } }, () => iese(svg, v, poz, aseaza, spune, gata));
}
function iese(svg, v, poz, aseaza, spune, gata) {
  gsap.to('#total', { autoAlpha: 0, duration: 0.3 });
  gsap.to('#bancul', { y: 260, duration: 0.5 });
  // Bancul coboară și ne mutăm privirea: podeaua se mișcă odată cu vehiculul, altfel el ar aluneca în lateral.
  poz.privirea = true;
  const priveste = () => { aseaza(); svg.querySelector('#podea').setAttribute('transform', `translate(${poz.x - poz.s * CX} ${poz.y - poz.s * CY}) scale(${poz.s})`); };
  const privit = { ease: 'power2.inOut', onUpdate: priveste, onComplete() { poz.privirea = false; } };
  const osiiCareVireaza = v.osii.filter((o) => o.vireaza).length;
  const tl = gsap.timeline().timeScale(1.3);
  if (!osiiCareVireaza) {
    const tractor = svg.querySelector('#vehicul .tractor');
    tractor.innerHTML = desenTractor(v.lung / 2);
    gsap.delayedCall(0.6, () => spune('cate-tractor')); // după „toate roțile”
    tl.to(poz, { s: 0.72, x: CX - 68, y: 372, duration: 0.6, ...privit }, 0)
      .fromTo(tractor, { x: 1300 }, { x: 0, duration: 1.7, ease: 'power2.out', onUpdate() { tractor.style.strokeDashoffset = -gsap.getProperty(tractor, 'x'); }, onComplete() { tractor.style.strokeDashoffset = ''; } }, 0.2)
      .call(sunet.buf);
  } else {
    tl.to(poz, { y: 372, duration: 0.5, ...privit }, 0);
  }
  const viraj = { g: 0 };
  const roti = [...svg.querySelectorAll('#vehicul .vireaza')];
  // Roata dinăuntrul virajului se întoarce mai mult, iar a doua osie mai puțin. `g` e unghiul osiei din față.
  const locul = (r) => { const m = r.parentElement.transform.baseVal.consolidate().matrix; return { x: m.e, y: m.f }; };
  const locuri = roti.map(locul), x0 = osiiCareVireaza ? osiaFixa(v) : v.lung / 2 - 75, inFata = Math.max(...locuri.map((l) => l.x));
  const vireaza = () => {
    const raza = Math.abs(viraj.g) < 0.01 ? 1e9 : (inFata - x0) / Math.tan((viraj.g * Math.PI) / 180);
    roti.forEach((r, i) => r.setAttribute('transform', `rotate(${virare(locuri[i], { x: x0, r: raza })})`));
  };
  // Nou e după osii: altă marfă pe aceeași remorcă nu virează altfel.
  if (virajNou(`${osiiCareVireaza}-${v.osii.length}`)) tl.call(() => spune(osiiCareVireaza > 1 ? 'cate-vira-doua' : 'cate-vira'), null, '+=0.3')
    .to(viraj, { g: 24, duration: 0.6, ease: 'sine.inOut', onUpdate: vireaza }, '+=0.3')
    .to(viraj, { g: -24, duration: 0.9, ease: 'sine.inOut', onUpdate: vireaza }, '+=0.15')
    .to(viraj, { g: 0, duration: 0.5, ease: 'sine.inOut', onUpdate: vireaza }, '+=0.15');
  tl.call(() => glas(v.id).pleaca())
    .call(glas(v.id).claxon, null, '+=0.3')
    .to(poz, { x: 2300, duration: 1.8, ease: 'power2.in', onUpdate: aseaza }, '<')
    .call(gata, null, '-=0.2'); // a ieșit deja din ecran
}

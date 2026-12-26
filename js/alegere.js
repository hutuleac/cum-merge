// Un pas de ales, înainte de plecare: câteva variante, toate bune. Jocul merge mai departe după orice alegere.
import { FELURI, ceSeAlege, felulDeSus, alese, tine, imbraca } from './alegeri.js';
import { varianta } from './desen-alegeri.js';
import { piese, apar } from './atinge.js';
import { creeazaIndiciu } from './indiciu.js';
import { arataUna, ascundeMana } from './mana.js';
import * as sunet from './sunet.js';

const JOS = { fond: [118, 560, 1004, 178], locuri: Array.from({ length: 6 }, (_, i) => ({ x: 206 + i * 166, y: 652 })), laTinta: ({ y }) => y < 540 };
// Când se schimbă ceva de jos, de pe pământ, tava stă sus, sub balon.
const SUS = { fond: [118, 100, 1004, 178], locuri: JOS.locuri.map(({ x }) => ({ x, y: 192 })), laTinta: ({ y }) => y > 300 };
// La lift, blocul ocupă toată stânga: variantele stau pe două rânduri, în locul butoanelor.
const DREAPTA = { fond: [642, 324, 484, 400], locuri: Array.from({ length: 6 }, (_, i) => ({ x: 724 + (i % 3) * 160, y: 426 + Math.floor(i / 3) * 190 })), laTinta: ({ x }) => x < 620 };

let acumE = null, deschisa = null; // jocul, runda și vocea de acum, puse de joc.js
export const rundaDeAcum = (joc, runda, voce) => { acumE = { joc, runda, voce }; };
export function pasAlegere() { if (!deschisa) return false; deschisa.pas(); return true; }
// Întoarce true dacă era ceva deschis.
export function inchideAlegerea() { const era = !!deschisa; deschisa?.opreste(); deschisa = null; return era; }

// `tinta`: unde zboară varianta aleasă; `fel`: cerut de scenă, altfel după rundă; `cheie` și `variante`: când alegerea e doar a unui lucru anume, nu a tuturor jocurilor; `vehicul`: la cele văzute de sus, ce vehicul e; `pus(id)`: ce mai face scena. Dacă runda n-are de ales, `apoi` pornește direct.
export function deAles(svg, { fel: cerut, cheie, variante, sus, tinta = { x: 566, y: 380 }, vehicul, pus }, apoi) {
  const { voce } = acumE;
  let fel = cerut ?? ceSeAlege(acumE.joc, acumE.runda);
  if (fel === 'sus') fel = felulDeSus(vehicul ?? '');
  if (!fel) { apoi(); return; }
  svg.querySelector('[data-sarbatoare]')?.remove(); // altfel atingerea ar sări peste alegere
  const { fond: [x, y, w, h], locuri, laTinta } = fel === 'lift' ? DREAPTA : sus || ['joaca', 'gard'].includes(fel) ? SUS : JOS, acum = alese()[cheie ?? fel] ?? (cheie && 'original');
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="de-ales"><rect class="fond-ales" x="${x}" y="${y}" width="${w}" height="${h}" rx="30"/>${(variante ?? FELURI[fel]).map((v) => `<g class="piesa" data-ales="${v.id}"><rect class="atins" x="-76" y="-80" width="152" height="164"/>${v.id === acum ? '<circle class="ales-acum" r="78"/>' : ''}${varianta(fel, v)}</g>`).join('')}</g>`);
  const g = svg.querySelector('#de-ales'), lista = [...g.querySelectorAll('.piesa')].map((el, i) => ({ el, id: el.dataset.ales, acasa: locuri[i] }));
  const indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata: () => arataUna(lista.map((p) => p.acasa), tinta) }), atins = () => indiciu.atins();
  let activ = true;
  svg.addEventListener('pointerdown', atins, true);
  g.addEventListener('pointerdown', (e) => e.stopPropagation()); // la 3D, scena ar lua ea degetul
  const opreste = () => { activ = false; indiciu.opreste(); svg.removeEventListener('pointerdown', atins, true); };

  function pune(p) {
    opreste();
    deschisa = null;
    tine(cheie ?? fel, p.id);
    gsap.to(lista.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
    gsap.to(g.firstElementChild, { autoAlpha: 0, duration: 0.3 });
    gsap.to(p.el, { x: tinta.x, y: tinta.y, scale: 1.15, duration: 0.45, ease: 'power2.inOut', overwrite: true });
    gsap.delayedCall(0.45, () => { if (cheie || p.id.startsWith('#')) sunet.pleosc(); else sunet.prinde(); if (!cheie) imbraca(fel, p.id); pus?.(p.id); gsap.to(p.el, { autoAlpha: 0, scale: 1.7, duration: 0.3 }); });
    gsap.delayedCall(1.3, () => { g.remove(); laLoc(); apoi(); });
  }
  piese(svg, lista, { activ: () => activ, ridica: sunet.ia, laTinta, pus: pune });
  gsap.from(g.firstElementChild, { autoAlpha: 0, duration: 0.25 });
  apar(lista);
  deschisa = { opreste() { opreste(); g.remove(); laLoc(); }, pas: () => pune(lista.find((p) => p.id !== acum)) };
  const laLoc = voce.trecator(`ales-${fel}`);
  indiciu.asteapta();
}

// Desenul de peste pistă, comun tuturor rundelor din „Curse”: semaforul de start, pe un cadru peste pistă, și butoanele de la final.
import { MAI_DEPARTE } from '../desen.js';
import * as sunet from '../sunet.js';

const X = 566, JOS = 592, SUS_Y = 262;
export const IAR = { x: 436, y: 640 }, MAI = { x: 696, y: 640 };
const LAMPI = ['#ff3b2f', '#ffc42e', '#3fdc74'], STALPI = [-132, 0, 132], SUS = -104; // trei cutii cu câte trei lămpi, agățate de grindă
// Roșurile se aprind pe rând, ca la circuit; apoi galben peste tot, apoi verde. [secunda, culoarea, câte cutii]
const PASI = [[0.2, 0, 2], [0.65, 0, 3], [1.35, 1, 3], [2.1, 2, 3]];

const zabrele = (jum) => Array.from({ length: jum / 20 + 1 }, (_, i) => `${i ? 'L' : 'M'}${i * 40 - jum} ${SUS + (i % 2 ? 30 : 2)}`).join('');
// Pe picioare, în josul ecranului; la deal mașinile stau jos, așa că grinda trece pe sus, de la o margine la alta.
const grinda = (jum) => `<rect x="${-jum}" y="${SUS - 4}" width="${2 * jum}" height="9" fill="#5b6b75"/><rect x="${-jum}" y="${SUS + 26}" width="${2 * jum}" height="9" fill="#46555e"/><path d="${zabrele(jum)}" fill="none" stroke="#5b6b75" stroke-width="5"/>`;
const cadru = `<g class="jos" pointer-events="none">${[-240, 240].map((x) => `<rect x="${x - 11}" y="${SUS}" width="22" height="1500" fill="#46555e"/>`).join('')}${grinda(240)}</g><g class="sus" pointer-events="none">${grinda(2600)}</g>`;
const cutia = (x) => `<g transform="translate(${x} 0)"><path stroke="#2b363d" stroke-width="10" d="M-26 ${SUS + 30}V-60M26 ${SUS + 30}V-60"/><rect x="-54" y="-66" width="108" height="196" rx="16" fill="#1b2329" stroke="#5b6b75" stroke-width="4"/>
  ${LAMPI.map((c, i) => `<g transform="translate(0 ${-32 + i * 64})"><circle r="27" fill="#35424a"/><g class="bec" data-culoare="${i}" opacity="0"><circle r="38" fill="${c}" opacity=".28"/><circle r="27" fill="${c}"/><circle cx="-8" cy="-9" r="7" fill="#fff" opacity=".55"/></g></g>`).join('')}</g>`;

export function creeazaPanou(svg, { start, incheie }) {
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `
    <g id="loc-semafor"><g id="semafor" class="piesa" role="button" aria-label="Semaforul">${cadru}${STALPI.map(cutia).join('')}<rect x="-200" y="${SUS}" width="400" height="244" fill="transparent"/></g></g>
    <rect id="clipa" x="-2000" y="-1500" width="5200" height="4000" fill="#fff" opacity="0" pointer-events="none"/>
    <g transform="translate(${IAR.x} ${IAR.y})"><g id="iar" class="piesa" role="button" aria-label="Încă o dată"><circle r="76" fill="#fff"/><path d="M-30 -10a33 33 0 1 1 -2 22M-34 -38V-8H-4" fill="none" stroke="#23404a" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g></g>
    <g transform="translate(${MAI.x} ${MAI.y})"><g id="mai" class="piesa" role="button" aria-label="Mai departe">${MAI_DEPARTE}</g></g>`);
  // becurile, pe cutii; cât așteaptă, primul roșu e aprins
  const becuri = [...svg.querySelectorAll('#semafor .bec')];
  const arata = (culoare, cate) => becuri.forEach((b, i) => b.setAttribute('opacity', +b.dataset.culoare === culoare && Math.floor(i / 3) < cate ? 1 : 0));
  let sus = false; // unde stă cadrul
  const plecat = () => (sus ? -420 : 420);
  const vine = () => { gsap.killTweensOf('#semafor'); gsap.fromTo('#semafor', { y: plecat(), autoAlpha: 1 }, { y: 0, duration: 0.7, ease: 'back.out(1.1)' }); };
  const pleaca = () => { gsap.killTweensOf('#semafor'); gsap.to('#semafor', { y: plecat(), duration: 0.5, ease: 'power2.in' }); gsap.set('#semafor', { autoAlpha: 0, delay: 0.5 }); };
  const asaza = (da) => {
    sus = da;
    svg.querySelector('#loc-semafor').setAttribute('transform', `translate(${X} ${sus ? SUS_Y : JOS})`);
    svg.querySelector('#semafor .sus').style.display = sus ? '' : 'none';
    svg.querySelector('#semafor .jos').style.display = sus ? 'none' : '';
  };
  asaza(false);
  arata(0, 1);
  gsap.set(['#semafor', '#iar', '#mai'], { autoAlpha: 0 });
  const apare = (ce) => ce === '#semafor' ? vine() : gsap.fromTo(ce, { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' });
  const dispare = (ce) => { if (ce === '#semafor') { pleaca(); return; } gsap.killTweensOf(ce); gsap.to(ce, { autoAlpha: 0, duration: 0.25 }); };
  return {
    apare, dispare, asaza,
    semafor: () => ({ x: X, y: sus ? SUS_Y : JOS }),
    // La verde pleacă.
    numara(verde) {
      for (const [cand, culoare, cate] of PASI) gsap.delayedCall(cand, () => {
        arata(culoare, cate);
        if (culoare < 2) { sunet.clic(); sunet.lumina(); return; }
        sunet.ton(1047); // un bip lung, mai sus decât la roșu: nu e claxonul nimănui
        gsap.delayedCall(0.7, () => dispare('#semafor'));
        verde();
      });
    },
    stinge: () => arata(0, 1),
    // Un clipit alb, cât se mută decorul.
    clipeste: (muta) => gsap.timeline().to('#clipa', { opacity: 1, duration: 0.25 }).call(muta).to('#clipa', { opacity: 0, duration: 0.35 }),
    // Întoarce true dacă degetul s-a ridicat pe un buton.
    atinge(e) {
      const pe = e.target.closest?.('#semafor, #iar, #mai')?.id;
      if (pe === 'semafor') start();
      else if (pe) incheie(pe === 'iar');
      return !!pe;
    },
  };
}

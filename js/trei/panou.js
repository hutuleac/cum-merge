// Desenul de peste pistă, comun tuturor rundelor din „Curse”: semaforul și butoanele de la final.
import * as sunet from '../sunet.js';

export const SEMAFOR = { x: 566, y: 646 }, IAR = { x: 436, y: 640 }, MAI = { x: 696, y: 640 };

export function creeazaPanou(svg, { start, incheie }) {
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `
    <g transform="translate(${SEMAFOR.x} ${SEMAFOR.y})"><g id="semafor" class="piesa" role="button" aria-label="Semaforul"><rect x="-218" y="-78" width="436" height="156" rx="78" fill="#23404a"/>
      ${['#e2402f', '#ffc42e', '#3fbf62'].map((c, i) => `<circle cx="${(i - 1) * 140}" r="56" fill="#3b5963"/><circle class="bec" cx="${(i - 1) * 140}" r="56" fill="${c}" opacity="0"/>`).join('')}</g></g>
    <rect id="clipa" x="-2000" y="-1500" width="5200" height="4000" fill="#fff" opacity="0" pointer-events="none"/>
    <g transform="translate(${IAR.x} ${IAR.y})"><g id="iar" class="piesa" role="button" aria-label="Încă o dată"><circle r="76" fill="#fff"/><path d="M-30 -10a33 33 0 1 1 -2 22M-34 -38V-8H-4" fill="none" stroke="#23404a" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g></g>
    <g transform="translate(${MAI.x} ${MAI.y})"><g id="mai" class="piesa" role="button" aria-label="Mai departe"><circle r="76" fill="#2f9e58"/><path d="M-34 0H32M6 -28L34 0L6 28" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g></g>`);
  const becuri = [...svg.querySelectorAll('.bec')];
  gsap.set(['#semafor', '#iar', '#mai'], { autoAlpha: 0 });
  const apare = (ce) => gsap.fromTo(ce, { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' });
  const dispare = (ce) => { gsap.killTweensOf(ce); gsap.to(ce, { autoAlpha: 0, duration: 0.25 }); };
  return {
    apare, dispare,
    // Roșu, galben, verde; la verde pleacă.
    numara(verde) {
      becuri.forEach((b, i) => gsap.delayedCall(0.2 + i * 0.95, () => {
        becuri.forEach((q) => q.setAttribute('opacity', q === b ? 1 : 0));
        gsap.fromTo(b, { scale: 0.8, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25 });
        if (i < 2) { sunet.clic(); sunet.lumina(); return; }
        sunet.claxonMare();
        gsap.delayedCall(0.7, () => dispare('#semafor'));
        verde();
      }));
    },
    stinge: () => becuri.forEach((b) => b.setAttribute('opacity', 0)),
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

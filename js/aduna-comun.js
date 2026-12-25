// Ce au în comun rundele 9–16 de la „Remorca” și „Roți duble”: starea, cerința, mâna, lăzile și numărătoarea împreună.
import { LAZI, LADA_Y, PODEA, BANC, lada } from './atelier.js';
import { piese, apar } from './atinge.js';
import { creeazaIndiciu } from './indiciu.js';
import { MANA } from './desen.js';
import { rundaGata } from './sarbatoare.js';
import * as sunet from './sunet.js';

export const nodNou = (html = '') => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  el.innerHTML = html;
  return el;
};
export const disc = (n) => `<circle class="disc" r="27"/><text class="cifra mica" dy=".35em">${n}</text>`;
// Un ton pe fiecare roată numărată, tot mai sus: se aude că numărul crește.
export const suna = (n) => sunet.ton(262 * 2 ** (n / 12));

// O bucată se mută pe roțile ei.
export const ruleaza = (el, x, altele) => gsap.to(el, { x, onUpdate() { el.style.strokeDashoffset = -gsap.getProperty(el, 'x'); }, onComplete() { el.style.strokeDashoffset = ''; }, ...altele });

export function masa(svg, voce, desen, { podea = PODEA + BANC } = {}) {
  svg.innerHTML = `${podea}${desen}<g id="cifre"></g>${MANA}`;
  const $ = (s) => svg.querySelector(s), ascunde = () => { gsap.killTweensOf('#mana'); gsap.set('#mana', { autoAlpha: 0 }); };
  ascunde();
  // `mana()` dă locurile de arătat: [de, la] se trage, [loc] se atinge. Nu arată răspunsul, ci toate variantele.
  let mana = () => [];
  const J = {
    $, stare: 'asteapta',
    dupa: (s, f) => gsap.delayedCall(s, f),
    spune: (r) => voce.spune(r, false),
    indiciu: creeazaIndiciu({
      repeta: voce.repeta, ascunde,
      arata() {
        const tl = gsap.timeline();
        for (const [de, la] of mana()) {
          tl.set('#mana', { x: de.x, y: de.y }).to('#mana', { autoAlpha: 1, duration: 0.25 });
          if (la) tl.to('#mana', { x: la.x, y: la.y, duration: 1.2, ease: 'power1.inOut' }, '+=0.2');
          else tl.to('#mana', { y: '-=26', duration: 0.3, yoyo: true, repeat: 1 });
          tl.to('#mana', { autoAlpha: 0, duration: 0.2 }, '+=0.15');
        }
      },
    }),
    cere(stare, replica, arata) {
      J.stare = stare;
      mana = arata;
      voce.spune(replica);
      J.indiciu.asteapta();
    },
    taci() { J.stare = 'asteapta'; J.indiciu.opreste(); },
    // Trei lăzi pe banc. `raspuns(p)` primește alegerea; p.cifra e varianta aleasă.
    lazi(optiuni, stare, raspuns, desen = lada) {
      $('#lazile').innerHTML = optiuni.map((c) => `<g class="piesa" data-cifra="${c}">${desen(c)}</g>`).join('');
      const lista = [...$('#lazile').children].map((el, i) => ({ el, cifra: optiuni[i], acasa: { x: LAZI[i], y: LADA_Y } }));
      const alege = (p) => { J.taci(); gsap.to(p.el, { ...p.acasa, duration: 0.3 }); raspuns(p, lista); };
      apar(lista);
      piese(svg, lista, { activ: () => J.stare === stare, ridica: sunet.ia, laTinta: ({ y }) => y < 540, pus: alege });
      return { lista, mana: () => lista.map((p) => [{ x: p.acasa.x, y: p.acasa.y + 40 }]), alege: (c) => alege(lista.find((p) => p.cifra === c)) };
    },
    doar: (lista, p) => gsap.to(lista.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 }),
    // Numărăm împreună: câte un disc pe fiecare loc { x, y, cate }. Întoarce cât ține.
    numara(cutie, locuri, { ritm = 0.42, laFiecare } = {}) {
      let n = 0;
      locuri.forEach((l, i) => J.dupa(i * ritm, () => {
        const cate = l.cate ?? 1;
        n += cate;
        const d = nodNou(disc(n));
        cutie.append(d);
        gsap.set(d, { x: l.x, y: l.y });
        gsap.from(d.firstElementChild, { attr: { r: 40 }, duration: 0.3 });
        suna(n);
        J.spune(`nr-${n}`);
        laFiecare?.(n, cate);
      }));
      return locuri.length * ritm + 0.3;
    },
    // Șirul de sus: câte roți vrem. Se umple cât numărăm; ce trece de capăt sare afară.
    sir(tinta, y = 136) {
      if (!$('#sirul')) { $('#cifre').insertAdjacentHTML('beforebegin', '<g id="sirul"></g>'); }
      const pas = 38, x0 = 566 - ((tinta - 1) * pas) / 2;
      $('#sirul').innerHTML = Array.from({ length: tinta }, (_, i) => `<circle class="gol" cx="${x0 + i * pas}" cy="${y}" r="14"/>`).join('');
      return function umple(n, cate = 1) {
        if (cate > 1) umple(n - 1);
        if (n <= tinta) { $('#sirul').children[n - 1].setAttribute('class', 'disc'); return; }
        const el = nodNou(`<circle cx="${x0 + (n - 1) * pas}" cy="${y}" r="14" fill="#ef7d22" stroke="#23404a" stroke-width="4"/>`);
        $('#sirul').append(el);
        gsap.from(el, { y: 40, duration: 0.4, ease: 'back.out(3)' });
        sunet.boing();
      };
    },
    bravo: (gata) => rundaGata(svg, gata),
  };
  svg.onpointerdown = () => J.indiciu.atins();
  return J;
}

// „Continuă șirul”: grupul de vehicule se repetă, iar copilul pune ce lipsește. Ritmul se vede (fiecare sare) și se aude (fiecare fel are nota lui).
import { amesteca } from '../logica.js';
import { RUNDE, sirul, grupuri, loculDin, PAS } from '../convoi.js';
import { convoiul, LOC, NOR } from '../desen-convoi.js';
import { ORAS } from '../desen-statie.js';
import { LAZI, LADA_Y } from '../atelier.js';
import { MANA } from '../desen.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';
import { glas } from '../glas.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';
import { deAles } from '../alegere.js';
import { coada } from '../desen-alegeri.js';

const JOS = 516, MARE = 1.55; // drumul; pe tavă, vehiculele sunt mai mari
const RITM = 0.36;
const TONURI = [392, 523.25, 659.25, 880]; // sol, do, mi, la: sună bine în orice ordine
const BENZI = ['#ffd84d', '#7fd0f5'];
let indiciu = null;

export default {
  id: 'convoi',
  runde: RUNDE.length,
  replici: ['convoi-cere', 'convoi-mijloc', 'convoi-multe', 'convoi-hopa', 'convoi-gata'],

  porneste(svg, { voce, gata, runda }) {
    const cer = RUNDE[runda], sir = sirul(cer), x = loculDin(cer.n), feluri = [...new Set([...cer.grup, ...cer.tava])];
    const cerinta = cer.mijloc ? 'convoi-mijloc' : cer.lipsa.length > 1 ? 'convoi-multe' : 'convoi-cere';
    svg.innerHTML = `${ORAS}<g id="benzi"></g><g id="goluri"></g><g id="convoiul"></g>
      <g transform="translate(24 ${JOS - 8})"><path stroke="#5d666a" stroke-width="9" stroke-linecap="round" d="M0 0V-90"/><rect fill="#23404a" x="-19" y="-160" width="38" height="76" rx="15"/><circle id="rosu" cy="-141" r="12.5" fill="#ff3b30"/><circle id="verde" cy="-104" r="12.5" fill="#34e06a" opacity=".2"/></g>
      <g id="tava"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s), dupa = (s, f) => gsap.delayedCall(s, f);
    const spune = (id) => voce.spune(id, false); // reacție, nu cerință
    const locuri = sir.map(() => null); // vehiculul de pe fiecare loc
    let stare = 'asteapta', tava = [], gol = 0; // asteapta → alege → pleaca; gol: al câtelea loc liber e la rând

    gsap.set('#mana', { autoAlpha: 0 });
    indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata: () => { const p = tava[Math.floor(Math.random() * tava.length)]; arataMana(p.acasa, { x: x(cer.lipsa[gol]), y: JOS - 30 }); } });
    svg.onpointerdown = () => indiciu.atins();
    function cere() { stare = 'alege'; voce.spune(cerinta); indiciu.asteapta(); }
    function sta() { stare = 'asteapta'; indiciu.opreste(); }

    // ---- vehiculele ----
    // Afară e locul (x, y, mărimea); înăuntru, săritura. Roțile se rotesc cât merge pe drum.
    function vehicul(v, unde) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      el.innerHTML = `<g>${convoiul(v)}</g>`;
      $('#convoiul').append(el);
      const o = { el, sare: el.firstElementChild, v, x: unde.x, y: unde.y, s: unde.s ?? 1 };
      o.roti = [...el.querySelectorAll('.roata')].map((r) => ({ el: r, raza: +(r.dataset.raza ?? 12.7), semn: r.dataset.raza ? 1 : -1 })); // Porsche-ul e desenat în oglindă
      aseaza(o);
      return o;
    }
    function aseaza(o) {
      o.el.setAttribute('transform', `translate(${o.x} ${o.y}) scale(${o.s})`);
      o.roti.forEach((r) => r.el.setAttribute('transform', `rotate(${((r.semn * o.x) / r.raza) * (180 / Math.PI)})`));
    }
    const muta = (o, unde, cum) => gsap.to(o, { ...unde, ...cum, onUpdate: () => aseaza(o) });
    const sare = (o, cat = 26) => gsap.fromTo(o.sare, { y: 0 }, { y: -cat, duration: RITM * 0.38, ease: 'power2.out', repeat: 1, yoyo: true });
    // Ritmul: fiecare sare pe nota lui, de la stânga la dreapta. Întoarce cât durează.
    function canta(pana, laFiecare) {
      for (let i = 0; i <= pana; i++) dupa(i * RITM, () => { laFiecare?.(i); const o = locuri[i]; if (o) { sare(o); sunet.ton(TONURI[feluri.indexOf(o.v)]); } });
      return (pana + 1) * RITM;
    }

    // ---- 1. vine convoiul ----
    function incepe() {
      $('#goluri').innerHTML = cer.lipsa.map((i) => `<g transform="translate(${x(i)} ${JOS})"><g>${LOC}</g></g>`).join('');
      gsap.set('#goluri', { autoAlpha: 0 });
      const DEPARTE = 1250;
      sir.forEach((v, i) => { if (!cer.lipsa.includes(i)) locuri[i] = vehicul(v, { x: x(i) + DEPARTE, y: JOS }); });
      glas(sir[0]).pleaca(1.4);
      locuri.forEach((o, i) => o && muta(o, { x: x(i) }, { duration: 1.4, ease: 'power2.out' }));
      dupa(1.5, () => { gsap.to('#goluri', { autoAlpha: 1, duration: 0.3 }); dupa(canta(cer.n - 1) + 0.3, () => { puneTava(); arataGolul(); cere(); }); });
    }
    function arataGolul() {
      [...$('#goluri').children].forEach((g, k) => {
        gsap.killTweensOf(g.firstElementChild);
        gsap.set(g.firstElementChild, { opacity: k < gol ? 0 : k === gol ? 1 : 0.45, scale: 1 });
        if (k === gol) gsap.to(g.firstElementChild, { scale: 1.07, transformOrigin: '50% 100%', duration: 0.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      });
    }
    function puneTava() {
      $('#tava').innerHTML = amesteca(cer.tava).map((v) => `<g class="piesa" data-fel="${v}"><rect class="atins" x="-104" y="-84" width="208" height="172"/><rect fill="#fff" stroke="#b3ab99" stroke-width="5" x="-100" y="-80" width="200" height="160" rx="26"/><g transform="translate(0 58) scale(${MARE})">${convoiul(v)}</g></g>`).join('');
      tava = [...$('#tava').children].map((el, i) => ({ el, v: el.dataset.fel, acasa: { x: LAZI[i], y: LADA_Y } }));
      apar(tava);
      piese(svg, tava, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < 560, pus: pune });
    }

    // ---- 2. alegi cine urmează ----
    function pune(p) {
      sta();
      const i = cer.lipsa[gol], bun = p.v === sir[i];
      // Din cartonaș iese vehiculul adevărat și intră în convoi; cartonașul se întoarce pe tavă.
      const o = vehicul(p.v, { x: gsap.getProperty(p.el, 'x'), y: gsap.getProperty(p.el, 'y') + 58, s: MARE });
      locuri[i] = o;
      gsap.to(p.el, { ...p.acasa, scale: 1, duration: 0.3, overwrite: true });
      muta(o, { x: x(i), y: JOS, s: 1 }, { duration: 0.5, ease: 'power2.inOut', onComplete() { sunet.prinde(); if (bun) bine(i); else hopa(i); } });
    }
    function bine(i) {
      const loc = $('#goluri').children[gol].firstElementChild;
      gsap.killTweensOf(loc);
      gsap.to(loc, { opacity: 0, duration: 0.2 });
      gol++;
      if (gol < cer.lipsa.length) { dupa(0.15, () => { sare(locuri[i]); sunet.ton(TONURI[feluri.indexOf(sir[i])]); arataGolul(); cere(); }); return; }
      // Întreg: își cântă melodia, apoi se face verde.
      gsap.to('#tava', { autoAlpha: 0, duration: 0.3 });
      dupa(0.4, () => dupa(canta(cer.n - 1) + 0.2, () => {
        raspunsBun();
        dupa(0.9, () => deAles(svg, { tinta: { x: x(cer.n - 1) + 60, y: JOS - 50 }, pus: agata }, () => {
          stare = 'pleaca';
          rundaGata(svg, gata);
          spune('convoi-gata');
          gsap.to('#benzi', { autoAlpha: 0, duration: 0.3 });
          gsap.set('#rosu', { opacity: 0.2 });
          gsap.set('#verde', { opacity: 1 });
          dupa(0.8, () => { glas(sir[0]).claxon(); glas(sir[0]).pleaca(); locuri.forEach((o, k) => muta(o, { x: x(k) - 1300 }, { duration: 2.1, delay: k * 0.09, ease: 'power2.in' })); dupa(2.1 + cer.n * 0.09, gata); });
        }));
      }));
    }
    // Ce a ales copilul flutură în spatele ultimului.
    function agata(id) {
      const o = locuri[cer.n - 1];
      o.sare.insertAdjacentHTML('beforeend', `<g transform="translate(50 -24) scale(1.2)"><g>${coada(id)}</g></g>`);
      gsap.fromTo(o.sare.lastElementChild.firstElementChild, { rotation: -7, svgOrigin: '0 0' }, { rotation: 7, duration: 0.3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }
    // Nu se potrivește: strică ritmul, tușește și pleacă înapoi. Apoi grupurile care se repetă se colorează pe drum, pe rând.
    function hopa(i) {
      const o = locuri[i];
      gsap.fromTo(o.sare, { rotation: -5, transformOrigin: '50% 100%' }, { rotation: 5, duration: 0.09, repeat: 9, yoyo: true, onComplete: () => gsap.set(o.sare, { rotation: 0 }) });
      sunet.tuse();
      spune('convoi-hopa');
      o.el.insertAdjacentHTML('beforeend', `<g>${NOR}</g>`);
      gsap.fromTo(o.el.lastElementChild, { x: 44, y: -18, scale: 0.3, autoAlpha: 0.9 }, { x: 60, y: -74, scale: 1.1, autoAlpha: 0, duration: 1.1, ease: 'power1.out' });
      dupa(1.1, () => {
        locuri[i] = null;
        muta(o, { y: LADA_Y + 40, s: 0.6 }, { duration: 0.45, ease: 'power2.in', onComplete: () => o.el.remove() });
        gsap.to(o.el, { autoAlpha: 0, duration: 0.45 });
      });
      dupa(1.8, () => {
        $('#benzi').innerHTML = grupuri(cer).map(([a, b], k) => `<rect fill="${BENZI[k % 2]}" opacity="0" x="${x(a) - PAS / 2 + 3}" y="${JOS - 96}" width="${(b - a + 1) * PAS - 6}" height="118" rx="18"/>`).join('');
        const benzi = [...$('#benzi').children], g = grupuri(cer);
        dupa(canta(cer.n - 1, (k) => { const j = g.findIndex(([a]) => a === k); if (j >= 0) gsap.to(benzi[j], { opacity: 0.85, duration: 0.2 }); }) + 0.3, cere);
      });
    }

    // Pentru probe și „?”: face singur pasul la care e jocul.
    this.pas = () => { if (stare === 'alege') pune(tava.find((p) => p.v === sir[cer.lipsa[gol]])); };
    incepe();
  },

  opreste() { indiciu?.opreste(); },
};

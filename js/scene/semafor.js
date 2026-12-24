// „Semafor”: copilul face semafoarele verzi sau roșii, oricând. Pompierii și poliția trec și pe roșu, dacă el le face loc:
// atinge mașinile din fața lor, care se trag la margine, și oprește cealaltă direcție.
// Traficul e în js/intersectie.js, desenele în js/desen-semafor.js.
import { RUNDE, SIRENE, ZEBRA, K, sirenaLaRand, celMaiAproape, inFata, cedeaza, incepe, cere, comuta, avanseaza, pas, gata as terminat, asteapta, asezare, axaLui, clipeste } from '../intersectie.js';
import { fond, opriri, zebre, stalpi, PIETONI, treceri, LAMPI, SEMAFOARE, semafor, vehicul, zona } from '../desen-semafor.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { MANA } from '../desen.js';
import { punctSvg } from '../atinge.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata, DURATA } from '../sarbatoare.js';

// Ce trebuie făcut pentru o sirenă: loc în fața ei sau roșu pentru ceilalți.
const CERE = { pompieri: 'semafor-pompieri', politie: 'semafor-politie' }, LOC = { pompieri: 'semafor-loc-pompieri', politie: 'semafor-loc-politie' };
const cerinta = (st, v) => (inFata(st, v).length ? LOC : CERE)[v.fel];
let indiciu = null, cadru = null;

export default {
  id: 'semafor',
  runde: RUNDE.length,
  replici: ['semafor-cere', 'semafor-dreapta', 'semafor-pietoni', 'semafor-pompieri', 'semafor-politie', 'semafor-loc-pompieri', 'semafor-loc-politie', 'semafor-gata'],

  porneste(svg, { voce, gata, runda }) {
    const st = incepe(runda), desenate = new Map();
    const axele = st.pietoni.length ? ['h', 'v', 'p'] : ['h', 'v'];
    const omul = (p) => `<g class="piesa"><g data-pieton="${p.id}">${PIETONI[p.fel]}<circle fill="transparent" r="70"/></g></g>`;
    svg.innerHTML = `<g transform="scale(${K})">${fond(st)}${st.pietoni.length ? zebre(st) : ''}${opriri(st)}<g id="pietoni">${st.pietoni.map(omul).join('')}</g><g id="masini"></g>${stalpi(st)}${axele.map(semafor).join('')}</g>${MANA}`;
    const locuri = treceri(st);
    const $ = (s) => svg.querySelector(s), toate = (s) => svg.querySelectorAll(s);
    let timp = 0, sunaPana = 4, sta = false, incheiat = false, trecuti = false, rand = Math.random() < 0.5 ? 1 : 0;
    gsap.set('#mana', { autoAlpha: 0 });
    // mâna arată, pe rând, doar semafoarele la care așteaptă cineva: nu spune pe care să-l alegi
    indiciu = creeazaIndiciu({
      repeta: voce.repeta, ascunde: ascundeMana,
      arata() {
        const sirena = sirenaLaRand(st);
        if (sirena && st.verde !== axaLui(sirena)) {
          // la o sirenă e de atins mașina din fața ei sau semaforul verde al celorlalți
          const una = inFata(st, sirena)[0], loc = una && asezare(st, una);
          if (loc) arataMana({ x: loc.x * K, y: loc.y * K }); else if (st.verde && st.verde !== 'p') arataMana(SEMAFOARE[st.verde]);
          return;
        }
        const axe = axele.filter((a) => asteapta(st, a));
        if (axe.length) arataMana(SEMAFOARE[axe[rand++ % axe.length]]);
      },
    });
    svg.onpointerdown = () => indiciu.atins();

    // Semaforul se face verde sau roșu; mașina ori omul atins cere doar verde.
    function alege(axa, prin = comuta) {
      if (incheiat) return;
      toate(`.semafor[data-axa="${axa}"]`).forEach((el) => gsap.fromTo(el, { scale: 0.92, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, ease: 'back.out(3)', overwrite: true, clearProps: 'transform' }));
      if (prin(st, axa)) sunet.prinde();
      // oamenii, cât vine o sirenă: nu se schimbă nimic, doar claxonează
      else if (axa === 'p' && asteapta(st, 'p') && sirenaLaRand(st)) sunet.claxonMare();
    }
    // Mașina din fața unei sirene se trage la margine; cea de pe banda de dreapta merge singură, deci doar claxonează.
    function atins(v) {
      if (incheiat) return;
      if (cedeaza(st, v)) { sunet.claxonDeJoaca(); sunet.prinde(); }
      else if (SIRENE.includes(v.fel)) sunet.claxonMare();
      else if (v.banda === 'd' || v.cedat) sunet.claxonDeJoaca();
      else alege(axaLui(v), cere);
    }

    function deseneaza() {
      for (const v of st.vehicule) {
        let el = desenate.get(v.id);
        if (!el) {
          $('#masini').insertAdjacentHTML('beforeend', `<g class="piesa"><g>${vehicul(v.fel, v.id)}${zona(v.fel)}</g></g>`);
          el = $('#masini').lastElementChild;
          desenate.set(v.id, el);
          if (SIRENE.includes(v.fel) && timp) { voce.spune(cerinta(st, v)); sunaPana = timp + 4; }
        }
        const { x, y, rot } = asezare(st, v);
        el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`);
      }
      for (const p of st.pietoni) {
        const [[ax, ay], [bx, by]] = locuri[p.zebra], u = p.s / ZEBRA, mers = p.s > 0 && u < 1;
        $(`[data-pieton="${p.id}"]`).setAttribute('transform', `translate(${(ax + (bx - ax) * u).toFixed(1)} ${(ay + (by - ay) * u).toFixed(1)}) rotate(${(Math.atan2(by - ay, bx - ax) * 180) / Math.PI + (mers ? Math.sin(timp * 14 + p.id) * 8 : 0)})`);
      }
      for (const p of st.pietoni.filter((q) => q.fel === 'caine')) {
        const x = -34 + 80 * Math.min(1, p.s / 60), el = $(`[data-pieton="${p.id}"]`);
        el.querySelector('.caine').setAttribute('transform', `translate(${x} 0) scale(1.6)`);
        el.querySelector('.lesa').setAttribute('d', `M0 0H${x}`);
      }
      for (const axa of axele) {
        // Cât se golește intersecția, cel cerut are roșu și galben: se vede că urmează verde.
        const aprinse = st.verde === axa ? ['verde'] : st.galben === axa ? ['galben'] : st.cerut === axa ? (axa === 'p' && timp % 0.5 < 0.25 ? [] : ['rosu', 'galben']) : ['rosu'];
        toate(`.semafor[data-axa="${axa}"] .lampa`).forEach((el) => el.setAttribute('opacity', aprinse.some((l) => el.classList.contains(l)) ? 1 : 0.12));
        toate(`.oprire-${axa}`).forEach((el) => el.setAttribute('fill', LAMPI[aprinse[0]] ?? LAMPI.rosu));
      }
      $('.sageata-verde')?.setAttribute('opacity', st.verde === 'v' || (clipeste(st) && timp % 0.8 < 0.45) ? 1 : 0.15);
      const stanga = timp % 0.6 < 0.3; // fiecare girofar clipește de cel mult două ori pe secundă
      toate('.girofar-a').forEach((el) => el.setAttribute('opacity', stanga ? 1 : 0.25));
      toate('.girofar-b').forEach((el) => el.setAttribute('opacity', stanga ? 0.25 : 1));
    }

    function pasTimp(ms) {
      const dt = Math.min(ms, 50) / 1000; // după o pauză a aplicației, mașinile nu sar
      timp += dt;
      for (const v of avanseaza(st, dt)) {
        desenate.get(v.id).remove();
        desenate.delete(v.id);
        if (!SIRENE.includes(v.fel)) continue;
        raspunsBun();
        sunet.claxonMare();
        // cerința nu rămâne la cine a plecat: următoarea sirenă, altfel doar verdele (fără balon, pentru difuzor)
        const alta = st.vehicule.find((q) => SIRENE.includes(q.fel));
        if (alta) voce.spune(cerinta(st, alta)); else voce.spune(asteapta(st, 'p') ? 'semafor-pietoni' : 'semafor-cere', true, false);
      }
      deseneaza();
      if (st.pietoni.length && !trecuti && st.pietoni.every((p) => p.s >= ZEBRA)) {
        trecuti = true;
        raspunsBun();
        if (!sirenaLaRand(st)) voce.spune('semafor-cere', true, false);
      }
      const sirene = st.vehicule.filter((v) => SIRENE.includes(v.fel));
      if (sirene.length && (timp < sunaPana || sirene.some((v) => v.v > 1))) sunet.bucla('sirena', timp % 1.2 < 0.6 ? 0.65 : 1);
      if (terminat(st)) {
        if (incheiat) return;
        incheiat = true;
        indiciu.opreste();
        voce.spune('semafor-gata', false);
        rundaGata(svg, gata); // o atingere trece mai departe
        gsap.delayedCall(DURATA, gata); // altfel trece singur, după bucurie
        return;
      }
      // indiciile numără doar cât stă totul pe loc și cineva așteaptă
      const nimic = !st.cerut && !st.galben && st.vehicule.every((v) => v.v < 1) && axele.some((a) => asteapta(st, a)) && st.pietoni.every((p) => !p.s || p.s >= ZEBRA);
      if (nimic !== sta) { sta = nimic; if (sta) indiciu.asteapta(); else indiciu.opreste(); }
    }

    // copilul atinge și mașina care așteaptă
    $('#masini').addEventListener('pointerdown', (e) => { const q = punctSvg(svg, e.clientX, e.clientY), v = celMaiAproape(st, q.x / K, q.y / K); if (v) atins(v); });
    toate('.semafor').forEach((el) => el.addEventListener('pointerdown', () => alege(el.dataset.axa)));
    toate('[data-pieton]').forEach((el) => el.addEventListener('pointerdown', () => alege('p', cere))); // copilul atinge și omul care așteaptă
    deseneaza();
    const sirena = sirenaLaRand(st);
    voce.spune(sirena ? cerinta(st, sirena) : st.pietoni.length ? 'semafor-pietoni' : st.dreapta ? 'semafor-dreapta' : 'semafor-cere');
    cadru = (_t, ms) => pasTimp(ms);
    gsap.ticker.add(cadru);
    this.pas = () => { if (!incheiat) { const stare = () => `${st.cerut ?? st.verde}${st.vehicule.filter((v) => v.cedat).length}`, inainte = stare(); pas(st); if (stare() !== inainte) sunet.prinde(); } };
  },

  opreste() {
    if (cadru) gsap.ticker.remove(cadru);
    cadru = null;
    indiciu?.opreste();
  },
};

// „Semafor”: copilul dă verde unei direcții; pompierii și poliția trebuie lăsați să treacă.
// Traficul e în js/intersectie.js, desenele în js/desen-semafor.js.
import { RUNDE, BANDE, SIRENE, incepe, atinge, avanseaza, pas, gata as terminat, asteapta, asezare } from '../intersectie.js';
import { FOND, OPRIRI, LAMPI, SEMAFOARE, semafor, vehicul, zona } from '../desen-semafor.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { MANA } from '../desen.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata, DURATA } from '../sarbatoare.js';

const CERE = { pompieri: 'semafor-pompieri', politie: 'semafor-politie' };
let indiciu = null, cadru = null;

export default {
  id: 'semafor',
  runde: RUNDE.length,
  replici: ['semafor-cere', 'semafor-pompieri', 'semafor-politie', 'semafor-gata'],

  porneste(svg, { voce, gata, runda }) {
    const st = incepe(runda), desenate = new Map();
    svg.innerHTML = `${FOND}${OPRIRI}<g id="masini"></g>${semafor('h')}${semafor('v')}${MANA}`;
    const $ = (s) => svg.querySelector(s), toate = (s) => svg.querySelectorAll(s);
    let timp = 0, sunaPana = 4, sta = false, incheiat = false, rand = Math.random() < 0.5 ? 1 : 0;
    gsap.set('#mana', { autoAlpha: 0 });
    // mâna arată, pe rând, doar semafoarele la care așteaptă cineva: nu spune pe care să-l alegi
    indiciu = creeazaIndiciu({
      repeta: voce.repeta, ascunde: ascundeMana,
      arata() {
        const axe = ['h', 'v'].filter((a) => asteapta(st, a));
        if (axe.length) arataMana(SEMAFOARE[axe[rand++ % axe.length]]);
      },
    });
    svg.onpointerdown = () => indiciu.atins();

    function alege(axa) {
      if (incheiat) return;
      gsap.fromTo($(`.semafor[data-axa="${axa}"]`), { scale: 0.9 }, { scale: 1, duration: 0.3, ease: 'back.out(3)', svgOrigin: '0 0' });
      if (!atinge(st, axa)) return;
      sunet.prinde();
      sunaPana = timp + 4;
      // sirena care rămâne pe roșu se zgâlțâie și claxonează: urmarea se vede, iar copilul poate schimba oricând
      const lasata = st.vehicule.find((v) => SIRENE.includes(v.fel) && v.s <= 0.5 && BANDE[v.banda].axa !== axa);
      if (!lasata) return;
      sunet.claxonMare();
      gsap.fromTo(desenate.get(lasata.id).firstElementChild, { y: -7 }, { y: 0, duration: 0.6, ease: 'elastic.out(1, 0.2)' });
    }

    function deseneaza() {
      for (const v of st.vehicule) {
        let el = desenate.get(v.id);
        if (!el) {
          $('#masini').insertAdjacentHTML('beforeend', `<g class="piesa"><g>${vehicul(v.fel, v.id)}${zona(v.fel)}</g></g>`);
          el = $('#masini').lastElementChild;
          el.addEventListener('pointerdown', () => alege(BANDE[v.banda].axa)); // copilul atinge și mașina care așteaptă
          desenate.set(v.id, el);
          if (SIRENE.includes(v.fel) && timp) { voce.spune(CERE[v.fel]); sunaPana = timp + 4; }
        }
        const { x, y, rot } = asezare(v);
        el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})`);
      }
      for (const axa of ['h', 'v']) {
        const lampa = st.verde === axa ? 'verde' : st.galben === axa ? 'galben' : 'rosu';
        toate(`.semafor[data-axa="${axa}"] .lampa`).forEach((el) => el.setAttribute('opacity', el.classList.contains(lampa) ? 1 : 0.18));
        toate(`.oprire-${axa}`).forEach((el) => el.setAttribute('fill', LAMPI[lampa]));
      }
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
        if (alta) voce.spune(CERE[alta.fel]); else voce.spune('semafor-cere', true, false);
      }
      deseneaza();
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
      const nimic = !st.cerut && !st.galben && st.vehicule.every((v) => v.v < 1) && (asteapta(st, 'h') || asteapta(st, 'v'));
      if (nimic !== sta) { sta = nimic; if (sta) indiciu.asteapta(); else indiciu.opreste(); }
    }

    toate('.semafor').forEach((el) => el.addEventListener('pointerdown', () => alege(el.dataset.axa)));
    deseneaza();
    const sirena = SIRENE.slice().reverse().find((f) => st.vehicule.some((v) => v.fel === f));
    voce.spune(sirena ? CERE[sirena] : 'semafor-cere');
    cadru = (_t, ms) => pasTimp(ms);
    gsap.ticker.add(cadru);
    this.pas = () => { if (!incheiat) { const inainte = st.cerut ?? st.verde; pas(st); if ((st.cerut ?? st.verde) !== inainte) sunet.prinde(); } };
  },

  opreste() {
    if (cadru) gsap.ticker.remove(cadru);
    cadru = null;
    indiciu?.opreste();
  },
};

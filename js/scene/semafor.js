// „Semafor”: copilul dă verde unei direcții; pompierii și poliția trebuie lăsați să treacă.
// Traficul e în js/intersectie.js, desenele în js/desen-semafor.js.
import { RUNDE, BANDE, SIRENE, ZEBRA, sirenaLaRand, incepe, atinge, avanseaza, pas, gata as terminat, asteapta, asezare } from '../intersectie.js';
import { FOND, OPRIRI, ZEBRE, PIETONI, TRECERI, LAMPI, SEMAFOARE, semafor, vehicul, zona } from '../desen-semafor.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { MANA } from '../desen.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata, DURATA } from '../sarbatoare.js';

const CERE = { pompieri: 'semafor-pompieri', politie: 'semafor-politie' };
// liniile de oprire stau în spatele zebrei, deci se dau înapoi odată cu mașinile
const inapoi = (st, svg) => Object.values(BANDE).forEach((b, i) => svg.querySelectorAll('[class^="oprire-"]')[i]?.setAttribute('transform', `translate(${-b.dx * st.retras} ${-b.dy * st.retras})`));
let indiciu = null, cadru = null;

export default {
  id: 'semafor',
  runde: RUNDE.length,
  replici: ['semafor-cere', 'semafor-pietoni', 'semafor-pompieri', 'semafor-politie', 'semafor-gata'],

  porneste(svg, { voce, gata, runda }) {
    const st = incepe(runda), desenate = new Map();
    const axele = st.pietoni.length ? ['h', 'v', 'p'] : ['h', 'v'];
    svg.innerHTML = `${FOND}${st.pietoni.length ? ZEBRE : ''}${OPRIRI}<g id="pietoni">${st.pietoni.map((p) => `<g class="piesa"><g data-pieton="${p.id}">${PIETONI[p.fel]}<circle fill="transparent" r="64"/></g></g>`).join('')}</g><g id="masini"></g>${axele.map(semafor).join('')}${MANA}`;
    inapoi(st, svg);
    const $ = (s) => svg.querySelector(s), toate = (s) => svg.querySelectorAll(s);
    let timp = 0, sunaPana = 4, sta = false, incheiat = false, trecuti = false, rand = Math.random() < 0.5 ? 1 : 0;
    gsap.set('#mana', { autoAlpha: 0 });
    // mâna arată, pe rând, doar semafoarele la care așteaptă cineva: nu spune pe care să-l alegi
    indiciu = creeazaIndiciu({
      repeta: voce.repeta, ascunde: ascundeMana,
      arata() {
        // cât așteaptă o sirenă, semaforul cu om nu răspunde: mâna nu-l arată
        const axe = axele.filter((a) => asteapta(st, a) && !(a === 'p' && sirenaLaRand(st)));
        if (axe.length) arataMana(SEMAFOARE[axe[rand++ % axe.length]]);
      },
    });
    svg.onpointerdown = () => indiciu.atins();

    function alege(axa) {
      if (incheiat) return;
      gsap.fromTo($(`.semafor[data-axa="${axa}"]`), { scale: 0.9 }, { scale: 1, duration: 0.3, ease: 'back.out(3)', svgOrigin: '0 0' });
      // oamenii cât așteaptă o sirenă: nu se schimbă nimic, doar claxonează
      const refuzat = axa === 'p' && asteapta(st, 'p') && sirenaLaRand(st);
      if (!atinge(st, axa) && !refuzat) return;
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
        const { x, y, rot } = asezare(v, st.retras);
        el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})`);
      }
      for (const p of st.pietoni) {
        const [[ax, ay], [bx, by]] = TRECERI[p.zebra], u = p.s / ZEBRA, mers = p.s > 0 && u < 1;
        $(`[data-pieton="${p.id}"]`).setAttribute('transform', `translate(${(ax + (bx - ax) * u).toFixed(1)} ${(ay + (by - ay) * u).toFixed(1)}) rotate(${(Math.atan2(by - ay, bx - ax) * 180) / Math.PI + (mers ? Math.sin(timp * 14 + p.id) * 8 : 0)})`);
      }
      for (const p of st.pietoni.filter((q) => q.fel === 'caine')) {
        const x = -34 + 80 * Math.min(1, p.s / 60), el = $(`[data-pieton="${p.id}"]`);
        el.querySelector('.caine').setAttribute('transform', `translate(${x} 0) scale(1.6)`);
        el.querySelector('.lesa').setAttribute('d', `M0 0H${x}`);
      }
      for (const axa of axele) {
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
        if (alta) voce.spune(CERE[alta.fel]); else voce.spune(asteapta(st, 'p') ? 'semafor-pietoni' : 'semafor-cere', true, false);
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

    toate('.semafor').forEach((el) => el.addEventListener('pointerdown', () => alege(el.dataset.axa)));
    toate('[data-pieton]').forEach((el) => el.addEventListener('pointerdown', () => alege('p'))); // copilul atinge și omul care așteaptă
    deseneaza();
    const sirena = SIRENE.slice().reverse().find((f) => st.vehicule.some((v) => v.fel === f));
    voce.spune(sirena ? CERE[sirena] : st.pietoni.length ? 'semafor-pietoni' : 'semafor-cere');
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

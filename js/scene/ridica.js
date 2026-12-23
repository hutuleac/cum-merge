// „Osia care se ridică”: camionul gol ține o osie în aer. Câte roți mai ating drumul?
import { variante } from '../logica.js';
import { RIDICABILE, celMaiAproape } from '../vehicule.js';
import { FUNDAL, URS, MANA, DRUM } from '../desen.js';
import { desenRoata } from './roti.js';
import { CX, LAZI, LADA_Y, NUMERE, lada } from '../atelier.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const RAZA = 62, PODIUM = 142; // înălțimea platformei camionului față de drum
const MARFA = [[-300, '#e2402f'], [-105, '#2f7fc1'], [90, '#2f9e58']];

const container = (culoare) => `<rect class="atins" x="-90" y="-70" width="180" height="140"/>
  <rect x="-82" y="-60" width="164" height="120" rx="10" fill="${culoare}"/><path class="nervuri" d="M-50 -46V46M-25 -46V46M0 -46V46M25 -46V46M50 -46V46"/>`;

const camion = (v) => `<g id="sasiu-lateral">
    <rect class="sasiu" x="-404" y="-118" width="660" height="26" rx="8"/>
    <rect class="punte" x="-410" y="${-PODIUM}" width="640" height="26" rx="6"/>
    <rect class="stop" x="-414" y="-112" width="12" height="26" rx="4"/>
    <path fill="${v.culoare}" d="M244 -72 V-310 Q244 -332 266 -332 H362 Q386 -332 394 -308 L424 -214 Q430 -200 430 -180 V-52 H404 A76 76 0 0 0 256 -72Z"/>
    <path class="geam" d="M290 -304 H352 Q364 -304 368 -292 L394 -212 H290Z"/>
    <clipPath id="geam-cabina"><path d="M290 -304 H352 Q364 -304 368 -292 L394 -212 H290Z"/></clipPath>
    <g clip-path="url(#geam-cabina)"><g transform="translate(342 -146) scale(.62)">${URS}</g></g>
    <path class="nervuri" d="M280 -320 V-140 H398"/><rect class="oglinda" x="396" y="-262" width="14" height="40" rx="6"/>
    <rect class="far" x="410" y="-128" width="18" height="34" rx="8"/><rect class="bara" x="398" y="-72" width="42" height="26" rx="8"/>
  </g>
  <g id="rotile">${v.roti.map(() => `<g><g>${desenRoata('rotunda')}</g></g>`).join('')}</g>
  <g id="cifre"></g>`;

let indiciu = null;

export default {
  id: 'ridica',
  runde: RIDICABILE.length,
  replici: ['ridica-cere', 'ridica-incarca', 'ridica-sus', 'ridica-sus-doua', 'ridica-jos', 'ridica-unde', 'ridica-numara', 'ridica-fara-3', 'ridica-fara-4', 'ridica-fara-5', 'ridica-fara-6',
    'ridica-minus-4', 'ridica-minus-5', 'ridica-minus-6', 'ridica-plus-4', ...NUMERE],

  porneste(svg, { voce, gata, runda }) {
    const v = RIDICABILE[runda], { incarca } = v;
    svg.innerHTML = `${FUNDAL}${LAZI.map((x) => `<rect class="tava" x="${x - 104}" y="${LADA_Y - 84}" width="208" height="172" rx="26"/>`).join('')}
      <g id="camionul">${camion(v)}</g><g id="marfa">${MARFA.map(([, c]) => `<g class="piesa">${container(c)}</g>`).join('')}</g><g id="lazile"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s);
    const dupa = (s, f) => gsap.delayedCall(s, f);
    const spune = (id) => voce.spune(id, false);
    const jos = v.roti.filter((r) => !r.ridicabila), inAer = v.roti.length - jos.length;
    // Câte ating drumul la început și câte la sfârșit.
    const inainte = incarca ? jos : v.roti, peDrum = incarca ? v.roti : jos, n = peDrum.length;
    const raspunsul = incarca ? `ridica-plus-${jos.length}` : `ridica-${inAer === 2 ? 'minus' : 'fara'}-${v.roti.length}`;
    const tavi = LAZI.map((x) => ({ x, y: LADA_Y }));
    const poz = { x: -900, lasat: incarca ? -7 : 14, sus: incarca ? 34 : 0, unghi: 0 }; // lasat: arcurile sub greutate
    const roti = [...$('#rotile').children], grade = roti.map(() => 0); // cât s-a rotit fiecare roată
    let rulat = 0;
    let stare = 'vine', lazi = [], tinuta = null;

    $('#mirat').style.display = 'none';
    gsap.set('#mana', { autoAlpha: 0 });

    const marfa = [...$('#marfa').children].map((el, i) => ({ el, x: MARFA[i][0], acasa: { x: CX + MARFA[i][0], y: DRUM - PODIUM - 60 + 14 } }));
    // La încărcat, containerele așteaptă în tăvi, iar locurile lor sunt pe camion.
    if (incarca) marfa.forEach((m, i) => { m.loc = m.acasa; m.acasa = { ...tavi[i] }; });
    function aseaza() {
      // O roată ridicată nu se mai învârte: rămâne cum era.
      v.roti.forEach((r, i) => { if (!r.ridicabila || !poz.sus) grade[i] += poz.unghi - rulat; });
      rulat = poz.unghi;
      $('#camionul').setAttribute('transform', `translate(${poz.x} ${DRUM})`);
      $('#sasiu-lateral').setAttribute('transform', `translate(0 ${poz.lasat})`);
      roti.forEach((el, i) => {
        const r = v.roti[i];
        el.setAttribute('transform', `translate(${r.x} ${-RAZA - (r.ridicabila ? poz.sus : 0)})`);
        el.firstElementChild.setAttribute('transform', `rotate(${grade[i]})`);
      });
      if (incarca) { marfa.filter((m) => m.jos).forEach((m) => { m.loc.y = DRUM - PODIUM - 60 + poz.lasat; if (!gsap.isTweening(m.el)) gsap.set(m.el, { y: m.loc.y }); }); return; }
      marfa.filter((m) => !m.jos && stare !== 'vine').forEach((m) => {
        m.acasa.y = DRUM - PODIUM - 60 + poz.lasat;
        if (m !== tinuta) gsap.set(m.el, { y: m.acasa.y });
      });
      if (stare === 'vine') marfa.forEach((m) => gsap.set(m.el, { x: poz.x + m.x, y: m.acasa.y }));
    }
    function mergi(x, altele) {
      const x0 = poz.x, u0 = poz.unghi;
      sunet.camion();
      gsap.to(poz, { x, ...altele, onUpdate() { poz.unghi = u0 + (((poz.x - x0) / RAZA) * 180) / Math.PI; aseaza(); } });
    }

    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: () => { gsap.killTweensOf('#mana'); gsap.set('#mana', { autoAlpha: 0 }); },
      arata: () => {
        const tl = gsap.timeline();
        if (stare === 'descarca') {
          const m = marfa.find((q) => !q.jos), t = incarca ? m.loc : tavi.find((q) => !q.facut);
          tl.set('#mana', m.acasa).to('#mana', { autoAlpha: 1, duration: 0.3 }).to('#mana', { x: t.x, y: t.y, duration: 1.2, ease: 'power1.inOut' }, '+=0.2').to('#mana', { autoAlpha: 0, duration: 0.3 });
        } else {
          for (const x of LAZI) tl.set('#mana', { x, y: LADA_Y + 40 }).to('#mana', { autoAlpha: 1, duration: 0.2 }).to('#mana', { y: '-=26', duration: 0.3, yoyo: true, repeat: 1 }).to('#mana', { autoAlpha: 0, duration: 0.2 }, '+=0.2');
        }
      },
    });
    svg.onpointerdown = () => indiciu.atins();

    function cere(noua, id) {
      stare = noua;
      voce.spune(id);
      indiciu.asteapta();
    }

    // Numără cu glas roțile date, cu cifra pe drum, sub fiecare; apoi cheamă f.
    function numara(lista, f) {
      $('#cifre').replaceChildren();
      lista.forEach((r, i) => dupa(i * 0.8, () => {
        $('#cifre').insertAdjacentHTML('beforeend', `<g transform="translate(${r.x} 24)"><circle class="disc" r="24"/><text class="cifra mica" dy=".35em">${i + 1}</text></g>`);
        spune(`nr-${i + 1}`);
      }));
      dupa(lista.length * 0.8 + 0.5, f);
    }

    function descarca(m, unde) {
      const t = celMaiAproape(tavi, unde ?? { x: m.acasa.x, y: LADA_Y });
      t.facut = m.jos = true;
      const toate = marfa.every((q) => q.jos);
      if (toate) { stare = 'asteapta'; indiciu.opreste(); }
      gsap.to(m.el, { x: t.x, y: t.y, scale: 1, autoAlpha: 1, duration: 0.45, ease: 'power2.in', overwrite: true, onComplete: sunet.buf });
      // Camionul se ușurează și se ridică puțin pe arcuri.
      gsap.to(poz, { lasat: 14 - 7 * marfa.filter((q) => q.jos).length, duration: 0.6, ease: 'back.out(3)', onUpdate: aseaza });
      if (toate) dupa(1, ridicaOsia);
    }

    // Invers: containerul se urcă pe camion, la cel mai apropiat loc liber.
    function urca(m, unde) {
      const l = celMaiAproape(marfa.map((q) => q.loc), unde ?? m.loc), alt = marfa.find((q) => q.loc === l);
      [m.loc, alt.loc] = [l, m.loc];
      l.facut = m.jos = true;
      const sus = marfa.filter((q) => q.jos).length;
      if (sus === 3) { stare = 'asteapta'; indiciu.opreste(); }
      gsap.to(m.el, { x: l.x, y: DRUM - PODIUM - 60 + 7 * sus - 7, scale: 1, autoAlpha: 1, duration: 0.4, ease: 'power2.in', overwrite: true, onComplete() { sunet.buf(); aseaza(); } });
      gsap.to(poz, { lasat: 7 * sus - 7, duration: 0.6, ease: 'back.out(3)', onUpdate: aseaza });
      if (sus === 3) dupa(1.1, () => {
        $('#cifre').replaceChildren();
        sunet.aer();
        spune('ridica-jos');
        gsap.to(poz, { sus: 0, duration: 0.9, ease: 'power2.inOut', onUpdate: aseaza, onComplete: sunet.buf });
        dupa(2.6, intreaba);
      });
    }

    function ridicaOsia() {
      $('#cifre').replaceChildren();
      sunet.aer();
      spune(inAer === 2 ? 'ridica-sus-doua' : 'ridica-sus');
      gsap.to(poz, { sus: 34, duration: 1.1, ease: 'power2.inOut', onUpdate: aseaza });
      gsap.to('#marfa', { autoAlpha: 0, duration: 0.4, delay: 1.6 });
      dupa(2.6, intreaba);
    }

    function intreaba() {
      const ordine = variante(n, Math.random, 2, Math.max(6, n + 2));
      $('#lazile').innerHTML = ordine.map((c) => `<g class="piesa" data-cifra="${c}">${lada(c)}</g>`).join('');
      lazi = [...$('#lazile').children].map((el, i) => ({ el, cifra: ordine[i], acasa: { x: LAZI[i], y: LADA_Y } }));
      apar(lazi);
      piese(svg, lazi, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < DRUM, pus: raspuns });
      cere('alege', 'ridica-unde');
    }

    function raspuns(p) {
      stare = 'asteapta';
      indiciu.opreste();
      gsap.to(p.el, { ...p.acasa, duration: 0.3 });
      if (p.cifra === n) {
        sunet.prinde();
        raspunsBun();
        gsap.to(lazi.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
        numara(peDrum, () => { rundaGata(svg, gata); if (!incarca) gsap.to(poz, { lasat: '-=16', duration: 0.15, repeat: 3, yoyo: true, ease: 'power2.out', onUpdate: aseaza }); spune(raspunsul); dupa(2.6, iesire); });
        return;
      }
      // Osia din aer se leagănă, apoi numărăm împreună ce a rămas pe drum.
      spune('ridica-numara');
      sunet.scartie();
      if (!incarca) gsap.to(poz, { sus: 44, duration: 0.2, yoyo: true, repeat: 5, onUpdate: aseaza });
      dupa(2.4, () => numara(peDrum, () => cere('alege', 'ridica-unde')));
    }

    function iesire() {
      stare = 'pleaca';
      $('#cifre').replaceChildren();
      $('#lazile').replaceChildren();
      if (incarca) marfa.forEach((m) => gsap.to(m.el, { x: `+=${2100 - CX}`, duration: 2.8, ease: 'power2.in' }));
      mergi(2100, { duration: 2.8, ease: 'power2.in', onComplete: gata });
    }

    piese(svg, marfa, {
      activ: (m) => stare === 'descarca' && !m.jos,
      ridica(m) { tinuta = m; sunet.ia(); },
      laTinta: ({ y }) => (incarca ? y < DRUM : y > DRUM),
      pus: incarca ? urca : descarca,
    });

    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'descarca') marfa.filter((m) => !m.jos).forEach((m) => (incarca ? urca : descarca)(m));
      else if (stare === 'alege') raspuns(lazi.find((p) => p.cifra === n));
    };

    if (incarca) gsap.set(marfa.map((m) => m.el), { autoAlpha: 0 });
    aseaza();
    mergi(CX, {
      duration: 1.8, ease: 'power2.out',
      onComplete() {
        stare = 'asteapta';
        numara(inainte, () => { if (incarca) apar(marfa); cere('descarca', incarca ? 'ridica-incarca' : 'ridica-cere'); });
      },
    });
  },

  opreste() { indiciu?.opreste(); },
};

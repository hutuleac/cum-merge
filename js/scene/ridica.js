// „Osia care se ridică”: camionul gol ține o osie în aer. Câte roți mai ating drumul?
import { variante } from '../logica.js';
import { RIDICABILE, celMaiAproape } from '../vehicule.js';
import { FUNDAL, URS, MANA, DRUM } from '../desen.js';
import { desenRoata } from './roti.js';
import { CX, LAZI, LADA_Y, NUMERE, lada } from '../atelier.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import * as sunet from '../sunet.js';

const RAZA = 62, PODIUM = 142; // înălțimea platformei camionului față de drum
const MARFA = [[-300, '#e2402f'], [-105, '#2f7fc1'], [90, '#2f9e58']];
let ultimul = null;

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
  replici: ['ridica-cere', 'ridica-sus', 'ridica-unde', 'ridica-numara', 'ridica-fara-3', 'ridica-fara-4', 'ridica-fara-5', ...NUMERE],

  urmatorul(loc) {
    const v = RIDICABILE[RIDICABILE.findIndex((w) => w.id === loc?.vehicul) + 1];
    return v && { vehicul: v.id };
  },

  porneste(svg, { voce, gata, loc, salveaza }) {
    const v = RIDICABILE.find((w) => w.id === loc?.vehicul) ?? RIDICABILE.filter((w) => w !== ultimul)[Math.floor(Math.random() * (ultimul ? 2 : 3))];
    ultimul = v;
    salveaza({ vehicul: v.id });
    svg.innerHTML = `${FUNDAL}${LAZI.map((x) => `<rect class="tava" x="${x - 104}" y="${LADA_Y - 84}" width="208" height="172" rx="26"/>`).join('')}
      <g id="camionul">${camion(v)}</g><g id="marfa">${MARFA.map(([, c]) => `<g class="piesa">${container(c)}</g>`).join('')}</g><g id="lazile"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s);
    const dupa = (s, f) => gsap.delayedCall(s, f);
    const spune = (id) => voce.spune(id, false);
    const inceput = v.roti.length;
    const peDrum = v.roti.map((r, i) => ({ ...r, i })).filter((r) => !r.ridicabila);
    const n = peDrum.length;
    const tavi = LAZI.map((x) => ({ x, y: LADA_Y }));
    const poz = { x: -900, lasat: 14, sus: 0, unghi: 0 }; // lasat: arcurile sub greutate
    const roti = [...$('#rotile').children];
    let stare = 'vine', lazi = [], tinuta = null;

    $('#mirat').style.display = 'none';
    gsap.set('#mana', { autoAlpha: 0 });

    const marfa = [...$('#marfa').children].map((el, i) => ({ el, x: MARFA[i][0], acasa: { x: CX + MARFA[i][0], y: DRUM - PODIUM - 60 + 14 } }));
    function aseaza() {
      $('#camionul').setAttribute('transform', `translate(${poz.x} ${DRUM})`);
      $('#sasiu-lateral').setAttribute('transform', `translate(0 ${poz.lasat})`);
      roti.forEach((el, i) => {
        const r = v.roti[i];
        el.setAttribute('transform', `translate(${r.x} ${-RAZA - (r.ridicabila ? poz.sus : 0)})`);
        el.firstElementChild.setAttribute('transform', `rotate(${r.ridicabila && poz.sus ? 0 : poz.unghi})`);
      });
      marfa.filter((m) => !m.jos && stare !== 'vine').forEach((m) => {
        m.acasa.y = DRUM - PODIUM - 60 + poz.lasat;
        if (m !== tinuta) gsap.set(m.el, { y: m.acasa.y });
      });
      if (stare === 'vine') marfa.forEach((m) => gsap.set(m.el, { x: poz.x + m.x, y: m.acasa.y }));
    }
    function mergi(x, altele) {
      const x0 = poz.x, u0 = poz.unghi;
      sunet.vruum();
      gsap.to(poz, { x, ...altele, onUpdate() { poz.unghi = u0 + (((poz.x - x0) / RAZA) * 180) / Math.PI; aseaza(); } });
    }

    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: () => { gsap.killTweensOf('#mana'); gsap.set('#mana', { autoAlpha: 0 }); },
      arata: () => {
        const tl = gsap.timeline();
        if (stare === 'descarca') {
          const m = marfa.find((q) => !q.jos), t = tavi.find((q) => !q.facut);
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
      gsap.to(m.el, { x: t.x, y: t.y, duration: 0.45, ease: 'power2.in', overwrite: true, onComplete: sunet.buf });
      // Camionul se ușurează și se ridică puțin pe arcuri.
      gsap.to(poz, { lasat: 14 - 7 * marfa.filter((q) => q.jos).length, duration: 0.6, ease: 'back.out(3)', onUpdate: aseaza });
      if (toate) dupa(1, ridicaOsia);
    }

    function ridicaOsia() {
      $('#cifre').replaceChildren();
      sunet.frane();
      spune('ridica-sus');
      gsap.to(poz, { sus: 34, duration: 1.1, ease: 'power2.inOut', onUpdate: aseaza });
      gsap.to('#marfa', { autoAlpha: 0, duration: 0.4, delay: 1.6 });
      dupa(2.6, intreaba);
    }

    function intreaba() {
      const ordine = variante(n);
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
        gsap.to(lazi.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
        numara(peDrum, () => { spune(`ridica-fara-${inceput}`); dupa(2.6, iesire); });
        return;
      }
      // Osia din aer se leagănă, apoi numărăm împreună ce a rămas pe drum.
      spune('ridica-numara');
      gsap.to(poz, { sus: 44, duration: 0.2, yoyo: true, repeat: 5, onUpdate: aseaza });
      dupa(2.4, () => numara(peDrum, () => cere('alege', 'ridica-unde')));
    }

    function iesire() {
      stare = 'pleaca';
      $('#cifre').replaceChildren();
      $('#lazile').replaceChildren();
      mergi(2100, { duration: 2.8, ease: 'power2.in', onComplete: gata });
    }

    piese(svg, marfa, {
      activ: (m) => stare === 'descarca' && !m.jos,
      ridica(m) { tinuta = m; sunet.ia(); },
      laTinta: ({ y }) => y > DRUM,
      pus: descarca,
    });

    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'descarca') marfa.filter((m) => !m.jos).forEach((m) => descarca(m));
      else if (stare === 'alege') raspuns(lazi.find((p) => p.cifra === n));
    };

    aseaza();
    mergi(CX, {
      duration: 1.8, ease: 'power2.out',
      onComplete() {
        stare = 'asteapta';
        numara(v.roti, () => cere('descarca', 'ridica-cere'));
      },
    });
  },

  opreste() { indiciu?.opreste(); },
};

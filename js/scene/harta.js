// „Runda pentru tata”: copilul pune casa, pisica, copacii și râul, apoi altcineva construiește drumul, în scena de la „Construiește drumul”.
import { COL, LIN, UNELTE, goala, citita, laLoc, maiSunt, puneAproape, puneUndeva, muta, scoate, altVehicul, deJucat, LUCRURI as FELURI_LUCRURI } from '../harta.js';
import drum from './drum.js';
import { vehicul, GARAJ, CASA, GARA, PORT, FAR, BALTA, COPACI, RAU, SOSEA, PISICA, LUCRURI, bucata } from '../desen-drum.js';
import { MANA, MAI_DEPARTE } from '../desen.js';
import { piese, gest } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';
import { glas } from '../glas.js';
import * as progres from '../progres.js';

const L = 140, LAT = 1133, BARA = 656, GARAJUL = 0.6, Y = 702;
const UNELTE_X = 300, PAS_UNEALTA = 132, VEHICUL_X = 168, GATA_X = 1046, CREION_X = 168;
const ZONA = '<rect class="atins" x="-66" y="-46" width="132" height="88"/>';
const CREION = '<g transform="scale(.42) translate(-62 -56)"><path fill="#f7c948" stroke="#23404a" stroke-width="8" stroke-linejoin="round" d="M20 98L30 64L82 12L106 36L54 88Z"/><path fill="#23404a" d="M20 98L25 81L37 93Z"/></g>';
const VEHICULE = { strada: 'masina', sina: 'tren', apa: 'vapor' };
const VIU = { copac: sunet.ciripit, balta: sunet.mac, pisica: sunet.hihi, lucru: sunet.prinde, rau: sunet.pleosc };
const DUPA = 5; // la „?”, după atâtea piese puse pornește runda

let indiciu = null, seJoaca = false;

function curata() {
  if (seJoaca) drum.opreste();
  indiciu?.opreste();
  indiciu = null;
  seJoaca = false;
}

export default {
  id: 'harta',
  runde: 1,
  replici: ['harta-cere', 'harta-nu', ...drum.replici],

  porneste(svg, { voce }) {
    let h = citita(progres.tinut('harta') ?? goala());
    const k = Math.min(LAT / ((COL + GARAJUL) * L), (BARA - 4) / (LIN * L)), loc = { x: (LAT - (COL - GARAJUL) * L * k) / 2, y: (BARA - LIN * L * k) / 2 };
    const peCasute = (q) => [(q.x - loc.x) / k / L, (q.y - loc.y) / k / L], mijloc = (c, l) => ({ x: (c + 0.5) * L, y: (l + 0.5) * L });
    const peEcran = (p) => ({ x: loc.x + p.x * k, y: loc.y + p.y * k });
    // Între scene nu rămâne nicio animație, niciun sunet și nicio replică.
    const golesc = () => { curata(); sunet.opresteTot(); gsap.globalTimeline.getChildren().forEach((t) => t.kill()); };

    const joaca = () => {
      golesc();
      seJoaca = true;
      drum.porneste(svg, { voce, gata: editeaza, runda: 0, harta: deJucat(h) });
      this.pas = () => drum.pas();
      svg.insertAdjacentHTML('beforeend', `<g class="piesa" id="creion" transform="translate(${CREION_X} ${Y})" role="button" aria-label="Schimbă harta">${ZONA}<circle class="buton-alb" r="36"/>${CREION}</g>`);
      svg.querySelector('#creion').addEventListener('pointerup', editeaza);
    };

    const editeaza = () => {
      golesc();
      const patrate = Array.from({ length: COL * LIN }, (_, i) => { const p = mijloc(i % COL, Math.floor(i / COL)); return `<rect class="patrat" x="${p.x - 64}" y="${p.y - 64}" width="128" height="128" rx="18"/>`; }).join('');
      svg.innerHTML = `<g transform="translate(${loc.x} ${loc.y}) scale(${k})"><rect class="iarba" x="-5000" y="-4000" width="15000" height="12000"/>${patrate}<g id="puse" pointer-events="none"></g></g>
        <rect class="atins" id="camp" x="0" y="0" width="${LAT}" height="${BARA}"/>
        <rect class="banc" x="-2000" y="${BARA}" width="5200" height="2000"/><rect class="muchie" x="-2000" y="${BARA}" width="5200" height="6"/>
        ${UNELTE.map((_, i) => `<rect class="tava" x="${UNELTE_X + i * PAS_UNEALTA - 59}" y="${Y - 38}" width="118" height="74" rx="16"/>`).join('')}
        <g class="piesa" id="alt-vehicul" role="button" aria-label="Alt vehicul" transform="translate(${VEHICUL_X} ${Y})">${ZONA}<circle class="buton-alb" r="38"/><g class="desen"></g></g>
        <g id="unelte">${UNELTE.map(() => `<g class="piesa">${ZONA}<g class="desen"></g></g>`).join('')}</g>
        <g class="piesa" id="gata-harta" role="button" aria-label="Joacă runda" transform="translate(${GATA_X} ${Y})">${ZONA}<g><g transform="scale(.5)">${MAI_DEPARTE}</g></g></g>${MANA}`;
      const $ = (s) => svg.querySelector(s);
      gsap.set('#mana', { autoAlpha: 0 });
      let inMana = null, ajutate = 0;

      const DESEN = {
        garaj: () => `<g transform="translate(-112 0) scale(.78)">${h.fel === 'apa' ? PORT : GARAJ}</g><g transform="scale(.9)">${bucata(h.fel, 'drept')}</g><g transform="translate(-14 0)">${vehicul(h.fel)[0]}</g>`,
        casa: () => ({ strada: CASA, sina: GARA, apa: FAR })[h.fel],
        copac: () => COPACI,
        balta: () => (h.fel === 'apa' ? COPACI : BALTA),
        pisica: () => PISICA,
        lucru: (i) => LUCRURI[i === undefined ? FELURI_LUCRURI.find((f) => !h.culege.some((q) => q[2] === f)) : h.culege[i][2]],
        rau: () => (h.fel === 'apa' ? SOSEA : RAU),
      };
      const peHarta = (ce, i, c, l) => { const p = mijloc(c, l); return `<g class="pusa" data-ce="${ce}" data-i="${i ?? ''}" transform="translate(${p.x} ${ce === 'rau' ? 0 : p.y})"><g>${DESEN[ce](i)}</g></g>`; };
      // În tavă, din râu se vede doar o bucată.
      const mic = (ce) => (ce === 'rau' ? (h.fel === 'apa' ? `<g transform="scale(.46) rotate(90)">${bucata('strada', 'drept')}</g>` : '<rect x="-20" y="-31" width="40" height="62" rx="8" fill="#6cc3ea" stroke="#3da5dc" stroke-width="4"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M-6 -20q8 6 0 13M7 4q8 6 0 13"/>') : `<g transform="scale(.56)">${DESEN[ce]()}</g>`);
      const elul = (q) => svg.querySelector(`.pusa[data-ce="${q.ce}"][data-i="${q.i ?? ''}"]`);

      function deseneaza() {
        $('#puse').innerHTML = [
          ...h.benzi.map((b, i) => peHarta('rau', i, b.c, 0)),
          ...h.balta.map(([c, l], i) => peHarta('balta', i, c, l)), ...h.copaci.map(([c, l], i) => peHarta('copac', i, c, l)),
          peHarta('garaj', undefined, 0, h.start.l), peHarta('casa', undefined, h.final.c, h.final.l),
          ...h.culege.map(([c, l], i) => peHarta('lucru', i, c, l)), ...(h.pisica ? [peHarta('pisica', undefined, h.pisica.c, h.pisica.l)] : []),
        ].join('');
        $('#alt-vehicul .desen').innerHTML = `<g transform="scale(.62)">${vehicul(h.fel)[0]}</g>`;
        lista.forEach((p) => { p.el.querySelector('.desen').innerHTML = maiSunt(h, p.ce) ? mic(p.ce) : ''; });
      }
      function schimba(n, ce) {
        const nou = !!ce && n.fel === h.fel;
        h = n;
        progres.tine('harta', h);
        deseneaza();
        if (nou) { const el = [...svg.querySelectorAll(`.pusa[data-ce="${ce}"]`)].at(-1)?.firstElementChild; if (el && ce !== 'rau') gsap.from(el, { scale: 0.6, transformOrigin: '50% 50%', duration: 0.35, ease: 'back.out(2)' }); }
        indiciu.atins();
      }
      // Ar închide drumul: piesa sare înapoi, iar casa face semn că acolo trebuie să ajungă cineva.
      function nuIncape() {
        sunet.boing();
        voce.spune('harta-nu', false);
        gsap.fromTo(elul({ ce: 'casa' }).firstElementChild, { rotation: -8, transformOrigin: '50% 90%' }, { rotation: 8, duration: 0.1, repeat: 5, yoyo: true, clearProps: 'transform' });
      }

      const lista = [...$('#unelte').children].map((el, i) => ({ el, ce: UNELTE[i], acasa: { x: UNELTE_X + i * PAS_UNEALTA, y: Y } }));
      lista.forEach((p) => gsap.set(p.el, p.acasa));
      function pusa(p, q) {
        gsap.killTweensOf(p.el, 'x,y,scale');
        gsap.set(p.el, { ...p.acasa, scale: 1 });
        const n = q ? puneAproape(h, p.ce, ...peCasute(q)) : puneUndeva(h, p.ce);
        if (!n) { nuIncape(); return; }
        if (p.ce === 'rau') sunet.pleosc(); else sunet.lemn();
        schimba(n, p.ce);
      }
      piese(svg, lista, { activ: (p) => !inMana && maiSunt(h, p.ce), ridica: () => { sunet.ia(); indiciu.atins(); }, laTinta: ({ y }) => y < BARA, pus: pusa });

      // Piesele de pe hartă: se trag în alt loc sau în bară, unde dispar. Atinse, doar răspund.
      const muchie = (q) => { const [x, y] = peCasute(q); return laLoc(h, Math.max(0, Math.floor(x)), Math.max(0, Math.min(LIN - 1, Math.floor(y)))); };
      let ultim = null;
      gest(svg, $('#camp'), {
        activ: () => true,
        incepe: (q) => { inMana = muchie(q); ultim = null; if (inMana) sunet.ia(); },
        misca: (q) => {
          if (!inMana) return;
          ultim = q;
          const [x, y] = peCasute(q), el = elul(inMana);
          if (!el) return;
          el.parentNode.append(el);
          el.setAttribute('transform', `translate(${inMana.ce === 'garaj' ? L / 2 : x * L} ${inMana.ce === 'rau' ? 0 : y * L})`);
        },
        atinge: () => {
          const q = inMana; inMana = null;
          if (!q) return;
          if (q.ce === 'garaj') { alt(); return; }
          if (q.ce === 'casa') glas(VEHICULE[h.fel]).claxon(); else VIU[q.ce]();
          if (q.ce !== 'rau') gsap.fromTo(elul(q).firstElementChild, { scale: 1, transformOrigin: '50% 80%' }, { scale: 1.15, duration: 0.14, repeat: 3, yoyo: true });
        },
        lasa: () => {
          const q = inMana; inMana = null;
          if (!q || !ultim) return;
          if (ultim.y > BARA && !['casa', 'garaj'].includes(q.ce)) { sunet.jos(); schimba(scoate(h, q)); return; }
          const n = muta(h, q, ...peCasute({ x: ultim.x, y: Math.min(ultim.y, BARA - 10) }));
          if (n) { sunet.lemn(); schimba(n); } else { deseneaza(); nuIncape(); }
        },
      });
      function alt() { schimba(altVehicul(h)); glas(VEHICULE[h.fel]).claxon(); }
      $('#alt-vehicul').addEventListener('pointerup', alt);
      const porneste = () => { if (inMana) return; sunet.prinde(); joaca(); };
      $('#gata-harta').addEventListener('pointerup', porneste);

      this.pas = () => {
        if (inMana) return;
        const p = lista.filter((q) => maiSunt(h, q.ce))[ajutate % lista.length];
        if (!p || ajutate++ >= DUPA) porneste(); else pusa(p, null);
      };
      indiciu = creeazaIndiciu({
        repeta: () => voce.repeta(false),
        ascunde: ascundeMana,
        arata: () => { const p = lista.find((q) => maiSunt(h, q.ce)); if (p && UNELTE.every((ce) => ce === 'pisica' || !h[{ copac: 'copaci', balta: 'balta', lucru: 'culege', rau: 'benzi' }[ce]].length)) arataMana(p.acasa, peEcran(mijloc(3, 1))); else arataMana({ x: GATA_X, y: Y }); },
      });
      svg.onpointerdown = () => indiciu?.atins();
      deseneaza();
      voce.spune('harta-cere');
      indiciu.asteapta();
    };
    editeaza();
  },

  opreste() { curata(); },
};

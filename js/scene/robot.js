// „Robotul șofer”: copilul pune comenzi la rând, apoi robotul le face întocmai. Dacă nu iese, vede unde s-a oprit și schimbă un cartonaș; programul rămâne.
import { RUNDE, OPRESC, citeste, ruleaza, sfat, adauga } from '../robot.js';
import { ROBOT, cartonas } from '../desen-robot.js';
import { CASA, BALTA, COPACI, VACA, LUCRURI } from '../desen-drum.js';
import { MANA } from '../desen.js';
import { piese, apar, gest } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, arataUna, ascundeMana } from '../mana.js';
import { jucarie } from '../viu.js';
import { glas } from '../glas.js';
import * as sunet from '../sunet.js';
import { rundaGata, DURATA } from '../sarbatoare.js';

const L = 140, MIJLOC = 566, HARTA = { y: 236, lat: 1080, inalt: 404 };
const SIR = { y: 524, pas: 130 }, TAVA = { y: 664, pas: 134 }, PLEACA = { x: 1046, y: 664 };
const SUS = 446; // de aici în jos începe șirul de comenzi
const ZONA = '<rect class="atins" x="-65" y="-64" width="130" height="128"/>';
const FELURI = ['cadou', 'minge', 'mar', 'floare', 'ursulet'];
const PAS = 0.5;
let indiciu = null;

export default {
  id: 'robot',
  runde: RUNDE.length,
  replici: ['robot-cere', 'robot-ia', 'robot-claxon', 'robot-iar', 'robot-balta', 'robot-stop', 'robot-vaca', 'robot-uitat', 'robot-departe', 'robot-gata'],

  porneste(svg, { voce, gata, runda }) {
    const h = citeste(RUNDE[runda]), k = Math.min(HARTA.lat / (h.col * L), HARTA.inalt / (h.lin * L), 0.95);
    const loc = { x: MIJLOC - (h.col * L * k) / 2, y: HARTA.y - (h.lin * L * k) / 2 }, mijloc = (c, l) => ({ x: (c + 0.5) * L, y: (l + 0.5) * L });
    const peEcran = (c, l) => { const p = mijloc(c, l); return { x: loc.x + p.x * k, y: loc.y + p.y * k }; };
    const la = (c, l, desen, alt = '') => { const p = mijloc(c, l); return `<g transform="translate(${p.x} ${p.y})" ${alt}><g>${desen}</g><rect class="atins" x="-64" y="-64" width="128" height="128"/></g>`; };
    const claxon = glas('masina').claxon, incap = (i) => ({ x: MIJLOC + (i - (h.locuri - 1) / 2) * SIR.pas, y: SIR.y });
    const cerinta = () => voce.spune(h.comenzi.includes('iar') ? 'robot-iar' : h.vaci.length ? 'robot-claxon' : h.lucruri.length ? 'robot-ia' : 'robot-cere');
    const tavaX = (i) => MIJLOC + (i - (h.comenzi.length - 1) / 2) * TAVA.pas;

    svg.innerHTML = `<rect class="iarba" x="-2000" y="-1500" width="5200" height="4000"/>
      <g id="harta" transform="translate(${loc.x} ${loc.y}) scale(${k})">${Array.from({ length: h.col * h.lin }, (_, i) => { const p = mijloc(i % h.col, Math.floor(i / h.col)); return `<rect class="patrat" x="${p.x - 66}" y="${p.y - 66}" width="132" height="132" rx="18"/>`; }).join('')}
        <path id="urma" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 26"/>
        ${h.balta.map(([c, l]) => la(c, l, BALTA, 'data-viu="rata"')).join('')}${h.copaci.map(([c, l]) => la(c, l, COPACI, 'data-viu="copac"')).join('')}
        ${la(h.final.c, h.final.l, CASA, 'id="casa" data-viu="casa"')}
        <g id="lucruri">${h.lucruri.map((_, i) => `<g><g>${LUCRURI[FELURI[i % FELURI.length]]}</g></g>`).join('')}</g>
        <g id="vaci">${h.vaci.map(() => `<g><g>${VACA}</g></g>`).join('')}</g>
        <g id="umbra" opacity=".38" pointer-events="none">${ROBOT}</g>
        <g id="robot" class="piesa" role="button" aria-label="Robotul pornește"><circle class="atins" r="${Math.max(66, 64 / k)}"/><g>${ROBOT}</g></g>
        <g id="stropi">${[0, 1, 2, 3, 4, 5].map(() => '<circle class="strop" r="9"/>').join('')}</g></g>
      <rect class="banc" x="-2000" y="${SUS}" width="5200" height="2000"/><rect class="muchie" x="-2000" y="${SUS}" width="5200" height="6"/>
      ${Array.from({ length: h.locuri }, (_, i) => `<rect class="aici loc-comanda" x="${incap(i).x - 54}" y="${SIR.y - 54}" width="108" height="108" rx="22"/>`).join('')}
      <g id="sir"></g>
      <g id="tava">${h.comenzi.map((c) => `<g class="piesa">${ZONA}<g>${cartonas(c)}</g></g>`).join('')}</g>
      <g id="pleaca" class="piesa" role="button" aria-label="Robotul pornește" transform="translate(${PLEACA.x} ${PLEACA.y})">${ZONA}<g><circle r="54" fill="#2f9e58" stroke="#fff" stroke-width="5"/><path fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round" d="M-15 -24L25 0L-15 24Z"/></g></g>${MANA}`;
    const $ = (s) => svg.querySelector(s), robot = $('#robot');
    const lucruri = [...$('#lucruri').children], vaci = [...$('#vaci').children];
    const lista = [...$('#tava').children].map((el, i) => ({ el, comanda: h.comenzi[i], acasa: { x: tavaX(i), y: TAVA.y } }));
    const poz = { x: 0, y: 0, r: 0 };
    let program = [], stare = 'asteapta', tinut = null, urma = [], mers = null;
    gsap.set(['#mana', '#umbra', '#stropi circle'], { autoAlpha: 0 });

    const asaza = () => robot.setAttribute('transform', `translate(${poz.x} ${poz.y}) rotate(${poz.r})`);
    // Totul la loc, ca la începutul rundei; comenzile rămân.
    function laStart() {
      Object.assign(poz, mijloc(h.start.c, h.start.l), { r: h.start.dir * 90 });
      asaza();
      urma = [];
      $('#urma').setAttribute('d', '');
      h.lucruri.forEach(([c, l], i) => { gsap.killTweensOf(lucruri[i]); gsap.set(lucruri[i], { ...mijloc(c, l), scale: 1, autoAlpha: 1 }); });
      h.vaci.forEach(([c, l], i) => { gsap.killTweensOf(vaci[i]); gsap.set(vaci[i], { ...mijloc(c, l), autoAlpha: 1 }); });
    }
    // Șirul de comenzi. `oprit`: cartonașul la care s-a oprit robotul.
    function deseneaza(nou = -1, oprit = -1) {
      $('#sir').innerHTML = program.map((c, i) => `<g class="piesa" transform="translate(${incap(i).x} ${SIR.y})">${ZONA}<g>${cartonas(c)}${i === oprit ? '<rect x="-57" y="-57" width="114" height="114" rx="26" fill="none" stroke="#ffc42e" stroke-width="9"/>' : ''}</g></g>`).join('');
      [...$('#sir').children].forEach((el, i) => gest(svg, el, {
        activ: () => stare === 'pune' && (tinut === null || tinut === i),
        incepe: () => { tinut = i; sunet.ia(); },
        misca: (q) => { tinut = i; el.setAttribute('transform', `translate(${q.x} ${q.y}) scale(1.08)`); el.dataset.x = q.x; el.dataset.y = q.y; },
        atinge: () => { tinut = null; schimba(program.filter((_, j) => j !== i)); },
        lasa: () => {
          if (tinut !== i) return;
          tinut = null;
          if (stare !== 'pune' || !el.dataset.x) { deseneaza(); return; }
          const { x, y } = el.dataset, fara = program.filter((_, j) => j !== i);
          // Tras în șir, se mută; tras afară, dispare.
          schimba(Math.abs(y - SIR.y) > 86 ? fara : adauga(h, fara, program[i], loculPentru(+x, fara.length)));
        },
      }));
      if (nou >= 0) gsap.from($('#sir').children[nou].lastElementChild, { scale: 0.7, duration: 0.25, ease: 'back.out(2)', transformOrigin: '50% 50%' });
      svg.querySelectorAll('.loc-comanda').forEach((el, i) => { el.style.visibility = i < program.length ? 'hidden' : ''; });
      // La început se vede dinainte unde ar ajunge.
      const { s } = ruleaza(h, program), p = mijloc(s.c, s.l);
      if (h.umbra && program.length && stare === 'pune') gsap.set('#umbra', { ...p, rotation: s.dir * 90, svgOrigin: '0 0', autoAlpha: 0.38 }); else gsap.set('#umbra', { autoAlpha: 0 });
    }
    const loculPentru = (x, cate) => Array.from({ length: cate }, (_, i) => incap(i).x).filter((q) => q < x).length;
    function schimba(p, nou) {
      program = p;
      if (nou === undefined) sunet.jos();
      deseneaza(nou);
      indiciu.atins();
    }
    function pune(p, q) {
      gsap.killTweensOf(p.el, 'x,y,scale');
      gsap.set(p.el, { ...p.acasa, scale: 1 });
      const unde = q ? loculPentru(q.x, program.length) : program.length, n = adauga(h, program, p.comanda, unde);
      if (!n) { plin(); return; }
      sunet.lemn();
      schimba(n, p.comanda === 'iar' ? n.length - 1 : Math.min(unde, n.length - 1 - (n.at(-1) === 'iar' ? 1 : 0)));
    }
    // Nu mai e loc: cartonașele tresar, ca să se vadă ce se poate scoate.
    function plin() {
      sunet.poc();
      gsap.fromTo([...$('#sir').children].map((el) => el.lastElementChild), { y: 0 }, { y: -10, duration: 0.1, stagger: 0.03, repeat: 1, yoyo: true });
    }

    function porneste() {
      if (stare !== 'pune' || tinut !== null) return;
      if (!program.length) {
        sunet.poc();
        gsap.fromTo(lista.map((p) => p.el.lastElementChild), { y: 0 }, { y: -14, duration: 0.14, stagger: 0.06, repeat: 1, yoyo: true });
        return;
      }
      stare = 'merge';
      indiciu.opreste();
      laStart();
      deseneaza();
      claxon();
      gsap.to(['#tava', '#pleaca'], { autoAlpha: 0.35, duration: 0.2 });
      const r = ruleaza(h, program);
      const p0 = mijloc(h.start.c, h.start.l);
      urma = [[p0.x, p0.y]];
      mers = gsap.delayedCall(0.5, () => pasul(r, 0));
    }
    const aprinde = (i) => [...$('#sir').children].forEach((el, j) => { gsap.to(el.lastElementChild, { scale: i === j ? 1.14 : 1, opacity: i === j || i < 0 ? 1 : 0.55, duration: 0.12, svgOrigin: '0 0' }); });
    const deseneazaUrma = () => $('#urma').setAttribute('d', `M${urma.map((q) => q.join(' ')).join('L')}`);
    function pasul(r, n) {
      const p = r.pasi[n];
      if (!p) { terminat(r); return; }
      const timp = n > program.length ? PAS * 0.7 : PAS, apoi = () => { mers = gsap.delayedCall(0.1, () => pasul(r, n + 1)); }, tinta = mijloc(p.s.c, p.s.l);
      aprinde(p.i);
      if (p.comanda === 'iar') { sunet.sus(); gsap.to(poz, { duration: timp, onComplete: apoi }); return; }
      if (p.comanda === 'stanga' || p.comanda === 'dreapta') { sunet.clic(); gsap.to(poz, { r: poz.r + (p.comanda === 'dreapta' ? 90 : -90), duration: timp, ease: 'power2.inOut', onUpdate: asaza, onComplete: apoi }); return; }
      if (p.efect === 'luat') {
        sunet.prinde();
        gsap.to(lucruri[p.care], { keyframes: [{ y: poz.y - 70, scale: 1.2, duration: timp * 0.45 }, { y: poz.y, scale: 0.2, autoAlpha: 0, duration: timp * 0.45 }] });
        gsap.to(poz, { duration: timp, onComplete: apoi });
        return;
      }
      if (p.efect === 'nimic') { sunet.poc(); gsap.fromTo(robot.lastElementChild, { scale: 1 }, { scale: 1.12, svgOrigin: '0 0', duration: timp / 4, repeat: 1, yoyo: true }); gsap.to(poz, { duration: timp, onComplete: apoi }); return; }
      if (p.comanda === 'claxon') {
        claxon();
        gsap.fromTo(robot.lastElementChild, { scale: 1 }, { scale: 1.1, svgOrigin: '0 0', duration: 0.09, repeat: 3, yoyo: true });
        if (p.efect === 'plecata') pleacaVaca(p.care);
        gsap.to(poz, { duration: p.efect === 'plecata' ? 0.9 : timp, onComplete: apoi });
        return;
      }
      // Înainte: o căsuță sau, dacă nu se poate, doar până la piedică.
      const a = (poz.r * Math.PI) / 180, oprit = OPRESC.includes(p.efect) && p.efect !== 'balta';
      if (oprit) { gsap.to(poz, { x: poz.x + Math.cos(a) * 34, y: poz.y + Math.sin(a) * 34, duration: timp * 0.5, ease: 'power1.in', repeat: 1, yoyo: true, onUpdate: asaza, onComplete: () => terminat(r) }); gsap.delayedCall(timp * 0.5, () => lovit(p)); return; }
      sunet.pufait();
      gsap.to(poz, { ...tinta, duration: timp, ease: 'sine.inOut', onUpdate: asaza, onComplete: () => { urma.push([tinta.x, tinta.y]); deseneazaUrma(); if (p.efect === 'balta') { pleosc(tinta); terminat(r); } else apoi(); } });
    }
    // Vaca sare în lateral și pleacă de pe hartă.
    function pleacaVaca(i) {
      sunet.vaca();
      const y = gsap.getProperty(vaci[i], 'y'), parte = poz.r % 180 ? { x: `+=${L}` } : { y: y + (h.vaci[i][1] > h.lin / 2 ? -1 : 1) * L };
      gsap.to(vaci[i], { ...parte, duration: 0.7, delay: 0.15, ease: 'power1.inOut' });
      gsap.to(vaci[i], { autoAlpha: 0, duration: 0.3, delay: 0.6 });
      gsap.fromTo(vaci[i].firstElementChild, { rotation: -6 }, { rotation: 6, duration: 0.12, repeat: 5, yoyo: true, svgOrigin: '0 40' });
    }
    const tremura = (el) => gsap.fromTo(el, { rotation: -8 }, { rotation: 8, svgOrigin: '0 40', duration: 0.1, repeat: 5, yoyo: true, onComplete: () => gsap.set(el, { rotation: 0 }) });
    function lovit(p) {
      if (p.efect === 'vaca') { sunet.vaca(); tremura(vaci[p.care].firstElementChild); return; }
      sunet.boing();
      if (p.efect === 'copac') tremura(svg.querySelectorAll('[data-viu="copac"] > g')[h.copaci.findIndex(([c, l]) => c === p.c && l === p.l)]);
    }
    function pleosc(p) {
      sunet.pleosc();
      gsap.delayedCall(0.6, sunet.broasca);
      svg.querySelectorAll('#stropi circle').forEach((el, i) => gsap.fromTo(el, { x: p.x, y: p.y, autoAlpha: 1, scale: 1 }, { x: p.x + Math.cos(i) * 86, y: p.y + Math.sin(i) * 86, scale: 0.3, autoAlpha: 0, duration: 0.8, ease: 'power2.out' }));
    }

    function terminat(r) {
      if (r.final === 'gata') { ajuns(); return; }
      const ultimul = r.pasi.at(-1)?.i ?? -1;
      if (r.final === 'balta') voce.spune('robot-balta', false);
      else if (r.final === 'vaca') voce.spune('robot-vaca', false);
      else if (r.final === 'uitat') { voce.spune('robot-uitat', false); claxon(); h.lucruri.forEach((_, i) => { if (!r.s.luate.includes(i)) gsap.to(lucruri[i], { y: '-=26', duration: 0.2, repeat: 5, yoyo: true }); }); } else if (r.final === 'departe') {
        // Nu mai are comenzi: se uită în stânga și în dreapta.
        voce.spune('robot-departe', false);
        sunet.scartie();
        gsap.to(poz, { keyframes: [{ r: poz.r - 22, duration: 0.25 }, { r: poz.r + 22, duration: 0.4 }, { r: poz.r, duration: 0.25 }], onUpdate: asaza });
      } else voce.spune('robot-stop', false);
      aprinde(-1);
      // Înapoi la început, cu programul întreg; urma rămâne până la următoarea încercare.
      mers = gsap.delayedCall(1.5, () => {
        gsap.to(robot, { opacity: 0, duration: 0.25, onComplete() {
          const d = $('#urma').getAttribute('d');
          laStart();
          $('#urma').setAttribute('d', d);
          gsap.to(robot, { opacity: 1, duration: 0.25 });
          gsap.to(['#tava', '#pleaca'], { autoAlpha: 1, duration: 0.2 });
          stare = 'pune';
          deseneaza(-1, r.final === 'departe' || r.final === 'uitat' ? -1 : ultimul);
          indiciu.asteapta();
        } });
      });
    }
    function ajuns() {
      stare = 'gata';
      aprinde(-1);
      claxon();
      voce.spune('robot-gata', false);
      gsap.fromTo('#casa > g', { scale: 1 }, { scale: 1.18, svgOrigin: '0 48', duration: 0.2, repeat: 5, yoyo: true });
      gsap.to(poz, { r: '+=360', duration: 0.9, ease: 'power2.inOut', onUpdate: asaza });
      // Ce a adus coboară lângă casă.
      const p = mijloc(h.final.c, h.final.l);
      lucruri.forEach((el, i) => gsap.fromTo(el, { ...p, scale: 0.2, autoAlpha: 0 }, { x: p.x + (i - (lucruri.length - 1) / 2) * 40, y: p.y + 44, scale: 0.6, autoAlpha: 1, duration: 0.4, delay: 0.5 + i * 0.12, ease: 'back.out(2)' }));
      gsap.delayedCall(0.4, () => { rundaGata(svg, gata); gsap.delayedCall(DURATA, gata); });
    }

    indiciu = creeazaIndiciu({
      repeta: () => voce.repeta(false),
      ascunde: ascundeMana,
      arata: () => {
        if (program.length === h.locuri || sfat(h, program) === 'porneste') arataMana(PLEACA);
        else arataUna(lista.map((p) => p.acasa), incap(program.length));
      },
    });
    svg.onpointerdown = () => indiciu.atins();
    piese(svg, lista, { activ: () => stare === 'pune', ridica: sunet.ia, laTinta: ({ y }) => y < TAVA.y - 50 && y > SUS - 40, pus: pune });
    $('#pleaca').addEventListener('pointerup', porneste);
    robot.addEventListener('pointerup', porneste);
    const SUNA = { rata: sunet.mac, copac: sunet.ciripit, casa: sunet.hihi };
    svg.querySelectorAll('[data-viu]').forEach((z) => jucarie(z.lastElementChild, z.firstElementChild, SUNA[z.dataset.viu]));

    // Pentru „?” și probe: comanda care urmează, scoaterea celei greșite sau pornirea.
    this.pas = () => {
      if (stare !== 'pune' || tinut !== null) return;
      const c = sfat(h, program);
      if (c === 'porneste') porneste(); else if (c) pune(lista.find((p) => p.comanda === c)); else schimba(program.slice(0, -1));
    };
    this.stare = () => ({ stare, program, tinut });

    laStart();
    apar(lista);
    stare = 'pune';
    deseneaza();
    cerinta();
    indiciu.asteapta();
  },

  opreste() { indiciu?.opreste(); },
};

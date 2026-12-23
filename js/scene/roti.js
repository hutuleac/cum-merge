// „Ce roți punem?”: roata rotundă merge lin, celelalte fac mașina să țopăie.
import { ruleaza, eGata, amesteca } from '../logica.js';
import { piese } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { MANA } from '../desen.js';
import * as sunet from '../sunet.js';

const DRUM = 500;      // înălțimea drumului în desen
const CRIC = 392;      // axul, cât mașina stă pe cric
const AX = 150;        // distanța de la mijlocul mașinii la fiecare ax
const MIJLOC = 566;
const TAVI = [270, 566, 862];
const TAVA_Y = 632;

// colt + raza = raza cercului în care intră roata
const ROTI = {
  rotunda: { laturi: 0, colt: 0, raza: 62, ture: 7, timp: 4.6, spune: 'roti-lin' },
  patrata: { laturi: 4, colt: 66, raza: 12, ture: 3, timp: 5, spune: 'roti-patrata' },
  triunghi: { laturi: 3, colt: 74, raza: 12, ture: 3, timp: 4.8, spune: 'roti-triunghi' },
};

// Conturul roții, cu o latură în jos, în jurul axului.
function contur({ laturi, colt }, scara = 1) {
  const p = [];
  for (let i = 0; i < laturi; i++) {
    const a = Math.PI / 2 - Math.PI / laturi + (i * 2 * Math.PI) / laturi;
    p.push(`${(Math.cos(a) * colt * scara).toFixed(1)},${(Math.sin(a) * colt * scara).toFixed(1)}`);
  }
  return p.join(' ');
}

function desenRoata(forma) {
  const r = ROTI[forma];
  const strat = (clasa, scara, raza) => (r.laturi
    ? `<polygon class="${clasa}" points="${contur(r, scara)}" stroke-width="${raza * 2}"/>`
    : `<circle class="${clasa}" r="${raza}" stroke="none"/>`);
  const janta = r.laturi ? strat('janta', 0.55, 8) : strat('janta', 1, 39);
  const suruburi = [0, 1, 2, 3].map((i) => {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    return `<circle class="surub" cx="${(Math.cos(a) * 20).toFixed(1)}" cy="${(Math.sin(a) * 20).toFixed(1)}" r="3.5"/>`;
  }).join('');
  return `${strat('cauciuc', 1, r.raza)}${janta}${suruburi}<circle class="butuc" r="10"/>`;
}

const FUNDAL = `
  <rect class="perete" x="-2000" y="-1500" width="5200" height="2000"/>
  <g id="ferestre">${[-3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => `
    <g transform="translate(${i * 520 + 60} 70)">
      <rect class="rama" width="300" height="170" rx="14"/>
      <rect class="cer" x="12" y="12" width="276" height="146" rx="6"/>
      <path class="deal" d="M12 128 Q80 78 150 116 T288 96 V152 Q288 158 282 158 H18 Q12 158 12 152Z"/>
      <path class="cercevea" d="M150 12V158"/>
      <path class="cablu" d="M410 -1500V44"/>
      <path class="abajur" d="M372 84 Q376 42 410 42 Q444 42 448 84Z"/>
      <ellipse class="bec" cx="410" cy="85" rx="20" ry="8"/>
    </g>`).join('')}</g>
  <rect class="soclu" x="-2000" y="440" width="5200" height="60"/>
  <rect class="drum" x="-2000" y="${DRUM}" width="5200" height="44"/>
  <g id="dungi">${Array.from({ length: 40 }, (_, i) => `<rect class="dunga" x="${(i - 14) * 130}" y="${DRUM + 19}" width="70" height="7" rx="3.5"/>`).join('')}</g>
  <rect class="banc" x="-2000" y="544" width="5200" height="2000"/>
  <rect class="muchie" x="-2000" y="544" width="5200" height="10"/>`;

const URS = `
  <g id="urs">
    <path class="blana" d="M-62 -70 Q-66 -128 -22 -132 Q22 -128 20 -70Z"/>
    <path class="fular" d="M-52 -124 Q-20 -106 12 -124 L10 -108 Q-20 -92 -50 -108Z"/>
    <g id="cap">
      <circle class="blana" cx="-54" cy="-204" r="16"/><circle class="ureche" cx="-54" cy="-204" r="8"/>
      <circle class="blana" cx="14" cy="-204" r="16"/><circle class="ureche" cx="14" cy="-204" r="8"/>
      <ellipse class="blana" cx="-20" cy="-166" rx="48" ry="44"/>
      <ellipse class="bot" cx="-4" cy="-150" rx="25" ry="19"/>
      <ellipse class="ochi" cx="0" cy="-161" rx="8" ry="6"/>
      <g id="vesel"><circle class="ochi" cx="-24" cy="-176" r="5"/><circle class="ochi" cx="12" cy="-176" r="5"/>
        <path class="zambet" d="M-14 -147 Q-3 -136 8 -147"/></g>
      <g id="mirat"><circle class="alb" cx="-24" cy="-178" r="11"/><circle class="alb" cx="13" cy="-178" r="11"/>
        <circle class="ochi" cx="-22" cy="-178" r="5"/><circle class="ochi" cx="15" cy="-178" r="5"/>
        <ellipse class="gura" cx="-3" cy="-142" rx="7" ry="9"/></g>
      <g id="sapca"><path class="sapca" d="M-58 -188 Q-56 -224 -18 -224 Q20 -224 22 -190Z"/><path class="cozoroc" d="M8 -196 H50 Q54 -186 44 -186 H8Z"/></g>
    </g>
  </g>`;

const MASINA = `
  <g id="masina">
    <path class="spatar" d="M-100 -80 L-108 -142 Q-108 -154 -96 -154 Q-84 -154 -82 -142 L-70 -80Z"/>
    ${URS}
    <path class="volan" d="M52 -84 L38 -122"/><path class="volan gros" d="M24 -114 L54 -128"/>
    <path class="blana" d="M-34 -108 Q0 -90 30 -114 Q40 -124 48 -112 Q40 -84 -4 -78 Q-34 -78 -40 -92Z"/>
    <path class="geam" d="M100 -92 L70 -164 L82 -164 L124 -92Z"/>
    <path class="caroserie" d="M-226 14 Q-246 14 -246 -8 L-242 -64 Q-238 -96 -204 -96 L92 -96 Q186 -92 226 -62 Q248 -44 248 -8 Q248 14 230 14
      H224 A74 74 0 0 0 76 14 H-76 A74 74 0 0 0 -224 14Z"/>
    <path class="lucire" d="M-206 -80 H88 Q150 -78 190 -62"/>
    <path class="usa" d="M-82 -94 V-22 Q-82 -4 -64 -4 H42 Q62 -4 62 -22 V-94"/>
    <rect class="maner" x="-66" y="-66" width="32" height="9" rx="4.5"/>
    <ellipse class="far" cx="226" cy="-40" rx="13" ry="18"/>
    <rect class="stop" x="-249" y="-66" width="13" height="30" rx="6"/>
    <rect class="bara" x="222" y="-6" width="38" height="17" rx="8"/><rect class="bara" x="-260" y="-6" width="38" height="17" rx="8"/>
    <g id="osii"><circle class="osie" cx="${-AX}" r="13"/><circle class="osie" cx="${AX}" r="13"/>
      <circle class="loc" cx="${-AX}" r="58"/><circle class="loc" cx="${AX}" r="58"/></g>
    <g id="roata-spate"></g><g id="roata-fata"></g>
  </g>`;

const CRICURI = `<g id="cricuri"><path class="cric" d="M516 ${CRIC + 14} H616 M566 ${CRIC + 14} V${DRUM - 12}"/><rect class="talpa" x="510" y="${DRUM - 14}" width="112" height="14" rx="5"/></g>`;

const BUTON = `<g id="pedala"><rect class="umbra" x="-150" y="-60" width="300" height="136" rx="40"/><rect class="verde" x="-150" y="-70" width="300" height="136" rx="40"/>
  <path class="sageata" d="M-22 -36 L36 -2 L-22 32Z"/></g>`;

let indiciu = null;

export default {
  id: 'roti',
  replici: ['roti-cere', 'roti-porneste', 'roti-patrata', 'roti-triunghi', 'roti-altele', 'roti-lin', 'roti-compara', 'roti-gata'],

  porneste(svg, { voce, gata }) {
    const ordine = amesteca(Object.keys(ROTI));
    svg.innerHTML = `${FUNDAL}
      <g>${TAVI.map((x) => `<g transform="translate(${x} ${TAVA_Y})"><rect class="tava" x="-104" y="-76" width="208" height="164" rx="26"/></g>`).join('')}</g>
      ${CRICURI}${MASINA}${BUTON}
      <g>${ordine.map((f) => `<g class="piesa" data-forma="${f}"><rect class="atins" x="-104" y="-76" width="208" height="164"/><g transform="translate(0 ${f === 'triunghi' ? 22 : 6})">${desenRoata(f)}</g></g>`).join('')}</g>
      ${MANA}`;

    const $ = (s) => svg.querySelector(s);
    const masina = $('#masina');
    const lista = [...svg.querySelectorAll('.piesa')].map((el, i) => ({ el, forma: ordine[i], acasa: { x: TAVI[i], y: TAVA_Y } }));
    const probe = [];
    let stare = 'alege'; // alege → pornire → merge → alege
    let montata = null;
    let decor = 0;       // cât s-a mutat decorul
    const poz = { x: MIJLOC, y: CRIC, rot: 0 };

    const aseaza = () => masina.setAttribute('transform', `translate(${poz.x} ${poz.y}) rotate(${poz.rot})`);
    const roteste = (id, x, grade) => $(id).setAttribute('transform', `translate(${x} 0) rotate(${grade})`);
    const mutaDecor = (d) => {
      $('#ferestre').setAttribute('transform', `translate(${-((d * 0.35) % 520)} 0)`);
      $('#dungi').setAttribute('transform', `translate(${-(d % 130)} 0)`);
    };
    const mirat = (da) => {
      $('#mirat').style.display = da ? '' : 'none';
      $('#vesel').style.display = da ? 'none' : '';
    };

    aseaza();
    mirat(false);
    lista.forEach((p) => gsap.set(p.el, p.acasa));
    gsap.set('#pedala', { x: MIJLOC, y: TAVA_Y, autoAlpha: 0 });
    gsap.set('#mana', { autoAlpha: 0 });

    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: () => { gsap.killTweensOf('#mana'); gsap.set('#mana', { autoAlpha: 0 }); },
      arata: () => {
        const p = lista.find((q) => !probe.includes(q.forma)) ?? lista[0];
        const tl = gsap.timeline();
        if (stare === 'pornire') {
          tl.set('#mana', { x: MIJLOC, y: TAVA_Y + 40 }).to('#mana', { autoAlpha: 1, duration: 0.3 })
            .to('#mana', { y: TAVA_Y + 8, duration: 0.35, repeat: 3, yoyo: true });
        } else {
          tl.set('#mana', p.acasa).to('#mana', { autoAlpha: 1, duration: 0.3 })
            .to('#mana', { x: MIJLOC - AX, y: CRIC, duration: 1.3, ease: 'power1.inOut' }, '+=0.2');
        }
        tl.to('#mana', { autoAlpha: 0, duration: 0.3 }, '+=0.2');
      },
    });
    const atins = () => indiciu.atins();
    svg.onpointerdown = atins;

    function cere(id) {
      stare = 'alege';
      voce.spune(id);
      indiciu.asteapta();
    }

    function monteaza(p) {
      stare = 'montare';
      indiciu.opreste();
      montata = p;
      for (const id of ['#roata-spate', '#roata-fata']) $(id).innerHTML = `<g>${desenRoata(p.forma)}</g>`;
      roteste('#roata-spate', -AX, 0);
      roteste('#roata-fata', AX, 0);
      // Piesa merge la osia cea mai apropiată; perechea ei apare la cealaltă.
      const inFata = gsap.getProperty(p.el, 'x') > MIJLOC;
      const [aici, dincolo] = inFata ? ['#roata-fata', '#roata-spate'] : ['#roata-spate', '#roata-fata'];
      gsap.set([`${aici} > g`, `${dincolo} > g`], { scale: 0, transformOrigin: '50% 50%' });
      gsap.timeline()
        .to(p.el, { x: MIJLOC + (inFata ? AX : -AX), y: CRIC, duration: 0.3, ease: 'power2.out' })
        .set(p.el, { autoAlpha: 0 })
        .set(`${aici} > g`, { scale: 1 })
        .call(sunet.prinde)
        .set('#osii', { autoAlpha: 0 })
        .to(`${dincolo} > g`, { scale: 1, duration: 0.35, ease: 'back.out(2)' }, '+=0.1')
        .call(sunet.prinde)
        // Tăvile pleacă, mașina coboară de pe cric pe roți.
        .to(lista.map((q) => q.el), { autoAlpha: 0, duration: 0.2 }, '+=0.1')
        .set('#cricuri', { autoAlpha: 0 })
        .to(poz, { y: DRUM - ruleaza(ROTI[p.forma], 0).inaltime, duration: 0.35, ease: 'bounce.out', onUpdate: aseaza })
        .to('#pedala', { autoAlpha: 1, duration: 0.2 })
        .call(() => {
          stare = 'pornire';
          voce.spune('roti-porneste');
          indiciu.asteapta();
        });
    }

    function pleaca() {
      if (stare !== 'pornire') return;
      stare = 'merge';
      indiciu.opreste();
      const forma = montata.forma;
      const r = ROTI[forma];
      probe.push(forma);
      const ultima = eGata(probe);
      const pas = r.laturi ? (2 * Math.PI) / r.laturi : 0;
      const m = { t: 0 };
      const total = r.ture * 2 * Math.PI;
      let laturi = 0;

      sunet.vruum();
      gsap.to('#pedala', { y: TAVA_Y + 8, duration: 0.1, yoyo: true, repeat: 1 });
      gsap.to('#pedala', { autoAlpha: 0, duration: 0.2, delay: 0.25 });
      gsap.delayedCall(r.laturi ? 0.9 : 0.6, () => voce.spune(r.spune));
      mirat(!!r.laturi);

      gsap.to(m, {
        t: 1, duration: r.timp, ease: r.laturi ? 'sine.inOut' : 'power1.inOut',
        onUpdate() {
          const u = m.t * total;
          // Roțile din spate rămân cu o jumătate de latură în urmă, ca mașina să se legene.
          const decalaj = (pas / 2) * Math.min(1, m.t * 7, (1 - m.t) * 7);
          const f = ruleaza(r, u), s = ruleaza(r, u - decalaj);
          poz.y = DRUM - (f.inaltime + s.inaltime) / 2;
          poz.rot = (Math.atan2(s.inaltime - f.inaltime, 2 * AX) * 180) / Math.PI;
          aseaza();
          roteste('#roata-fata', AX, (u * 180) / Math.PI - poz.rot);
          roteste('#roata-spate', -AX, ((u - decalaj) * 180) / Math.PI - poz.rot);
          mutaDecor(decor + f.drum);
          const k = pas ? Math.floor(u / pas + 1e-6) : 0;
          if (k > laturi) { laturi = k; hop(k); }
        },
        onComplete() {
          decor += ruleaza(r, total).drum;
          mirat(false);
          if (ultima) sfarsit(); else inapoi(forma);
        },
      });
    }

    // O latură a lovit drumul: bufnitură, ursul sare din scaun, șapca și mai sus.
    function hop(k) {
      sunet.buf();
      if (k % 3 === 1) sunet.claxon();
      gsap.fromTo('#urs', { y: 0 }, { y: -20, duration: 0.13, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: true });
      gsap.fromTo('#sapca', { y: 0 }, { y: -34, duration: 0.17, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: true });
    }

    function inapoi(forma) {
      gsap.timeline({ delay: 0.5 })
        .to(poz, { y: CRIC, rot: 0, duration: 0.5, ease: 'power2.inOut', onUpdate: aseaza })
        .set('#cricuri', { autoAlpha: 1 })
        .call(() => { for (const id of ['#roata-spate', '#roata-fata']) $(id).replaceChildren(); })
        .set('#osii', { autoAlpha: 1 })
        .call(() => {
          gsap.set(montata.el, { ...montata.acasa, scale: 1 });
          gsap.to(lista.map((q) => q.el), { autoAlpha: 1, duration: 0.25 });
          cere(forma === 'rotunda' ? 'roti-compara' : 'roti-altele');
        });
    }

    function sfarsit() {
      voce.spune('roti-gata');
      sunet.vruum();
      const raza = ROTI.rotunda.raza, x0 = poz.x;
      gsap.to(poz, {
        x: 2600, duration: 2.4, ease: 'power2.in',
        onUpdate() {
          aseaza();
          const grade = (((poz.x - x0) / raza) * 180) / Math.PI;
          roteste('#roata-fata', AX, grade);
          roteste('#roata-spate', -AX, grade);
        },
        onComplete: gata,
      });
    }

    piese(svg, lista, {
      activ: () => stare === 'alege',
      ridica: sunet.ia,
      laTinta: ({ x, y }) => Math.abs(x - MIJLOC) < 340 && y < DRUM + 20,
      pus: monteaza,
    });
    $('#pedala').addEventListener('pointerdown', pleaca);
    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'alege') monteaza(lista.find((p) => p.forma === (probe.length ? 'rotunda' : 'patrata')));
      else pleaca();
    };
    cere('roti-cere');
  },

  opreste() { indiciu?.opreste(); },
};

// „Ce roți punem?”: roțile rotunde, egale și cu axul la mijloc merg lin; celelalte fac mașina să țopăie.
import { amesteca, eGata, mersLin } from '../logica.js';
import { FORME, RUNDE, tura, unghiLa, salt } from '../roata.js';
import { piese } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { MANA, FUNDAL, URS, DRUM } from '../desen.js';
import { atingeri, sapcaZboara } from '../viu.js';
import { PE_USA } from '../desen-alegeri.js';
import { deAles } from '../alegere.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const CRIC = 392;      // axul, cât mașina stă pe cric
const AX = 150;        // distanța de la mijlocul mașinii la fiecare ax
const MIJLOC = 566;
const TAVI = [270, 566, 862];
const TAVA_Y = 632;

const SPUNE = { rotunda: 'roti-lin', mica: 'roti-lin', patrata: 'roti-patrata', triunghi: 'roti-triunghi', hexagon: 'roti-hexagon', stea: 'roti-stea', ovala: 'roti-ovala', descentrata: 'roti-descentrata', pentagon: 'roti-pentagon', romb: 'roti-romb', dreptunghi: 'roti-dreptunghi', trapez: 'roti-trapez', paralelogram: 'roti-paralelogram', 'rotunda-mica': 'roti-stramb', 'mica-rotunda': 'roti-stramb' };

// Conturul roții, cu o latură în jos, în jurul axului.
function contur({ laturi, colt, puncte }, scara = 1) {
  if (puncte) return puncte.map(([x, y]) => `${(x * scara).toFixed(1)},${(y * scara).toFixed(1)}`).join(' ');
  const p = [];
  for (let i = 0; i < laturi; i++) {
    const a = Math.PI / 2 - Math.PI / laturi + (i * 2 * Math.PI) / laturi;
    p.push(`${(Math.cos(a) * colt * scara).toFixed(1)},${(Math.sin(a) * colt * scara).toFixed(1)}`);
  }
  return p.join(' ');
}

const suruburi = (scara = 1) => [0, 1, 2, 3].map((i) => {
  const a = (i * Math.PI) / 2 + Math.PI / 4;
  return `<circle class="surub" cx="${(Math.cos(a) * 20 * scara).toFixed(1)}" cy="${(Math.sin(a) * 20 * scara).toFixed(1)}" r="${3.5 * scara}"/>`;
}).join('');

export function desenRoata(forma) {
  const r = FORME[forma];
  if (forma === 'mica') return `<circle class="cauciuc" r="36" stroke="none"/><circle class="janta" r="22" stroke="none"/>${suruburi(0.6)}<circle class="butuc" r="7"/>`;
  if (forma === 'ovala') return `<ellipse class="cauciuc" rx="${r.a}" ry="${r.b}" stroke="none"/><ellipse class="janta" rx="${r.a - 20}" ry="${r.b - 15}" stroke="none"/>${suruburi(0.8)}<circle class="butuc" r="9"/>`;
  // Cercul e în jurul mijlocului lui, dar osia trece mai jos.
  if (forma === 'descentrata') return `<g transform="translate(0 ${-r.e})"><circle class="cauciuc" r="${r.raza}" stroke="none"/><circle class="janta" r="38" stroke="none"/>${suruburi()}</g><circle class="butuc" r="10"/>`;
  if (forma === 'stea') {
    const stea = (k) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 - Math.PI / 5 + (i * Math.PI) / 5, c = (i % 2 ? 0.52 : 1) * r.colt * k; return `${(Math.cos(a) * c).toFixed(1)},${(Math.sin(a) * c).toFixed(1)}`; }).join(' ');
    return `<polygon class="cauciuc" points="${stea(1)}" stroke-width="${r.raza * 2}"/><polygon class="janta" points="${stea(0.5)}" stroke-width="12"/><circle class="butuc" r="10"/>`;
  }
  const cuColturi = r.laturi || r.puncte;
  const strat = (clasa, scara, raza) => (cuColturi
    ? `<polygon class="${clasa}" points="${contur(r, scara)}" stroke-width="${raza * 2}"/>`
    : `<circle class="${clasa}" r="${raza}" stroke="none"/>`);
  return `${strat('cauciuc', 1, r.raza)}${cuColturi ? strat('janta', 0.55, 8) : strat('janta', 1, 39)}${suruburi(r.puncte ? 0.75 : 1)}<circle class="butuc" r="10"/>`;
}
// Pe tavă: o roată sau, când contează și care e în față, perechea spate–față.
const pePiesa = (p, pereche) => (pereche
  ? [p.spate, p.fata].map((f, i) => `<g transform="translate(${i ? 49 : -49} ${f === 'triunghi' ? 16 : 6}) scale(.62)">${desenRoata(f)}</g>`).join('')
  : `<g transform="translate(0 ${p.fata === 'triunghi' ? 22 : 6})">${desenRoata(p.fata)}</g>`);

// Un 911 Targa, fără siglă: rămâne deschis deasupra ursului, căruia îi zboară șapca. Motorul e în spate.
export const MASINA = `
  <g id="masina">
    <path class="spatar" d="M-96 -80 L-104 -136 Q-104 -148 -92 -148 Q-80 -148 -78 -136 L-66 -80Z"/>
    <path class="geam" d="M-110 -160 C-150 -154 -198 -122 -226 -84 L-104 -88Z"/>
    <path class="targa" d="M-122 -86 L-116 -158 Q-115 -170 -103 -170 H-94 Q-84 -170 -85 -158 L-90 -86Z"/>
    ${URS}
    <path class="volan" d="M52 -84 L38 -122"/><path class="volan gros" d="M24 -114 L54 -128"/>
    <path class="blana" d="M-34 -108 Q0 -90 30 -114 Q40 -124 48 -112 Q40 -84 -4 -78 Q-34 -78 -40 -92Z"/>
    <path class="geam" d="M108 -90 L64 -164 L76 -166 L132 -90Z"/>
    <path class="eleron" d="M-186 -90 L-254 -110 Q-270 -112 -269 -100 Q-267 -88 -246 -82 L-196 -72Z"/>
    <path class="caroserie" d="M-226 14 Q-252 14 -256 -8 L-257 -36 Q-256 -62 -238 -72 Q-206 -94 -150 -96 L104 -96 Q160 -94 206 -84 Q228 -78 236 -58 Q254 -36 255 -8 Q255 14 236 14
      H224 A74 74 0 0 0 76 14 H-76 A74 74 0 0 0 -224 14Z"/>
    <path class="lucire" d="M-212 -72 Q-180 -84 -146 -84 H100 Q150 -82 192 -73"/>
    <path class="usa" d="M-82 -94 V-34 Q-80 -10 -62 -8 H50 Q66 -12 66 -30 L72 -94"/>
    ${PE_USA}
    <path class="eleron" d="M-73 2H73L76 14H-76Z"/>
    <rect class="maner" x="-68" y="-66" width="32" height="9" rx="4.5"/>
    <path class="caroserie" d="M74 -92 L78 -112 Q80 -120 92 -118 L102 -115 Q106 -106 98 -98 L92 -92Z"/>
    <ellipse class="far" cx="227" cy="-54" rx="13" ry="19"/><rect x="238" y="-26" width="15" height="10" rx="5" fill="#ef7d22"/>
    <path class="stop" d="M-257 -50 H-236 Q-232 -50 -232 -46 V-34 Q-232 -30 -236 -30 H-257Z"/>
    <rect class="eleron" x="228" y="-9" width="32" height="13" rx="6"/><rect class="eleron" x="-262" y="-14" width="34" height="13" rx="6"/>
    <g id="osii"><circle class="osie" cx="${-AX}" r="13"/><circle class="osie" cx="${AX}" r="13"/>
      <circle class="loc" cx="${-AX}" r="58"/><circle class="loc" cx="${AX}" r="58"/></g>
    <g id="roata-spate"></g><g id="roata-fata"></g>
  </g>`;

// Aceeași mașină, cu roți și fără id-uri, pentru locurile unde apar mai multe deodată.
export const MASINA_MICA = `${MASINA.replaceAll(' id="', ' data-id="').replace(/<g data-id="(osii|mirat)">[\s\S]*?<\/g>/g, '')}${[-AX, AX].map((x) => `<g transform="translate(${x} 0)"><g class="roata">${desenRoata('rotunda')}</g></g>`).join('')}`;

const CRICURI = `<g id="cricuri"><path class="cric" d="M516 ${CRIC + 14} H616 M566 ${CRIC + 14} V${DRUM - 12}"/><rect class="talpa" x="510" y="${DRUM - 14}" width="112" height="14" rx="5"/></g>`;

let indiciu = null;

export default {
  id: 'roti',
  runde: RUNDE.length,
  replici: ['roti-cere', 'roti-cere-salt', 'roti-altele', 'roti-compara', 'roti-jumatate', ...new Set(Object.values(SPUNE)), 'roti-gata', 'roti-gata-ax', 'roti-gata-egale', 'roti-gata-salt'],

  porneste(svg, { voce, gata, runda }) {
    const cer = RUNDE[runda], ordine = amesteca(cer.piese), pereche = cer.piese.some((p) => p.spate !== p.fata);
    svg.innerHTML = `${FUNDAL}
      <g>${TAVI.map((x) => `<g transform="translate(${x} ${TAVA_Y})"><rect class="tava" x="-104" y="-76" width="208" height="164" rx="26"/></g>`).join('')}</g>
      ${CRICURI}${MASINA}<g id="urma"><path class="urma-contur"/><path class="urma"/><circle class="urma-cap" r="17"/></g>
      <g>${ordine.map((p) => `<g class="piesa" data-forma="${p.id}"><rect class="atins" x="-104" y="-76" width="208" height="164"/>${pePiesa(p, pereche)}</g>`).join('')}</g>
      ${MANA}`;

    const $ = (s) => svg.querySelector(s);
    const masina = $('#masina');
    const lista = [...svg.querySelectorAll('.piesa')].map((el, i) => ({ el, ...ordine[i], acasa: { x: TAVI[i], y: TAVA_Y } }));
    const probe = [];
    let stare = 'alege'; // alege → montare → merge → alege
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
    gsap.set(['#mana', '#urma'], { autoAlpha: 0 });
    atingeri(svg, { activ: () => stare !== 'montare' && stare !== 'merge' });

    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: () => { gsap.killTweensOf('#mana'); gsap.set('#mana', { autoAlpha: 0 }); },
      arata: () => {
        const p = lista.find((q) => !probe.includes(q.id)) ?? lista[0];
        gsap.timeline().set('#mana', p.acasa).to('#mana', { autoAlpha: 1, duration: 0.3 })
          .to('#mana', { x: MIJLOC - AX, y: CRIC, duration: 1.3, ease: 'power1.inOut' }, '+=0.2')
          .to('#mana', { autoAlpha: 0, duration: 0.3 }, '+=0.2');
      },
    });
    const atins = () => indiciu.atins();
    svg.onpointerdown = atins;

    function cere(id) {
      stare = 'alege';
      voce.spune(id);
      indiciu.asteapta();
    }

    // Cum stă mașina după `d` pixeli de drum; roțile din spate rămân în urmă cu `decalaj`.
    function pe(p, d, decalaj) {
      const uf = unghiLa(FORME[p.fata], d), us = unghiLa(FORME[p.spate], d - decalaj);
      const f = FORME[p.fata].inaltime(uf), s = FORME[p.spate].inaltime(us);
      return { y: DRUM - (f + s) / 2, rot: (Math.atan2(s - f, 2 * AX) * 180) / Math.PI, uf, us, inaltime: f };
    }

    function monteaza(p) {
      stare = 'montare';
      indiciu.opreste();
      montata = p;
      for (const [id, f] of [['#roata-spate', p.spate], ['#roata-fata', p.fata]]) $(id).innerHTML = `<g>${desenRoata(f)}</g>`;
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
        .call(sunet.pistol)
        .set('#osii', { autoAlpha: 0 })
        .to(`${dincolo} > g`, { scale: 1, duration: 0.35, ease: 'back.out(2)' }, '+=0.1')
        .call(sunet.prinde)
        // Tăvile pleacă, mașina coboară de pe cric pe roți.
        .to(lista.map((q) => q.el), { autoAlpha: 0, duration: 0.2 }, '+=0.1')
        .set('#cricuri', { autoAlpha: 0 })
        .to(poz, { y: pe(p, 0, 0).y, rot: pe(p, 0, 0).rot, duration: 0.35, ease: 'bounce.out', onUpdate: aseaza })
        .call(pleaca, null, '+=0.4');
    }

    function pleaca() {
      stare = 'merge';
      const p = montata, fata = FORME[p.fata], spate = FORME[p.spate];
      const sare = Math.max(salt(fata), salt(spate)) > 3, stramb = p.fata !== p.spate;
      probe.push(p.id);
      const ultima = eGata(probe, cer.buna, cer.salt ? lista.length : 0);
      const drum = sare ? 3.2 * Math.max(tura(fata), tura(spate)) : 2600;
      // Roțile la fel pornesc puțin decalate, ca mașina să se legene, nu doar să urce.
      const lag = sare && !stramb ? tura(fata) / (2 * (fata.laturi || 2)) : 0;
      const m = { t: 0 };
      let inainte = 0, coboara = false, k = 0;
      // Axul roții din spate lasă o urmă: dreaptă la roata rotundă, în valuri la celelalte.
      const urma = [];
      gsap.set('#urma', { autoAlpha: 1 });

      sunet.vruum();
      gsap.delayedCall(sare ? 0.9 : 0.6, () => voce.spune(SPUNE[p.id] ?? 'roti-jumatate', false));
      mirat(sare || stramb);

      gsap.to(m, {
        t: 1, duration: sare || stramb ? 8 : 5, ease: mersLin,
        onUpdate() {
          const d = m.t * drum, q = pe(p, d, lag * Math.min(1, m.t * 7, (1 - m.t) * 7));
          poz.y = q.y;
          poz.rot = q.rot;
          aseaza();
          roteste('#roata-fata', AX, (q.uf * 180) / Math.PI - q.rot);
          roteste('#roata-spate', -AX, (q.us * 180) / Math.PI - q.rot);
          mutaDecor(decor + d);
          const ax = { x: MIJLOC - AX, y: poz.y - AX * Math.sin((poz.rot * Math.PI) / 180) };
          urma.push([d, ax.y]);
          const linie = `M${urma.map(([e, y]) => `${(ax.x - (d - e)).toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
          svg.querySelectorAll('#urma path').forEach((el) => el.setAttribute('d', linie));
          $('#urma circle').setAttribute('transform', `translate(${ax.x} ${ax.y})`);
          sunet.bucla('motor', Math.sin(Math.PI * m.t));
          // Mașina a coborât și urcă din nou: roata a lovit drumul.
          if (sare && poz.y < inainte - 0.2) { if (coboara) hop(++k); coboara = false; } else if (poz.y > inainte + 0.2) coboara = true;
          inainte = poz.y;
        },
        onComplete() {
          decor += drum;
          mirat(false);
          if (ultima) { sfarsit(); return; }
          if (p.id === cer.buna && !cer.salt) raspunsBun();
          inapoi(p.id);
        },
      });
    }

    // O latură a lovit drumul: bufnitură, ursul sare din scaun, șapca și mai sus.
    function hop(k) {
      sunet.boing();
      if (k % 3 === 1) sunet.claxon();
      gsap.fromTo('#urs', { y: 0 }, { y: -20, duration: 0.13, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: true });
      gsap.fromTo('#sapca', { y: 0 }, { y: -34, duration: 0.17, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: true });
    }

    function inapoi(id) {
      gsap.timeline({ delay: 2 })
        .to('#urma', { autoAlpha: 0, duration: 0.2 })
        .to(poz, { y: CRIC, rot: 0, duration: 0.5, ease: 'power2.inOut', onUpdate: aseaza })
        .set('#cricuri', { autoAlpha: 1 })
        .call(() => { for (const id of ['#roata-spate', '#roata-fata']) $(id).replaceChildren(); })
        .set('#osii', { autoAlpha: 1 })
        .call(() => {
          gsap.set(montata.el, { ...montata.acasa, scale: 1 });
          gsap.to(lista.map((q) => q.el), { autoAlpha: 1, duration: 0.25 });
          // Când le-a încercat pe toate, cerința se repetă: acum poate alege.
          cere(cer.salt && new Set(probe).size === lista.length ? 'roti-cere-salt' : id === cer.buna ? 'roti-compara' : 'roti-altele');
        });
    }

    function sfarsit() {
      gsap.to('#urma', { autoAlpha: 0, duration: 0.4 });
      deAles(svg, {}, porneste);
    }
    function porneste() {
      voce.spune(cer.final, false);
      rundaGata(svg, gata);
      sapcaZboara(svg);
      sunet.claxon();
      sunet.vruum();
      const p = montata, x0 = poz.x;
      gsap.to(poz, {
        x: 2600, duration: 2.8, ease: 'power2.in',
        onUpdate() {
          const q = pe(p, poz.x - x0, 0);
          Object.assign(poz, { y: q.y, rot: q.rot });
          aseaza();
          roteste('#roata-fata', AX, (q.uf * 180) / Math.PI - q.rot);
          roteste('#roata-spate', -AX, (q.us * 180) / Math.PI - q.rot);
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
    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare !== 'alege') return;
      const alta = lista.find((p) => p.id !== cer.buna && !probe.includes(p.id));
      monteaza((cer.salt || !probe.length) && alta ? alta : lista.find((p) => p.id === cer.buna));
    };
    cere(cer.salt ? 'roti-cere-salt' : 'roti-cere');
  },

  opreste() { indiciu?.opreste(); },
};

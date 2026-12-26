// „Stația de autobuz”: unii coboară, alții urcă, apoi șoferul are nevoie de câte un covrig pentru fiecare.
import { variante, amesteca } from '../logica.js';
import { RUNDE, LOCURI, cati, raspunsul, imparte, sterse } from '../statie.js';
import { ORAS, AUTOBUZ, STALP, COVRIG, GHIOZDAN, USA, VOLAN, ROTI, RAZA_ROTII, CATI, om, geamAburit } from '../desen-statie.js';
import { LAZI, LADA_Y, NUMERE, lada } from '../atelier.js';
import { MANA } from '../desen.js';
import { piese, apar, gest } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, arataUna, ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';
import { deAles } from '../alegere.js';

const TROTUAR = 585; // capul unui om care stă pe trotuar
const BORDURA = 500;
const DEPARTE = 1500; // de la o stație la alta
let indiciu = null;

export default {
  id: 'statia',
  runde: RUNDE.length,
  replici: ['statia-coboara-unul', 'statia-coboara', 'statia-urca-unul', 'statia-urca', 'statia-cate', 'statia-sterge', 'statia-putini', 'statia-multi', 'statia-gata',
    'statia-urcat', 'statia-coborat', 'statia-uitate', 'statia-prea-multe', 'statia-inapoi', ...NUMERE],

  porneste(svg, { voce, gata, runda }) {
    const cer = RUNDE[runda], total = cati(cer), bun = raspunsul(cer), MARIME = cer.invers ? 0.78 : 1, genti = cer.invers === 'coborat';
    const LUCRU = genti ? GHIOZDAN : COVRIG, cerinta = cer.invers ? `statia-${cer.invers}` : 'statia-cate';
    svg.innerHTML = `<g id="lumea">${ORAS}${cer.statii.map((_, i) => `<g transform="translate(${1062 + i * DEPARTE} 566)">${STALP}</g>`).join('')}</g><g id="autobuzul">${AUTOBUZ}</g><g id="calatorii"></g><g id="aburii"></g>
      <g id="afara"></g><g id="covrigii" pointer-events="none"></g><g id="cifre" pointer-events="none"></g>
      <g id="sens" pointer-events="none"><path fill="#ffd84d" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="M-15 40V0H-34L0 -40L34 0H15V40Z"/></g><g id="acum" pointer-events="none"><path fill="none" stroke="#23404a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M-78 0H-56M-66 -10L-55 0L-66 10"/><circle class="eticheta" r="44"/><text class="cifra" dy=".35em">${total}</text></g>
      <g id="total" pointer-events="none"><circle class="eticheta" r="44"/><text class="cifra" dy=".35em"></text></g><g id="lazile"></g><g id="burete"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s), dupa = (s, f) => gsap.delayedCall(s, f);
    const spune = (id) => voce.spune(id, false); // reacție, nu cerință
    const infatisari = amesteca(Array.from({ length: CATI }, (_, i) => i));
    const inauntru = new Map(); // locul → omul de pe el
    let statia = 0, uitate = []; // uitate: ghiozdanele rămase pe scaune
    let stare = 'asteapta', coboara = [], urca = [], lazi = [], aburite = [], ales = null; // asteapta → coboara → urca → alege → sterge → pleaca

    $('#mirat').style.display = 'none';
    gsap.set('#mana', { autoAlpha: 0 });
    gsap.set('#total', { x: cer.invers ? 844 : 890, y: cer.invers ? 200 : 194, scale: MARIME, autoAlpha: 0 });
    gsap.set('#acum', { x: 948, y: 200, scale: MARIME, autoAlpha: 0 });
    gsap.set('#sens', { ...USA, rotation: genti ? 180 : 0, autoAlpha: 0 });

    indiciu = creeazaIndiciu({
      repeta: voce.repeta, ascunde: ascundeMana,
      arata() {
        if (stare === 'coboara') { const p = coboara.find((q) => !q.dus); arataMana(p.acasa, { x: p.acasa.x, y: TROTUAR }); }
        else if (stare === 'urca') arataMana(urca.find((q) => !q.dus).acasa, USA);
        else if (stare === 'sterge') arataMana({ x: 206, y: 330 }, { x: 710, y: 330 });
        else arataUna(lazi.map((l) => l.acasa));
      },
    });
    svg.onpointerdown = () => indiciu.atins();
    function cere(noua, id) { stare = noua; voce.spune(id); indiciu.asteapta(); }
    function sta() { stare = 'asteapta'; indiciu.opreste(); }

    // ---- oamenii ----
    function omNou(unde, asezat) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      el.setAttribute('class', `omul${asezat ? ' asezat' : ''}`);
      el.innerHTML = `<rect class="atins" x="-64" y="-50" width="128" height="${asezat ? 128 : 190}"/>${om(infatisari.pop())}`;
      $(asezat ? '#calatorii' : '#afara').append(el);
      gsap.set(el, unde);
      return { el, acasa: { ...unde } };
    }
    const loculLiber = () => LOCURI.find((l) => !inauntru.has(l));
    // Merge pe picioare: se leagănă puțin și mișcă picioarele.
    function merge(el, unde, durata, f) {
      const pasi = Math.max(1, Math.round(durata / 0.16)) | 1;
      el.querySelectorAll('.picior').forEach((p, i) => gsap.fromTo(p, { rotation: i ? -16 : 16, svgOrigin: '0 84' }, { rotation: i ? 16 : -16, duration: 0.16, repeat: pasi, yoyo: true, ease: 'sine.inOut', onComplete: () => gsap.set(p, { rotation: 0 }) }));
      gsap.to(el, { ...unde, scale: 1, duration: durata, ease: 'none', overwrite: true, onComplete: f });
    }
    const salut = (p) => gsap.fromTo(p.el.querySelector('.ridicat'), { rotation: -12, svgOrigin: '28 50' }, { rotation: 14, duration: 0.3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    const cifra = (l, n) => $('#cifre').insertAdjacentHTML('beforeend', `<g transform="translate(${l.x + 40} ${l.y - 30}) scale(.8)"><circle class="disc" r="24"/><text class="cifra mica" dy=".35em">${n}</text></g>`);
    function arataTotal(n) {
      $('#total text').textContent = n;
      gsap.set('#total', { autoAlpha: 1 });
      gsap.fromTo('#total', { scale: 1.35 * MARIME }, { scale: MARIME, duration: 0.3 });
    }

    // ---- autobuzul ----
    const roti = [...svg.querySelectorAll('.roata-bus > g')], poz = { x: -1150, usa: 0, drum: 0 };
    function aseaza() {
      for (const id of ['#autobuzul', '#calatorii', '#aburii']) $(id).setAttribute('transform', `translate(${poz.x} 0)`);
      roti.forEach((r) => r.setAttribute('transform', `rotate(${((poz.x + poz.drum) / RAZA_ROTII) * (180 / Math.PI)})`));
    }
    function usa(deschisa) {
      sunet.aer();
      gsap.to(poz, { usa: deschisa ? 1 : 0, duration: 0.5, ease: 'power2.inOut', onUpdate: () => [...$('#usa').children].forEach((u, i) => { const k = 1 - 0.82 * poz.usa, c = i ? 864 : 780; u.setAttribute('transform', `translate(${c * (1 - k)} 0) scale(${k} 1)`); }) });
    }

    // ---- 1. vine și îi numărăm ----
    function incepe() {
      for (let i = 0; i < cer.erau; i++) { const l = LOCURI[i]; inauntru.set(l, omNou(l, true)); }
      if (!cer.invers) vinLaStatie(0);
      aseaza();
      sunet.camion(1.9);
      gsap.to(poz, { x: 0, duration: 1.9, ease: 'power2.out', onUpdate: aseaza, onComplete: () => usa(true) });
      LOCURI.slice(0, cer.erau).forEach((l, i) => dupa(2.6 + i * 0.7, () => { cifra(l, i + 1); arataTotal(i + 1); spune(`nr-${i + 1}`); if (cer.invers === 'urcat') areDeja(l); }));
      dupa(2.6 + cer.erau * 0.7 + 0.6, () => {
        gsap.to('#cifre', { autoAlpha: 0, duration: 0.3, onComplete() { $('#cifre').replaceChildren(); gsap.set('#cifre', { autoAlpha: 1 }); } });
        // Cu geamurile aburite, cifra de la început rămâne până la întrebare: de la ea socotește.
        if (cer.aburit) abureste(); else gsap.to('#total', { autoAlpha: 0, duration: 0.3 });
        dupa(cer.aburit ? 1.4 : 0.5, cer.invers ? peAscuns : inStatie);
      });
    }
    // Cei care așteaptă la stația de acum; `departe`: încă nu au intrat în ecran.
    function vinLaStatie(departe) {
      const n = cer.statii[statia].urca ?? 0, x0 = 500 - ((n - 1) * 150) / 2;
      urca = Array.from({ length: n }, (_, i) => { const p = omNou({ x: x0 + i * 150, y: TROTUAR }, false); gsap.set(p.el, { x: p.acasa.x + departe }); return p; });
      // Până le vine rândul, cei de pe trotuar doar tresar.
      urca.forEach((p) => p.el.addEventListener('pointerdown', () => { if (stare === 'coboara' && !p.dus) { sunet.cioc(); gsap.fromTo(p.el, { y: TROTUAR }, { y: TROTUAR - 14, duration: 0.12, repeat: 1, yoyo: true }); } }));
      piese(svg, urca, { activ: (p) => stare === 'urca' && !p.dus, ridica: sunet.ia, laTinta: ({ y }) => y < BORDURA, pus: suie });
    }
    const inStatie = () => (cer.statii[statia].coboara ? cinecoboara() : cineUrca());
    // Gata aici: pleacă la stația următoare sau întreabă. Autobuzul rămâne pe ecran, orașul trece pe lângă el.
    function maiDeparte() {
      if (statia + 1 === cer.statii.length) { intreaba(); return; }
      statia++;
      usa(false);
      vinLaStatie(DEPARTE);
      const d0 = poz.drum;
      dupa(0.6, () => sunet.camion(2.8));
      gsap.to(poz, {
        drum: d0 + DEPARTE, duration: 2.8, delay: 0.6, ease: 'power2.inOut',
        onUpdate() { aseaza(); $('#lumea').setAttribute('transform', `translate(${-poz.drum} 0)`); urca.forEach((p) => gsap.set(p.el, { x: p.acasa.x + d0 + DEPARTE - poz.drum })); },
        onComplete() { usa(true); dupa(0.7, inStatie); },
      });
    }
    // ---- 2b. invers: după geamurile aburite urcă sau coboară câțiva; se vede doar încotro, nu câți ----
    const inScaun = (l, desen) => { $('#calatorii').insertAdjacentHTML('beforeend', `<g transform="translate(${l.x - 4} ${l.y + 48})">${desen}</g>`); return $('#calatorii').lastElementChild; };
    const areDeja = (l) => inScaun(l, COVRIG); // cei vechi și-au primit covrigul
    function peAscuns() {
      const { coboara: jos = 0, urca: sus = 0 } = cer.statii[0];
      gsap.fromTo('#sens', { y: USA.y + (genti ? -30 : 40), autoAlpha: 1 }, { y: USA.y + (genti ? 40 : -30), duration: 0.6, repeat: 3, ease: 'power1.inOut', onComplete: () => gsap.set('#sens', { autoAlpha: 0 }) });
      for (let i = 0; i < 9; i++) dupa(i * 0.26, sunet.cioc); // mereu tot atâția pași, ca să nu spună răspunsul
      dupa(1, () => {
        for (const l of amesteca([...inauntru.keys()]).slice(0, jos)) { inauntru.get(l).el.remove(); inauntru.delete(l); const g = $('#calatorii').appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'g')); g.innerHTML = GHIOZDAN; const acasa = { x: l.x, y: l.y + 42 }; gsap.set(g, acasa); uitate.push({ el: g, loc: l, acasa }); }
        for (let i = 0; i < sus; i++) { const l = loculLiber(); inauntru.set(l, { ...omNou(l, true), nou: true }); }
      });
      dupa(2.6, () => { gsap.set('#acum', { autoAlpha: 1 }); gsap.fromTo('#acum', { scale: 1.35 * MARIME }, { scale: MARIME, duration: 0.3 }); });
      dupa(3.4, intreaba);
    }
    function abureste() {
      sunet.fas();
      $('#aburii').innerHTML = LOCURI.map(geamAburit).join('');
      aburite = LOCURI.map((l, i) => ({ ...l, el: $('#aburii').children[i] }));
      gsap.fromTo(aburite.map((g) => g.el), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.06 });
    }

    // ---- 2. unii coboară ----
    function cinecoboara() {
      // Piese noi: cine a urcat la stația dinainte e deja „dus” și avea locul pe trotuar.
      coboara = amesteca([...inauntru.keys()]).slice(0, cer.statii[statia].coboara).map((l) => ({ el: inauntru.get(l).el, acasa: { ...l }, loc: l }));
      coboara.forEach((p) => { $('#afara').append(p.el); p.el.classList.add('saluta'); salut(p); }); // deasupra aburului
      piese(svg, coboara, { activ: (p) => stare === 'coboara' && !p.dus, ridica: sunet.ia, laTinta: ({ y }) => y > BORDURA, pus: da });
      sunet.sonerie();
      cere('coboara', coboara.length === 1 ? 'statia-coboara-unul' : 'statia-coboara');
    }
    function da(p, unde) {
      p.dus = true;
      inauntru.delete(p.loc);
      const ultimul = coboara.every((q) => q.dus);
      if (ultimul) sta();
      const pleacaPeJos = () => { sunet.buf(); merge(p.el, { x: 1330, y: TROTUAR }, 1.7, () => p.el.remove()); };
      const jos = () => { p.el.classList.remove('asezat', 'saluta'); gsap.killTweensOf(p.el.querySelector('.ridicat')); };
      if (unde) {
        jos();
        gsap.to(p.el, { y: TROTUAR, scale: 1, duration: 0.25, ease: 'power2.in', overwrite: true, onComplete: pleacaPeJos });
      } else {
        // Atins: iese pe ușă.
        gsap.to(p.el, { autoAlpha: 0, scale: 1, duration: 0.25, overwrite: true, onComplete() { jos(); gsap.set(p.el, { ...USA, autoAlpha: 1 }); merge(p.el, { x: USA.x, y: TROTUAR }, 0.5, pleacaPeJos); } });
      }
      if (ultimul) dupa(2.7, cineUrca);
    }

    // ---- 3. alții urcă ----
    function cineUrca() {
      if (!urca.length) { maiDeparte(); return; }
      cere('urca', urca.length === 1 ? 'statia-urca-unul' : 'statia-urca');
    }
    function suie(p) {
      p.dus = true;
      const l = loculLiber(), ultimul = urca.every((q) => q.dus);
      inauntru.set(l, p);
      if (ultimul) sta();
      merge(p.el, USA, 0.55, () => gsap.to(p.el, {
        autoAlpha: 0, duration: 0.2, onComplete() {
          sunet.poc();
          p.el.classList.add('asezat');
          p.el.querySelector('.atins').setAttribute('height', 128); // altfel acoperă omul de dedesubt
          $('#calatorii').append(p.el);
          gsap.set(p.el, l);
          gsap.to(p.el, { autoAlpha: 1, duration: 0.25 });
        },
      }));
      if (ultimul) dupa(1.5, maiDeparte);
    }

    // ---- 4. câți covrigi? ----
    function intreaba() {
      usa(false);
      if (!cer.invers) gsap.to('#total', { autoAlpha: 0, duration: 0.3 });
      const ordine = variante(bun, Math.random, 1, 10);
      $('#lazile').innerHTML = ordine.map((c) => `<g class="piesa" data-cifra="${c}">${lada(c)}<g transform="translate(82 -64)">${LUCRU}</g></g>`).join('');
      lazi = [...$('#lazile').children].map((el, i) => ({ el, cifra: ordine[i], acasa: { x: LAZI[i], y: LADA_Y } }));
      apar(lazi);
      piese(svg, lazi, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < BORDURA, pus: raspuns });
      cere('alege', cerinta);
    }
    function raspuns(p) {
      sta();
      ales = p;
      gsap.to(p.el, { ...p.acasa, duration: 0.3 });
      gsap.to(lazi.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0.25, duration: 0.25 });
      $('#cifre').replaceChildren();
      if (aburite.length) dupa(0.4, cereSters); else dupa(0.4, daCovrigi);
    }

    // ---- 4b. ștergi geamurile și vezi câți sunt ----
    function cereSters() {
      $('#burete').innerHTML = '<rect class="atins" x="130" y="122" width="660" height="290"/>';
      gest(svg, $('#burete').firstElementChild, { activ: () => stare === 'sterge', incepe: sterge, misca: sterge, atinge() {} });
      cere('sterge', 'statia-sterge');
    }
    function sterge(q) {
      const acum = sterse(aburite, q);
      if (!acum.length || stare !== 'sterge') return;
      sunet.poc();
      aburite = aburite.filter((g) => !acum.includes(g));
      // Când se văd toți oamenii, se curăță și geamurile goale.
      const gataSters = ![...inauntru.keys(), ...uitate.map((g) => g.loc)].some((l) => aburite.some((g) => g.x === l.x && g.y === l.y));
      gsap.to((gataSters ? [...acum, ...aburite] : acum).map((g) => g.el), { autoAlpha: 0, duration: 0.25 });
      if (!gataSters) return;
      aburite = [];
      sta();
      $('#burete').replaceChildren();
      dupa(0.6, daCovrigi);
    }

    // ---- 5. fiecare primește unul ----
    function covrig(la, cand, f) {
      dupa(cand, () => {
        $('#covrigii').insertAdjacentHTML('beforeend', `<g>${COVRIG}</g>`);
        const el = $('#covrigii').lastElementChild;
        gsap.set(el, { x: ales.acasa.x + 82, y: LADA_Y - 64 });
        gsap.to(el, { x: la.x, duration: 0.5, ease: 'none' });
        gsap.to(el, { y: la.y, duration: 0.5, ease: 'back.out(1.4)', onComplete: () => f(el) });
      });
    }
    function daCovrigi() {
      if (genti) { daGhiozdane(); return; }
      const oameni = LOCURI.filter((l) => inauntru.has(l) && (!cer.invers || inauntru.get(l).nou)), { dati, fara, inPlus } = imparte(ales.cifra, oameni.length), PAS = 0.6;
      oameni.slice(0, dati).forEach((l, i) => covrig({ x: l.x - 4, y: l.y + 48 }, i * PAS, () => { sunet.ia(); cifra(l, i + 1); spune(`nr-${i + 1}`); }));
      const t = dati * PAS + 0.7;
      if (!fara && !inPlus) { dupa(t, bravo); return; }
      if (fara) {
        // N-au ajuns: ei ridică mâna, iar numărătoarea merge mai departe cu ei.
        const flamanzi = oameni.slice(dati);
        dupa(t, () => { sunet.scartie(); spune('statia-putini'); flamanzi.forEach((l) => { const p = inauntru.get(l); p.el.classList.add('trist', 'saluta'); salut(p); }); });
        flamanzi.forEach((l, i) => dupa(t + 1.4 + i * 0.75, () => { cifra(l, dati + i + 1); spune(`nr-${dati + i + 1}`); }));
        dupa(t + 1.4 + fara * 0.75 + 0.8, dinNou);
      } else {
        // Au rămas: îi mănâncă șoferul.
        for (let i = 0; i < inPlus; i++) covrig(VOLAN, t + i * 0.8, (el) => { sunet.hihi(); gsap.to(el, { scale: 0, transformOrigin: '50% 50%', duration: 0.35 }); gsap.fromTo('#urs', { y: 0 }, { y: -10, duration: 0.1, repeat: 3, yoyo: true }); });
        dupa(t, () => { mirat(true); spune('statia-multi'); });
        dupa(t + inPlus * 0.8 + 1.4, dinNou);
      }
    }
    // Ghiozdanele uitate zboară pe rând după stăpânii lor, la dreapta. Cele rămase se numără mai departe.
    function daGhiozdane() {
      const { dati, fara, inPlus } = imparte(ales.cifra, uitate.length), PAS = 0.7, t = dati * PAS + 0.7;
      uitate.sort((a, b) => LOCURI.indexOf(a.loc) - LOCURI.indexOf(b.loc)).forEach((g, i) => dupa(i < dati ? i * PAS : t + 1.4 + (i - dati) * 0.75, () => {
        cifra(g.loc, i + 1);
        spune(`nr-${i + 1}`);
        if (i >= dati) return;
        sunet.sus();
        arunca(g.el, g.acasa);
      }));
      if (!fara && !inPlus) { dupa(t, bravo); return; }
      if (fara) dupa(t, () => { sunet.scartie(); spune('statia-uitate'); uitate.slice(dati).forEach((g) => gsap.fromTo(g.el, { rotation: -10, transformOrigin: '50% 50%' }, { rotation: 10, duration: 0.12, repeat: 7, yoyo: true, onComplete: () => gsap.set(g.el, { rotation: 0 }) })); });
      else {
        // Nu mai are ce da: ursul își dă covrigii lui.
        dupa(t, () => { mirat(true); spune('statia-prea-multe'); });
        for (let i = 0; i < inPlus; i++) dupa(t + 0.5 + i * 0.7, () => { sunet.hihi(); $('#covrigii').insertAdjacentHTML('beforeend', `<g>${COVRIG}</g>`); const el = $('#covrigii').lastElementChild; gsap.set(el, VOLAN); arunca(el, VOLAN); });
      }
      dupa(t + (fara ? 1.4 + fara * 0.75 + 0.8 : 0.5 + inPlus * 0.7 + 1), dinNou);
    }
    function arunca(el, de) {
      gsap.to(el, { x: 1330, rotation: 300, duration: 0.8, ease: 'power1.in' });
      gsap.to(el, { y: de.y - 120, duration: 0.35, ease: 'power2.out' });
      gsap.to(el, { y: TROTUAR + 60, duration: 0.45, delay: 0.35, ease: 'power2.in' });
    }
    const mirat = (da) => { $('#mirat').style.display = da ? '' : 'none'; $('#vesel').style.display = da ? 'none' : ''; };
    // Cifrele rămân lângă oameni cât alege din nou.
    function dinNou() {
      mirat(false);
      uitate.forEach((g) => { gsap.killTweensOf(g.el); gsap.set(g.el, { ...g.acasa, rotation: 0 }); });
      $('#covrigii').replaceChildren();
      for (const p of inauntru.values()) { p.el.classList.remove('trist', 'saluta'); gsap.killTweensOf(p.el.querySelector('.ridicat')); }
      gsap.to(lazi.map((q) => q.el), { autoAlpha: 1, duration: 0.25 });
      cere('alege', cerinta);
    }
    function bravo() {
      raspunsBun();
      if (!cer.invers) arataTotal(total);
      [...inauntru.values()].forEach((p, i) => gsap.to(p.el, { y: '-=8', duration: 0.14, delay: i * 0.05, repeat: 3, yoyo: true }));
      dupa(1.6, () => {
        gsap.to('#lazile', { autoAlpha: 0, duration: 0.3 });
        deAles(svg, { tinta: { x: 566, y: 330 } }, porneste);
      });
    }
    function porneste() {
      stare = 'pleaca';
      rundaGata(svg, gata);
      spune(genti ? 'statia-inapoi' : 'statia-gata');
      gsap.to(['#lazile', '#cifre', '#covrigii', '#total', '#acum'], { autoAlpha: 0, duration: 0.3 });
      dupa(1.2, () => { sunet.claxonMare(); sunet.camion(); gsap.to(poz, { x: 1250, duration: 2.4, ease: 'power2.in', onUpdate: aseaza, onComplete: gata }); });
    }

    // Pentru probe și „?”: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'coboara') coboara.filter((p) => !p.dus).forEach((p) => da(p));
      else if (stare === 'urca') urca.filter((p) => !p.dus).forEach((p) => suie(p));
      else if (stare === 'alege') raspuns(lazi.find((p) => p.cifra === bun));
      else if (stare === 'sterge') LOCURI.forEach(sterge);
    };
    incepe();
  },

  opreste() { indiciu?.opreste(); },
};

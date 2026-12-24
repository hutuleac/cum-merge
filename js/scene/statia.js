// „Stația de autobuz”: unii coboară, alții urcă, apoi șoferul are nevoie de câte un covrig pentru fiecare.
import { variante, amesteca } from '../logica.js';
import { RUNDE, LOCURI, cati, imparte, sterse } from '../statie.js';
import { ORAS, AUTOBUZ, STALP, COVRIG, USA, VOLAN, ROTI, RAZA_ROTII, CATI, om, geamAburit } from '../desen-statie.js';
import { LAZI, LADA_Y, NUMERE, lada } from '../atelier.js';
import { MANA } from '../desen.js';
import { piese, apar, gest } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const TROTUAR = 585; // capul unui om care stă pe trotuar
const BORDURA = 500;
let indiciu = null;

export default {
  id: 'statia',
  runde: RUNDE.length,
  replici: ['statia-coboara-unul', 'statia-coboara', 'statia-urca-unul', 'statia-urca', 'statia-cate', 'statia-sterge', 'statia-putini', 'statia-multi', 'statia-gata', ...NUMERE],

  porneste(svg, { voce, gata, runda }) {
    const cer = RUNDE[runda], total = cati(cer);
    svg.innerHTML = `${ORAS}<g id="autobuzul">${AUTOBUZ}</g><g id="calatorii"></g><g id="aburii"></g><g transform="translate(1062 566)">${STALP}</g>
      <g id="afara"></g><g id="covrigii" pointer-events="none"></g><g id="cifre" pointer-events="none"></g>
      <g id="total" pointer-events="none"><circle class="eticheta" r="44"/><text class="cifra" dy=".35em"></text></g><g id="lazile"></g><g id="burete"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s), dupa = (s, f) => gsap.delayedCall(s, f);
    const spune = (id) => voce.spune(id, false); // reacție, nu cerință
    const infatisari = amesteca(Array.from({ length: CATI }, (_, i) => i));
    const inauntru = new Map(); // locul → omul de pe el
    let stare = 'asteapta', coboara = [], urca = [], lazi = [], aburite = [], ales = null; // asteapta → coboara → urca → alege → sterge → pleaca

    $('#mirat').style.display = 'none';
    gsap.set('#mana', { autoAlpha: 0 });
    gsap.set('#total', { x: 890, y: 194, autoAlpha: 0 });

    indiciu = creeazaIndiciu({
      repeta: voce.repeta, ascunde: ascundeMana,
      arata() {
        if (stare === 'coboara') { const p = coboara.find((q) => !q.dus); arataMana(p.acasa, { x: p.acasa.x, y: TROTUAR }); }
        else if (stare === 'urca') arataMana(urca.find((q) => !q.dus).acasa, USA);
        else if (stare === 'sterge') arataMana({ x: 206, y: 330 }, { x: 710, y: 330 });
        else arataMana(lazi[Math.floor(Math.random() * 3)].acasa);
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
      gsap.fromTo('#total', { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3 });
    }

    // ---- autobuzul ----
    const roti = [...svg.querySelectorAll('.roata-bus > g')], poz = { x: -1150, usa: 0 };
    function aseaza() {
      for (const id of ['#autobuzul', '#calatorii', '#aburii']) $(id).setAttribute('transform', `translate(${poz.x} 0)`);
      roti.forEach((r) => r.setAttribute('transform', `rotate(${(poz.x / RAZA_ROTII) * (180 / Math.PI)})`));
    }
    function usa(deschisa) {
      sunet.aer();
      gsap.to(poz, { usa: deschisa ? 1 : 0, duration: 0.5, ease: 'power2.inOut', onUpdate: () => [...$('#usa').children].forEach((u, i) => { const k = 1 - 0.82 * poz.usa, c = i ? 864 : 780; u.setAttribute('transform', `translate(${c * (1 - k)} 0) scale(${k} 1)`); }) });
    }

    // ---- 1. vine și îi numărăm ----
    function incepe() {
      for (let i = 0; i < cer.erau; i++) { const l = LOCURI[i]; inauntru.set(l, omNou(l, true)); }
      const x0 = 500 - ((cer.urca - 1) * 150) / 2;
      urca = Array.from({ length: cer.urca }, (_, i) => omNou({ x: x0 + i * 150, y: TROTUAR }, false));
      // Până le vine rândul, cei de pe trotuar doar tresar.
      urca.forEach((p) => p.el.addEventListener('pointerdown', () => { if (stare === 'coboara') { sunet.cioc(); gsap.fromTo(p.el, { y: TROTUAR }, { y: TROTUAR - 14, duration: 0.12, repeat: 1, yoyo: true }); } }));
      piese(svg, urca, { activ: (p) => stare === 'urca' && !p.dus, ridica: sunet.ia, laTinta: ({ y }) => y < BORDURA, pus: suie });
      aseaza();
      sunet.camion();
      gsap.to(poz, { x: 0, duration: 1.9, ease: 'power2.out', onUpdate: aseaza, onComplete: () => usa(true) });
      LOCURI.slice(0, cer.erau).forEach((l, i) => dupa(2.6 + i * 0.7, () => { cifra(l, i + 1); arataTotal(i + 1); spune(`nr-${i + 1}`); }));
      dupa(2.6 + cer.erau * 0.7 + 0.6, () => {
        gsap.to('#cifre', { autoAlpha: 0, duration: 0.3, onComplete() { $('#cifre').replaceChildren(); gsap.set('#cifre', { autoAlpha: 1 }); } });
        // Cu geamurile aburite, cifra de la început rămâne până la întrebare: de la ea socotește.
        if (cer.aburit) abureste(); else gsap.to('#total', { autoAlpha: 0, duration: 0.3 });
        dupa(cer.aburit ? 1.4 : 0.5, cer.coboara ? cinecoboara : cineUrca);
      });
    }
    function abureste() {
      sunet.fas();
      $('#aburii').innerHTML = LOCURI.map(geamAburit).join('');
      aburite = LOCURI.map((l, i) => ({ ...l, el: $('#aburii').children[i] }));
      gsap.fromTo(aburite.map((g) => g.el), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.06 });
    }

    // ---- 2. unii coboară ----
    function cinecoboara() {
      coboara = amesteca([...inauntru.keys()]).slice(0, cer.coboara).map((l) => ({ ...inauntru.get(l), loc: l }));
      coboara.forEach((p) => { $('#afara').append(p.el); p.el.classList.add('saluta'); salut(p); }); // deasupra aburului
      piese(svg, coboara, { activ: (p) => stare === 'coboara' && !p.dus, ridica: sunet.ia, laTinta: ({ y }) => y > BORDURA, pus: da });
      sunet.sonerie();
      cere('coboara', cer.coboara === 1 ? 'statia-coboara-unul' : 'statia-coboara');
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
      if (!cer.urca) { intreaba(); return; }
      cere('urca', cer.urca === 1 ? 'statia-urca-unul' : 'statia-urca');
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
          $('#calatorii').append(p.el);
          gsap.set(p.el, l);
          gsap.to(p.el, { autoAlpha: 1, duration: 0.25 });
        },
      }));
      if (ultimul) dupa(1.5, intreaba);
    }

    // ---- 4. câți covrigi? ----
    function intreaba() {
      usa(false);
      gsap.to('#total', { autoAlpha: 0, duration: 0.3 });
      const ordine = variante(total, Math.random, 1, 10);
      $('#lazile').innerHTML = ordine.map((c) => `<g class="piesa" data-cifra="${c}">${lada(c)}<g transform="translate(82 -64)">${COVRIG}</g></g>`).join('');
      lazi = [...$('#lazile').children].map((el, i) => ({ el, cifra: ordine[i], acasa: { x: LAZI[i], y: LADA_Y } }));
      apar(lazi);
      piese(svg, lazi, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < BORDURA, pus: raspuns });
      cere('alege', 'statia-cate');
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
      const gataSters = ![...inauntru.keys()].some((l) => aburite.some((g) => g.x === l.x && g.y === l.y));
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
      const oameni = LOCURI.filter((l) => inauntru.has(l)), { dati, fara, inPlus } = imparte(ales.cifra, oameni.length), PAS = 0.6;
      oameni.slice(0, dati).forEach((l, i) => covrig({ x: l.x - 4, y: l.y + 48 }, i * PAS, () => { sunet.poc(); cifra(l, i + 1); spune(`nr-${i + 1}`); }));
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
        dupa(t, () => { $('#mirat').style.display = ''; $('#vesel').style.display = 'none'; spune('statia-multi'); });
        dupa(t + inPlus * 0.8 + 1.4, dinNou);
      }
    }
    // Cifrele rămân lângă oameni cât alege din nou.
    function dinNou() {
      $('#mirat').style.display = 'none'; $('#vesel').style.display = '';
      $('#covrigii').replaceChildren();
      for (const p of inauntru.values()) { p.el.classList.remove('trist', 'saluta'); gsap.killTweensOf(p.el.querySelector('.ridicat')); }
      gsap.to(lazi.map((q) => q.el), { autoAlpha: 1, duration: 0.25 });
      cere('alege', 'statia-cate');
    }
    function bravo() {
      raspunsBun();
      arataTotal(total);
      [...inauntru.values()].forEach((p, i) => gsap.to(p.el, { y: '-=8', duration: 0.14, delay: i * 0.05, repeat: 3, yoyo: true }));
      dupa(1.6, () => {
        stare = 'pleaca';
        rundaGata(svg, gata);
        spune('statia-gata');
        gsap.to(['#lazile', '#cifre', '#covrigii', '#total'], { autoAlpha: 0, duration: 0.3 });
        dupa(1.2, () => { sunet.camion(); gsap.to(poz, { x: 1250, duration: 2.4, ease: 'power2.in', onUpdate: aseaza, onComplete: gata }); });
      });
    }

    // Pentru probe și „?”: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'coboara') coboara.filter((p) => !p.dus).forEach((p) => da(p));
      else if (stare === 'urca') urca.filter((p) => !p.dus).forEach((p) => suie(p));
      else if (stare === 'alege') raspuns(lazi.find((p) => p.cifra === total));
      else if (stare === 'sterge') LOCURI.forEach(sterge);
    };
    incepe();
  },

  opreste() { indiciu?.opreste(); },
};

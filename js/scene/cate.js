// „Câte roți?”: numeri locurile goale, alegi lada cu cifra; la vehiculele mari pui și pe cealaltă parte.
import { variante } from '../logica.js';
import { VEHICULE, oferta, locuri, celMaiAproape } from '../vehicule.js';
import { desenVehicul, desenTractor, roataSus } from '../desen-sus.js';
import { piese } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { MANA } from '../desen.js';
import * as sunet from '../sunet.js';

const CX = 566, CY = 290;
const LAZI = [270, 566, 862], LADA_Y = 640;
const RANDURI = [128, 372, 616], SCARA = 0.76;
const jucate = new Set(); // cât e deschis jocul, ca să apară pe rând toate

const PODEA = `
  <rect class="podea" x="-2000" y="-1500" width="5200" height="4000"/>
  <path class="marcaj" d="M-2000 250H3200M-2000 494H3200"/>`;
const BANC = `<g id="bancul"><rect class="banc" x="-2000" y="544" width="5200" height="2000"/><rect class="muchie" x="-2000" y="544" width="5200" height="10"/></g>`;

const lada = (n) => `<rect class="atins" x="-110" y="-84" width="220" height="180"/>
  <rect class="lada" x="-96" y="-72" width="192" height="156" rx="14"/>
  <path class="scanduri" d="M-96 -20H96M-96 32H96"/>
  <rect class="eticheta" x="-54" y="-60" width="108" height="132" rx="16"/><text class="cifra" y="8" dy=".35em">${n}</text>`;

let indiciu = null;

export default {
  id: 'cate',
  replici: [
    'cate-alege', 'cate-numara', 'cate-parte', 'cate-unde-3', 'cate-unde-4', 'cate-unde-5',
    'cate-lipsa-una', 'cate-lipsa', 'cate-plus-una', 'cate-plus', 'cate-din-nou', 'cate-toate', 'cate-cealalta',
    'cate-suma-3', 'cate-suma-4', 'cate-suma-5', 'cate-vira', 'cate-vira-doua', 'cate-tractor',
    'nr-1', 'nr-2', 'nr-3', 'nr-4', 'nr-5', 'nr-6', 'nr-7', 'nr-8', 'nr-9', 'nr-10',
  ],

  // Pentru probe: vehiculul următor, din toate zece.
  urmatorul(loc) {
    const v = VEHICULE[VEHICULE.findIndex((w) => w.id === loc?.vehicul) + 1];
    return v && { vehicul: v.id };
  },

  porneste(svg, { voce, gata, loc, salveaza }) {
    svg.innerHTML = `${PODEA}<g id="parcare"></g>${BANC}<g id="lazile"></g><g id="vehicul"></g><g id="degete"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s);
    const dupa = (s, f) => gsap.delayedCall(s, f);
    const spune = (id) => voce.spune(id, false); // reacție, nu cerință
    const poz = { x: CX, y: CY, rot: 0, s: 1 };
    const aseaza = () => $('#vehicul').setAttribute('transform', `translate(${poz.x} ${poz.y}) rotate(${poz.rot}) scale(${poz.s})`);

    let stare = '';     // alege-vehicul → numara → alege-lada → completeaza → pleaca
    let v, toate, active, n, inDouaParti, gresite, lazi, asezate, rezerva;

    gsap.set('#mana', { autoAlpha: 0 });
    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: () => { gsap.killTweensOf('#mana'); gsap.set('#mana', { autoAlpha: 0 }); },
      arata: () => {
        const apasa = { y: '-=26', duration: 0.3, yoyo: true, repeat: 1 };
        const tl = gsap.timeline();
        if (stare === 'completeaza') {
          const r = rezerva.find((p) => !p.pusa), l = active.find((a) => !a.facut);
          tl.set('#mana', { x: r.acasa.x, y: LADA_Y }).to('#mana', { autoAlpha: 1, duration: 0.3 })
            .to('#mana', { x: CX + l.x, y: CY + l.y, duration: 1.3, ease: 'power1.inOut' }, '+=0.2').to('#mana', { autoAlpha: 0, duration: 0.3 }, '+=0.2');
          return;
        }
        const puncte = stare === 'alege-vehicul' ? [[CX, RANDURI[1] + 40]]
          : stare === 'alege-lada' ? LAZI.map((x) => [x, LADA_Y + 40]) // toate trei: nu arată răspunsul
            : active.filter((l) => !l.facut).slice(0, 1).map((l) => [CX + l.x, CY + l.y + 30]);
        for (const [x, y] of puncte) tl.set('#mana', { x, y }).to('#mana', { autoAlpha: 1, duration: 0.2 }).to('#mana', apasa).to('#mana', { autoAlpha: 0, duration: 0.2 }, '+=0.2');
      },
    });
    svg.onpointerdown = () => indiciu.atins();

    function cere(noua, id) {
      stare = noua;
      voce.spune(id);
      indiciu.asteapta();
    }

    // ---- alegerea vehiculului ----
    function selectie(treapta) {
      salveaza({ treapta });
      const trei = oferta(treapta, jucate);
      gsap.set('#bancul', { y: 260 });
      gsap.set('#vehicul', { autoAlpha: 0 });
      $('#parcare').innerHTML = trei.map((w, i) => `<g class="rand"><rect class="atins" x="-300" y="${RANDURI[i] - 120}" width="1733" height="240"/>
        <g transform="translate(${CX} ${RANDURI[i]}) scale(${SCARA})">${desenVehicul(w, locuri(w))}</g></g>`).join('');
      const randuri = [...svg.querySelectorAll('.rand')];
      gsap.from(randuri, { x: -1500, duration: 0.8, stagger: 0.12, ease: 'power2.out' });
      randuri.forEach((el, i) => el.addEventListener('pointerdown', () => {
        if (stare !== 'alege-vehicul') return;
        alege(trei[i], RANDURI[i]);
      }));
      cere('alege-vehicul', 'cate-alege');
    }

    function alege(ales, y) {
      stare = 'asteapta';
      indiciu.opreste();
      sunet.prinde();
      gsap.killTweensOf('.rand');
      $('#parcare').replaceChildren();
      v = ales;
      jucate.add(v.id);
      salveaza({ vehicul: v.id });
      toate = locuri(v);
      inDouaParti = toate.length > 5;
      asezate = [];
      $('#vehicul').innerHTML = `${desenVehicul(v, toate)}<g id="total"><circle class="eticheta" r="50"/><text class="cifra" dy=".35em"></text></g>`;
      gsap.set('#total', { autoAlpha: 0 });
      gsap.set('#vehicul', { autoAlpha: 1 });
      Object.assign(poz, { x: CX, y, rot: 0, s: SCARA });
      aseaza();
      gsap.to(poz, { y: CY, s: 1, duration: 0.6, ease: 'power2.inOut', onUpdate: aseaza });
      gsap.to('#bancul', { y: 0, duration: 0.6, ease: 'power2.inOut' });

      const goale = svg.querySelectorAll('#vehicul .locuri > g');
      toate.forEach((l, i) => { l.el = goale[i]; });
      $('#degete').innerHTML = toate.map((l) => `<rect class="atins" x="${CX + l.x - 64}" y="${CY + l.y - 64}" width="128" height="128"/>`).join('');
      [...$('#degete').children].forEach((el, i) => el.addEventListener('pointerdown', () => atinsLoc(toate[i])));

      active = inDouaParti ? toate.filter((l) => l.parte === 0) : toate;
      n = active.length;
      gresite = 0;
      dupa(0.7, () => {
        lumineaza();
        cere('numara', inDouaParti ? 'cate-parte' : 'cate-numara');
      });
    }

    const lumineaza = () => toate.forEach((l) => {
      l.facut = 0;
      l.el.setAttribute('class', active.includes(l) ? 'activ' : 'palid');
    });

    function atinsLoc(l) {
      if (!active?.includes(l)) return;
      if (stare === 'numara') {
        if (!l.facut) {
          l.facut = active.filter((a) => a.facut).length + 1;
          l.el.setAttribute('class', 'numarat');
          if (l.facut === n) {
            stare = 'asteapta';
            indiciu.opreste();
            dupa(1, intreaba);
          }
        }
        sunet.ia();
        gsap.fromTo(l.el.firstElementChild, { scale: 1.25, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25 });
        spune(`nr-${l.facut}`);
      } else if (stare === 'completeaza' && !l.facut) {
        const libere = rezerva.filter((p) => !p.pusa);
        // Atingi locul: vine cea mai apropiată roată de pe banc.
        punePeLoc(libere.sort((a, b) => Math.abs(a.acasa.x - CX - l.x) - Math.abs(b.acasa.x - CX - l.x))[0], l);
      }
    }

    // A doua parte: câte o roată de pe banc, trasă sau atinsă.
    function scoateRotile() {
      $('#lazile').innerHTML = active.map(() => `<g class="piesa"><rect class="atins" x="-70" y="-64" width="140" height="128"/>${roataSus()}</g>`).join('');
      rezerva = [...$('#lazile').children].map((el, i) => ({ el, acasa: { x: CX + (i - (n - 1) / 2) * 150, y: LADA_Y } }));
      rezerva.forEach((p, i) => {
        gsap.set(p.el, { x: CX, y: LADA_Y });
        gsap.to(p.el, { ...p.acasa, duration: 0.4, delay: i * 0.05, ease: 'back.out(1.4)' });
      });
      piese(svg, rezerva, {
        activ: (p) => stare === 'completeaza' && !p.pusa,
        ridica: sunet.ia,
        laTinta: ({ y }) => y < 500,
        pus: (p, unde) => punePeLoc(p, unde ? celMaiAproape(active, { x: unde.x - CX, y: unde.y - CY }) : active.find((a) => !a.facut)),
      });
    }

    function punePeLoc(p, l) {
      p.pusa = true;
      const de = { x: gsap.getProperty(p.el, 'x'), y: gsap.getProperty(p.el, 'y') };
      gsap.killTweensOf(p.el);
      p.el.style.display = 'none';
      l.facut = active.filter((a) => a.facut).length + 1;
      const total = n + l.facut;
      const ultima = l.facut === n;
      if (ultima) { stare = 'asteapta'; indiciu.opreste(); }
      zboara(de.x, l, 0, de.y).then(() => {
        l.el.setAttribute('class', 'ocupat');
        arataTotal(total);
        spune(`nr-${total}`);
        if (ultima) dupa(1, () => { spune(`cate-suma-${n}`); dupa(2.6, pleaca); });
      });
    }

    // ---- roțile ----
    function roataNoua(x, y = LADA_Y) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      el.innerHTML = `<g>${roataSus()}</g>`;
      $('#vehicul .roti').append(el);
      gsap.set(el, { x: x - CX, y: y - CY });
      return el;
    }
    // O roată iese din lada de la x și se așază la locul l.
    function zboara(x, l, intarziere = 0, y = LADA_Y) {
      const el = roataNoua(x, y);
      if (l.vireaza) el.firstElementChild.classList.add('vireaza');
      asezate.push(el);
      return gsap.to(el, { x: l.x, y: l.y, duration: 0.45, delay: intarziere, ease: 'power2.out', onComplete: sunet.prinde });
    }
    function arataTotal(t) {
      $('#total text').textContent = t;
      gsap.set('#total', { autoAlpha: 1 });
      gsap.fromTo('#total', { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3 });
    }

    // ---- lăzile ----
    function intreaba() {
      const ordine = variante(n);
      $('#lazile').innerHTML = ordine.map((c) => `<g class="piesa" data-cifra="${c}">${lada(c)}</g>`).join('');
      lazi = [...$('#lazile').children].map((el, i) => ({ el, cifra: ordine[i], acasa: { x: LAZI[i], y: LADA_Y } }));
      lazi.forEach((p) => gsap.set(p.el, { x: p.acasa.x, y: LADA_Y + 200 }));
      gsap.to(lazi.map((p) => p.el), { y: LADA_Y, duration: 0.35, stagger: 0.08, ease: 'back.out(1.4)' });
      piese(svg, lazi, {
        activ: () => stare === 'alege-lada',
        ridica: sunet.ia,
        laTinta: ({ y }) => y < 500,
        pus: raspuns,
      });
      cere('alege-lada', `cate-unde-${n}`);
    }

    function raspuns(p) {
      stare = 'asteapta';
      indiciu.opreste();
      gsap.to(p.el, { ...p.acasa, duration: 0.3 });
      const puse = Math.min(p.cifra, n);
      const liberi = active.slice(0, puse);
      liberi.forEach((l, i) => zboara(p.acasa.x, l, 0.3 + i * 0.22));
      const inPlus = Array.from({ length: p.cifra - puse }, (_, i) => {
        const el = roataNoua(p.acasa.x);
        asezate.push(el);
        gsap.to(el, { x: 55 + i * 120 - (p.cifra - puse - 1) * 60, y: 205, duration: 0.45, delay: 0.3 + (puse + i) * 0.22, ease: 'back.out(1.6)' });
        return el;
      });
      const lipsa = n - puse;
      dupa(0.3 + p.cifra * 0.22 + 0.5, () => {
        if (!lipsa && !inPlus.length) { corect(p); return; }
        gresite++;
        if (lipsa) {
          spune(lipsa === 1 ? 'cate-lipsa-una' : 'cate-lipsa');
          active.slice(puse).forEach((l) => {
            l.el.setAttribute('class', 'activ');
            gsap.fromTo(l.el.firstElementChild, { scale: 1.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, repeat: 3 });
          });
        } else {
          spune(inPlus.length === 1 ? 'cate-plus-una' : 'cate-plus');
          gsap.to(inPlus, { y: '-=16', duration: 0.2, yoyo: true, repeat: 7 });
        }
        dupa(2.2, () => {
          const inapoi = asezate;
          asezate = [];
          gsap.to(inapoi, {
            x: p.acasa.x - CX, y: LADA_Y - CY, autoAlpha: 0, duration: 0.45, stagger: 0.05,
            onComplete: () => inapoi.forEach((el) => el.remove()),
          });
          active.forEach((l) => l.el.setAttribute('class', 'numarat'));
          dupa(0.8, () => (gresite >= 2 ? renumara() : cere('alege-lada', `cate-unde-${n}`)));
        });
      });
    }

    // După două încercări numărăm împreună, cu cifra lângă fiecare loc.
    function renumara() {
      spune('cate-din-nou');
      active.forEach((l) => l.el.querySelector('text')?.remove());
      active.forEach((l, i) => dupa(1.8 + i * 0.9, () => {
        l.el.insertAdjacentHTML('beforeend', `<text class="cifra mica" dy=".35em">${i + 1}</text>`);
        gsap.fromTo(l.el.firstElementChild, { scale: 1.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3 });
        spune(`nr-${i + 1}`);
      }));
      dupa(1.8 + n * 0.9 + 0.3, () => cere('alege-lada', `cate-unde-${n}`));
    }

    function corect(p) {
      arataTotal(n);
      active.forEach((l) => l.el.setAttribute('class', 'ocupat'));
      gsap.to(lazi.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
      if (!inDouaParti) {
        spune('cate-toate');
        dupa(2.2, pleaca);
        return;
      }
      gsap.to(p.el, { x: CX, y: LADA_Y, duration: 0.4, overwrite: true });
      spune(`nr-${n}`);
      dupa(1.1, () => {
        active = toate.filter((l) => l.parte === 1);
        active.forEach((l) => { l.facut = 0; l.el.setAttribute('class', 'activ'); });
        scoateRotile();
        cere('completeaza', 'cate-cealalta');
      });
    }

    // ---- plecarea: roțile din față virează, apoi vehiculul iese din atelier ----
    function pleaca() {
      stare = 'pleaca';
      $('#lazile').replaceChildren();
      $('#degete').replaceChildren(); // altfel ar acoperi următoarea alegere
      gsap.to('#total', { autoAlpha: 0, duration: 0.3 });
      gsap.to('#bancul', { y: 260, duration: 0.5 });
      const platforma = !v.osii.some((o) => o.vireaza);
      const tl = gsap.timeline();
      if (platforma) {
        $('#vehicul .tractor').innerHTML = desenTractor(v.lung / 2);
        spune('cate-tractor');
        tl.to(poz, { s: 0.72, x: CX - 68, y: 372, duration: 0.6, ease: 'power2.inOut', onUpdate: aseaza }, 0)
          .fromTo('#vehicul .tractor', { x: 1300 }, { x: 0, duration: 1.7, ease: 'power2.out' }, 0.2)
          .call(sunet.buf);
      } else {
        tl.to(poz, { y: 372, duration: 0.5, ease: 'power2.inOut', onUpdate: aseaza }, 0);
      }
      const viraj = { g: 0 };
      const roti = [...svg.querySelectorAll('#vehicul .vireaza')];
      const vireaza = () => roti.forEach((r) => r.setAttribute('transform', `rotate(${viraj.g})`));
      tl.call(() => spune(v.osii.filter((o) => o.vireaza).length > 1 ? 'cate-vira-doua' : 'cate-vira'), null, '+=0.3')
        .to(viraj, { g: 24, duration: 0.6, ease: 'sine.inOut', onUpdate: vireaza }, '+=0.3')
        .to(viraj, { g: -24, duration: 0.9, ease: 'sine.inOut', onUpdate: vireaza }, '+=0.15')
        .to(viraj, { g: 0, duration: 0.5, ease: 'sine.inOut', onUpdate: vireaza }, '+=0.15')
        .call(sunet.vruum)
        .to(poz, { x: 2300, duration: 2.2, ease: 'power2.in', onUpdate: aseaza })
        .call(() => (v.treapta === 1 ? selectie(2) : gata()));
    }

    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'alege-vehicul') svg.querySelector('.rand').dispatchEvent(new Event('pointerdown'));
      else if (stare === 'numara') active.filter((l) => !l.facut).forEach(atinsLoc);
      else if (stare === 'alege-lada') raspuns(lazi.find((p) => p.cifra === n));
      else if (stare === 'completeaza') active.filter((l) => !l.facut).forEach(atinsLoc);
    };

    const ramas = VEHICULE.find((w) => w.id === loc?.vehicul);
    if (ramas) alege(ramas, CY);
    else selectie(loc?.treapta === 2 ? 2 : 1);
  },

  opreste() { indiciu?.opreste(); },
};

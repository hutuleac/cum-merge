// „Construiește drumul”: bucată cu bucată până la destinație, apoi conduci cu degetul.
import { HARTI, stare as undeDuce, cale, celule, scurteaza, segmente, lungime, punct, aproapeDe } from '../trasee.js';
import { bucata, TRECERE, vehicul, TREN, GARAJ, CASA, GARA, BALTA, COPACI, VACA } from '../desen-drum.js';
import { MANA, DRUM } from '../desen.js';
import { piese, apar, punctSvg } from '../atinge.js';
import { creeazaTragere } from '../tragere.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { jucarie } from '../viu.js';
import * as sunet from '../sunet.js';

const L = 140, X0 = 146, Y0 = 88; // căsuțele și colțul hărții
const TAVI = [270, 566, 862], TAVA_Y = 640;
const FELURI = ['stanga', 'drept', 'dreapta'];
const PAS_VAGON = 86;
const VITEZA = 230;
const DINCOLO = 58; // cât intră vehiculul în baltă
const TAP = 14;
const ZONA = '<rect class="atins" x="-68" y="-68" width="136" height="136"/>';

let indiciu = null;

export default {
  id: 'drum',
  runde: HARTI.length,
  replici: ['drum-cere', 'drum-sina', 'drum-trecere', 'drum-balta', 'drum-blocat', 'drum-condu-masina', 'drum-condu-tren', 'drum-bariera', 'drum-vaca', 'drum-gata'],

  porneste(svg, { voce, gata, runda }) {
    const harta = HARTI[runda], eTren = harta.fel === 'sina';
    const mijloc = (c, l) => ({ x: X0 + (c + 0.5) * L, y: Y0 + (l + 0.5) * L });
    const la = (c, l, desen, alt = '') => { const p = mijloc(c, l); return `<g transform="translate(${p.x} ${p.y})" ${alt}>${desen}</g>`; };
    const peHarta = (d) => { const p = punct(seg, d); return { ...p, x: p.x + X0, y: p.y + Y0 }; };
    // Capătul de drum din căsuța unei clădiri; la garaj începe chiar de la ușă.
    const iesire = (dir, x = 0) => `<g transform="rotate(${dir * 90})">${(eTren ? ['pietris', 'traverse'] : ['asfalt-margine', 'asfalt']).map((c) => `<path class="${c}" d="M${x} 0H70"/>`).join('')}${eTren ? `<path class="sina" d="M${x} -20H70M${x} 20H70"/>` : ''}</g>`;
    const patrate = Array.from({ length: harta.col * harta.lin }, (_, i) => la(i % harta.col, Math.floor(i / harta.col), '<rect class="patrat" x="-64" y="-64" width="128" height="128" rx="18"/>')).join('');
    const sina = harta.sina === null ? '' : `<g transform="translate(${mijloc(harta.sina, 0).x} 0)"><path class="pietris" d="M0 -1500V544"/><path class="traverse" d="M0 -1500V544"/><path class="sina" d="M-20 -1500V544M20 -1500V544"/></g>`;

    svg.innerHTML = `<rect class="iarba" x="-2000" y="-1500" width="5200" height="2200"/>${patrate}${sina}
      ${harta.balta.map(([c, l]) => la(c, l, `<g>${BALTA}</g>${ZONA}`, 'data-viu="rata"')).join('')}${harta.copaci.map(([c, l]) => la(c, l, `<g>${COPACI}</g>${ZONA}`, 'data-viu="copac"')).join('')}${la(harta.final.c, harta.final.l, ZONA, 'data-viu="tinta"')}
      ${la(harta.start.c, harta.start.l, iesire(harta.start.dir, -110))}<g id="capat-final"></g>
      <g id="bucati"></g><g id="loc-liber"><rect class="aici" x="-62" y="-62" width="124" height="124" rx="18"/></g>
      <g id="stropi">${[0, 1, 2, 3, 4, 5].map(() => '<circle class="strop" r="9"/>').join('')}</g>
      <g id="vehicul">${vehicul(harta.fel).map((d, i) => `<g>${i ? '' : '<rect class="atins" x="-70" y="-70" width="140" height="140"/>'}${d}</g>`).join('')}</g>
      <g id="vaca">${VACA}<rect class="atins" x="-72" y="-72" width="144" height="144"/></g>
      <g class="cladiri">${la(harta.final.c, harta.final.l, `<g id="tinta">${eTren ? GARA : CASA}</g>`)}${la(harta.start.c, harta.start.l, `<g transform="translate(-122 0)">${GARAJ}</g>`)}</g>
      <g id="trenul-mare">${TREN.map((d, i) => `<g transform="translate(0 ${-i * PAS_VAGON}) rotate(90)">${d}</g>`).join('')}</g>
      <rect class="banc" x="-2000" y="544" width="5200" height="2000"/><rect class="muchie" x="-2000" y="544" width="5200" height="10"/>
      <g id="tavile">${TAVI.map((x) => `<rect class="tava" x="${x - 104}" y="${TAVA_Y - 80}" width="208" height="172" rx="26"/>`).join('')}</g>
      <g id="piesele">${FELURI.map(() => '<g class="piesa"><rect class="atins" x="-104" y="-80" width="208" height="172"/><g class="desen"></g></g>').join('')}</g>
      <g id="alegeri">
        <g class="piesa" id="inca" transform="translate(420 ${TAVA_Y})"><circle class="buton-alb" r="74"/><path class="sageata-iar" d="M32 -14A36 36 0 1 0 35 6M37 -34V-11H14"/></g>
        <g class="piesa" id="inainte" transform="translate(712 ${TAVA_Y})"><circle class="verde" r="74"/><path class="sageata" d="M-18 -32 L34 0 L-18 32Z"/></g></g>${MANA}`;
    const $ = (s) => svg.querySelector(s);
    const lista = [...$('#piesele').children].map((el, i) => ({ el, fel: FELURI[i], acasa: { x: TAVI[i], y: TAVA_Y } }));
    const vagoane = [...$('#vehicul').children];
    const poz = { d: 0, bariera: 0 };
    let auzit = 0, puse = [], seg = segmente(harta, puse, L), stare = 'asteapta', trecut = harta.sina === null, vine = false, indemn = 0;

    gsap.set(['#mana', '#alegeri', '#vaca', '#stropi circle', '#loc-liber', '#piesele > g'], { autoAlpha: 0 });
    gsap.set('#trenul-mare', { x: harta.sina === null ? 0 : mijloc(harta.sina, 0).x, y: -160, autoAlpha: 0 });

    // Motorul sau aburii se aud după cât a mers vehiculul, nu după cât ține degetul apăsat.
    function suna() {
      const mers = Math.abs(poz.d - auzit);
      if (!eTren) { if (mers > 0.5) sunet.bucla('motor', Math.min(1, mers / 9)); auzit = poz.d; }
      else if (mers > 44) { sunet.pufait(); if (Math.floor(poz.d / L) !== Math.floor(auzit / L)) sunet.cioc(); auzit = poz.d; }
    }

    function aseaza() {
      suna();
      vagoane.forEach((el, i) => {
        const p = peHarta(poz.d - i * PAS_VAGON);
        el.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.unghi})`);
      });
      svg.querySelectorAll('.brat').forEach((el) => el.setAttribute('transform', `rotate(${(1 - poz.bariera) * 90})`));
    }

    const loculLa = (d) => { const { x, y } = peHarta(d); return { x, y }; };
    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: ascundeMana,
      arata: () => {
        if (stare === 'pune') {
          const u = undeDuce(harta, puse), oferite = lista.filter(oferita);
          arataMana(oferite[indemn++ % oferite.length].acasa, mijloc(u.c, u.l));
        } else if (stare === 'condu' && laVaca()) arataMana(loculLa(vaca));
        else if (stare === 'condu') arataMana(loculLa(poz.d), loculLa(Math.min(poz.d + 180, sosire())));
        else arataMana({ x: indemn++ % 2 ? 712 : 420, y: TAVA_Y });
      },
    });
    svg.onpointerdown = () => indiciu.atins();

    const peSina = () => { const u = undeDuce(harta, puse); return u.fel === 'liber' && u.c === harta.sina; };
    const oferita = (p) => !peSina() || p.fel === 'drept';

    // Desenează drumul pus și arată bucățile așa cum s-ar așeza la capătul lui.
    function deseneaza() {
      seg = segmente(harta, puse, L);
      const peDrum = celule(harta, puse);
      $('#bucati').innerHTML = peDrum.map((b, i) => la(b.c, b.l, `<g transform="rotate(${b.dir * 90})">${b.c === harta.sina ? TRECERE : bucata(harta.fel, b.fel)}</g>${i === peDrum.length - 1 && stare === 'pune' ? '<rect class="atins" x="-70" y="-70" width="140" height="140"/><g class="inapoi" transform="translate(46 -46)"><circle r="20"/><path d="M-8 -8L8 8M8 -8L-8 8"/></g>' : ''}`)).join('');
      if (stare === 'pune' && puse.length) $('#bucati').lastElementChild.addEventListener('pointerup', scoate);
      const u = undeDuce(harta, puse);
      lista.forEach((p) => {
        p.el.querySelector('.desen').innerHTML = `<g transform="rotate(${u.dir * 90})">${peSina() ? `<g transform="scale(.95)">${TRECERE}</g>` : bucata(harta.fel, p.fel)}</g>`;
      });
      if (stare === 'pune') gsap.to(lista.map((p) => p.el), { autoAlpha: (i) => (oferita(lista[i]) ? 1 : 0), duration: 0.2 });
      const q = mijloc(u.c, u.l);
      gsap.killTweensOf('#loc-liber');
      gsap.set('#loc-liber', { ...q, autoAlpha: stare === 'pune' ? 1 : 0 });
      gsap.fromTo('#loc-liber rect', { scale: 0.9, transformOrigin: '50% 50%' }, { scale: 1.02, duration: 0.6, repeat: -1, yoyo: true, ease: 'sine.inOut', overwrite: true });
      aseaza();
    }

    function cere() {
      stare = 'pune';
      deseneaza();
      voce.spune(peSina() ? 'drum-trecere' : eTren ? 'drum-sina' : 'drum-cere');
      indiciu.asteapta();
    }

    function scoate() {
      if (stare !== 'pune' || !puse.length) return;
      sunet.ia();
      puse.pop();
      deseneaza();
      indiciu.asteapta();
    }

    function pune(p) {
      gsap.killTweensOf(p.el, 'x,y,scale');
      gsap.set(p.el, { ...p.acasa, scale: 1 });
      puse.push(p.fel);
      sunet.lemn();
      const { fel } = undeDuce(harta, puse);
      if (fel !== 'liber') { stare = 'asteapta'; indiciu.opreste(); }
      deseneaza();
      gsap.from($('#bucati').lastElementChild.firstElementChild, { opacity: 0.2, duration: 0.25 });
      if (fel === 'gata') terminat();
      else if (fel !== 'liber') fundatura(fel);
      else if (peSina()) voce.spune('drum-trecere');
      else if (celule(harta, puse).at(-1).c === harta.sina) voce.spune('drum-cere');
    }

    const dute = (d, altele) => gsap.to(poz, { d, duration: Math.max(0.3, Math.abs(d - poz.d) / 420), ease: 'power1.inOut', onUpdate: aseaza, ...altele });

    // Drumul nu mai are unde continua: mașina merge până acolo, vedem ce se întâmplă, apoi se întoarce.
    function fundatura(fel) {
      ascundeTavile();
      trecut = trecut || celule(harta, puse).some((b) => b.c === harta.sina);
      const capat = lungime(seg) - L / 2;
      dute(fel === 'balta' ? capat + DINCOLO : capat - 44, {
        delay: 0.3,
        onComplete() {
          const p = peHarta(poz.d);
          if (fel === 'balta') {
            sunet.pleosc();
            gsap.delayedCall(0.7, sunet.broasca);
            svg.querySelectorAll('#stropi circle').forEach((el, i) => gsap.fromTo(el, { x: p.x, y: p.y, autoAlpha: 1, scale: 1 }, { x: p.x + Math.cos(i) * 86, y: p.y + Math.sin(i) * 86, scale: 0.3, autoAlpha: 0, duration: 0.8, ease: 'power2.out' }));
          } else { sunet.boing(); sunet.claxon(); }
          voce.spune(`drum-${fel}`, false);
          dute(0, {
            delay: 1.6,
            onComplete() {
              puse = scurteaza(harta, puse.slice(0, -1));
              trecut = harta.sina === null;
              gsap.to('#tavile', { autoAlpha: 1, duration: 0.2 });
              cere2();
            },
          });
        },
      });
    }
    // Ca `cere`, dar lasă replica despre fundătură să se audă.
    function cere2() { stare = 'pune'; deseneaza(); indiciu.asteapta(); }

    const ascundeTavile = () => gsap.to([...lista.map((p) => p.el), '#tavile'], { autoAlpha: 0, duration: 0.25 });

    function terminat() {
      ascundeTavile();
      const u = undeDuce(harta, puse);
      $('#capat-final').innerHTML = la(harta.final.c, harta.final.l, iesire((u.dir + 2) % 4));
      gsap.delayedCall(0.6, conduci);
    }

    // O vacă stă pe la jumătatea drumului. La prima atingere dansează, la a doua pleacă pe iarbă.
    let vaca = null, atinsaVaca = 0;
    const laVaca = () => vaca !== null && poz.d >= vaca - 96;
    function vineVaca() {
      const i = Math.floor(celule(harta, puse).length / 2);
      vaca = seg.slice(0, i + 1).reduce((t, s) => t + s.lung, 0) + seg[i + 1].lung / 2;
      atinsaVaca = 0;
      const p = peHarta(vaca);
      gsap.set('#vaca', { x: p.x, y: p.y, rotation: 0, transformOrigin: '50% 90%' });
      gsap.to('#vaca', { autoAlpha: 1, duration: 0.3 });
    }
    function mutaVaca() {
      if (vaca === null || stare !== 'condu') return;
      sunet.vaca();
      gsap.fromTo('#vaca .cap-vaca', { rotation: -14, transformOrigin: '50% 100%' }, { rotation: 10, duration: 0.16, repeat: 5, yoyo: true });
      gsap.fromTo('#vaca', { rotation: -8 }, { rotation: 8, duration: 0.14, repeat: 5, yoyo: true, onComplete: () => gsap.set('#vaca', { rotation: 0 }) });
      if (++atinsaVaca < 2) return;
      vaca = null;
      // Sare peste marginea hărții, spre banc sau în sus, și lasă drumul liber.
      const y = gsap.getProperty('#vaca', 'y');
      gsap.to('#vaca', { x: '+=60', duration: 1.1, ease: 'none' });
      gsap.to('#vaca', { keyframes: [{ y: y - 90, duration: 0.45, ease: 'power2.out' }, { y: y - 40, duration: 0.65, ease: 'bounce.out' }], delay: 0 });
      gsap.to('#vaca', { autoAlpha: 0, duration: 0.4, delay: 1.1 });
      sunet.boing();
      if (indiciu) { voce.spune(eTren ? 'drum-condu-tren' : 'drum-condu-masina'); indiciu.asteapta(); }
    }
    $('#vaca').addEventListener('pointerdown', mutaVaca);

    function conduci() {
      if (harta.vaca) vineVaca();
      stare = 'condu';
      gsap.set('#alegeri', { autoAlpha: 0 });
      voce.spune(eTren ? 'drum-condu-tren' : 'drum-condu-masina');
      if (eTren) sunet.tren(); else sunet.claxon();
      gsap.fromTo('#vehicul', { opacity: 1 }, { opacity: 0.55, duration: 0.3, repeat: 3, yoyo: true });
      indiciu.asteapta();
    }

    // Vehiculul oprește în fața clădirii, nu peste ea.
    const sosire = () => lungime(seg) - 80;

    // Până unde se poate merge: la barieră, cât timp trenul n-a trecut.
    function limita() {
      if (vaca !== null) return vaca - 92;
      const i = celule(harta, puse).findIndex((b) => b.c === harta.sina);
      return trecut || i < 0 ? sosire() : seg.slice(0, i + 1).reduce((t, s) => t + s.lung, 0) - 44;
    }

    function laLimita() {
      if (stare !== 'condu' || poz.d < limita() - 6) return;
      if (vaca !== null) {
        if (!claxonat) { claxonat = true; if (eTren) sunet.tren(); else sunet.claxon(); voce.spune('drum-vaca'); indiciu.asteapta(); }
      } else if (trecut) ajuns(); else bariera();
    }

    let auzitTren = 0, claxonat = false;
    function bariera() {
      if (vine) return;
      vine = true;
      indiciu.opreste();
      voce.spune('drum-bariera', false);
      sunet.tren();
      // Clopotul și luminile roșii merg cât bariera e jos.
      const becuri = svg.querySelectorAll('.lumina-rosie');
      let bate = 0;
      const clopot = gsap.to({}, { duration: 0.4, repeat: -1, onRepeat() { sunet.clopot(); bate++; becuri.forEach((b, i) => b.classList.toggle('aprinsa', (i + bate) % 2 === 0)); } });
      gsap.timeline()
        .to(poz, { bariera: 1, duration: 0.6, onUpdate: aseaza })
        .set('#trenul-mare', { y: -120, autoAlpha: 1 })
        .call(() => { sunet.tren(); sunet.trece(); }, null, '+=0.4')
        .to('#trenul-mare', { y: 900, duration: 3.2, ease: 'none', onUpdate() { const t = Math.floor(this.progress() * 18); if (t !== auzitTren) { auzitTren = t; sunet.pufait(); } } })
        .call(() => { clopot.kill(); becuri.forEach((b) => b.classList.remove('aprinsa')); })
        .set('#trenul-mare', { autoAlpha: 0 })
        .to(poz, { bariera: 0, duration: 0.6, onUpdate: aseaza })
        .call(() => { trecut = true; vine = false; voce.spune('drum-condu-masina'); indiciu.asteapta(); });
    }

    function ajuns() {
      stare = 'ajuns';
      gsap.killTweensOf(poz, 'd');
      if (eTren) sunet.tren(); else sunet.claxon();
      voce.spune('drum-gata', false);
      gsap.fromTo('#tinta', { scale: 1, transformOrigin: '50% 100%' }, { scale: 1.18, duration: 0.2, repeat: 5, yoyo: true });
      gsap.to('#alegeri', { autoAlpha: 1, duration: 0.3, delay: 1 });
      gsap.delayedCall(1.2, () => { stare = 'alege'; indiciu.asteapta(); });
    }

    function inca() {
      if (stare !== 'alege') return;
      stare = 'asteapta';
      indiciu.opreste();
      gsap.set('#alegeri', { autoAlpha: 0 });
      trecut = harta.sina === null;
      claxonat = false;
      dute(0, { duration: 1.2, onComplete: conduci });
    }

    function inainte() {
      if (stare !== 'alege') return;
      stare = 'asteapta';
      indiciu.opreste();
      gsap.killTweensOf('#loc-liber rect');
      gata();
    }

    // Conduci trăgând vehiculul pe drum; o atingere îl trimite singur mai departe.
    const tragere = creeazaTragere(), cap = $('#vehicul');
    let start = null, miscat = false;
    cap.addEventListener('pointerdown', (ev) => {
      if (stare !== 'condu' || vine || !tragere.incepe(ev.pointerId, 0, 0, { x: 0, y: 0 })) return;
      cap.setPointerCapture(ev.pointerId);
      gsap.killTweensOf(poz, 'd');
      start = { x: ev.clientX, y: ev.clientY };
      miscat = false;
      sunet.vruum();
    });
    cap.addEventListener('pointermove', (ev) => {
      if (!start || stare !== 'condu' || vine || !tragere.muta(ev.pointerId, 0, 0)) return;
      miscat ||= Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > TAP;
      if (!miscat) return;
      const q = punctSvg(svg, ev.clientX, ev.clientY);
      poz.d = Math.min(limita(), aproapeDe(seg, { x: q.x - X0, y: q.y - Y0 }, poz.d));
      aseaza();
      laLimita();
    });
    const lasa = (ev) => {
      if (!tragere.termina(ev.pointerId)) return;
      start = null;
      if (ev.type === 'pointerup' && !miscat) singur();
    };
    for (const tip of ['pointerup', 'pointercancel', 'lostpointercapture']) cap.addEventListener(tip, lasa);
    function singur() {
      if (stare !== 'condu' || vine) return;
      dute(limita(), { duration: Math.max(0.3, (limita() - poz.d) / VITEZA), onComplete: laLimita });
    }

    const SUNA = { rata: sunet.mac, copac: sunet.ciripit, tinta: eTren ? sunet.tren : sunet.claxon };
    svg.querySelectorAll('[data-viu]').forEach((z) => jucarie(z.lastElementChild, z.dataset.viu === 'tinta' ? $('#tinta') : z.firstElementChild, SUNA[z.dataset.viu]));

    piese(svg, lista, {
      activ: (p) => stare === 'pune' && oferita(p),
      ridica: sunet.ia,
      laTinta: ({ y }) => y < DRUM + 30,
      pus: pune,
    });
    $('#inca').addEventListener('pointerup', inca);
    $('#inainte').addEventListener('pointerup', inainte);

    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'pune') pune(lista.find((p) => p.fel === cale(harta, puse)[0]));
      else if (stare === 'condu') { if (laVaca()) mutaVaca(); else singur(); }
      else inainte();
    };

    apar(lista);
    cere();
  },

  opreste() { indiciu?.opreste(); },
};

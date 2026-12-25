// „Osia care se ridică”: camionul gol ține o osie în aer. Câte roți mai ating drumul?
import { variante } from '../logica.js';
import { RIDICABILE, celMaiAproape } from '../vehicule.js';
import { FUNDAL, MANA, DRUM } from '../desen.js';
import { RAZA, PODIUM, SUS, RULOU, GREA, camion, marfa as marfuri, atins, cifra, poarta } from '../desen-ridica.js';
import { pod } from '../ridica-pod.js';
import { CX, LAZI, LADA_Y, NUMERE, lada, altul } from '../atelier.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

let indiciu = null;

export default {
  id: 'ridica',
  runde: RIDICABILE.length,
  replici: ['ridica-cere', 'ridica-incarca', 'ridica-sus', 'ridica-sus-doua', 'ridica-jos', 'ridica-unde', 'ridica-numara', 'ridica-fara-3', 'ridica-fara-4', 'ridica-fara-5', 'ridica-fara-6',
    'ridica-minus-4', 'ridica-minus-5', 'ridica-minus-6', 'ridica-plus-4',
    'ridica-sus-trei', 'ridica-trei-5', 'ridica-trei-6', 'ridica-iar', 'ridica-inapoi-5', 'ridica-inapoi-6', 'ridica-ascunse', 'ridica-sub-poarta', 'ridica-astea', 'ridica-pod', 'ridica-pod-greu', 'ridica-pod-tine', ...NUMERE],

  porneste(svg, { voce, gata, runda }) {
    const r = RIDICABILE[runda], v = r.vehicule ? altul(r.vehicule) : r, { incarca } = v, ascuns = r.fel === 'poarta';
    if (r.fel === 'pod') { ({ indiciu, pas: this.pas } = pod(svg, v, { voce, gata })); return; }
    const MARFA = marfuri(v.marfa);
    svg.innerHTML = `${FUNDAL}${LAZI.map((x) => `<rect class="tava" x="${x - 104}" y="${LADA_Y - 84}" width="208" height="172" rx="26"/>`).join('')}
      <g id="camionul">${camion(v)}</g>${ascuns ? poarta(v.roti.length) : ''}<g id="marfa">${MARFA.map((m) => `<g class="piesa">${atins(m.desen)}</g>`).join('')}</g><g id="greul">${v.grea ? `<g class="piesa">${atins(GREA[v.grea])}</g>` : ''}</g><g id="lazile"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s);
    const dupa = (s, f) => gsap.delayedCall(s, f);
    const spune = (id) => voce.spune(id, false);
    const jos = v.roti.filter((r) => !r.ridicabila), inAer = v.roti.length - jos.length;
    const ridicate = v.roti.filter((r) => r.ridicabila);
    // Câte ating drumul la început și câte la sfârșit.
    const inainte = incarca ? jos : v.roti, peDrum = incarca ? v.roti : v.roti.filter((r, i) => !r.ridicabila || i === v.revine), n = ascuns ? inAer : peDrum.length;
    const raspunsul = ascuns ? 'ridica-astea' : v.grea ? `ridica-inapoi-${v.roti.length}` : inAer === 3 ? `ridica-trei-${v.roti.length}` : incarca ? `ridica-plus-${jos.length}` : `ridica-${inAer === 2 ? 'minus' : 'fara'}-${v.roti.length}`;
    const tavi = LAZI.map((x) => ({ x, y: LADA_Y }));
    const poz = { x: -900, lasat: incarca ? -7 : 14, sus: incarca ? SUS : 0, tine: 1, unghi: 0 }; // lasat: arcurile sub greutate
    const roti = [...$('#rotile').children], grade = roti.map(() => 0); // cât s-a rotit fiecare roată
    let rulat = 0;
    const inaltime = (i) => (v.roti[i].ridicabila ? poz.sus * (i === v.revine ? poz.tine : 1) : 0); // `tine`: osia care revine coboară singură
    let stare = 'vine', lazi = [], tinuta = null;

    $('#mirat').style.display = 'none';
    gsap.set('#mana', { autoAlpha: 0 });

    const marfa = [...$('#marfa').children].map((el, i) => ({ el, x: MARFA[i].x, acasa: { x: CX + MARFA[i].x, y: DRUM - PODIUM - 60 + 14 } }));
    // La încărcat, containerele așteaptă în tăvi, iar locurile lor sunt pe camion.
    if (incarca) marfa.forEach((m, i) => { m.loc = m.acasa; m.acasa = { ...tavi[i] }; });
    const greu = v.grea && { el: $('#greul').firstElementChild, acasa: { x: CX, y: LADA_Y } };
    if (greu) gsap.set(greu.el, { autoAlpha: 0 });
    if (ascuns) gsap.set('#rulou', { y: -RULOU });
    function aseaza() {
      // O roată ridicată nu se mai învârte: rămâne cum era.
      v.roti.forEach((r, i) => { if (!inaltime(i)) grade[i] += poz.unghi - rulat; });
      rulat = poz.unghi;
      $('#camionul').setAttribute('transform', `translate(${poz.x} ${DRUM})`);
      $('#sasiu-lateral').setAttribute('transform', `translate(0 ${poz.lasat})`);
      roti.forEach((el, i) => {
        const r = v.roti[i];
        el.setAttribute('transform', `translate(${r.x} ${-RAZA - inaltime(i)})`);
        el.firstElementChild.setAttribute('transform', `rotate(${grade[i]})`);
      });
      if (greu?.pus) {
        greu.acasa = { x: poz.x + MARFA[1].x, y: DRUM - PODIUM - 60 + poz.lasat };
        if (!gsap.isTweening(greu.el)) gsap.set(greu.el, greu.acasa);
      }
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
        if (stare === 'descarca' || stare === 'greu') {
          const m = stare === 'greu' ? greu : marfa.find((q) => !q.jos), t = m === greu ? { x: CX + MARFA[1].x, y: DRUM - PODIUM - 60 } : incarca ? m.loc : tavi.find((q) => !q.facut);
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

    // Numără cu glas roțile date, cu cifra pe drum, sub fiecare (`y`: pe butuc, la cele din aer); apoi cheamă f.
    function numara(lista, f, y = 24) {
      $('#cifre').replaceChildren();
      lista.forEach((r, i) => dupa(i * 0.8, () => {
        $('#cifre').insertAdjacentHTML('beforeend', cifra(r.x, y, i + 1));
        if (ascuns && stare !== 'vine') sare(v.roti.indexOf(r));
        spune(`nr-${i + 1}`);
      }));
      dupa(lista.length * 0.8 + 0.5, f);
    }

    function descarca(m, unde) {
      const t = celMaiAproape(tavi, unde ?? { x: m.acasa.x, y: LADA_Y });
      t.facut = m.jos = true;
      if (r.vehicule) m.acasa = { x: t.x, y: t.y }; // lăsată abia acum din mână, rămâne în tavă
      const toate = marfa.every((q) => q.jos);
      if (toate) { stare = 'asteapta'; indiciu.opreste(); }
      gsap.to(m.el, { x: t.x, y: t.y, scale: 1, autoAlpha: 1, duration: 0.45, ease: 'power2.in', overwrite: true, onComplete: sunet.buf });
      // Camionul se ușurează și se ridică puțin pe arcuri.
      gsap.to(poz, { lasat: 14 - 7 * marfa.filter((q) => q.jos).length, duration: 0.6, ease: 'back.out(3)', onUpdate: aseaza });
      if (toate) dupa(1, ascuns ? inchide : ridicaOsia);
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
      spune(inAer === 3 ? 'ridica-sus-trei' : inAer === 2 ? 'ridica-sus-doua' : 'ridica-sus');
      gsap.to(poz, { sus: SUS, duration: 1.1, ease: 'power2.inOut', onUpdate: aseaza });
      gsap.to('#marfa', { autoAlpha: 0, duration: 0.4, delay: 1.6 });
      dupa(2.6, greu ? vineGreul : intreaba);
    }

    // Marfa grea: se pune pe camion, iar o osie coboară la loc.
    function vineGreul() {
      apar([greu]);
      sunet.buf();
      cere('greu', 'ridica-iar');
    }
    function urcaGreul() {
      stare = 'asteapta';
      indiciu.opreste();
      gsap.to(greu.el, { x: CX + MARFA[1].x, y: DRUM - PODIUM - 60 + poz.lasat, scale: 1, autoAlpha: 1, duration: 0.45, ease: 'power2.in', overwrite: true, onComplete() { greu.pus = true; sunet.buf(); gsap.to(poz, { lasat: 12, duration: 0.6, ease: 'back.out(3)', onUpdate: aseaza }); } });
      dupa(1.5, () => {
        sunet.aer();
        spune('ridica-jos');
        gsap.to(poz, { tine: 0, duration: 1, ease: 'power2.inOut', onUpdate: aseaza, onComplete: sunet.buf });
        dupa(2, intreaba);
      });
    }

    // Poarta coboară până jos, osiile se ridică pe ascuns, apoi se deschide cât să se vadă doar roțile de pe drum.
    function inchide() {
      $('#cifre').replaceChildren();
      gsap.to('#marfa', { autoAlpha: 0, duration: 0.4 });
      sunet.scartie();
      gsap.to('#rulou', { y: 0, duration: 1.2, ease: 'power1.in', onComplete: sunet.buf });
      dupa(1.5, () => { sunet.aer(); gsap.to(poz, { sus: SUS, duration: 1, ease: 'power2.inOut', onUpdate: aseaza }); });
      dupa(2.8, () => { sunet.scartie(); gsap.to('#rulou', { y: -30, duration: 0.6, ease: 'power2.out' }); });
      dupa(3.6, intreaba);
    }
    // Pe panou, roata numărată sare.
    const sare = (i) => gsap.fromTo(svg.querySelectorAll('.roata-mica')[i], { y: 0 }, { y: -12, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out' });

    function intreaba() {
      const ordine = r.vehicule ? variante(n, Math.random, 1, v.roti.length) : variante(n, Math.random, 2, Math.max(6, n + 2));
      $('#lazile').innerHTML = ordine.map((c) => `<g class="piesa" data-cifra="${c}">${lada(c)}</g>`).join('');
      lazi = [...$('#lazile').children].map((el, i) => ({ el, cifra: ordine[i], acasa: { x: LAZI[i], y: LADA_Y } }));
      apar(lazi);
      piese(svg, lazi, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < DRUM, pus: raspuns });
      cere('alege', ascuns ? 'ridica-ascunse' : 'ridica-unde');
    }

    function raspuns(p) {
      stare = 'asteapta';
      indiciu.opreste();
      gsap.to(p.el, { ...p.acasa, duration: 0.3 });
      if (p.cifra === n) {
        sunet.prinde();
        raspunsBun();
        gsap.to(lazi.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
        if (ascuns) {
          sunet.scartie();
          gsap.to('#rulou', { y: -RULOU, duration: 1, ease: 'power2.inOut' });
          dupa(1.2, () => numara(ridicate, () => { rundaGata(svg, gata); spune(raspunsul); dupa(2.6, iesire); }, -RAZA - SUS));
          return;
        }
        numara(peDrum, () => { rundaGata(svg, gata); if (!incarca) gsap.to(poz, { lasat: '-=16', duration: 0.15, repeat: 3, yoyo: true, ease: 'power2.out', onUpdate: aseaza }); spune(raspunsul); dupa(2.6, iesire); });
        return;
      }
      if (ascuns) {
        // Roțile ridicate se arată o clipă pe sub poartă și fug la loc; apoi le numărăm pe cele rămase.
        spune('ridica-sub-poarta');
        sunet.boing();
        gsap.to(poz, { sus: 6, duration: 0.45, yoyo: true, repeat: 3, ease: 'power1.inOut', onUpdate: aseaza });
        dupa(2.4, () => numara(jos, () => { ridicate.forEach((q) => sare(v.roti.indexOf(q))); cere('alege', 'ridica-ascunse'); }));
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

    if (greu) piese(svg, [greu], { activ: () => stare === 'greu', ridica: sunet.ia, laTinta: ({ y }) => y < DRUM, pus: urcaGreul });

    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'descarca') marfa.filter((m) => !m.jos).forEach((m) => (incarca ? urca : descarca)(m));
      else if (stare === 'greu') urcaGreul();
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

// „Liftul”: cineva merge la un prieten, cu liftul. Etajele sunt numerele; copilul duce liftul sau ghicește unde se oprește.
import { amesteca } from '../logica.js';
import { RUNDE, tinta, raspunsul, drumul, opriri, scris, replicaEtajului } from '../lift.js';
import { BLOC, inaltimea, podeaua, blocul, cabina, USILE, sageataEtaj, placa, buton, butonSageata, BALON } from '../desen-lift.js';
import { om, CATI } from '../desen-statie.js';
import { VACA } from '../desen-drum.js';
import { MANA } from '../desen.js';
import { piese, apar, gest } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { suna } from '../aduna-comun.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';
import { deAles } from '../alegere.js';

const PE_ETAJ = 0.5, PAUZA = 0.32; // cât merge între două etaje și cât stă cât se aude numărul
const BUTOANE = [736, 888, 1040], BUTON_Y = 520, SUS = { x: 888, y: 420 }, JOS = { x: 888, y: 588 }, RAND = 226;
let indiciu = null;

export default {
  id: 'lift',
  runde: RUNDE.length,
  replici: ['lift-du', 'lift-unde', 'lift-doi', 'lift-urca', 'lift-coboara', 'lift-deunde', 'lift-gresit', 'lift-gata', 'lift-zero', 'lift-minus-1', 'lift-minus-2', 'lift-minus-3', 'lift-minus-4', ...Array.from({ length: 20 }, (_, i) => `nr-${i + 1}`)],

  porneste(svg, { voce, gata, runda }) {
    const cer = RUNDE[runda], { etaje } = cer, h = inaltimea(etaje), k = (h - 10) / 180, cerinta = { du: 'lift-du', unde: cer.pasi.length > 1 ? 'lift-doi' : 'lift-unde', cate: cer.pasi[0] > 0 ? 'lift-urca' : 'lift-coboara', deunde: 'lift-deunde' }[cer.fel];
    const [cine, prietenul] = amesteca(Array.from({ length: CATI }, (_, i) => i));
    // Panoul: de unde pleacă, săgețile (câte una de etaj), unde ajunge. Ce se cere e semnul întrebării.
    const sageti = cer.fel === 'cate' || cer.fel === 'du' ? [] : cer.pasi, pasul = (n) => Math.min(38, 222 / n);
    const randuri = sageti.map((n, r) => Array.from({ length: Math.abs(n) }, (_, i) => `<g class="sageata-pas" transform="translate(${888 + (i - (Math.abs(n) - 1) / 2) * pasul(Math.abs(n))} ${RAND + (r - (sageti.length - 1) / 2) * 52})">${sageataEtaj(n > 0)}</g>`).join('')).join('');
    svg.innerHTML = `<g id="bloc-lift">${blocul(etaje)}</g><g id="prieten" pointer-events="none"><g class="sare">${om(prietenul)}<g transform="translate(46 -10)">${BALON}</g></g></g><g id="vaca-lift" pointer-events="none"><g transform="scale(${k * 1.5}) translate(0 -52)">${VACA}</g></g>
      <g id="cabina" pointer-events="none">${cabina(h)}<g id="calator"><g transform="translate(0 ${-130 * k - 4}) scale(${k})"><g class="sare">${om(cine)}</g></g></g><g id="usile">${USILE(h)}</g></g>
      <g pointer-events="none"><rect x="656" y="${RAND - 74}" width="464" height="148" rx="26" fill="#fff" stroke="#23404a" stroke-width="5"/>
        <g id="plecarea" transform="translate(716 ${RAND})">${placa(cer.fel === 'deunde' ? '?' : scris(cer.de))}</g>${randuri}
        ${sageti.length ? '' : `<g transform="translate(888 ${RAND}) scale(2.1)">${sageataEtaj(cer.pasi[0] > 0)}</g>`}${cer.fel === 'cate' ? `<text class="cifra" x="940" y="${RAND}" dy=".35em" style="font-size:54px">?</text>` : ''}
        <g id="sosirea" transform="translate(1060 ${RAND})">${placa(cer.fel === 'unde' ? '?' : scris(tinta(cer)))}</g></g>
      ${cer.fel === 'du' ? '' : `<rect x="650" y="${BUTON_Y - 92}" width="476" height="184" rx="30" fill="#c3ccd0" stroke="#23404a" stroke-width="5"/>`}<g id="butoane-lift"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s), dupa = (s, f) => gsap.delayedCall(s, f), spune = (id) => voce.spune(id, false);
    let stare = 'asteapta', lista = [], coada = 0, merge = false;
    const lift = { n: cer.de };
    const asaza = () => gsap.set('#cabina', { x: BLOC.lift, y: podeaua(etaje, lift.n) });
    const usi = (deschise) => svg.querySelectorAll('.usa-lift').forEach((u, i) => gsap.to(u, { attr: { width: deschise ? 6 : 45, x: i ? (deschise ? 39 : 0) : -45 }, duration: 0.3 }));
    // Etajul la care e liftul se aprinde.
    function aprinde(n) { svg.querySelectorAll('.etajul').forEach((e) => { const f = e.querySelector('.numar-fond'), v = +e.dataset.etaj; f.setAttribute('fill', v === n ? '#ffd84d' : v < 0 ? '#d8c4b0' : '#fff'); }); }
    function punePrieten(n) {
      gsap.killTweensOf(['#prieten', '#prieten .sare']);
      $('#prieten').setAttribute('transform', `translate(${BLOC.camera + 122} ${podeaua(etaje, n) - 130 * k - 4}) scale(${k})`); // locul prin atribut; GSAP doar îl arată și îl face să sară
      gsap.fromTo('#prieten', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 });
      gsap.fromTo('#prieten .sare', { y: -30 }, { y: 0, duration: 0.4, ease: 'bounce.out' });
    }
    gsap.set('#mana', { autoAlpha: 0 });
    gsap.set(['#prieten', '#vaca-lift'], { autoAlpha: 0 });
    asaza();
    if (cer.fel === 'deunde') gsap.set('#cabina', { autoAlpha: 0 }); else aprinde(cer.de);
    if (cer.fel !== 'unde') punePrieten(tinta(cer));

    indiciu = creeazaIndiciu({
      repeta: voce.repeta, ascunde: ascundeMana,
      arata() { arataMana(stare === 'du' ? (tinta(cer) > lift.n ? SUS : JOS) : lista[Math.floor(Math.random() * 3)].acasa); },
    });
    svg.onpointerdown = () => indiciu?.atins(); // între runde, scena e deja oprită
    const cere = (noua, id) => { stare = noua; voce.spune(id); indiciu.asteapta(); };

    const lumineaza = (c) => gsap.fromTo(c, { attr: { fill: '#fff27a' } }, { attr: { fill: c.dataset.culoare }, duration: 0.6, overwrite: true });
    // Etajele se pot atinge oricând: sună, tot mai sus cu fiecare etaj.
    svg.querySelectorAll('.etajul').forEach((e) => e.addEventListener('pointerdown', () => { sunet.ton(262 * 2 ** (+e.dataset.etaj / 12)); lumineaza(e.querySelector('.camera')); }));

    // Un etaj în sus sau în jos.
    function unEtaj(la, f) {
      gsap.to(lift, { n: la, duration: PE_ETAJ, ease: 'sine.inOut', onUpdate() { asaza(); sunet.bucla('lift', 0.4); }, onComplete() { aprinde(la); f(); } });
    }

    // ---- alegerea, apoi drumul adevărat ----
    function alege(p) {
      stare = 'merge'; indiciu.opreste();
      gsap.to(p.el, { ...p.acasa, duration: 0.25 });
      p.el.querySelector('.buton-fata').setAttribute('fill', '#ffd84d');
      const d = drumul(cer, p.cifra), prin = opriri(d), bine = p.cifra === raspunsul(cer), sag = [...svg.querySelectorAll('.sageata-pas')];
      if (cer.fel === 'unde') { punePrieten(d.prieten); $('#sosirea text').textContent = scris(p.cifra); }
      if (cer.fel === 'deunde') { lift.n = d.de; asaza(); aprinde(d.de); $('#plecarea text').textContent = scris(d.de); gsap.fromTo('#cabina', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }); }
      const pas = (i) => {
        if (i === prin.length) { dupa(0.25, () => soseste(bine)); return; }
        unEtaj(prin[i], () => {
          if (sag[i]) sag[i].setAttribute('opacity', 0.25);
          suna(i + 1);
          spune(cer.fel === 'cate' ? `nr-${i + 1}` : replicaEtajului(prin[i])); // la „câte” numărăm etajele mersului
          if (cer.fel === 'cate') pune(prin[i], i + 1);
          dupa(PAUZA, () => pas(i + 1));
        });
      };
      dupa(0.7, () => pas(0));
    }
    // Lângă fiecare etaj trecut rămâne al câtelea e.
    const pune = (etaj, i) => $('#bloc-lift').insertAdjacentHTML('beforeend', `<g class="al-catelea" transform="translate(${BLOC.camera + 26} ${podeaua(etaje, etaj) - h / 2}) scale(${Math.min(0.8, h / 74)})"><circle class="disc" r="27"/><text class="cifra mica" dy=".35em">${i}</text></g>`);

    function soseste(bine) {
      usi(true); sunet.clopot();
      if (bine) { bravo(); return; }
      // Alt etaj, altă surpriză: în cameră e o vacă.
      gsap.set('#vaca-lift', { x: BLOC.camera + 54, y: podeaua(etaje, lift.n) - 4 });
      dupa(0.35, () => { sunet.vaca(); gsap.to('#vaca-lift', { autoAlpha: 1, duration: 0.15 }); gsap.fromTo('#calator', { y: 0 }, { y: -h * 0.1, duration: 0.12, repeat: 3, yoyo: true }); gsap.fromTo('#prieten .sare', { y: 0 }, { y: -26, duration: 0.2, repeat: 7, yoyo: true }); });
      dupa(1.5, () => spune('lift-gresit'));
      dupa(3.1, () => { gsap.to('#vaca-lift', { autoAlpha: 0, duration: 0.2 }); usi(false); });
      dupa(3.5, () => {
        const inapoi = () => { aprinde(cer.fel === 'deunde' ? null : cer.de); dinNou(); };
        if (cer.fel === 'deunde') { gsap.to('#cabina', { autoAlpha: 0, duration: 0.3, onComplete: inapoi }); return; }
        aprinde(null);
        gsap.to(lift, { n: cer.de, duration: 0.8, ease: 'power2.inOut', onUpdate: asaza, onComplete: inapoi });
      });
    }
    function dinNou() {
      svg.querySelectorAll('.sageata-pas').forEach((s) => s.setAttribute('opacity', 1));
      svg.querySelectorAll('.al-catelea').forEach((s) => s.remove());
      lista.forEach((p) => p.el.querySelector('.buton-fata').setAttribute('fill', '#f4f7f8'));
      if (cer.fel === 'unde') { $('#sosirea text').textContent = '?'; gsap.to('#prieten', { autoAlpha: 0, duration: 0.2 }); }
      if (cer.fel === 'deunde') $('#plecarea text').textContent = '?';
      cere('alege', cerinta);
    }
    // Se îmbrățișează, iar tot blocul se bucură: camerele se aprind pe rând, de jos în sus.
    function bravo() {
      stare = 'gata'; indiciu.opreste();
      raspunsBun();
      gsap.to('#calator', { x: 126, duration: 0.6, delay: 0.2, ease: 'power1.inOut' });
      gsap.fromTo('#prieten .sare', { y: 0 }, { y: -20, duration: 0.18, delay: 0.2, repeat: 9, yoyo: true });
      gsap.fromTo('#calator .sare', { y: 0 }, { y: -20, duration: 0.18, delay: 0.85, repeat: 7, yoyo: true });
      svg.querySelectorAll('.camera').forEach((c, i) => { for (const r of [0, 0.75]) dupa(0.3 + r + i * 0.06, () => lumineaza(c)); });
      dupa(1.2, () => deAles(svg, { tinta: { x: BLOC.lift, y: podeaua(etaje, lift.n) - h / 2 } }, () => { spune('lift-gata'); rundaGata(svg, gata); dupa(1.8, gata); }));
    }

    // ---- „du”: copilul apasă, liftul merge câte un etaj ----
    function apasa(sens, el) {
      if (stare !== 'du') return;
      sunet.cioc();
      if (el) gsap.fromTo(el, { scale: 0.88, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25 });
      coada = Math.max(-2, Math.min(2, coada + sens)); // apăsările repezi nu se pierd, dar nici nu se adună la nesfârșit
      urmatorul();
    }
    function urmatorul() {
      if (merge || !coada || stare !== 'du') return;
      const sens = Math.sign(coada), la = Math.round(lift.n) + sens;
      coada -= sens;
      if (la < etaje[0] || la > etaje[1]) { coada = 0; sunet.boing(); gsap.fromTo('#calator', { y: 0 }, { y: -6, duration: 0.1, repeat: 1, yoyo: true }); return; }
      merge = true;
      unEtaj(la, () => {
        merge = false;
        sunet.ton(262 * 2 ** (la / 12)); spune(replicaEtajului(la));
        $('#plecarea text').textContent = scris(la);
        if (la === tinta(cer)) { stare = 'gata'; indiciu.opreste(); dupa(0.45, () => soseste(true)); return; }
        indiciu.asteapta();
        urmatorul();
      });
    }

    if (cer.fel === 'du') {
      for (const [loc, sus] of [[SUS, true], [JOS, false]]) {
        $('#butoane-lift').insertAdjacentHTML('beforeend', `<g transform="translate(${loc.x} ${loc.y})"><g class="piesa" role="button" aria-label="${sus ? 'Sus' : 'Jos'}">${butonSageata(sus)}</g></g>`);
        const el = $('#butoane-lift').lastElementChild.firstElementChild;
        gest(svg, el, { activ: () => stare === 'du', atinge: () => apasa(sus ? 1 : -1, el), lasa: () => apasa(sus ? 1 : -1, el) });
      }
      dupa(0.6, () => cere('du', cerinta));
    } else {
      const sens = cer.fel === 'cate' ? Math.sign(cer.pasi[0]) : 0;
      lista = amesteca(cer.variante).map((cifra, i) => {
        $('#butoane-lift').insertAdjacentHTML('beforeend', `<g class="piesa" data-cifra="${cifra}">${buton(scris(cifra), sens)}</g>`);
        return { el: $('#butoane-lift').lastElementChild, cifra, acasa: { x: BUTOANE[i], y: BUTON_Y } };
      });
      apar(lista);
      piese(svg, lista, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ x }) => x < BLOC.dreapta + 30, pus: alege });
      dupa(0.6, () => cere('alege', cerinta));
    }

    // Pentru probe și „?”: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'du') { if (!merge) apasa(Math.sign(tinta(cer) - lift.n)); } else if (stare === 'alege') alege(lista.find((p) => p.cifra === raspunsul(cer)));
    };
    this.stare = () => ({ stare, etaj: lift.n, bun: raspunsul(cer), tinta: tinta(cer) });
  },
  opreste() { indiciu?.opreste(); indiciu = null; },
};

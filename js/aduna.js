// Scene de adunare: vehiculul are deja câteva roți, iar tu le pui pe celelalte și alegi totalul.
// remorca: din unu în unu; perechi: roți duble, din doi în doi, apoi amestecate cu cele simple.
// La `invers` se știe totalul, iar tu alegi lada cu câte roți lipsesc.
import { REMORCI, DUBLE, puse, deCompletat, total, celMaiAproape } from './vehicule.js';
import { desenVehicul, roataSus, perecheSus } from './desen-sus.js';
import { CX, CY, LADA_Y, RANDURI, PODEA, BANC, NUMERE, REPLICI_PLECARE, REPLICI_TOTAL, LAZI, lada, alegeTotalul, parcheaza, aduLaMijloc, pleaca } from './atelier.js';
import { piese, apar } from './atinge.js';
import { creeazaIndiciu } from './indiciu.js';
import { MANA } from './desen.js';
import { variante } from './logica.js';
import * as sunet from './sunet.js';

const roataPusa = (l) => `<g transform="translate(${l.x} ${l.y})"><g class="${l.vireaza ? 'vireaza' : ''}">${roataSus()}</g></g>`;

function scenaDeAdunat(id, runde, replici) {
  let indiciu = null;
  return {
    id,
    runde: runde.length,
    replici: [`${id}-alege`, `${id}-cere`, ...[6, 8, 10, 12].map((t) => `${id}-suma-${t}`), ...replici, ...REPLICI_PLECARE, ...REPLICI_TOTAL, ...NUMERE],

    porneste(svg, { voce, gata, runda }) {
      svg.innerHTML = `${PODEA}<g id="parcare"></g>${BANC}<g id="vehicul"></g><g id="degete"></g><g id="lazile"></g>${MANA}`;
      const $ = (s) => svg.querySelector(s);
      const dupa = (s, f) => gsap.delayedCall(s, f);
      const spune = (r) => voce.spune(r, false);
      const poz = { x: CX, y: CY, rot: 0, s: 1 };
      const aseaza = () => $('#vehicul').setAttribute('transform', `translate(${poz.x} ${poz.y}) rotate(${poz.rot}) scale(${poz.s})`);
      const { vehicule, invers } = runde[runda];
      let stare = '', v, goale = [], rezerva = [], lazi = [], raspundeTotalul;

      gsap.set('#mana', { autoAlpha: 0 });
      indiciu = creeazaIndiciu({
        repeta: voce.repeta,
        ascunde: () => { gsap.killTweensOf('#mana'); gsap.set('#mana', { autoAlpha: 0 }); },
        arata: () => {
          const tl = gsap.timeline();
          if (stare === 'alege') {
            tl.set('#mana', { x: CX, y: RANDURI[1] + 40 }).to('#mana', { autoAlpha: 1, duration: 0.2 }).to('#mana', { y: '-=26', duration: 0.3, yoyo: true, repeat: 1 });
          } else if (stare === 'total' || stare === 'lipsa') {
            for (const x of LAZI) tl.set('#mana', { x, y: LADA_Y + 40 }).to('#mana', { autoAlpha: 1, duration: 0.2 }).to('#mana', { y: '-=26', duration: 0.3, yoyo: true, repeat: 1 }).to('#mana', { autoAlpha: 0, duration: 0.2 }, '+=0.2');
          } else {
            const p = rezerva.find((q) => !q.pusa), l = goale.find((g) => !g.facut && g.cate === p.cate);
            tl.set('#mana', p.acasa).to('#mana', { autoAlpha: 1, duration: 0.3 }).to('#mana', { x: CX + l.x, y: CY + l.y, duration: 1.3, ease: 'power1.inOut' }, '+=0.2');
          }
          tl.to('#mana', { autoAlpha: 0, duration: 0.3 }, '+=0.2');
        },
      });
      svg.onpointerdown = () => indiciu.atins();

      function cere(noua, replica) {
        stare = noua;
        voce.spune(replica);
        indiciu.asteapta();
      }

      function desen(w) {
        return desenVehicul(w, deCompletat(w)).replace('<g class="roti">', `<g class="roti">${puse(w).map(roataPusa).join('')}`);
      }

      function alege(ales, y) {
        stare = 'asteapta';
        indiciu.opreste();
        v = ales;
        $('#vehicul').innerHTML = `${desen(v)}<g id="total"><circle class="eticheta" r="50"/><text class="cifra" dy=".35em"></text></g>`;
        gsap.set('#total', { x: v.remorca ? 205 : 0, autoAlpha: 0 }); // pe camion, nu peste cuplaj
        aduLaMijloc(svg, v, poz, aseaza, y);

        const locuri = $('#vehicul .locuri').children;
        goale = deCompletat(v).map((l, i) => ({ ...l, el: locuri[i] }));
        $('#degete').innerHTML = goale.map((l) => `<rect class="atins" x="${CX + l.x - 64}" y="${CY + l.y - 64}" width="128" height="128"/>`).join('');
        [...$('#degete').children].forEach((el, i) => el.addEventListener('pointerdown', () => atinsLoc(goale[i])));

        // Întâi se numără roțile pe care le are deja.
        const gataPuse = [...$('#vehicul .roti').children];
        gataPuse.forEach((el, i) => dupa(0.8 + i * 0.75, () => {
          gsap.fromTo(el.firstElementChild.firstElementChild, { fill: '#ffd84d' }, { fill: '#2f3437', duration: 0.7 });
          arataSuma(i + 1);
        }));
        dupa(0.9 + gataPuse.length * 0.75, () => {
          goale.forEach((l) => l.el.setAttribute('class', 'activ'));
          if (invers) { cateLipsesc(); return; }
          scoateRotile();
          cere('pune', gataPuse.length === 6 ? 'remorca-cere-6' : `${id}-cere`);
        });
      }

      function arataSuma(n) {
        $('#total text').textContent = n;
        gsap.set('#total', { autoAlpha: 1 });
        gsap.fromTo('#total', { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3 });
        spune(`nr-${n}`);
      }

      function scoateRotile() {
        const n = goale.length;
        $('#lazile').innerHTML = goale.map((l) => `<g class="piesa"><rect class="atins" x="-70" y="-70" width="140" height="140"/>${l.cate === 2 ? perecheSus() : roataSus()}</g>`).join('');
        rezerva = [...$('#lazile').children].map((el, i) => ({ el, cate: goale[i].cate, acasa: { x: CX + (i - (n - 1) / 2) * Math.min(155, 1060 / n), y: LADA_Y } }));
        apar(rezerva);
        piese(svg, rezerva, {
          activ: (p) => stare === 'pune' && !p.pusa,
          ridica: sunet.ia,
          laTinta: ({ y }) => y < 500,
          // O roată dublă intră doar la o osie dublă; merge la cea mai apropiată potrivită.
          pus: (p, unde) => { const bune = goale.filter((l) => l.cate === p.cate); punePeLoc(p, unde ? celMaiAproape(bune, { x: unde.x - CX, y: unde.y - CY }) : bune.find((l) => !l.facut)); },
        });
      }

      function atinsLoc(l) {
        if (stare !== 'pune' || l.facut) return;
        const departe = (p) => Math.abs(p.acasa.x - CX - l.x);
        punePeLoc(rezerva.filter((p) => !p.pusa && p.cate === l.cate).sort((a, b) => departe(a) - departe(b))[0], l);
      }

      function punePeLoc(p, l) {
        p.pusa = l.facut = true;
        const ultima = goale.every((g) => g.facut);
        if (ultima) { stare = 'asteapta'; indiciu.opreste(); }
        gsap.killTweensOf(p.el);
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        el.innerHTML = l.cate === 2 ? perecheSus() : roataSus();
        $('#vehicul .roti').append(el);
        gsap.set(el, { x: gsap.getProperty(p.el, 'x') - CX, y: gsap.getProperty(p.el, 'y') - CY });
        p.el.style.display = 'none';
        gsap.to(el, {
          x: l.x, y: l.y, duration: 0.45, ease: 'power2.out',
          onComplete() {
            sunet.pistol();
            l.el.setAttribute('class', 'ocupat');
            if (ultima) dupa(0.6, intreabaTotalul);
          },
        });
      }

      // ---- invers: se știe totalul ----
      function cateLipsesc() {
        const n = goale.length, t = puse(v).length + n, ordine = variante(n, Math.random, 2, Math.max(6, n + 2));
        $('#total text').textContent = t;
        gsap.fromTo('#total', { scale: 1.6, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5 });
        $('#lazile').innerHTML = ordine.map((c) => `<g class="piesa" data-cifra="${c}">${lada(c)}</g>`).join('');
        lazi = [...$('#lazile').children].map((el, i) => ({ el, cifra: ordine[i], acasa: { x: LAZI[i], y: LADA_Y } }));
        apar(lazi);
        piese(svg, lazi, { activ: () => stare === 'lipsa', ridica: sunet.ia, laTinta: ({ y }) => y < 500, pus: incearca });
        cere('lipsa', `remorca-vrem-${t}`);
      }

      // Roțile din ladă se așază singure: se vede dacă rămân locuri goale sau roți în plus.
      function incearca(p) {
        stare = 'asteapta';
        indiciu.opreste();
        gsap.to(p.el, { ...p.acasa, duration: 0.3 });
        const n = goale.length, roti = Array.from({ length: p.cifra }, (_, i) => {
          const el = document.createElementNS('http://www.w3.org/2000/svg', 'g'), l = goale[i] ?? { x: -40 + (i - n) * 120, y: 205 };
          el.innerHTML = roataSus();
          $('#vehicul .roti').append(el);
          gsap.set(el, { x: p.acasa.x - CX, y: LADA_Y - CY });
          gsap.to(el, { x: l.x, y: l.y, duration: 0.45, delay: 0.3 + i * 0.2, ease: 'power2.out', onComplete: i < n ? sunet.pistol : sunet.boing });
          return el;
        });
        dupa(0.3 + p.cifra * 0.2 + 0.6, () => {
          const lipsa = n - p.cifra;
          if (!lipsa) {
            goale.forEach((l) => l.el.setAttribute('class', 'ocupat'));
            gsap.to(lazi.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
            gsap.fromTo('#total', { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3 });
            sunet.bravo();
            spune(`${id}-suma-${total(v)}`);
            dupa(2.8, iesire);
            return;
          }
          spune(lipsa > 0 ? (lipsa === 1 ? 'cate-lipsa-una' : 'cate-lipsa') : lipsa === -1 ? 'cate-plus-una' : 'cate-plus');
          if (lipsa < 0) gsap.to(roti.slice(n), { y: '-=26', duration: 0.2, yoyo: true, repeat: 7 });
          else goale.slice(p.cifra).forEach((l) => gsap.fromTo(l.el.firstElementChild, { scale: 1.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, repeat: 3 }));
          dupa(2.2, () => {
            gsap.to(roti, { x: p.acasa.x - CX, y: LADA_Y - CY, autoAlpha: 0, duration: 0.45, stagger: 0.05, onComplete: () => roti.forEach((el) => el.remove()) });
            dupa(0.9, () => cere('lipsa', `remorca-vrem-${total(v)}`));
          });
        });
      }

      function intreabaTotalul() {
        stare = 'total';
        raspundeTotalul = alegeTotalul(svg, [...puse(v).map((l) => ({ ...l, cate: 1 })), ...goale], {
          voce, indiciu, corect: (t) => { sunet.bravo(); stare = 'asteapta'; dupa(0.5, () => { spune(`${id}-suma-${t}`); dupa(2.6, iesire); }); },
        });
      }

      function iesire() {
        stare = 'pleaca';
        pleaca(svg, v, poz, aseaza, spune, gata);
      }

      // Pentru probe: face singur pasul la care e jocul.
      this.pas = () => {
        if (stare === 'alege') alege(vehicule[0], RANDURI[0]);
        else if (stare === 'total') raspundeTotalul();
        else if (stare === 'lipsa') incearca(lazi.find((p) => p.cifra === goale.length));
        else if (stare === 'pune') goale.filter((l) => !l.facut).forEach(atinsLoc);
      };

      parcheaza(svg, vehicule, desen, (w, y) => { if (stare === 'alege') alege(w, y); });
      cere('alege', `${id}-alege`);
    },

    opreste() { indiciu?.opreste(); },
  };
}

export const remorca = scenaDeAdunat('remorca', REMORCI, ['remorca-cere-6', 'remorca-vrem-6', 'remorca-vrem-8', 'remorca-vrem-10', 'remorca-vrem-12', 'cate-lipsa-una', 'cate-lipsa', 'cate-plus-una', 'cate-plus']);
export const perechi = scenaDeAdunat('perechi', DUBLE, []);

// Etapa 14 a blocului: locatarii se mută și se vizitează. Fiecare arată cu un desen unde vrea; copilul apasă butonul etajului sau trage liftul.
import { T } from './santier.js';
import { manaLift } from './bloc-lift.js';
import { cifre } from './bloc-banc.js';
import { locuit } from './bloc-scari.js';
import { vecin, laJoaca } from './bloc-curte.js';
import { CHEMARI, ETAJE, butoane, nivel } from '../bloc.js';
import { amesteca } from '../logica.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import { URS } from '../cerinte-bloc.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), JOS = nivel(0), LINIE = 'stroke="#23404a" stroke-width="3.5" stroke-linejoin="round"';
const BUTON = { x: 112, y: [480, 330, 180], r: 62 };
const etaj = (y, h, plin) => `<rect x="-34" y="${y}" width="68" height="${h}" fill="${plin ? '#ffc42e' : '#e3e8e8'}" ${LINIE}/>${plin ? '' : [-20, 6].map((x) => `<rect x="${x}" y="${y + h * 0.25}" width="14" height="${h * 0.5}" fill="#8fb4c6"/>`).join('')}`;
const cap = (y) => `<g transform="translate(0 ${y}) scale(.42)">${URS}</g>`;
// Blocul mic, cu etajul cerut luminat: copilul îl numără de jos.
const blocul = (n) => { const h = 21, y = (i) => 52 - i * h; return `<path fill="#a9b0b0" ${LINIE} d="M-39 ${y(ETAJE) - 7}H39V${y(ETAJE)}H-39Z"/>${Array.from({ length: ETAJE + 1 }, (_, i) => etaj(y(i), h, i === n)).join('')}${cap(y(n) + h / 2)}`; };
// Câte etaje mai sunt până acolo: `d` în sus sau, cu minus, în jos. Ursul stă unde e acum.
const pasii = (d) => {
  const n = Math.abs(d), h = 24, sus = d > 0, y0 = ((n + 1) * h) / 2 - h, y = (i) => (sus ? y0 - i * h : -y0 - h + i * h), a = sus ? y0 : -y0, b = sus ? y(n) + 6 : y(n) + h - 6, v = sus ? 13 : -13;
  return `<g transform="translate(-16 0)">${Array.from({ length: n + 1 }, (_, i) => etaj(y(i), h, i > 0)).join('')}${cap(y(0) + h / 2)}</g><path fill="none" stroke="#23404a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M42 ${a}V${b}M30 ${b + v}L42 ${b}L54 ${b + v}"/>`;
};

export function locatarii(A) {
  const { L, svg, scena, facut } = A, F = facut.lift, nr = cifre(A), cereri = amesteca(CHEMARI)[0], ursi = [0, 1, 2, 3].map(vecin), opriri = [];
  locuit(A);
  L.lumineaza(2);
  A.priveste([2.8, 7.6, 29], [2.8, 5.5, 0]);
  F.pune(nivel(ETAJE));
  ursi.slice(0, 2).forEach((u, i) => { u.scale.setScalar(0.72); u.position.set(-0.4 - i * 1.2, 0.02, 4.4); scena.add(u); });
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', '<g pointer-events="none"></g><g pointer-events="none" visibility="hidden"><path fill="#fff" stroke="#23404a" stroke-width="4" stroke-linejoin="round" d="M-50 -88H56Q70 -88 70 -74V74Q70 88 56 88H-50Q-64 88 -64 74V14L-88 0L-64 -14V-74Q-64 -88 -50 -88Z"/><g></g></g>');
  const balon = svg.querySelector('#mana').previousElementSibling, panou = balon.previousElementSibling;
  let k = -1, apasat = false, seJoaca = null;
  const locul = () => cereri[k], urs = () => ursi[locul().cine];

  // ---- butoanele ---- Trei etaje, așezate ca în lift: cel mai mic jos.
  function arataButoanele() {
    opriri.splice(0, 3, ...butoane(locul()));
    panou.innerHTML = opriri.map((n, i) => `<g transform="translate(${BUTON.x} ${BUTON.y[i]})"><g class="etajul"><circle r="${BUTON.r}" fill="#fff" stroke="#23404a" stroke-width="5"/><circle r="${BUTON.r - 11}" fill="#ffe9a8" stroke="#ffc42e" stroke-width="5"/><text y="23" text-anchor="middle" font-size="66" font-weight="800" font-family="-apple-system, system-ui, sans-serif" fill="#23404a">${n}</text></g></g>`).join('');
    gsap.from(panou.querySelectorAll('.etajul'), { scale: 0, svgOrigin: '0 0', duration: 0.4, stagger: 0.08, ease: 'back.out(1.8)' });
  }
  const butonul = (e) => { const p = punctSvg(svg, e.clientX, e.clientY); return BUTON.y.findIndex((y) => Math.hypot(p.x - BUTON.x, p.y - y) < BUTON.r + 8); };
  function apasa(i) {
    sunet.clic();
    gsap.fromTo(panou.children[i].firstElementChild, { scale: 1 }, { scale: 0.86, svgOrigin: '0 0', duration: 0.1, repeat: 1, yoyo: true });
    mana.du(opriri[i]);
  }

  // ---- liftul ----
  const mana = manaLift(A, F, nr, opriri, (n) => {
    const { la, de, fel } = locul(), o = urs();
    sunet.sonerie();
    if (n === la) { ajuns(n, o); return; }
    // Nu e aici: se uită în jur și râde. Când se numără de unde a plecat, liftul se întoarce acolo.
    gsap.to(o.rotation, { y: 0.6, duration: 0.18, repeat: 5, yoyo: true, onComplete() { o.rotation.y = 0; } });
    gsap.delayedCall(0.5, sunet.hihi);
    const iar = () => A.cere('etajul', fel === 'bloc' ? 'bloc-altetajul' : 'bloc-numara', false);
    gsap.delayedCall(1.3, () => (fel === 'pasi' && n !== de ? mana.du(de, iar) : iar()));
  });
  function ajuns(n, o) {
    balon.setAttribute('visibility', 'hidden');
    panou.innerHTML = '';
    A.bine(V(2.5, nivel(n) + 0.8, 2.6));
    if (!n) { gsap.delayedCall(0.7, afara); return; }
    gsap.to(o.rotation, { y: -Math.PI / 2, duration: 0.25, delay: 0.3 });
    gsap.to(o.position, { x: -1.1, duration: 0.6, delay: 0.55, onComplete() { o.visible = false; } });
    gsap.delayedCall(1.2, () => lumina(n));
    gsap.delayedCall(2, urmatorul);
  }
  const lumina = (n) => { const u = { k: 0 }; sunet.lumina(); gsap.to(u, { k: 0.8, duration: 0.4, onUpdate: () => facut.panouri[n].aprinde(u.k) }); };
  function intreaba() {
    const { de, la, fel } = locul();
    balon.lastElementChild.innerHTML = fel === 'bloc' ? blocul(la) : pasii(la - de);
    balon.setAttribute('visibility', 'visible');
    gsap.from(balon.lastElementChild, { scale: 0, svgOrigin: '0 0', duration: 0.4, ease: 'back.out(1.6)' });
    arataButoanele();
    A.cere('etajul', fel === 'bloc' ? 'bloc-etajul' : 'bloc-vizita');
  }
  function urmatorul() {
    k++;
    const o = urs(), { de } = locul();
    mana.du(de, () => {
      if (o.parent === F.cabina) {
        // Iese din casă și intră în lift.
        sunet.sonerie();
        o.visible = true;
        o.rotation.y = Math.PI / 2;
        gsap.to(o.position, { x: 0, duration: 0.6 });
        gsap.to(o.rotation, { y: 0, duration: 0.25, delay: 0.6 });
        gsap.delayedCall(0.95, intreaba);
        return;
      }
      gsap.delayedCall(o.mergi([[2.36, 0.1, 4.6], [2.36, JOS, 2.4]], 2.4), () => {
        F.cabina.add(o);
        o.position.set(0, 0.07, 0.3);
        o.rotation.y = Math.PI;
        gsap.to(o.rotation, { y: 0, duration: 0.3 });
        intreaba();
      });
    });
  }
  // Ultimul coboară în curte, iar ceilalți vin după el.
  function afara() {
    A.sta();
    const o = urs();
    scena.attach(o);
    ursi.forEach((u) => { if (u !== o) u.removeFromParent(); });
    seJoaca = laJoaca(A, facut.curte.joaca, ursi);
    L.cerul.vreme('amurg', 5);
    A.priveste([6.3, 7, 23], [6.2, 3.3, 0], 3);
    [0, 1, 2, 3, 4, 5].forEach((n) => gsap.delayedCall(2 + n * 0.3, () => lumina(n)));
    gsap.delayedCall(4.8, () => A.bine(V(8.2, 2.6, 3.6)));
    gsap.delayedCall(6, () => A.bravo('bloc-prieteni', 5));
  }
  gsap.delayedCall(0.8, urmatorul);
  return {
    cadru(s) {
      mana.cadru(s);
      nr.cadru();
      seJoaca?.(s);
      const p = L.peEcran(V(4.4, F.y + 0.6, 2.1));
      balon.setAttribute('transform', `translate(${(p.x + 92).toFixed(1)} ${Math.max(200, Math.min(610, p.y)).toFixed(1)})`);
    },
    jos(e) { const i = butonul(e); apasat = i >= 0; if (apasat) apasa(i); else mana.jos(e); },
    misca(e) { if (!apasat) mana.misca(e); },
    sus(e) { if (!apasat) mana.sus(e); apasat = false; },
    // Mâna trece pe la toate butoanele, fără să spună care e bun.
    arata: () => arataMana({ x: BUTON.x, y: BUTON.y[0] }, { x: BUTON.x, y: BUTON.y[2] }),
    pas: () => mana.du(locul().la),
    proba: () => ({ y: F.y, k, bun: cereri[k]?.la, opriri, butoane: opriri.map((n, i) => ({ id: n, x: BUTON.x, y: BUTON.y[i] })), lift: L.peEcran(V(2.36, F.y + 0.6, 2.2)) }),
  };
}

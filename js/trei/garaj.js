// Garajul din ultima rundă de la „Curse”: trei mașini odată, două săgeți mari, două locuri de umplut.
import * as T from '../../lib/three.min.js';
import { masina, incarcaMasinile } from './masini.js';
import { M, cutie, cilindru, inel, grup, topeste } from './unelte.js';
import { plan, F } from './pista.js';
import { masina as masinaDesenata } from '../cerinte-bucati.js';
import { GARAJ } from '../curse.js';
import { vehicul as cuGirofar } from '../desen-semafor.js';
import { punctSvg } from '../atinge.js';
import * as sunet from '../sunet.js';

const LOCURI = [-6, 0, 6], SAGETI = [{ x: 180, y: 662 }, { x: 952, y: 662 }], TAVA = { x: 566, y: 662 };
const podea = new T.MeshStandardMaterial({ color: '#8d9499', roughness: 0.55 }), perete = new T.MeshStandardMaterial({ color: '#dfe3df', roughness: 0.9 }), usa = new T.MeshStandardMaterial({ color: '#b3bcc0', roughness: 0.6 });

function incaperea() {
  const g = grup(plan(90, 60, podea, 0, 0, 12), cutie(90, 14, 0.4, perete, [0, 7, -6]), cutie(90, 0.8, 0.5, F.albastru, [0, 0.9, -5.9]),
    // Ușile cu lamele din spate și liniile galbene dintre locuri.
    LOCURI.map((x) => [cutie(4.9, 5, 0.3, usa, [x, 2.5, -5.75]), [1, 2, 3, 4].map((i) => cutie(4.9, 0.05, 0.34, F.beton, [x, i, -5.75])), cutie(5.3, 0.3, 0.5, F.negru, [x, 5.1, -5.75])]),
    [-9, -3, 3, 9].map((x) => plan(0.16, 8.5, F.galben, x, 0.015, 0)),
    // Anvelope stivuite între uși.
    [-3, 3].map((x) => [0, 1, 2].map((i) => inel(0.36, 0.16, M.cauciuc, [x, 0.18 + i * 0.3, -4.9], [Math.PI / 2, 0, 0]))));
  return topeste(g);
}

export function creeazaGarajul(L, svg, { culori, claxoneaza, atins, gata }) {
  const camera = incaperea(), loc = svg.querySelector('#garaj');
  let pagina = 0, peEcran = [], alese = [], ocupat = true, inchis = false, deschis = false, jos = null;

  loc.innerHTML = `${SAGETI.map(({ x, y }, i) => `<g transform="translate(${x} ${y})"><g class="piesa" data-pagina="${i ? 1 : -1}" role="button" aria-label="${i ? 'Alte mașini' : 'Mașinile dinainte'}"><circle r="66" fill="#fff"/><path d="${i ? 'M-14 -30L18 0L-14 30' : 'M14 -30L-18 0L14 30'}" fill="none" stroke="#23404a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></g></g>`).join('')}
    <g transform="translate(${TAVA.x} ${TAVA.y})" id="alese"></g>`;
  gsap.set(loc, { autoAlpha: 0 });

  // Poliția și pompierii au desenele pe care copilul le știe de la „Semafor”.
  const desenul = (id) => (id === 'politie' || id === 'pompieri' ? `<g transform="scale(${id === 'pompieri' ? 0.64 : 0.95})">${cuGirofar(id, 0)}</g>` : `<g transform="scale(1.5)">${masinaDesenata(culori[id])}</g>`);
  function tava() {
    loc.querySelector('#alese').innerHTML = `<rect x="-190" y="-62" width="380" height="124" rx="62" fill="#fff"/>${[-88, 88].map((x, i) => (alese[i]
      ? `<g transform="translate(${x} 0)"><g class="aleasa" data-aleasa="${alese[i]}" role="button" aria-label="Mașina aleasă"><rect x="-64" y="-64" width="128" height="128" fill="transparent"/>${desenul(alese[i])}</g></g>`
      : `<rect x="${x - 62}" y="-36" width="124" height="72" rx="30" fill="none" stroke="#9fb0b6" stroke-width="6" stroke-dasharray="14 12"/>`)).join('')}`;
  }
  const lumina = (o, da) => { gsap.killTweensOf(o.cerc.scale); gsap.to(o.cerc.scale, { x: da ? 1 : 0.01, y: da ? 1 : 0.01, duration: 0.35, ease: da ? 'back.out(1.8)' : 'power2.in' }); };
  function expune(id, i) {
    const g = masina(id), cerc = inel(2.75, 0.13, F.portocaliu, [0, 0.06, 0], [Math.PI / 2, 0, 0]);
    g.rotation.y = -0.95;
    cerc.castShadow = false;
    cerc.scale.set(0.01, 0.01, 1);
    // o pagină cu mai puțin de trei mașini stă centrată
    const o = Object.assign(grup(g, cerc), { car: id, g, cerc, loc: LOCURI[i] + (LOCURI.length - GARAJ[pagina].length) * 3 });
    if (alese.includes(id)) lumina(o, true);
    return o;
  }
  const scoate = (o) => { o.removeFromParent(); o.cerc.geometry.dispose(); }; // forma mașinii e comună tuturor copiilor
  // Doar paginile de lângă vin dinainte, în liniște: săgeata nu așteaptă, iar tableta nu ține tot garajul.
  const vecinele = async () => { const a = pagina; for (const d of [1, -1]) if (!inchis) await incarcaMasinile(GARAJ.at((a + d) % GARAJ.length)).catch(() => {}); };
  // Mașinile vechi ies pe o parte, cele noi intră pe cealaltă.
  function arataPagina(n, sens) {
    const vechi = peEcran;
    ocupat = true;
    pagina = (n + GARAJ.length) % GARAJ.length;
    const a = pagina;
    vechi.forEach((o) => gsap.to(o.position, { x: o.loc - sens * 24, duration: 0.55, ease: 'power2.in', onComplete: () => scoate(o) }));
    peEcran = [];
    return incarcaMasinile(GARAJ[a]).then(() => {
      if (inchis || !deschis) return;
      peEcran = GARAJ[a].map(expune);
      peEcran.forEach((o, i) => { camera.add(o); gsap.fromTo(o.position, { x: o.loc + (sens || 1) * 24 }, { x: o.loc, duration: 0.7, delay: 0.25 + i * 0.06, ease: 'power2.out' }); });
      gsap.delayedCall(1, () => { ocupat = false; });
    }).catch((e) => {
      // Fără internet: rămân mașinile care sunt deja aici, iar săgeata mai poate încerca.
      console.warn('Pagina din garaj nu se încarcă:', e);
      if (inchis || !deschis) return;
      sunet.tuse();
      if (sens) arataPagina(a - sens, 0); else ocupat = false;
    });
  }
  function intoarce(sens) {
    if (ocupat) return;
    sunet.fas();
    arataPagina(pagina + sens, sens);
  }
  function alege(id) {
    if (alese.length === 2 && !alese.includes(id)) return;
    const o = peEcran.find((q) => q.car === id), pune = !alese.includes(id);
    alese = pune ? [...alese, id] : alese.filter((q) => q !== id);
    tava();
    if (o) { lumina(o, pune); gsap.timeline().to(o.g.position, { y: 0.4, duration: 0.16, ease: 'power2.out' }).to(o.g.position, { y: 0, duration: 0.4, ease: 'bounce.out' }); }
    if (pune) { sunet.prinde(); claxoneaza(id); gsap.fromTo(loc.querySelector(`[data-aleasa="${id}"]`), { scale: 0.4, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }); } else sunet.ia();
    if (alese.length < 2) { atins(); return; }
    ocupat = true;
    gsap.delayedCall(1, () => gata([...alese]));
  }
  return {
    grup: camera,
    deschide() {
      alese = []; deschis = true; ocupat = true;
      tava();
      peEcran.forEach(scoate);
      peEcran = [];
      L.scena.add(camera);
      L.scena.background.set('#dfe3df');
      gsap.killTweensOf([L.ochi.position, L.tinta]);
      L.ochi.position.set(0, 5.4, 24); L.tinta.set(0, 0.6, 0);
      L.lumineaza(0);
      gsap.to(loc, { autoAlpha: 1, duration: 0.3 });
      
      return arataPagina(0, 0).then(vecinele);
    },
    ascunde() { gsap.to(loc, { autoAlpha: 0, duration: 0.25 }); },
    inchide() { deschis = false; camera.removeFromParent(); gsap.set(loc, { autoAlpha: 0 }); },
    opreste() {
      inchis = true;
      peEcran.forEach(scoate);
      camera.traverse((o) => o.geometry?.dispose());
    },
    apasa(e) { jos = { p: punctSvg(svg, e.clientX, e.clientY), o: ocupat ? null : L.ceAtinge(e, peEcran, 120) }; },
    ridica(e) {
      const de = jos, p = punctSvg(svg, e.clientX, e.clientY);
      jos = null;
      const sageata = e.target.closest?.('[data-pagina]'), aleasa = e.target.closest?.('[data-aleasa]');
      if (sageata) { intoarce(+sageata.dataset.pagina); return; }
      if (ocupat) return;
      const dx = de ? p.x - de.p.x : 0, peTava = Math.abs(p.x - TAVA.x) < 230 && p.y > TAVA.y - 100;
      // Mașina trasă până la tavă ajunge pe unul dintre locuri; trasul în lateral aduce alte mașini.
      if (de?.o && peTava && de.p.y < TAVA.y - 100) { if (!alese.includes(de.o.car)) alege(de.o.car); return; }
      if (Math.abs(dx) > 110) { intoarce(dx < 0 ? 1 : -1); return; }
      if (aleasa) { alege(aleasa.dataset.aleasa); return; }
      const o = L.ceAtinge(e, peEcran, 120);
      if (o) alege(o.car);
    },
    pas() { const o = !ocupat && peEcran.find((q) => !alese.includes(q.car)); if (o) alege(o.car); },
    mana() { const l = peEcran.filter((q) => !alese.includes(q.car)); return l.length ? L.peEcran(l[Math.floor(Math.random() * l.length)]) : SAGETI[1]; },
    stare: () => ({ pagina, ocupat, alese: [...alese], masini: peEcran.map((o) => ({ id: o.car, ...L.peEcran(o) })), sageti: SAGETI }),
  };
}

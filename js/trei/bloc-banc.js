// Piesele unei etape a blocului: apar pe jos, se trag sau se ating, iar macaraua le ține cât sunt în aer.
import { S, T, grup, cutie, mutaPiese, vino } from './santier.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

export function banc(A, { macara = null, tavan = 10, sus = 0.8, perete = 3.4, aproape = 170, rezerva = 110 } = {}) {
  const { L, scena } = A;
  let piese = [], tinte = [], pePus = null, ales = null;
  const libere = () => piese.filter((p) => !p.pus), goale = () => tinte.filter((t) => !t.plin);
  const pune = (p, t) => { ales = null; pePus(p, t); };
  // Atinsă, piesa sare și locurile clipesc: locul îl alege copilul.
  const alege = (p) => { ales = p; sunet.sus(); muta.inapoi(p); goale().forEach((o, i) => gsap.fromTo(o.scale, { x: 1, y: 1 }, { x: 1.12, y: 1.12, duration: 0.25, delay: i * 0.25, repeat: 1, yoyo: true })); };
  const muta = mutaPiese(L, { piese: libere, tinte: goale, pus(p, t) { if (!t && goale().length > 1) alege(p); else pune(p, t); },
    aleasa: () => ales, atinsLoc(t) { const p = ales ?? (libere().length === 1 && libere()[0]); if (p) pune(p, t); }, sus, tavan, perete, rezerva, aproape });
  return {
    muta, libere, goale, pune,
    seteaza(p, t, f) { piese = p; tinte = t; pePus = f; ales = null; },
    vino: (o, ...loc) => vino(scena, o, ...loc),
    // Un loc care clipește; `f` (opțional) e forma lui.
    loc(l, h, a, x, y, z, plus) { const c = cutie(l, h, a, S.loc), o = grup(c); c.castShadow = false; o.position.set(x, y, z); scena.add(o); return Object.assign(o, plus); },
    // Zboară la locul ei: întâi sus, apoi deasupra, apoi jos. Întoarce cât durează.
    du(p, { x, y, z }, laSfarsit, peste = 1.6) {
      gsap.killTweensOf(p.position);
      p.zboara = true;
      const s = Math.max(p.position.y, y + peste), t1 = Math.min(0.9, 0.15 + (s - p.position.y) * 0.12), t2 = Math.min(1, 0.25 + Math.hypot(x - p.position.x, z - p.position.z) * 0.08);
      gsap.timeline({ onComplete() { p.zboara = false; laSfarsit?.(); } }).to(p.position, { y: s, duration: t1, ease: 'power1.inOut' }).to(p.position, { x, z, duration: t2, ease: 'power2.inOut' }).to(p.position, { y, duration: 0.45, ease: 'power1.inOut' });
      gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: t1 + t2 });
      return t1 + t2 + 0.45;
    },
    cadru(s, timp) {
      S.loc.opacity = 0.35 + 0.2 * Math.sin(timp * 4);
      if (!macara) return;
      // O piesă plecată de pe jos atârnă de cârlig.
      macara.tine(piese.find((p) => p.zboara || (!p.pus && p.acasa && p.position.distanceTo(new T.Vector3(p.acasa.x, p.acasa.y, p.acasa.z)) > 0.9)) ?? null);
      macara.cadru(s);
    },
    arata() { const p = libere()[0]; if (p) arataMana(L.peEcran(p), goale()[0] && L.peEcran(goale()[0])); },
    proba: () => ({ piese: piese.map((p) => ({ pus: !!p.pus, id: p.fel, ...L.peEcran(p) })), tinte: tinte.map((t) => ({ plin: !!t.plin, id: t.fel, ...L.peEcran(t) })) }),
  };
}
// O cifră scrisă peste scenă, în dreptul unui punct; `cadru()` o ține acolo.
export function cifre(A) {
  const lista = [];
  A.svg.insertAdjacentHTML('beforeend', '<g pointer-events="none"></g>');
  const strat = A.svg.lastElementChild;
  return {
    pune(text, unde, { fond = '#fff', marime = 1 } = {}) {
      strat.insertAdjacentHTML('beforeend', `<g><g><circle r="${27 * marime}" fill="${fond}" stroke="#23404a" stroke-width="4"/><text y="${13 * marime}" text-anchor="middle" font-size="${37 * marime}" font-weight="800" font-family="-apple-system, system-ui, sans-serif" fill="#23404a">${text}</text></g></g>`);
      const o = { el: strat.lastElementChild, unde };
      lista.push(o);
      gsap.from(o.el.firstElementChild, { scale: 0, svgOrigin: '0 0', duration: 0.4, ease: 'back.out(2)' });
      return { sterge() { o.el.remove(); lista.splice(lista.indexOf(o), 1); }, scrie(t) { o.el.querySelector('text').textContent = t; }, sare() { gsap.fromTo(o.el.firstElementChild, { scale: 1 }, { scale: 1.5, svgOrigin: '0 0', duration: 0.14, repeat: 1, yoyo: true }); } };
    },
    cadru() { for (const { el, unde } of lista) { const p = A.L.peEcran(typeof unde === 'function' ? unde() : unde); el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); } },
  };
}

import { creeazaTragere } from './tragere.js';

const TAP = 14; // sub atâția pixeli, e atingere, nu tragere

export function punctSvg(svg, x, y) {
  return new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse());
}

// Piesele apar pe banc, la locul lor. Nu le aducem din afara ecranului: Chrome nu le mai desenează uneori.
export function apar(lista) {
  lista.forEach((p) => gsap.set(p.el, p.acasa));
  gsap.fromTo(lista.map((p) => p.el), { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.35, stagger: 0.06, ease: 'back.out(1.6)' });
}

// Piese care se trag SAU se ating. Una singură odată; palma nu contează.
// Nu muta piesa în DOM în timpul gestului: browserul îl întrerupe.
// piese: [{ el, acasa: {x, y}, ... }]
// laTinta(loc) spune dacă piesa e destul de aproape; pus(piesa, loc) o primește (loc e null la atingere).
export function piese(svg, lista, { activ, ridica, laTinta, pus }) {
  const tragere = creeazaTragere();
  for (const p of lista) {
    let start = null, loc = null, miscat = false;
    p.el.addEventListener('pointerdown', (e) => {
      if (!activ(p)) return;
      const q = punctSvg(svg, e.clientX, e.clientY);
      loc = { x: gsap.getProperty(p.el, 'x'), y: gsap.getProperty(p.el, 'y') };
      if (!tragere.incepe(e.pointerId, q.x, q.y, loc)) return;
      p.el.setPointerCapture(e.pointerId);
      gsap.killTweensOf(p.el, 'x,y,scale'); // nu și apariția piesei
      start = { x: e.clientX, y: e.clientY };
      miscat = false;
      gsap.to(p.el, { scale: 1.08, duration: 0.12, transformOrigin: '50% 50%' });
      ridica(p);
    });
    p.el.addEventListener('pointermove', (e) => {
      const q = punctSvg(svg, e.clientX, e.clientY);
      loc = tragere.muta(e.pointerId, q.x, q.y) ?? loc;
      if (!start || !loc) return;
      miscat ||= Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP;
      if (miscat) gsap.set(p.el, loc);
    });
    const lasa = (e) => {
      if (!tragere.termina(e.pointerId)) return;
      start = null;
      gsap.to(p.el, { scale: 1, duration: 0.15 });
      const intrerupt = e.type !== 'pointerup';
      if (!intrerupt && activ(p) && (!miscat || laTinta(loc))) pus(p, miscat ? loc : null);
      else gsap.to(p.el, { ...p.acasa, duration: 0.45, ease: 'back.out(1.3)' });
    };
    for (const tip of ['pointerup', 'pointercancel', 'lostpointercapture']) p.el.addEventListener(tip, lasa);
  }
}

// Un gest cu un singur deget pe `el`: misca(punct) cât trage, atinge() la o simplă atingere.
export function gest(svg, el, { activ, incepe, misca, atinge, lasa }) {
  const tragere = creeazaTragere();
  let start = null, miscat = false;
  el.addEventListener('pointerdown', (e) => {
    if (!activ() || !tragere.incepe(e.pointerId, 0, 0, { x: 0, y: 0 })) return;
    el.setPointerCapture(e.pointerId);
    start = { x: e.clientX, y: e.clientY };
    miscat = false;
    incepe?.(punctSvg(svg, e.clientX, e.clientY));
  });
  el.addEventListener('pointermove', (e) => {
    if (!start || !tragere.muta(e.pointerId, 0, 0)) return;
    miscat ||= Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP;
    if (miscat && activ()) misca?.(punctSvg(svg, e.clientX, e.clientY));
  });
  const gata = (e) => {
    if (!tragere.termina(e.pointerId)) return;
    start = null;
    if (e.type === 'pointerup' && !miscat && activ()) atinge(); else lasa?.();
  };
  for (const tip of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(tip, gata);
}

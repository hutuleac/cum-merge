// Mâna care arată gestul: de la un loc la altul sau, fără `la`, o atingere.
let cerc = null;
// Semnele discrete dinaintea mâinii: aceleași locuri, fără mână. Inelul crește unde se atinge, conturul punctat stă unde merge piesa.
let discret = false;
export function cuSemne(arata) { discret = true; try { arata(); } finally { discret = false; } }
function ascundeSemne() { const g = document.getElementById('semne'); if (g) { gsap.killTweensOf([g, ...g.querySelectorAll('circle')]); g.remove(); } }
function semne(locuri, la) {
  ascundeSemne();
  // două cercuri, unul închis sub cel alb: se vede și pe fundal deschis
  const inel = (p, clasa) => `<g class="${clasa}"><circle cx="${p.x}" cy="${p.y}" r="44"/><circle cx="${p.x}" cy="${p.y}" r="44"/></g>`, departe = la && locuri.every((p) => Math.hypot(la.x - p.x, la.y - p.y) > 130);
  document.getElementById('scena').insertAdjacentHTML('beforeend', `<g id="semne" pointer-events="none">${locuri.map((p) => inel(p, 'semn-atinge')).join('')}${departe ? inel(la, 'semn-loc') : ''}</g>`);
  const g = document.getElementById('semne');
  gsap.timeline({ onComplete: () => g.remove() }).from(g, { opacity: 0, duration: 0.4 }).to(g, { opacity: 0, duration: 0.5 }, '+=2.8');
  gsap.fromTo(g.querySelectorAll('.semn-atinge circle'), { attr: { r: 40 } }, { attr: { r: 49 }, duration: 0.75, repeat: 3, yoyo: true, ease: 'sine.inOut' });
}

export const ascundeMana = () => { ascundeSemne(); cerc?.kill(); gsap.killTweensOf('#mana'); gsap.set('#mana', { autoAlpha: 0 }); };

export function arataMana(de, la) {
  if (discret) { semne([de], la); return; }
  const tl = gsap.timeline().set('#mana', la ? de : { x: de.x, y: de.y + 40 }).to('#mana', { autoAlpha: 1, duration: 0.3 });
  if (la) tl.to('#mana', { x: la.x, y: la.y, duration: 1.3, ease: 'power1.inOut' }, '+=0.2');
  else tl.to('#mana', { y: de.y + 8, duration: 0.35, repeat: 3, yoyo: true });
  tl.to('#mana', { autoAlpha: 0, duration: 0.3 }, '+=0.2');
}

// La o alegere: mâna merge la o variantă la întâmplare, iar semnele stau pe toate, ca să nu pară că una e răspunsul.
export function arataUna(variante, la) {
  if (discret) semne(variante, la); else arataMana(variante[Math.floor(Math.random() * variante.length)], la);
}

// Mâna face un cerc, ca la învârtit sau înșurubat.
export function arataRotire(c, raza) {
  if (discret) { semne([c]); return; }
  const u = { a: 0 };
  const pune = () => gsap.set('#mana', { x: c.x + raza * Math.sin(u.a), y: c.y - raza * Math.cos(u.a) });
  pune();
  cerc = gsap.timeline().to('#mana', { autoAlpha: 1, duration: 0.3 }).to(u, { a: 2 * Math.PI, duration: 2, ease: 'power1.inOut', onUpdate: pune }).to('#mana', { autoAlpha: 0, duration: 0.3 });
}

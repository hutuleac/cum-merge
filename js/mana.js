// Mâna care arată gestul: de la un loc la altul sau, fără `la`, o atingere.
let cerc = null;
export const ascundeMana = () => { cerc?.kill(); gsap.killTweensOf('#mana'); gsap.set('#mana', { autoAlpha: 0 }); };

export function arataMana(de, la) {
  const tl = gsap.timeline().set('#mana', la ? de : { x: de.x, y: de.y + 40 }).to('#mana', { autoAlpha: 1, duration: 0.3 });
  if (la) tl.to('#mana', { x: la.x, y: la.y, duration: 1.3, ease: 'power1.inOut' }, '+=0.2');
  else tl.to('#mana', { y: de.y + 8, duration: 0.35, repeat: 3, yoyo: true });
  tl.to('#mana', { autoAlpha: 0, duration: 0.3 }, '+=0.2');
}

// Mâna face un cerc, ca la învârtit sau înșurubat.
export function arataRotire(c, raza) {
  const u = { a: 0 };
  const pune = () => gsap.set('#mana', { x: c.x + raza * Math.sin(u.a), y: c.y - raza * Math.cos(u.a) });
  pune();
  cerc = gsap.timeline().to('#mana', { autoAlpha: 1, duration: 0.3 }).to(u, { a: 2 * Math.PI, duration: 2, ease: 'power1.inOut', onUpdate: pune }).to('#mana', { autoAlpha: 0, duration: 0.3 });
}

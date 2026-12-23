// Buline care curg de-a lungul unei linii: curent, apă, aer. culoare(f) primește locul pe linie, 0…1. `invers`: de la capăt la început.
export function curge(linie, { n = 7, raza = 7, culoare, durata = 1.4, ture = 2, invers = false }) {
  const lung = linie.getTotalLength();
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'curge');
  g.innerHTML = `<circle r="${raza}"/>`.repeat(n);
  linie.after(g);
  const m = { t: 0 };
  return gsap.to(m, {
    t: ture, duration: durata * ture, ease: 'none',
    onUpdate() {
      [...g.children].forEach((c, i) => {
        const f = (m.t + i / n) % 1, p = linie.getPointAtLength((invers ? 1 - f : f) * lung);
        c.setAttribute('cx', p.x);
        c.setAttribute('cy', p.y);
        c.setAttribute('fill', culoare(f));
      });
    },
    onComplete: () => g.remove(),
  });
}

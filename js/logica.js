// Rostogolire fără alunecare, pornind cu o latură pe drum.
// Roata e un poligon cu vârfuri la distanța `colt` de ax, rotunjit cu `raza`;
// roata rotundă are colt = 0. Unghiul e în radiani.
export function ruleaza({ laturi, colt, raza }, unghi) {
  if (!laturi) return { inaltime: raza, drum: raza * unghi };
  const pas = (2 * Math.PI) / laturi;
  const k = Math.floor(unghi / pas);
  const a = unghi - k * pas - pas / 2;
  const jumatate = colt * Math.sin(pas / 2);
  return {
    inaltime: colt * Math.cos(a) + raza,
    drum: k * 2 * jumatate + jumatate + colt * Math.sin(a) + raza * unghi,
  };
}

// Gata când ultima probă e cu roata rotundă și a existat o probă înainte.
export const eGata = (probe) => probe.length > 1 && probe.at(-1) === 'rotunda';

export function amesteca(lista, rnd = Math.random) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

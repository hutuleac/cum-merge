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

// Gata când ultima probă e cu piesa bună și a existat o probă înainte. Cu `toate`, întâi se încearcă atâtea piese diferite.
export const eGata = (probe, buna = 'rotunda', toate = 0) => (toate ? new Set(probe).size >= toate : probe.length > 1) && probe.at(-1) === buna;
// Pornește și oprește lin, dar la mijloc merge cu viteză constantă, ca ritmul salturilor să se vadă.
export function mersLin(p, a = 0.12) {
  const v = 1 / (1 - a);
  if (p < a) return (v * p * p) / (2 * a);
  if (p > 1 - a) return 1 - (v * (1 - p) ** 2) / (2 * a);
  return v * (p - a / 2);
}

// Pornește lin și ajunge cu viteză: pentru un drum care se termină cu o lovitură.
export const pornesteLin = (p, a = 0.25) => { const v = 1 / (1 - a / 2); return p < a ? (v * p * p) / (2 * a) : v * (p - a / 2); };

export function amesteca(lista, rnd = Math.random) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Trei cifre vecine, între min și max, care îl conțin pe n, în ordine amestecată.
export function variante(n, rnd = Math.random, min = 2, max = 6) {
  const prime = [n - 2, n - 1, n].filter((a) => a >= min && a + 2 <= max);
  const a = prime[Math.floor(rnd() * prime.length)];
  return amesteca([a, a + 1, a + 2], rnd);
}

// Coborâre cu frecare, din vârful unei rampe înalte de h și lungi (pe orizontală) de baza.
// `distanta` e cât mai merge pe drumul drept; la(t) e drumul orizontal făcut până la secunda t.
export function coboara({ h, baza, mu, g }) {
  const panta = Math.hypot(h, baza);
  const a = (g * (h - mu * baza)) / panta;
  const v = Math.sqrt(2 * a * panta);
  const t1 = v / a, t2 = v / (mu * g);
  return {
    distanta: h / mu - baza,
    timp: t1 + t2,
    la(t) {
      if (t < t1) return ((a * t * t) / 2) * (baza / panta);
      const u = Math.min(t - t1, t2);
      return baza + v * u - (mu * g * u * u) / 2;
    },
  };
}

// Calculatorul de lucru sau o adresă din rețeaua de acasă, nu un site public.
export const eAcasa = (gazda) => /^(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|[a-z0-9-]+\.local)$/i.test(gazda);

// Motorul cu un cilindru, fără DOM. Unghiul manivelei e în grade; 0 = pistonul sus.
const RAD = Math.PI / 180;

// Cât de sus față de axul manivelei e bolțul pistonului, la manivela r și biela l.
export const inaltimePiston = (unghi, r, l) => r * Math.cos(unghi * RAD) + Math.sqrt(l * l - (r * Math.sin(unghi * RAD)) ** 2);

// Patru timpi în două ture: 0 trage aer și benzină, 1 strânge, 2 scânteie, 3 scoate fumul.
export const timp = (unghi) => Math.floor((((unghi % 720) + 720) % 720) / 180);

// Măsurile motorului mare: sub chiulasă rămâne mereu loc, fiindcă acolo se strânge benzina.
export const MOTOR = { ax: 386, r: 58, biela: 150, cap: 14, chiulasa: 148 };
// Cât de deschisă e o supapă, 0…1, dacă lucrează în timpul `care`. Cama o ridică și o lasă lin; cu pistonul sus e închisă.
export const supapa = (unghi, care) => (timp(unghi) === care ? Math.sin((((unghi % 180) + 180) % 180) * RAD) : 0);

// Cât s-a rotit degetul între două unghiuri, pe drumul scurt.
export const rotit = (de, la) => ((((la - de + 180) % 360) + 360) % 360) - 180;

export const unghiDeget = (p, c) => Math.atan2(p.x - c.x, c.y - p.y) / RAD;

// Mai mulți cilindri pe același arbore. Fiecare e în urmă față de primul, ca scânteile să vină pe rând:
// la patru cilindri în ordinea 1-3-4-2, ca la mașinile adevărate.
export const DECALAJE = { 2: [0, -180], 4: [0, -540, -180, -360] };
// Cilindrul care are benzina strânsă și pistonul sus când arborele e la `unghi`, sau -1.
export const cineAprinde = (unghi, decalaje) => decalaje.findIndex((d) => (((unghi + d - 360) % 720) + 720) % 720 === 0);
// Următorul unghi, după `unghi`, la care aprinde un cilindru.
export function urmatoareaScanteie(unghi, decalaje) {
  let u = Math.floor(unghi / 180) * 180 + 180;
  while (cineAprinde(u, decalaje) < 0) u += 180;
  return u;
}

// Dealul: lin jos și sus, abrupt la mijloc. O roată dințată mică la motor trage mai tare, dar merge mai încet.
export const DEAL = { x0: 330, x1: 850, urca: 170 };
export const forta = (r) => 9 / r;
const panta = (f) => { const t = (Math.PI * DEAL.urca * Math.sin(Math.PI * f)) / (2 * (DEAL.x1 - DEAL.x0)); return t / Math.hypot(1, t); };
// Cât din deal urcă, 0…1: până unde greutatea trage înapoi mai tare decât motorul înainte.
export function catUrca(r) {
  for (let f = 0; f <= 0.5; f += 0.005) if (panta(f) > forta(r)) return f;
  return 1;
}

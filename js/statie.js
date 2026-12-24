// „Stația de autobuz”: câți oameni sunt în autobuz, după ce unii coboară și alții urcă. Fără DOM, testat.
// `aburit`: geamurile se aburesc după ce i-am numărat, deci răspunsul se socotește, nu se numără.
// `statii`: la fiecare oprire, întâi coboară, apoi urcă. `invers`: știi câți erau și câți sunt, afli câți au urcat sau au coborât.
export const RUNDE = [
  { erau: 2, statii: [{ urca: 1 }] },
  { erau: 3, statii: [{ urca: 2 }] },
  { erau: 4, statii: [{ coboara: 1 }] },
  { erau: 6, statii: [{ coboara: 2 }] },
  { erau: 4, statii: [{ urca: 3 }] },
  { erau: 5, statii: [{ coboara: 1, urca: 2 }] },
  { erau: 6, statii: [{ coboara: 3, urca: 2 }] },
  { erau: 7, statii: [{ coboara: 2, urca: 4 }] },
  { erau: 4, statii: [{ urca: 2 }], aburit: true },
  { erau: 6, statii: [{ coboara: 2, urca: 3 }], aburit: true },
  { erau: 3, statii: [{ urca: 2 }, { coboara: 1, urca: 3 }] },
  { erau: 6, statii: [{ coboara: 2 }, { coboara: 1, urca: 4 }] },
  { erau: 5, statii: [{ urca: 3 }], aburit: true, invers: 'urcat' },
  { erau: 9, statii: [{ coboara: 3 }], aburit: true, invers: 'coborat' },
  { erau: 4, statii: [{ urca: 3 }, { coboara: 2 }], aburit: true },
  { erau: 7, statii: [{ coboara: 3, urca: 2 }, { urca: 3 }], aburit: true },
];

// Două rânduri de câte cinci: șapte se vede ca „cinci și încă doi”. Se umple întâi rândul de jos.
export const LOCURI = [330, 180].flatMap((y) => [206, 332, 458, 584, 710].map((x) => ({ x, y })));

// Câți sunt în autobuz după fiecare stație; `cati`: la sfârșit.
export const pePas = ({ erau, statii }) => statii.map(({ coboara = 0, urca = 0 }) => (erau += urca - coboara));
export const cati = (r) => pePas(r).at(-1);
export const raspunsul = (r) => (r.invers ? Math.abs(cati(r) - r.erau) : cati(r));

// Câte un covrig de om (sau câte un ghiozdan uitat, de dat înapoi). `fara`: oameni rămași fără; `inPlus`: covrigi pe care îi mănâncă șoferul.
export const imparte = (covrigi, oameni) => ({ dati: Math.min(covrigi, oameni), fara: Math.max(0, oameni - covrigi), inPlus: Math.max(0, covrigi - oameni) });

export const sterse = (geamuri, { x, y }, raza = 90) => geamuri.filter((g) => Math.hypot(g.x - x, g.y + 15 - y) < raza);

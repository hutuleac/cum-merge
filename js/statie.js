// „Stația de autobuz”: câți oameni sunt în autobuz, după ce unii coboară și alții urcă. Fără DOM, testat.
// `aburit`: geamurile se aburesc după ce i-am numărat, deci răspunsul se socotește, nu se numără.
export const RUNDE = [
  { erau: 2, coboara: 0, urca: 1 },
  { erau: 3, coboara: 0, urca: 2 },
  { erau: 4, coboara: 1, urca: 0 },
  { erau: 5, coboara: 2, urca: 0 },
  { erau: 4, coboara: 0, urca: 3 },
  { erau: 5, coboara: 1, urca: 2 },
  { erau: 6, coboara: 3, urca: 2 },
  { erau: 7, coboara: 2, urca: 4 },
  { erau: 4, coboara: 0, urca: 2, aburit: true },
  { erau: 6, coboara: 2, urca: 3, aburit: true },
];

// Două rânduri de câte cinci: șapte se vede ca „cinci și încă doi”. Se umple întâi rândul de jos.
export const LOCURI = [330, 180].flatMap((y) => [206, 332, 458, 584, 710].map((x) => ({ x, y })));

export const cati = ({ erau, coboara, urca }) => erau - coboara + urca;

// Câte un covrig de om. `fara`: oameni rămași fără; `inPlus`: covrigi pe care îi mănâncă șoferul.
export const imparte = (covrigi, oameni) => ({ dati: Math.min(covrigi, oameni), fara: Math.max(0, oameni - covrigi), inPlus: Math.max(0, covrigi - oameni) });

export const sterse = (geamuri, { x, y }, raza = 90) => geamuri.filter((g) => Math.hypot(g.x - x, g.y + 15 - y) < raza);

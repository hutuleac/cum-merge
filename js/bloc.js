// Blocul, fără DOM: măsuri în metri de jucărie, etapele, ordinea unui etaj, echilibrul macaralei. Un etaj are 1,5 m, ca blocul întreg să încapă pe ecran.
export const ETAPE = [{ id: 'groapa' }, { id: 'fundatia' }, { id: 'macaraua' }, { id: 'etajul' }, { id: 'etajele' }, { id: 'peretii' }, { id: 'liftul' }, { id: 'coloana' }, { id: 'fatada' }, { id: 'vecinii' }, { id: 'scarile' }, { id: 'soarele' }, { id: 'curtea' }, { id: 'locatarii' }, { id: 'norii' }, { id: 'chemarile' }, { id: 'drumurile' }, { id: 'parcul' }, { id: 'pana' }, { id: 'ziua' }];

export const ETAJE = 5; // deasupra parterului, care e nivelul 0
export const BLOC = { l: 6.4, a: 4.4, h: 1.5, placa: 0.16, sol: 0.15 };
// Groapa blocului e de atâtea ori mai adâncă decât a casei: încape și un subsol.
export const ADANC = 1.6;
export const nivel = (n) => BLOC.sol + n * BLOC.h;
export const ACOPERIS = nivel(ETAJE + 1);
// Puțul liftului, în dreapta, în față: golul lui trece prin toate plăcile.
export const LIFT = { x0: 1.9, x1: 3.2, z0: 0.7, z1: 2.2 };
export const inPut = (x, z) => x > LIFT.x0 && x < LIFT.x1 && z > LIFT.z0 && z < LIFT.z1;
// Placa unui etaj, din două dreptunghiuri în jurul puțului: [mijloc x, mijloc z, lung, lat].
export const PLACA = [[(LIFT.x0 - BLOC.l / 2) / 2, 0, LIFT.x0 + BLOC.l / 2, BLOC.a], [(LIFT.x0 + LIFT.x1) / 2, (LIFT.z0 - BLOC.a / 2) / 2, LIFT.x1 - LIFT.x0, LIFT.z0 + BLOC.a / 2]];
export const STALPI = [-3.05, -1.35, 0.3, 1.8].flatMap((x) => [2.05, 0, -2.05].map((z) => [x, z])).concat([[3.05, 0.55], [3.05, -2.05]]);

// ---- un etaj, în ordine ----
export const PASI_ETAJ = ['fier', 'cofraj', 'beton'];
// Ce se întâmplă dacă pui `id` când sunt deja puse primele `n`.
export const urmareEtaj = (id, n) => (PASI_ETAJ[n] === id ? 'bun' : id === 'beton' ? 'curge' : 'nuincape');

// ---- macaraua ----
export const MACARA = { x: -5.6, z: -1, tronson: 2, brat: 11.6, contra: 3 };
export const inaltMacara = (tronsoane) => tronsoane * MACARA.tronson + 0.35; // unde se învârte brațul
export const TRONSOANE = { mica: 4, mare: 6 };
// Cârligul are nevoie de loc sub braț; sarcina, de loc deasupra etajului unde ajunge.
export const CARLIG = 0.9, SARCINA = 1.45;
export const ajunge = (tronsoane, n) => inaltMacara(tronsoane) - CARLIG >= nivel(n) + SARCINA;
// Echilibrul: sarcina trage de brațul lung, contragreutățile de cel scurt. 0 = stă drept, + = se apleacă în față.
export const GREUTATI = { sarcina: 1, laDistanta: 9, una: 1, cate: 3 };
export const aplecare = (n) => GREUTATI.sarcina * GREUTATI.laDistanta - n * GREUTATI.una * MACARA.contra;

// Etajele cerute la pereți și la vecini: din două în două, ca degetul să le nimerească.
export const TINTE = [1, 3, 5];

// ---- liftul ---- Cabina și contragreutatea stau pe același cablu, trecut peste o roată: una urcă, cealaltă coboară.
export const CABINA = 2; // cât cântărește, cu ursul în ea
export const CONTRA = [1, 2, 3];
export const contraLa = (y) => nivel(0) + nivel(ETAJE) - y;
// Accelerația cabinei, + = în sus.
export const pornire = (contra, cabina = CABINA) => (9.8 * (contra - cabina)) / (contra + cabina);

// ---- coloana ---- Golurile din țeavă, de jos în sus, și bucățile lor, de lungimi diferite.
export const GOLURI = [0, 2, 4], LUNGIMI = [0.4, 0.8, 1.2];

// ---- fațada ---- O culoare pe etaj, de jos în sus; primele `gata` sunt deja puse și arată modelul întreg.
export const MODELE = [{ model: 'ABABAB', gata: 3 }, { model: 'AABAAB', gata: 4 }, { model: 'ABCABC', gata: 4 }];

// ---- scările ---- O rampă pe etaj, pe două benzi alăturate: urcă spre dreapta, apoi spre stânga. Fiecare începe unde s-a oprit cea dinainte.
export const SCARA = { x0: -2.6, x1: -0.85, trepte: 8, lat: 0.65, benzi: [0.53, 1.28] };
export const spre = (n) => (n % 2 ? -1 : 1);
export const banda = (n) => SCARA.benzi[n % 2];
export const TREAPTA = { l: (SCARA.x1 - SCARA.x0) / SCARA.trepte, h: BLOC.h / SCARA.trepte };
// Unde pune piciorul ursul: jos, pe prima treaptă și sus, la capătul rampei `n`.
export function mersPeScara(n) {
  const s = spre(n), [a, b] = s > 0 ? [SCARA.x0, SCARA.x1] : [SCARA.x1, SCARA.x0], z = banda(n), y = nivel(n);
  return [[a - s * 0.3, y, z], [a + s * 0.04, y + TREAPTA.h, z], [b - s * TREAPTA.l, y + BLOC.h, z], [b + s * 0.3, y + BLOC.h, z]];
}
// Placa de peste etajul `n`, cu gol deasupra scării lui; peste ultimul etaj, întreagă.
export function placaCuGol(n) {
  if (n >= ETAJE) return PLACA;
  const [[x, z, l, a], rest] = PLACA, { x0, x1, lat } = SCARA, z0 = banda(n) - lat / 2, z1 = banda(n) + lat / 2, st = x - l / 2, dr = x + l / 2, sp = z - a / 2, fa = z + a / 2;
  return [[(st + x0) / 2, z, x0 - st, a], [(x1 + dr) / 2, z, dr - x1, a], [(x0 + x1) / 2, (sp + z0) / 2, x1 - x0, z0 - sp], [(x0 + x1) / 2, (z1 + fa) / 2, x1 - x0, fa - z1], rest];
}
// Treptele care lipsesc la început, câte una odată, și înălțimile de pe jos, numărate în trepte.
export const LIPSA = [{ treapta: 3, pe: [1, 3, 5] }, { treapta: 5, pe: [3, 5, 7] }];

// ---- soarele ---- Unghiuri în grade față de verticală: − spre stânga (dimineața), + spre dreapta (după-amiaza).
export const SOARE = [-52, 0, 52];
export const INTORS = 60; // cât se poate întoarce un panou
export const vedeSoarele = (panou, soare) => Math.abs(panou - soare) <= 13;
// Cât curent dă panoul: cât din lumină îi cade drept în față.
export const curent = (panou, soare) => Math.max(0, Math.cos(((panou - soare) * Math.PI) / 180));

// ---- curtea ---- Fiecare joacă are alt număr de picioare; rândul de pomi se repetă, iar ultimii doi lipsesc.
export const JOACA = { balansoar: 1, tobogan: 3, leagan: 4 };
export const POMI = ['brad', 'mar', 'tufa'];
export const RANDURI = ['ABABAB', 'AABAAB', 'ABBABB'];

// ---- locatarii ---- `de` = unde urcă în lift, `la` = unde vrea; felul `bloc` arată etajul într-un bloc mic, `pasi` câte etaje mai sunt până acolo.
export const CHEMARI = [[2, 4, 4], [1, 3, 3], [2, 3, 5], [1, 4, 4]].map(([a, b, c]) => [
  { cine: 0, de: 0, la: a, fel: 'bloc' }, { cine: 1, de: 0, la: b, fel: 'bloc' }, { cine: 0, de: a, la: c, fel: 'pasi' }, { cine: 1, de: b, la: 0, fel: 'pasi' },
]);
// Trei butoane, de jos în sus ca în lift: etajul bun și doi vecini ai lui, niciodată cel unde e deja.
export function butoane({ de, la }, zar = Math.random) {
  const alte = Array.from({ length: ETAJE + 1 }, (_, n) => n).filter((n) => n !== de && n !== la).sort((a, b) => Math.abs(a - la) - Math.abs(b - la) || a - b), doi = alte.slice(0, 3);
  doi.splice(Math.floor(zar() * 3), 1);
  return [la, ...doi].sort((a, b) => a - b);
}

// ---- norii ---- O oră din trei e acoperită, deci bateria strânge doar două celule. O celulă ține lumina la două etaje; `acasa` = perechile unde e cineva.
export const PERECHI = [[0, 1], [2, 3], [4, 5]];
export const NORI = [{ ore: SOARE, nor: 1, acasa: [0, 2] }, { ore: SOARE, nor: 2, acasa: [1, 2] }, { ore: SOARE, nor: 0, acasa: [0, 1] }];
export const urmareLumina = (aprinse, acasa, celule) => (acasa.every((k) => aprinse.includes(k)) ? 'bun' : aprinse.length >= celule ? 'gol' : 'mai');

// ---- cine cheamă liftul ---- `spre`: 1 = săgeată în sus, −1 = în jos. În drum e doar cine stă între `de` și `la` și merge în aceeași parte.
export const peDrum = ({ de, la }, { n, spre }) => (n - de) * (n - la) < 0 && Math.sign(la - de) === spre;
const sus = (n) => ({ n, spre: 1 }), jos = (n) => ({ n, spre: -1 });
// Trei trepte: în sus, în jos, apoi unul care merge în aceeași parte, dar a rămas în urmă.
export const CHEAMA = [
  [{ de: 0, la: 5, cheama: [sus(1), jos(3)] }, { de: 0, la: 5, cheama: [jos(1), sus(3)] }],
  [{ de: 5, la: 0, cheama: [sus(1), jos(3)] }, { de: 5, la: 0, cheama: [jos(1), sus(3)] }],
  [{ de: 2, la: 5, cheama: [sus(1), sus(4)] }, { de: 3, la: 0, cheama: [jos(1), jos(4)] }],
];

// ---- cât încape în lift ---- Greutatea e în buline; liftul ține `INCAPE`.
export const INCAPE = 4, GREU = { urs: 1, cutii: 1, fotoliu: 2, dulap: 2, pian: 3 };
export const MUTARI = [['dulap', 'pian', 'urs', 'fotoliu'], ['pian', 'cutii', 'fotoliu', 'urs', 'cutii'], ['urs', 'dulap', 'pian', 'cutii', 'cutii']];
export const greutatea = (lista) => lista.reduce((s, f) => s + GREU[f], 0);
// Pasul următor, din orice stare: scoate, pune sau pleacă. Cele grele intră întâi, ca golul să se umple cu cele ușoare.
export function pasLift(inauntru, afara) {
  const loc = INCAPE - greutatea(inauntru), f = [...afara].sort((a, b) => GREU[b] - GREU[a]).find((o) => GREU[o] <= loc);
  return loc < 0 ? { scoate: inauntru.at(-1) } : f ? { pune: f } : { pleaca: true };
}

// ---- parcul ---- Umbra cade unde o trimite lumina din scenă (`lumineaza`, js/trei/lume.js): la fiecare metru de înălțime, atât în stânga și în spate.
export const UMBRA = { x: -0.58 / 1.17, z: -0.83 / 1.17 };
export const umbraLa = ({ x, z }, h) => ({ x: x + UMBRA.x * h, z: z + UMBRA.z * h });
export const COROANA = { h: 2.4, r: 0.95 }; // coroana copacului mare
export const COPACI = [{ x: 6.3, z: 2.9 }, { x: 12.6, z: 2.4 }]; // unul singur e în parc; al doilea se plantează în ultima rundă
export const eUmbra = (p, copaci) => copaci.some((c) => { const u = umbraLa(c, COROANA.h); return Math.hypot(u.x - p.x, u.z - p.z) < COROANA.r; });

// ---- pana de curent ---- Ce se poate aprinde din baterie; `asteapta` = cineva are nevoie acum. Lumina de podoabă poate aștepta.
export const PANA = { lift: { asteapta: true }, felinar: { asteapta: true }, beculete: { asteapta: false } };

// ---- o zi în bloc ---- Alta la fiecare rejucare.
export const ZILE = [
  { ore: [-52, 52], lift: CHEAMA[0][1], acasa: [0, 2] },
  { ore: [0, -52], lift: CHEAMA[1][0], acasa: [1, 2] },
  { ore: [52, 0], lift: CHEAMA[2][0], acasa: [0, 1] },
];

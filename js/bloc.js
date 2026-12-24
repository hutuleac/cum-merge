// Blocul, fără DOM: măsuri în metri de jucărie, etapele, ordinea unui etaj, echilibrul macaralei. Un etaj are 1,5 m, ca blocul întreg să încapă pe ecran.
export const ETAPE = [{ id: 'groapa' }, { id: 'fundatia' }, { id: 'macaraua' }, { id: 'etajul' }, { id: 'etajele' }, { id: 'peretii' }, { id: 'liftul' }, { id: 'coloana' }, { id: 'fatada' }, { id: 'vecinii' }];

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

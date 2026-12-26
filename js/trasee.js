// Drumul din bucăți: harta, capătul liber și locul vehiculului pe drum. Fără DOM.
// Direcții: 0 dreapta, 1 jos, 2 stânga, 3 sus.
const PASI = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const BUCATI = { stanga: -1, drept: 0, dreapta: 1 };

// start: garajul și direcția în care iese drumul; pisica: căsuța prin care drumul trebuie să treacă.
// fel: 'strada', 'sina' sau 'apa' (canalul vaporului). benzi: căi ferate, râuri, munți și, la vapor, șosele cu pod care se ridică (`sosea`), pe o coloană (c) sau pe un rând (l) întreg; se trec doar drept, de-a curmezișul. vapor: pe râul acela podul se ridică.
// culege: lucruri de luat pe drum, dacă drumul trece pe la ele; obstacole: câte apar la condus, la întâmplare.
// casute: cine așteaptă un lucru anume dintre cele de cules; îl primește dacă drumul trece întâi pe la lucru, apoi pe la căsuță.
export const HARTI = [
  { fel: 'strada', col: 6, lin: 3, start: { c: 0, l: 0, dir: 0 }, final: { c: 4, l: 0 }, balta: [[5, 2], [1, 2]], copaci: [[5, 1], [1, 1], [3, 0]], benzi: [] },
  { fel: 'sina', col: 6, lin: 3, start: { c: 0, l: 2, dir: 0 }, final: { c: 5, l: 0 }, balta: [[4, 1], [3, 2]], copaci: [[1, 0], [0, 1], [5, 1]], benzi: [] },
  { fel: 'strada', col: 8, lin: 5, start: { c: 0, l: 0, dir: 0 }, final: { c: 5, l: 4 }, balta: [[2, 0], [0, 2], [3, 1], [5, 3]], copaci: [[7, 0], [6, 1], [3, 3], [0, 3], [1, 2], [6, 3]], benzi: [{ fel: 'rau', c: 4 }], culege: [[7, 2, 'ursulet']], obstacole: 1 },
  { fel: 'strada', col: 8, lin: 5, start: { c: 0, l: 0, dir: 0 }, final: { c: 6, l: 4 }, balta: [[0, 4], [1, 2], [7, 4]], copaci: [[6, 1], [7, 1], [1, 4]], benzi: [{ fel: 'sina', c: 5 }, { fel: 'munte', c: 2 }], culege: [[3, 1, 'cadou'], [4, 3, 'capsuna']], obstacole: 1 },
  { fel: 'sina', col: 8, lin: 5, start: { c: 0, l: 1, dir: 0 }, final: { c: 6, l: 4 }, balta: [[2, 1], [7, 2], [6, 0], [3, 3], [1, 2]], copaci: [[5, 2], [5, 4], [7, 3], [5, 3]], benzi: [{ fel: 'rau', c: 4 }], culege: [[3, 1, 'cadou'], [1, 0, 'mar']], obstacole: 1 },
  { fel: 'strada', col: 10, lin: 6, start: { c: 0, l: 4, dir: 0 }, final: { c: 9, l: 0 }, balta: [[6, 3], [9, 3], [2, 0], [0, 3], [1, 5], [3, 0]], copaci: [[6, 5], [5, 2], [8, 0], [8, 2], [0, 0], [7, 5], [9, 2]], benzi: [{ fel: 'rau', c: 4, vapor: true }], culege: [[3, 3, 'cadou'], [7, 1, 'minge']], obstacole: 2 },
  { fel: 'sina', col: 10, lin: 6, start: { c: 0, l: 3, dir: 0 }, final: { c: 9, l: 0 }, balta: [[7, 3], [0, 5], [2, 3], [9, 3], [0, 0]], copaci: [[9, 5], [8, 3], [0, 4], [3, 2], [5, 3], [8, 0], [2, 2], [5, 5], [1, 2]], benzi: [{ fel: 'rau', l: 1 }], culege: [[3, 3, 'capsuna'], [2, 4, 'floare']], obstacole: 2, casute: [[5, 0, 'floare']] },
  { fel: 'strada', col: 10, lin: 6, start: { c: 0, l: 3, dir: 0 }, final: { c: 6, l: 0 }, balta: [[9, 3], [0, 2], [6, 2], [5, 3], [2, 2]], copaci: [[6, 5], [1, 0], [0, 5], [1, 1], [9, 4], [3, 3]], benzi: [{ fel: 'sina', c: 7 }, { fel: 'rau', c: 4, vapor: true }], culege: [[6, 3, 'mar'], [5, 1, 'minge'], [3, 2, 'capsuna']], obstacole: 1, casute: [[9, 0, 'mar']] },
  { fel: 'strada', col: 12, lin: 7, start: { c: 0, l: 5, dir: 0 }, final: { c: 11, l: 5 }, balta: [[4, 5], [2, 1], [4, 0], [8, 5], [8, 2]], copaci: [[10, 1], [1, 1], [0, 1], [5, 2], [1, 3], [4, 6], [3, 0], [7, 3], [2, 3]], benzi: [{ fel: 'rau', l: 4, vapor: true }], culege: [[5, 0, 'floare'], [5, 6, 'ursulet'], [5, 1, 'cadou']], obstacole: 2, casute: [[10, 3, 'ursulet']] },
  { fel: 'sina', col: 12, lin: 7, start: { c: 0, l: 0, dir: 0 }, final: { c: 6, l: 6 }, balta: [[5, 4], [8, 3], [9, 3], [7, 1], [3, 6], [5, 2], [10, 3], [1, 4]], copaci: [[5, 5], [9, 1], [10, 5], [6, 2], [9, 4], [5, 3], [3, 0]], benzi: [{ fel: 'rau', c: 4 }, { fel: 'munte', c: 2 }], culege: [[8, 0, 'floare'], [6, 5, 'cadou'], [10, 6, 'mar']], obstacole: 2 },
  { fel: 'strada', col: 12, lin: 7, start: { c: 0, l: 3, dir: 0 }, final: { c: 9, l: 0 }, balta: [[4, 6], [5, 4], [1, 6], [6, 6], [11, 2], [9, 5], [9, 3], [2, 4], [4, 4]], copaci: [[0, 0], [5, 6], [9, 6], [1, 2], [8, 2], [4, 3], [1, 5], [4, 5]], benzi: [{ fel: 'sina', l: 1 }], culege: [[4, 0, 'capsuna'], [3, 3, 'mar']], pisica: { c: 2, l: 6 }, obstacole: 2 },
  { fel: 'strada', col: 12, lin: 7, start: { c: 0, l: 6, dir: 0 }, final: { c: 10, l: 4 }, balta: [[8, 6], [3, 3], [11, 5], [4, 4], [7, 6], [3, 1], [8, 5]], copaci: [[10, 2], [3, 2], [4, 2], [6, 6], [11, 4], [6, 5], [10, 0], [8, 2], [7, 2]], benzi: [{ fel: 'rau', c: 2 }, { fel: 'rau', c: 9, vapor: true }, { fel: 'munte', c: 5 }], culege: [[0, 2, 'mar'], [6, 0, 'cadou'], [4, 5, 'floare']], obstacole: 2, casute: [[7, 0, 'mar']] },
  { fel: 'strada', col: 14, lin: 8, start: { c: 0, l: 0, dir: 0 }, final: { c: 13, l: 4 }, balta: [[5, 0], [13, 7], [7, 0], [12, 3], [9, 3], [0, 3], [9, 7], [7, 7], [8, 5], [9, 0], [8, 1]], copaci: [[0, 7], [4, 4], [8, 4], [2, 5], [7, 5], [2, 6], [7, 3], [10, 7], [0, 6], [3, 7], [12, 5], [3, 1], [12, 1], [6, 0], [13, 5]], benzi: [{ fel: 'rau', c: 11 }, { fel: 'sina', l: 2 }], culege: [[10, 4, 'cadou'], [3, 3, 'minge'], [9, 5, 'ursulet']], obstacole: 2, casute: [[4, 7, 'minge'], [10, 3, 'ursulet']] },
  { fel: 'strada', col: 14, lin: 8, start: { c: 0, l: 0, dir: 0 }, final: { c: 7, l: 7 }, balta: [[7, 0], [13, 3], [6, 2], [12, 4], [13, 1], [1, 3], [8, 4], [10, 4], [8, 7]], copaci: [[6, 6], [0, 5], [10, 1], [9, 7], [10, 0], [4, 7], [1, 7], [0, 6], [3, 5], [6, 7], [11, 2], [8, 5], [9, 4], [11, 5], [11, 6], [10, 7]], benzi: [{ fel: 'rau', c: 5, vapor: true }, { fel: 'munte', c: 2 }], culege: [[6, 0, 'floare'], [8, 0, 'cadou']], pisica: { c: 10, l: 5 }, obstacole: 3 },
  { fel: 'sina', col: 14, lin: 8, start: { c: 0, l: 2, dir: 0 }, final: { c: 11, l: 0 }, balta: [[11, 3], [7, 6], [4, 7], [9, 1], [0, 7], [12, 6], [1, 7], [1, 4], [10, 3], [0, 0], [2, 3]], copaci: [[5, 7], [9, 4], [13, 3], [9, 6], [2, 2], [1, 1], [13, 0], [12, 0], [10, 0]], benzi: [{ fel: 'rau', l: 5 }, { fel: 'rau', c: 8 }], culege: [[11, 2, 'minge'], [13, 7, 'floare'], [10, 2, 'cadou'], [6, 6, 'capsuna']], obstacole: 2, casute: [[5, 1, 'capsuna'], [13, 1, 'minge']] },
  { fel: 'strada', col: 16, lin: 9, start: { c: 0, l: 6, dir: 0 }, final: { c: 12, l: 5 }, balta: [[8, 6], [4, 6], [13, 4], [4, 4], [6, 6], [12, 2], [15, 2], [13, 7], [8, 5], [3, 1], [8, 7], [3, 5], [11, 3]], copaci: [[12, 1], [15, 0], [11, 6], [9, 4], [4, 2], [12, 8], [11, 8], [8, 8], [0, 8], [15, 8], [0, 7], [4, 0], [6, 4], [8, 1], [9, 1], [14, 0], [6, 8], [2, 6], [0, 3]], benzi: [{ fel: 'sina', c: 5 }, { fel: 'rau', c: 10, vapor: true }, { fel: 'munte', c: 7 }], culege: [[1, 4, 'floare'], [2, 1, 'ursulet'], [6, 0, 'mar'], [0, 2, 'cadou']], obstacole: 3, casute: [[14, 6, 'mar']] },
  { fel: 'strada', col: 16, lin: 9, start: { c: 0, l: 7, dir: 0 }, final: { c: 9, l: 0 }, balta: [[4, 1], [10, 1], [3, 4], [13, 7], [11, 5], [13, 1], [10, 6], [6, 2], [12, 1], [13, 0], [11, 4], [5, 6], [8, 5], [8, 6], [7, 7], [4, 6], [4, 4]], copaci: [[10, 2], [15, 5], [8, 4], [7, 1], [4, 8], [14, 8], [13, 4], [9, 8], [6, 4], [6, 7], [7, 4], [5, 4]], benzi: [{ fel: 'rau', l: 3, vapor: true }], culege: [[5, 2, 'minge'], [9, 4, 'mar'], [0, 4, 'ursulet']], pisica: { c: 7, l: 6 }, obstacole: 3 },
  { fel: 'sina', col: 16, lin: 9, start: { c: 0, l: 8, dir: 0 }, final: { c: 8, l: 8 }, balta: [[0, 4], [11, 4], [10, 2], [13, 1], [2, 3], [12, 4], [11, 2], [10, 3]], copaci: [[4, 4], [15, 8], [0, 0], [5, 2], [1, 2], [4, 7], [13, 8], [4, 8], [15, 7], [10, 1], [4, 2], [11, 7], [5, 6], [13, 6], [11, 8], [15, 0], [5, 1], [14, 7], [5, 5], [1, 6], [4, 6]], benzi: [{ fel: 'rau', c: 6 }, { fel: 'rau', c: 3 }], culege: [[1, 1, 'capsuna'], [4, 1, 'ursulet'], [13, 4, 'floare'], [5, 4, 'cadou']], obstacole: 2, casute: [[10, 6, 'ursulet'], [8, 5, 'cadou']] },
  { fel: 'strada', col: 16, lin: 9, start: { c: 0, l: 8, dir: 0 }, final: { c: 13, l: 5 }, balta: [[0, 0], [9, 3], [9, 7], [7, 0], [3, 5], [10, 8], [12, 2], [10, 6], [1, 7], [3, 8], [2, 5], [8, 4], [15, 3], [1, 0]], copaci: [[5, 6], [8, 6], [12, 5], [9, 6], [1, 4], [3, 4], [9, 0], [13, 6], [5, 5], [6, 0], [7, 7], [6, 6], [13, 4], [9, 2]], benzi: [{ fel: 'rau', c: 11 }, { fel: 'rau', l: 1 }, { fel: 'sina', c: 4 }], culege: [[7, 4, 'mar'], [6, 3, 'capsuna'], [8, 2, 'cadou'], [15, 7, 'floare']], obstacole: 3, casute: [[15, 4, 'capsuna'], [12, 3, 'cadou']] },
  { fel: 'strada', col: 16, lin: 9, start: { c: 0, l: 0, dir: 0 }, final: { c: 10, l: 0 }, balta: [[12, 4], [2, 1], [7, 8], [3, 3], [7, 1], [10, 6], [7, 7], [7, 2], [1, 6]], copaci: [[14, 3], [14, 7], [15, 6], [3, 7], [11, 4], [6, 6], [2, 6], [6, 0], [12, 7], [2, 3], [0, 7], [0, 8]], benzi: [{ fel: 'sina', l: 5 }, { fel: 'rau', c: 5 }, { fel: 'rau', c: 8 }], culege: [[13, 0, 'mar'], [1, 4, 'capsuna'], [2, 2, 'cadou'], [10, 1, 'floare']], pisica: { c: 1, l: 7 }, obstacole: 3, casute: [[10, 3, 'cadou']] },
  { fel: 'strada', col: 18, lin: 10, start: { c: 0, l: 2, dir: 0 }, final: { c: 15, l: 1 }, balta: [[14, 5], [17, 5], [16, 8], [7, 7], [3, 0], [17, 4], [9, 6], [8, 1], [17, 0], [3, 5], [10, 0], [11, 0], [10, 8], [17, 9], [0, 6], [13, 2], [16, 9], [9, 3], [4, 7], [14, 8], [15, 4], [10, 5]], copaci: [[15, 5], [16, 5], [14, 7], [15, 7], [17, 8], [1, 5], [16, 0], [1, 6], [10, 9], [0, 1], [0, 5], [4, 2], [15, 0], [2, 6], [7, 5], [8, 0], [1, 7], [3, 3], [9, 2], [3, 7], [8, 4], [4, 6], [4, 5], [11, 5], [2, 3], [13, 7], [1, 3], [13, 3], [5, 0], [17, 2], [2, 8], [2, 0]], benzi: [{ fel: 'rau', c: 6 }, { fel: 'sina', c: 12 }], culege: [[11, 4, 'floare'], [8, 9, 'capsuna'], [3, 8, 'cadou']], pisica: { c: 17, l: 7 }, obstacole: 3, casute: [[10, 2, 'floare']] },
  // Vaporul: canale în loc de drum, de la un drum mai scurt la unul lung.
  { fel: 'apa', col: 14, lin: 8, start: { c: 0, l: 3, dir: 0 }, final: { c: 12, l: 0 }, balta: [], copaci: [[4, 0], [9, 0], [11, 0], [3, 7], [12, 6], [2, 0], [0, 7], [12, 1], [10, 6], [2, 1], [1, 6], [1, 2], [6, 6], [6, 5], [10, 2], [4, 7], [1, 7], [2, 6], [6, 3], [9, 3]], benzi: [{ fel: 'sosea', c: 8 }], culege: [[6, 4, 'capsuna'], [4, 3, 'floare'], [11, 6, 'cadou']], obstacole: 1 },
  { fel: 'apa', col: 18, lin: 10, start: { c: 0, l: 0, dir: 0 }, final: { c: 17, l: 6 }, balta: [], copaci: [[16, 3], [1, 2], [15, 5], [0, 5], [12, 4], [17, 4], [13, 5], [13, 1], [6, 5], [5, 9], [13, 0], [16, 9], [2, 4], [11, 8], [10, 8], [8, 5], [15, 2], [13, 8], [17, 2], [10, 9], [11, 6], [10, 2], [17, 5], [13, 6], [13, 7], [8, 0], [8, 3], [15, 3], [2, 8], [6, 8], [17, 0], [16, 8], [5, 3], [6, 4], [13, 4], [9, 0], [2, 9], [0, 7], [6, 1], [17, 8]], benzi: [{ fel: 'sosea', c: 4 }, { fel: 'munte', c: 14 }], culege: [[1, 0, 'floare'], [2, 0, 'capsuna'], [11, 3, 'mar']], obstacole: 2, casute: [[10, 5, 'floare']] },
  { fel: 'apa', col: 20, lin: 11, start: { c: 0, l: 10, dir: 0 }, final: { c: 9, l: 0 }, balta: [], copaci: [[3, 10], [0, 9], [13, 3], [9, 4], [14, 6], [6, 3], [12, 2], [11, 2], [9, 6], [3, 6], [6, 10], [1, 3], [5, 4], [18, 9], [13, 5], [12, 1], [12, 7], [1, 5], [17, 3], [0, 7], [19, 5], [11, 6], [8, 2], [4, 7], [12, 8], [8, 3], [10, 7], [14, 3], [16, 4], [14, 0], [8, 4], [11, 5], [12, 5], [13, 6], [12, 3], [5, 0], [19, 1], [11, 8], [5, 10], [5, 1], [6, 5], [4, 2], [6, 1], [13, 10], [14, 5], [17, 4], [14, 7], [14, 10], [18, 1], [1, 6], [11, 3], [10, 9], [17, 1], [8, 6], [6, 8], [5, 8], [19, 7], [9, 8]], benzi: [{ fel: 'sosea', c: 7 }, { fel: 'sosea', c: 15 }], culege: [[1, 0, 'cadou'], [1, 7, 'mar'], [17, 8, 'capsuna'], [2, 7, 'floare']], obstacole: 3, casute: [[11, 9, 'cadou'], [3, 8, 'mar']] },
  // La final, încă opt, la fel de grele: mașină, tren și vapor, pe rând.
  { fel: 'strada', col: 16, lin: 9, start: { c: 0, l: 5, dir: 0 }, final: { c: 12, l: 6 }, balta: [[12, 0], [12, 3], [10, 1], [7, 8], [8, 8], [3, 7], [9, 5], [6, 4], [1, 1], [13, 4], [0, 1], [13, 8], [9, 1], [8, 5], [15, 2], [6, 8], [15, 7], [15, 3], [8, 2]], copaci: [[14, 1], [13, 0], [14, 2], [13, 3], [10, 3], [0, 4], [4, 5], [6, 3], [3, 0], [3, 2], [3, 8], [14, 8], [1, 7], [7, 2], [12, 8], [4, 7], [7, 1], [15, 5], [3, 5], [15, 8]], benzi: [{ fel: 'rau', c: 5 }, { fel: 'sina', c: 11 }], culege: [[0, 6, 'ursulet'], [1, 2, 'minge'], [10, 6, 'floare']], pisica: { c: 13, l: 1 }, obstacole: 3, casute: [[2, 7, 'ursulet']] },
  { fel: 'sina', col: 16, lin: 9, start: { c: 0, l: 1, dir: 0 }, final: { c: 14, l: 3 }, balta: [[1, 3], [1, 0], [1, 4], [5, 6], [0, 8], [15, 4], [15, 0]], copaci: [[5, 0], [10, 7], [6, 4], [12, 6], [15, 8], [11, 2], [10, 1], [1, 5], [7, 4], [2, 6], [14, 7], [3, 5], [10, 6], [2, 5], [4, 5], [12, 2], [9, 5], [10, 4], [3, 6], [2, 1], [15, 3], [3, 0], [15, 1], [14, 1], [11, 4], [0, 0], [7, 1], [10, 2], [4, 0], [12, 7], [2, 2], [4, 8]], benzi: [{ fel: 'rau', c: 13 }, { fel: 'rau', c: 8 }], culege: [[0, 2, 'ursulet'], [12, 1, 'cadou'], [4, 7, 'capsuna'], [6, 1, 'mar']], obstacole: 2, casute: [[12, 3, 'ursulet'], [15, 6, 'cadou']] },
  { fel: 'apa', col: 16, lin: 9, start: { c: 0, l: 6, dir: 0 }, final: { c: 15, l: 8 }, balta: [], copaci: [[13, 5], [6, 3], [10, 6], [10, 4], [12, 7], [14, 2], [11, 4], [3, 8], [13, 2], [5, 3], [1, 0], [3, 7], [9, 5], [5, 0], [1, 1], [14, 8], [1, 8], [1, 7], [10, 1], [12, 0], [11, 3], [12, 6], [11, 7], [9, 7], [15, 1], [14, 3], [0, 3], [9, 8], [13, 1], [14, 7], [9, 4], [15, 4], [6, 4], [1, 2], [1, 5], [3, 2], [4, 1], [0, 8], [11, 2]], benzi: [{ fel: 'sosea', c: 2 }, { fel: 'sosea', c: 7 }], culege: [[9, 3, 'cadou'], [3, 4, 'mar'], [12, 3, 'ursulet']], obstacole: 2, casute: [[1, 3, 'cadou']] },
  { fel: 'strada', col: 18, lin: 10, start: { c: 0, l: 3, dir: 0 }, final: { c: 12, l: 2 }, balta: [[14, 2], [16, 1], [17, 3], [17, 4], [14, 5], [1, 7], [11, 3], [11, 2], [17, 8], [2, 2], [9, 1], [5, 2], [17, 0], [7, 8], [16, 8], [7, 0], [3, 1], [13, 0], [12, 5], [6, 6], [17, 5]], copaci: [[15, 1], [14, 3], [15, 5], [17, 2], [16, 5], [10, 8], [12, 3], [6, 1], [9, 5], [3, 6], [15, 9], [0, 6], [15, 0], [1, 2], [5, 7], [13, 9], [13, 8], [13, 3], [7, 7], [15, 6], [16, 7], [11, 6], [9, 0], [11, 5], [14, 8], [6, 2], [7, 9], [3, 5]], benzi: [{ fel: 'rau', vapor: true, c: 8 }, { fel: 'munte', c: 4 }], culege: [[7, 3, 'ursulet'], [0, 5, 'floare'], [7, 4, 'cadou']], pisica: { c: 16, l: 2 }, obstacole: 3, casute: [[10, 7, 'ursulet']] },
  { fel: 'sina', col: 18, lin: 10, start: { c: 0, l: 1, dir: 0 }, final: { c: 14, l: 1 }, balta: [[6, 1], [1, 7], [15, 1], [15, 7], [2, 4], [3, 6], [6, 4], [7, 5], [11, 7], [3, 2], [11, 9], [10, 9], [15, 8], [16, 6], [1, 9], [10, 2], [15, 9], [6, 0], [0, 2], [9, 7], [1, 5]], copaci: [[7, 4], [11, 6], [14, 7], [16, 5], [14, 0], [4, 4], [16, 8], [11, 1], [9, 6], [3, 5], [17, 9], [5, 1], [13, 5], [4, 5], [16, 9], [12, 8], [13, 2], [17, 1], [9, 2], [5, 8], [4, 2], [3, 8], [5, 9], [4, 0], [4, 1], [4, 8], [14, 5], [16, 2]], benzi: [{ fel: 'rau', l: 3 }, { fel: 'rau', c: 8 }], culege: [[11, 4, 'cadou'], [7, 6, 'minge'], [15, 4, 'floare'], [10, 0, 'ursulet']], obstacole: 3, casute: [[9, 5, 'cadou'], [9, 1, 'minge']] },
  { fel: 'apa', col: 18, lin: 10, start: { c: 0, l: 1, dir: 0 }, final: { c: 17, l: 5 }, balta: [], copaci: [[17, 4], [16, 4], [9, 5], [10, 0], [10, 7], [1, 5], [7, 6], [10, 6], [12, 2], [9, 6], [5, 5], [2, 5], [13, 2], [17, 6], [7, 0], [15, 7], [13, 9], [3, 3], [15, 4], [1, 8], [11, 7], [16, 9], [10, 9], [11, 5], [12, 8], [6, 2], [0, 7], [13, 6], [9, 1], [1, 9], [7, 5], [6, 4], [6, 7], [2, 1], [17, 2], [2, 7], [3, 0], [16, 6], [12, 1], [0, 9], [0, 2], [11, 9], [15, 6], [12, 4], [11, 8], [3, 1], [17, 0], [12, 3], [6, 6]], benzi: [{ fel: 'sosea', c: 14 }, { fel: 'munte', c: 8 }, { fel: 'sosea', c: 4 }], culege: [[2, 9, 'capsuna'], [6, 0, 'mar'], [15, 1, 'ursulet'], [0, 3, 'cadou']], obstacole: 3, casute: [[10, 2, 'capsuna'], [5, 0, 'mar']] },
  { fel: 'strada', col: 20, lin: 11, start: { c: 0, l: 4, dir: 0 }, final: { c: 6, l: 6 }, balta: [[13, 5], [11, 5], [11, 1], [11, 2], [6, 10], [6, 5], [19, 6], [1, 6], [5, 0], [4, 1], [16, 8], [0, 8], [8, 2], [17, 10], [6, 7], [5, 4], [16, 10], [2, 1]], copaci: [[14, 3], [14, 7], [13, 6], [16, 4], [15, 3], [16, 5], [16, 6], [15, 7], [13, 3], [11, 3], [14, 1], [6, 9], [17, 1], [2, 7], [6, 3], [8, 4], [8, 1], [1, 0], [17, 3], [2, 3], [4, 6], [10, 1], [11, 8], [16, 1], [14, 2], [0, 0], [13, 8], [0, 1], [19, 0], [5, 10], [4, 4], [6, 2], [0, 10], [18, 10], [8, 0], [10, 10], [1, 8], [7, 7], [16, 3], [7, 2], [15, 2]], benzi: [{ fel: 'rau', c: 9 }, { fel: 'sina', c: 12 }, { fel: 'rau', vapor: true, c: 3 }], culege: [[6, 8, 'cadou'], [1, 9, 'ursulet'], [8, 5, 'floare'], [5, 7, 'capsuna']], pisica: { c: 15, l: 6 }, obstacole: 3, casute: [[15, 9, 'cadou']] },
  { fel: 'apa', col: 20, lin: 11, start: { c: 0, l: 10, dir: 0 }, final: { c: 19, l: 5 }, balta: [], copaci: [[8, 3], [9, 4], [0, 7], [11, 10], [5, 4], [3, 1], [3, 6], [6, 9], [12, 2], [11, 8], [8, 6], [15, 0], [18, 4], [4, 4], [14, 10], [11, 7], [11, 2], [6, 2], [3, 4], [2, 10], [3, 7], [11, 1], [3, 8], [14, 4], [7, 1], [8, 4], [12, 4], [3, 2], [8, 2], [2, 6], [9, 5], [19, 4], [6, 5], [8, 10], [9, 7], [2, 4], [1, 4], [12, 5], [7, 5], [6, 3], [12, 3], [5, 6], [7, 6], [3, 10], [7, 2], [8, 5], [17, 10], [8, 7], [12, 9], [1, 1], [5, 0], [2, 1], [2, 5], [18, 2], [17, 9], [19, 0], [9, 2], [12, 1], [12, 8]], benzi: [{ fel: 'sosea', c: 13 }, { fel: 'sosea', c: 10 }, { fel: 'sosea', c: 16 }], culege: [[7, 9, 'cadou'], [6, 7, 'ursulet'], [1, 5, 'capsuna'], [3, 0, 'minge']], obstacole: 3, casute: [[0, 9, 'cadou'], [1, 3, 'ursulet']] },
];

const e = (lista, c, l) => lista.some(([a, b]) => a === c && b === l);

// Căsuțele acoperite, fiecare cu direcția din care se intră, apoi capătul liber.
function parcurge(harta, bucati) {
  let { c, l, dir } = harta.start;
  const celule = [];
  const inainte = () => { c += PASI[dir][0]; l += PASI[dir][1]; };
  inainte();
  for (const fel of bucati) {
    celule.push({ c, l, dir, fel });
    dir = (dir + BUCATI[fel] + 4) % 4;
    inainte();
  }
  return { celule, capat: { c, l, dir } };
}
export const celule = (harta, bucati) => parcurge(harta, bucati).celule;
// De ce s-a blocat drumul: în copaci sau altfel (margine, drumul însuși, calea ferată).
export const inCopaci = (harta, bucati) => { const { c, l } = parcurge(harta, bucati).capat; return e(harta.copaci, c, l); };
// Ce e de trecut în căsuța în care se intră cu direcția `dir`: null (nimic), 'sina', 'rau', 'vapor' (râu cu pod care se ridică), 'munte',
// 'drum' (propriul drum, de-a curmezișul: cu bucata dreaptă, un pod), 'iar' (propriul drum, refolosit; canalele se încrucișează mereu așa) sau 'zid' (nu se poate).
// Printr-o căsuță se trece de cel mult două ori, deci drumul nu se învârte la nesfârșit.
function trecere(harta, puse, { c, l, dir }) {
  const benzi = (harta.benzi ?? []).filter((b) => b.c === c || b.l === l), aici = puse.filter((p) => p.c === c && p.l === l);
  if (benzi.length > 1 || aici.length > 1) return 'zid';
  if (benzi.length) return (benzi[0].c === c) !== (dir % 2 === 0) ? 'zid' : benzi[0].vapor ? 'vapor' : benzi[0].fel;
  if (!aici.length) return null;
  return harta.fel !== 'apa' && aici[0].fel === 'drept' && (aici[0].dir - dir) % 2 ? 'drum' : 'iar';
}
// Căsuțele acoperite, fiecare și cu ce trece ea peste.
export function treceriPe(harta, bucati) {
  const puse = celule(harta, bucati);
  return puse.map((p, i) => {
    const peste = trecere(harta, puse.slice(0, i), p);
    return { ...p, peste: peste === 'drum' && p.fel !== 'drept' ? 'iar' : peste }; // o curbă pusă peste propriul drum se leagă de el
  });
}
// Bucățile pe care stă câte un obstacol, la întâmplare: nu la capete, nu pe un pod, pe șine sau imediat după ele, nu peste ceva de cules, și nu prea aproape între ele.
export function loculObstacolelor(harta, bucati, cate, rnd = Math.random) {
  const puse = treceriPe(harta, bucati), ocupate = [harta.pisica, ...[...(harta.culege ?? []), ...(harta.casute ?? [])].map(([c, l]) => ({ c, l }))].filter(Boolean);
  const bune = puse.flatMap((p, i) => (i > 1 && i < puse.length - 1 && !p.peste && !puse[i - 1].peste && puse.filter((q) => q.c === p.c && q.l === p.l).length === 1 && !ocupate.some((q) => q.c === p.c && q.l === p.l) ? [i] : []));
  const alese = [];
  while (alese.length < cate) {
    const libere = bune.filter((i) => alese.every((a) => Math.abs(a - i) > 2));
    if (!libere.length) break;
    alese.push(libere[Math.floor(rnd() * libere.length)]);
  }
  return alese.sort((a, b) => a - b);
}

// Unde duce drumul: 'liber', 'gata', 'balta', 'blocat' sau 'ocolit' (a ajuns, dar fără pisică).
export function stare(harta, bucati) {
  const { celule: puse, capat } = parcurge(harta, bucati);
  const { c, l } = capat;
  const intors = treceriPe(harta, bucati).some((p) => p.peste && p.peste !== 'iar' && p.fel !== 'drept'), peste = trecere(harta, puse, capat);
  let fel = 'liber';
  if (c === harta.final.c && l === harta.final.l) fel = harta.pisica && !puse.some((p) => p.c === harta.pisica.c && p.l === harta.pisica.l) ? 'ocolit' : 'gata';
  else if (e(harta.balta, c, l)) fel = 'balta';
  else if (c < 0 || l < 0 || c >= harta.col || l >= harta.lin || e(harta.copaci, c, l)
    || (c === harta.start.c && l === harta.start.l) || peste === 'zid') fel = 'blocat';
  // O curbă pe calea ferată ori pe un pod nu se poate.
  if (intors) fel = 'blocat';
  return { fel, ...capat, ...(fel === 'liber' && peste && { peste }) };
}

// Cele mai puține bucăți cu care se ajunge de aici la final, sau null.
// Un drum e un șir de căsuțe libere vecine; din ce e de trecut se intră și se iese doar de-a curmezișul.
// Prin căsuțele deja puse se mai trece o dată. Drumul căutat nu trece peste el însuși decât dacă altfel nu se poate lua pisica.
export function cale(harta, bucati) {
  const aici = stare(harta, bucati);
  if (aici.fel === 'gata') return [];
  if (aici.fel !== 'liber') return null;
  const { col, lin, start, final, pisica } = harta, puse = celule(harta, bucati);
  const nr = (p) => p.l * col + p.c, F = nr(final), A = nr(aici);
  // Pe ce direcție se poate trece: 0 = orizontal, 1 = vertical, -1 = deloc.
  const doar = new Map();
  for (const b of harta.benzi ?? []) for (let i = 0; i < (b.l === undefined ? lin : col); i++) { const n = b.l === undefined ? i * col + b.c : b.l * col + i; doar.set(n, doar.has(n) ? -1 : b.l === undefined ? 0 : 1); }
  const deDouaOri = puse.filter((p, i) => puse.findIndex((q) => nr(q) === nr(p)) < i);
  const ocupat = new Set([start, ...deDouaOri].map(nr).concat([...harta.balta, ...harta.copaci].map(([c, l]) => nr({ c, l }))));
  // Din capătul drumului nu se poate da înapoi; `prin` merge și invers, deci perechea e închisă în ambele sensuri.
  const inapoi = nr({ c: aici.c - PASI[aici.dir][0], l: aici.l - PASI[aici.dir][1] }), intoarce = (a, b) => a === A && b === inapoi;
  const vecini = (n) => PASI.flatMap(([dc, dl], dir) => {
    const c = (n % col) + dc, l = Math.floor(n / col) + dl;
    return c < 0 || l < 0 || c >= col || l >= lin || ocupat.has(nr({ c, l })) || intoarce(n, nr({ c, l })) || intoarce(nr({ c, l }), n) || [n, nr({ c, l })].some((q) => doar.has(q) && doar.get(q) !== dir % 2) ? [] : [nr({ c, l })];
  });
  const P = pisica && !puse.some((p) => nr(p) === nr(pisica)) ? nr(pisica) : A;
  const drum = P === A ? direct(A, F, vecini) : prin(P, A, F, vecini, col * lin);
  if (!drum) {
    if (P === A) return null;
    // Pisica e într-un loc cu o singură intrare: întâi până la ea, apoi înapoi, pe același drum.
    const pana = cale({ ...harta, pisica: undefined, final: pisica, balta: [...harta.balta, [final.c, final.l]] }, bucati), rest = pana && cale(harta, [...bucati, ...pana]);
    return rest && [...pana, ...rest];
  }
  let { dir } = aici;
  return drum.slice(1).map((n, i) => {
    const spre = PASI.findIndex(([dc, dl]) => dc + dl * col === n - drum[i]), rotire = (spre - dir + 4) % 4;
    dir = spre;
    return rotire === 0 ? 'drept' : rotire === 1 ? 'dreapta' : 'stanga';
  });
}

// Căutare în lățime, de la A la F.
function direct(A, F, vecini) {
  const din = new Map([[A, null]]);
  for (const n of din.keys()) {
    if (n === F) { const r = []; for (let q = F; q !== null; q = din.get(q)) r.unshift(q); return r; }
    for (const v of vecini(n)) if (!din.has(v)) din.set(v, n);
  }
  return null;
}

// Drumul de la A la F prin P, fără să se atingă pe el însuși: două drumuri care pleacă din P și nu au nicio căsuță comună.
// Flux de cost minim: fiecare căsuță are o intrare (2n) și o ieșire (2n + 1), legate o singură dată.
function prin(P, A, F, vecini, N) {
  const T = 2 * N, arce = [];
  const leaga = (de, la, cost) => arce.push({ de, la, cost, liber: 1 }, { de: la, la: de, cost: -cost, liber: 0 });
  for (let n = 0; n < N; n++) {
    if (n !== P) leaga(2 * n, 2 * n + 1, 0);
    if (n !== F && n !== A) for (const v of vecini(n)) if (v !== P) leaga(2 * n + 1, 2 * v, 1);
  }
  leaga(2 * A + 1, T, 0);
  leaga(2 * F + 1, T, 0);
  for (let tura = 0; tura < 2; tura++) {
    const cost = Array(T + 1).fill(Infinity), prin = [];
    cost[2 * P + 1] = 0;
    for (let schimbat = true; schimbat;) {
      schimbat = false;
      arce.forEach((a, i) => { if (a.liber && cost[a.de] + a.cost < cost[a.la]) { cost[a.la] = cost[a.de] + a.cost; prin[a.la] = i; schimbat = true; } });
    }
    if (cost[T] === Infinity) return null;
    for (let n = T; n !== 2 * P + 1; n = arce[prin[n]].de) { arce[prin[n]].liber = 0; arce[prin[n] ^ 1].liber = 1; }
  }
  const urma = (n) => arce.filter((a, i) => i % 2 === 0 && !a.liber && a.cost && a.de === 2 * n + 1).map((a) => a.la / 2);
  const [x, y] = urma(P).map((n) => { const r = [n]; while (r.at(-1) !== A && r.at(-1) !== F) r.push(urma(r.at(-1))[0]); return r; });
  return x.at(-1) === A ? [...x.reverse(), P, ...y] : [...y.reverse(), P, ...x];
}

export function scurteaza(harta, bucati, drum = cale) {
  const r = [...bucati];
  while (r.length && !drum(harta, r)) r.pop();
  return r;
}
// Un drum care ia lucrul, îl duce la căsuța lui și ajunge și la final, sau null. Se folosește cu `scurteaza`.
export const caleCuLivrare = (lucru, casuta) => (harta, bucati) => {
  // Dacă drumul a trecut deja pe la căsuță, contează doar dacă avea lucrul la el.
  const puse = celule(harta, bucati), [iLucru, iCasuta] = [lucru, casuta].map((q) => puse.findIndex((p) => p.c === q.c && p.l === q.l));
  if (iCasuta >= 0) return iLucru >= 0 && iLucru < iCasuta ? cale(harta, bucati) : null;
  const pana = cale({ ...harta, pisica: lucru, final: casuta, balta: [...harta.balta, [harta.final.c, harta.final.l]] }, bucati);
  const rest = pana && cale(harta, [...bucati, ...pana]);
  return rest && [...pana, ...rest];
};

// Drumul ca linii și sferturi de cerc, de la mijlocul garajului; latura e mărimea căsuței.
export function segmente(harta, bucati, latura) {
  const { celule: puse, capat } = parcurge(harta, bucati);
  const mijloc = ({ c, l }) => [(c + 0.5) * latura, (l + 0.5) * latura];
  const intrare = (p) => { const [x, y] = mijloc(p); return { x: x - (PASI[p.dir][0] * latura) / 2, y: y - (PASI[p.dir][1] * latura) / 2, dir: p.dir }; };
  const [x, y] = mijloc(harta.start);
  return [
    { x, y, dir: harta.start.dir, intoarce: 0, lung: latura / 2 },
    ...puse.map((p) => ({ ...intrare(p), intoarce: BUCATI[p.fel], raza: latura / 2, lung: BUCATI[p.fel] ? (Math.PI * latura) / 4 : latura })),
    { ...intrare(capat), intoarce: 0, lung: latura / 2 },
  ];
}
export const lungime = (seg) => seg.reduce((t, s) => t + s.lung, 0);
// La ce distanță e mijlocul bucății i.
export const laMijloc = (seg, i) => lungime(seg.slice(0, i + 1)) + seg[i + 1].lung / 2;
// La ce distanță începe fiecare trecere peste calea ferată (sau peste `ce`); un drum o poate trece de mai multe ori.
export function treceri(harta, bucati, latura, ce = 'sina') {
  const seg = segmente(harta, bucati, latura);
  return treceriPe(harta, bucati).flatMap((b, i) => (b.peste === ce ? [lungime(seg.slice(0, i + 1))] : []));
}

// Locul și unghiul (în grade) la distanța d pe drum. Înainte de început, drumul continuă drept în spate.
export function punct(seg, d) {
  let i = 0;
  while (i < seg.length - 1 && d > seg[i].lung) d -= seg[i++].lung;
  // `dir` poate fi și între două direcții, la întoarcerea din traseul liber.
  const s = seg[i], dx = Math.cos((s.dir * Math.PI) / 2), dy = Math.sin((s.dir * Math.PI) / 2);
  if (!s.intoarce) return { x: s.x + dx * d, y: s.y + dy * d, unghi: s.dir * 90 };
  const a = d / s.raza, inainte = s.raza * Math.sin(a), lateral = s.intoarce * s.raza * (1 - Math.cos(a));
  return { x: s.x + dx * inainte - dy * lateral, y: s.y + dy * inainte + dx * lateral, unghi: s.dir * 90 + (s.intoarce * a * 180) / Math.PI };
}

// Un vehicul cu ambele osii pe drum, la `jumatate` în fața și în spatele lui d. `virare`: cât se întorc roțile din față.
export function peAxe(seg, d, jumatate) {
  const s = punct(seg, d - jumatate), f = punct(seg, d + jumatate), unghi = (Math.atan2(f.y - s.y, f.x - s.x) * 180) / Math.PI;
  return { x: (s.x + f.x) / 2, y: (s.y + f.y) / 2, unghi, virare: ((((f.unghi - unghi + 180) % 360) + 360) % 360) - 180 };
}

// Locul de pe drum cel mai aproape de deget, căutat doar în jurul vehiculului, ca să nu sară pe altă bucată.
export function aproapeDe(seg, deget, acum, raza = 160) {
  let bun = acum, min = Infinity;
  for (let d = Math.max(0, acum - raza); d <= Math.min(lungime(seg), acum + raza); d += 3) {
    const p = punct(seg, d), dist = Math.hypot(p.x - deget.x, p.y - deget.y);
    if (dist < min) { min = dist; bun = d; }
  }
  return bun;
}

// După 12 s fără atingere se repetă cerința și mâna arată gestul; apoi doar mâna, la fiecare 12 s.
// În prima rundă a unui joc, la prima cerere, mâna vine imediat: online, cerința nu se aude.
// Unde sunt pornite (`CU_SEMNE` în joc.js), înaintea mâinii, după 4,5 s (când balonul s-a dus), vin semnele: un inel și un contur punctat, o dată la fiecare cerere.
import { cuSemne } from './mana.js';
import { cat as aratText } from './text.js';
let acum = null, devreme = false, semnePornite = false;
export const arataDevreme = (da) => { devreme = da; };
export const arataSemne = (da) => { semnePornite = da; };
// Butonul de ajutor arată gestul imediat, dacă jocul așteaptă ceva.
export const arataAcum = () => acum?.();

export function creeazaIndiciu({ repeta, arata, ascunde }) {
  let ceasuri = [], pornit = false, semnalat = false;
  const opreste = () => { ceasuri.forEach(clearTimeout); ceasuri = []; ascunde(); };
  const mana = () => { devreme = false; arata(); ceasuri.push(setTimeout(mana, 12000)); };
  const semne = () => { semnalat = true; cuSemne(arata); };
  const reia = (semnDupa) => {
    opreste();
    if (!pornit) return;
    ceasuri = [setTimeout(repeta, 12000), setTimeout(mana, devreme ? 2000 : 12000)];
    if (semnePornite && !devreme && !semnalat) ceasuri.push(setTimeout(semne, semnDupa));
  };
  return {
    asteapta() { pornit = true; semnalat = false; aratText(true); reia(4500); acum = () => { semnalat = true; reia(); arata(); }; },
    atins() { devreme = false; reia(6000); },
    opreste() { devreme = devreme && !pornit; pornit = false; acum = null; aratText(false); opreste(); },
  };
}

// După 12 s fără atingere se repetă cerința și mâna arată gestul; apoi doar mâna, la fiecare 12 s.
// În prima rundă a unui joc, la prima cerere, mâna vine imediat: online, cerința nu se aude.
let acum = null, devreme = false;
export const arataDevreme = (da) => { devreme = da; };
// Butonul de ajutor arată gestul imediat, dacă jocul așteaptă ceva.
export const arataAcum = () => acum?.();

export function creeazaIndiciu({ repeta, arata, ascunde }) {
  let ceasuri = [], pornit = false;
  const opreste = () => { ceasuri.forEach(clearTimeout); ceasuri = []; ascunde(); };
  const mana = () => { devreme = false; arata(); ceasuri.push(setTimeout(mana, 12000)); };
  const reia = () => {
    opreste();
    if (pornit) ceasuri = [setTimeout(repeta, 12000), setTimeout(mana, devreme ? 2000 : 12000)];
  };
  return {
    asteapta() { pornit = true; reia(); acum = () => { reia(); arata(); }; },
    atins() { devreme = false; reia(); },
    opreste() { devreme = devreme && !pornit; pornit = false; acum = null; opreste(); },
  };
}

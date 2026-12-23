// După 6 s fără atingere vocea repetă; după 12 s, și apoi la fiecare 12 s, mâna arată gestul.
let acum = null;
// Butonul de ajutor arată gestul imediat, dacă jocul așteaptă ceva.
export const arataAcum = () => acum?.();

export function creeazaIndiciu({ repeta, arata, ascunde }) {
  let ceasuri = [], pornit = false;
  const opreste = () => { ceasuri.forEach(clearTimeout); ceasuri = []; ascunde(); };
  const mana = () => { arata(); ceasuri.push(setTimeout(mana, 12000)); };
  const reia = () => {
    opreste();
    if (pornit) ceasuri = [setTimeout(repeta, 6000), setTimeout(mana, 12000)];
  };
  return {
    asteapta() { pornit = true; reia(); acum = () => { reia(); arata(); }; },
    atins: reia,
    opreste() { pornit = false; acum = null; opreste(); },
  };
}

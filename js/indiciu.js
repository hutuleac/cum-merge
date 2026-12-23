// După 6 s fără atingere vocea repetă; după 12 s, și apoi la fiecare 12 s, mâna arată gestul.
export function creeazaIndiciu({ repeta, arata, ascunde }) {
  let ceasuri = [], pornit = false;
  const opreste = () => { ceasuri.forEach(clearTimeout); ceasuri = []; ascunde(); };
  const mana = () => { arata(); ceasuri.push(setTimeout(mana, 12000)); };
  const reia = () => {
    opreste();
    if (pornit) ceasuri = [setTimeout(repeta, 6000), setTimeout(mana, 12000)];
  };
  return {
    asteapta() { pornit = true; reia(); },
    atins: reia,
    opreste() { pornit = false; opreste(); },
  };
}

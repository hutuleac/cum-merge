// Vocea dată jocurilor: cerința se aude (dacă există voce) și se vede; reacțiile doar se aud.
// Desenul unei cerințe vine singur doar în primele două runde în care apare, o dată pe rundă. După aceea copilul știe:
// îl mai aduc difuzorul, „?” și indiciul, când stă pe loc. `vazute` ține minte de câte ori a venit fiecare.
const DE_ORI = 2;
// `scrie` primește fiecare cerință, pentru rândul de text al părintelui.
export function cuDesene(voce, arata, vazute, scrie = () => {}) {
  let ceruta = null, acum = new Set();
  const deseneaza = () => { if (ceruta) arata(ceruta); };
  return {
    ...voce,
    spune(id, cerinta = true) {
      voce.spune(id, cerinta);
      if (!cerinta) return;
      ceruta = id;
      scrie(id);
      if (acum.has(id) || vazute.cate(id) >= DE_ORI) return;
      acum.add(id);
      vazute.inca(id);
      deseneaza();
    },
    repeta(desen = true) { voce.repeta(); if (desen) deseneaza(); },
    deseneaza,
    // O cerință trecătoare (pasul de ales) lasă la loc, în tăcere, ce se cerea înainte.
    trecator(id) { const inainte = ceruta; this.spune(id); return () => { if (ceruta === id) { ceruta = inainte; scrie(inainte); } }; },
    uita() { ceruta = null; acum = new Set(); },
  };
}

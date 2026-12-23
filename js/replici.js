// Vocea dată jocurilor: cerința se aude (dacă există voce) și se vede; reacțiile doar se aud.
export function cuDesene(voce, arata) {
  let ceruta = null;
  return {
    ...voce,
    spune(id, cerinta = true) { voce.spune(id, cerinta); if (cerinta) { ceruta = id; arata(id); } },
    repeta() { voce.repeta(); if (ceruta) arata(ceruta); },
    uita() { ceruta = null; },
  };
}

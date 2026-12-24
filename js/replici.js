// Vocea dată jocurilor: cerința se aude (dacă există voce) și se vede; reacțiile doar se aud.
// `desen` = false: cerința se aude, dar balonul nu apare; o arată tot difuzorul.
export function cuDesene(voce, arata) {
  let ceruta = null;
  return {
    ...voce,
    spune(id, cerinta = true, desen = true) { voce.spune(id, cerinta); if (cerinta) { ceruta = id; if (desen) arata(id); } },
    repeta(desen = true) { voce.repeta(); if (ceruta && desen) arata(ceruta); },
    uita() { ceruta = null; },
  };
}

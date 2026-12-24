// Alege singură calitatea imaginii: dacă dispozitivul nu ține pasul, scade întâi rezoluția, apoi umbrele.
export const TREPTE = [{ pixeli: 2, umbre: true }, { pixeli: 1.5, umbre: true }, { pixeli: 1.25, umbre: false }];
const PRAG = 45, FEREASTRA = 2000; // cadre pe secundă; milisecunde

export function creeazaCalitatea() {
  let i = 0, suma = 0, cate = 0, asteapta = FEREASTRA;
  return {
    get acum() { return TREPTE[i]; },
    // Începutul fiecărei runde e mai greu (se pregătesc materialele): nu îl punem la socoteală.
    odihna() { suma = cate = 0; asteapta = FEREASTRA; },
    // Primește durata unui cadru; întoarce treapta nouă, când coboară.
    pas(ms) {
      if (ms > 250) return null; // jocul a fost ascuns sau s-a încărcat ceva
      if (asteapta > 0) { asteapta -= ms; return null; }
      suma += ms; cate++;
      if (suma < FEREASTRA) return null;
      const lent = (cate * 1000) / suma < PRAG;
      suma = cate = 0;
      if (!lent || i === TREPTE.length - 1) return null;
      asteapta = FEREASTRA / 2;
      return TREPTE[++i];
    },
  };
}

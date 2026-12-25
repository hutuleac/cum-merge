// Fișiere ținute în memorie, fără DOM. O încărcare eșuată nu se ține minte: altfel replica rămâne mută tot jocul.
export function incarcate(incarca) {
  const fisiere = new Map();
  return {
    ia(f) {
      if (!fisiere.has(f)) {
        const p = incarca(f).catch(() => null).then((b) => { if (!b && fisiere.get(f) === p) fisiere.delete(f); return b; });
        fisiere.set(f, p);
      }
      return fisiere.get(f);
    },
    goleste: () => fisiere.clear(),
  };
}

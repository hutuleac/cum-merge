// Urmărește un singur deget, după pointerId. Celelalte atingeri (palma) nu contează.
export function creeazaTragere() {
  let id = null, dx = 0, dy = 0;
  return {
    incepe(pointerId, x, y, piesa) {
      if (id !== null) return false;
      id = pointerId; dx = piesa.x - x; dy = piesa.y - y;
      return true;
    },
    muta(pointerId, x, y) {
      return pointerId === id ? { x: x + dx, y: y + dy } : null;
    },
    termina(pointerId) {
      if (pointerId !== id) return false;
      id = null;
      return true;
    },
  };
}

export function tineInEcran({ x, y }, raza, latime, inaltime) {
  const intre = (v, max) => Math.max(raza, Math.min(max - raza, v));
  return { x: intre(x, latime), y: intre(y, inaltime) };
}

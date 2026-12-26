// Cerința scrisă, pentru părintele de lângă: un rând mic, sus. Se vede doar cât jocul așteaptă ceva; copilul nu are nevoie de el.
// Textele sunt replicile din `audio/replici.json`.
let texte = {}, ceruta = null, asteapta = false;
if (globalThis.document) fetch('audio/replici.json').then((r) => r.json()).then((t) => { texte = t; scrie(); }).catch(() => {});

function scrie() {
  const el = globalThis.document?.getElementById('text');
  if (!el) return;
  const text = asteapta && texte[ceruta];
  if (text) el.textContent = text; // la ascuns rămâne scris, ca să se stingă lin
  el.classList.toggle('vazut', !!text);
}
export function cere(id) { ceruta = id; scrie(); }
export function cat(da) { asteapta = da; scrie(); }
export function uita() { ceruta = null; asteapta = false; scrie(); }

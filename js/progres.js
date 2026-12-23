// Unde a rămas jocul: doar scena și vehiculul, doar pe acest dispozitiv.
const CHEIE = 'cum-merge';
const incearca = (f) => { try { return f(); } catch { return null; } };

export const citeste = (unde = globalThis.localStorage) => incearca(() => JSON.parse(unde.getItem(CHEIE)));
export const salveaza = (stare, unde = globalThis.localStorage) => incearca(() => unde.setItem(CHEIE, JSON.stringify(stare)));
export const sterge = (unde = globalThis.localStorage) => incearca(() => unde.removeItem(CHEIE));

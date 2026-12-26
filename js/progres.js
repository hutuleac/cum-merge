// Ce s-a jucat, separat pentru fiecare joc, doar pe acest dispozitiv: { [joc]: { facute: [runde], acum: runda | null } }.
const CHEIE = 'cum-merge-runde';
const incearca = (f) => { try { return f(); } catch { return null; } };
const tot = (unde) => { const t = incearca(() => JSON.parse(unde.getItem(CHEIE))); return t && typeof t === 'object' ? t : {}; };

export function citeste(joc, total, unde = globalThis.localStorage) {
  const j = tot(unde)[joc] ?? {}, buna = (r) => Number.isInteger(r) && r >= 0 && r < total;
  const facute = Array.isArray(j.facute) ? j.facute.filter(buna) : [];
  const libera = Array.from({ length: total }, (_, i) => i).find((i) => !facute.includes(i));
  // Întâi runda întreruptă, apoi prima nejucată; după ce le-a jucat pe toate, de la început.
  return { facute, urmatoarea: buna(j.acum) ? j.acum : libera ?? 0 };
}

// Pentru cine se uită cât a făcut copilul: rundele jucate, unde a rămas (null = neînceput sau terminat) și dacă le-a jucat pe toate.
export function stadiu(joc, total, unde = globalThis.localStorage) {
  const { facute, urmatoarea } = citeste(joc, total, unde), gata = facute.length === total;
  const inceput = facute.length > 0 || Number.isInteger(tot(unde)[joc]?.acum);
  return { facute, acum: inceput && !gata ? urmatoarea : null, gata };
}

// Un joc cu mai multe părți, fiecare cu rundele ei (mașinile din garaj): o parte e gata când i s-au jucat toate rundele.
export const cheia = (joc, parte) => (parte ? `${joc}-${parte.id}` : joc);
export function stadiuParti(joc, parti, unde = globalThis.localStorage) {
  const s = parti.map((p) => stadiu(cheia(joc, p), p.runde, unde)), facute = s.flatMap((q, i) => (q.gata ? [i] : []));
  const inceput = s.findIndex((q) => !q.gata && q.acum !== null);
  return { facute, acum: inceput < 0 ? null : inceput, gata: facute.length === parti.length };
}

function scrie(joc, schimba, unde) {
  const t = tot(unde);
  t[joc] = schimba({ facute: [], acum: null, ...t[joc] });
  incearca(() => unde.setItem(CHEIE, JSON.stringify(t)));
}
export const inceputa = (joc, runda, unde = globalThis.localStorage) => scrie(joc, (j) => ({ ...j, acum: runda }), unde);
export const terminata = (joc, runda, unde = globalThis.localStorage) => scrie(joc, (j) => ({ ...j, facute: [...new Set([...j.facute, runda])], acum: null }), unde);
// Ce a construit copilul într-un joc fără runde; se șterge odată cu progresul.
export const tine = (joc, lucru, unde = globalThis.localStorage) => scrie(joc, (j) => ({ ...j, lucru }), unde);
export const tinut = (joc, unde = globalThis.localStorage) => tot(unde)[joc]?.lucru ?? null;
// De câte ori a venit singur desenul unei cerințe; se șterge odată cu progresul.
export const vazut = (joc, id, unde = globalThis.localStorage) => tot(unde)[joc]?.vazute?.[id] ?? 0;
export const incaVazut = (joc, id, unde = globalThis.localStorage) => scrie(joc, (j) => ({ ...j, vazute: { ...j.vazute, [id]: (j.vazute?.[id] ?? 0) + 1 } }), unde);
// La plecare, roțile virează de primele două ori și la fiecare vehicul nou, în oricare dintre jocurile cu roți; apoi pleacă direct.
export function virajNou(id, unde = globalThis.localStorage) {
  const v = tot(unde).virajul?.vazute ?? {}, nou = !v[id] || Object.values(v).reduce((a, b) => a + b, 0) < 2;
  if (nou) incaVazut('virajul', id, unde);
  return nou;
}
// Alt copil începe de la zero, la toate jocurile.
export const sterge = (unde = globalThis.localStorage) => incearca(() => unde.removeItem(CHEIE));
// La fel, dar numai pentru un joc.
export const stergeJoc = (joc, unde = globalThis.localStorage) => scrie(joc, () => ({ facute: [], acum: null }), unde);

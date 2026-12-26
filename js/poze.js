// Câte o imagine mică pentru fiecare rundă, decupată din planșa jocului: poze/<joc>.webp, patru pe rând.
// Planșele se fotografiază din joc, cu `handoffs/probe/jocuri/poze-runde.mjs`; după o rundă schimbată, se refac.
export const LAT = 432, INALT = 288, PE_RAND = 4;
export const planse = new Map();
export const planseaza = (joc) => { if (!planse.has(joc)) { const im = new Image(); im.src = `poze/${joc}.webp`; planse.set(joc, im); } return planse.get(joc); };
export const eGata = (joc) => { const im = planse.get(joc); return !!im?.complete && im.naturalWidth > 0; };

// Locul rundelor pe ecran: cel mult patru rânduri (peste 24 de runde, sub un desen mai mic), iar zona de atins rămâne de cel puțin 128 pe 128.
export function aseaza(total) {
  const randuri = total > 24 ? 4 : total > 14 ? 3 : 2, peRand = Math.ceil(total / randuri), pas = Math.min(randuri > 2 ? 176 : 190, 1080 / peRand), l = pas - 14, h = (l * INALT) / LAT, rand = Math.max(128, h + 22);
  const sus = [352, 318, 202][randuri - 2];
  // Un ultim rând mai scurt stă la mijloc.
  const pe = (i) => Math.min(peRand, total - Math.floor(i / peRand) * peRand);
  return { l, h, pas, rand, randuri, loc: (i) => ({ x: 566 + ((i % peRand) - (pe(i) - 1) / 2) * pas, y: sus + Math.floor(i / peRand) * rand }) };
}

// Imaginea rundei `i`, cu mijlocul în (0, 0) și colțurile rotunjite.
export function poza(joc, i, total, l, h, cheie = '') {
  const id = `taie-${joc}-${i}${cheie}`, k = l / LAT, r = Math.ceil(total / PE_RAND);
  return `<clipPath id="${id}"><rect x="${-l / 2}" y="${-h / 2}" width="${l}" height="${h}" rx="${16 * Math.max(1, l / 200)}"/></clipPath><g clip-path="url(#${id})" pointer-events="none"><image href="poze/${joc}.webp" x="${-l / 2 - (i % PE_RAND) * l}" y="${-h / 2 - Math.floor(i / PE_RAND) * h}" width="${LAT * PE_RAND * k}" height="${INALT * r * k}" preserveAspectRatio="none"/></g>`;
}

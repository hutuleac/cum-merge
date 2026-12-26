// Desenele vehiculelor văzute de sus, cu fața spre dreapta, în jurul lui (0, 0).

export const roataSus = () => `<rect class="cauciuc-sus" x="-46" y="-23" width="92" height="46" rx="12"/>
  <path class="rulaj" d="M-44 -11H44M-44 11H44"/>`; // liniile rulează cu `stroke-dashoffset`, pus pe tot vehiculul

// Dezumflată: aceeași roată, lățită, cu marginile revărsate și cuiul în ea.
export const roataMoaleSus = () => `<path fill="#6b767c" stroke="#23404a" stroke-width="3" stroke-linejoin="round" d="M-44 -27Q-20 -38 4 -33T44 -28Q57 -14 53 2T46 27Q24 38 0 33T-44 28Q-58 14 -53 -2T-44 -27Z"/>
  <rect x="-45" y="-22" width="90" height="44" rx="13" fill="#454e53"/><path class="profil" d="${[-30, -15, 0, 15, 30].map((x, i) => `M${x} -16l${i % 2 ? 4 : -4} 11M${x} 5l${i % 2 ? -4 : 4} 11`).join('')}"/>
  <path stroke="#23404a" stroke-width="9" stroke-linecap="round" d="M8 2L22 -18"/><path stroke="#eef2f3" stroke-width="5" stroke-linecap="round" d="M8 2L22 -18"/><ellipse cx="23" cy="-20" rx="11" ry="8" transform="rotate(35 23 -20)" fill="#eef2f3" stroke="#23404a" stroke-width="3"/>`;

const dr = (x, y, w, h, rx, clasa, culoare) => `<rect class="${clasa}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"${culoare ? (culoare.startsWith('var(') ? ` style="fill:${culoare}"` : ` fill="${culoare}"`) : ''}/>`;

// Cabină de camion cu botul la x = f.
const cabina = (f, culoare) => `
  ${dr(f - 34, -99, 14, 20, 5, 'oglinda')}${dr(f - 34, 79, 14, 20, 5, 'oglinda')}
  ${dr(f - 134, -82, 134, 164, 24, '', culoare)}
  <path class="parbriz" d="M${f - 42} -66 Q${f - 12} -62 ${f - 14} 0 Q${f - 12} 62 ${f - 42} 66 Q${f - 32} 0 ${f - 42} -66Z"/>
  ${dr(f - 120, -58, 66, 116, 14, 'lumina')}${dr(f - 104, -24, 34, 48, 8, 'trapa')}
  ${dr(f - 8, -72, 10, 24, 5, 'far-sus')}${dr(f - 8, 48, 10, 24, 5, 'far-sus')}`;

const repeta = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

// Același 911 Targa ca din lateral: faruri rotunde pe aripi, bara argintie, geamul din spate și eleronul.
export const VOPSEA = 'var(--masina, #2f63c1)'; // aleasă de copil; altă mașină o înlocuiește cu culoarea ei
const caroserieMasina = `
  <path style="fill:${VOPSEA}" d="M-240 -56 Q-238 -82 -204 -84 H-128 Q-80 -78 -30 -77 H96 Q124 -83 168 -82 Q216 -78 236 -48 Q250 -24 250 0 Q250 24 236 48 Q216 78 168 82 Q124 83 96 77 H-30 Q-80 78 -128 84 H-204 Q-238 82 -240 56Z"/>
  <path class="linie" d="M98 -54 Q176 -48 228 -30 M98 54 Q176 48 228 30"/>
  <path class="parbriz" d="M-124 -60 Q-176 -54 -202 -38 V38 Q-176 54 -124 60Z"/><path class="linie" d="M-206 -28V28"/>
  <path fill="#23303a" d="M-214 -70 H-240 Q-256 -68 -256 -52 V52 Q-256 68 -240 70 H-214 Q-222 0 -214 -70Z"/><path style="fill:${VOPSEA}" d="M-222 -58 H-236 Q-246 -56 -246 -46 V46 Q-246 56 -236 58 H-222 Q-228 0 -222 -58Z"/>
  <rect class="interior" x="-104" y="-62" width="154" height="124" rx="22"/>
  <rect class="targa" x="-126" y="-72" width="24" height="144" rx="9"/>
  <path class="parbriz" d="M52 -66 Q84 -60 86 0 Q84 60 52 66 Q64 0 52 -66Z"/>
  ${dr(-104, 6, 46, 48, 12, '', '#a8402c')}${dr(-104, -54, 46, 48, 12, '', '#a8402c')}
  <path class="volan gros" d="M34 12V48"/>
  <circle class="blana" cx="-44" cy="6" r="11"/><circle class="blana" cx="-44" cy="54" r="11"/>
  <circle class="blana" cx="-22" cy="30" r="29"/>
  <path class="cozoroc" d="M-4 10 Q26 14 26 30 Q26 46 -4 50Z"/><circle class="sapca" cx="-20" cy="30" r="24"/>
  ${[-60, 60].map((y) => `<ellipse class="far-sus" cx="206" cy="${y}" rx="17" ry="14" stroke="#d5dde0" stroke-width="5"/>`).join('')}${dr(48, -92, 20, 18, 7, '', VOPSEA)}${dr(48, 74, 20, 18, 7, '', VOPSEA)}`;

const EXCAVATOR = `<g transform="translate(-150 0)">
  ${dr(-105, -76, 230, 42, 18, 'senila')}${dr(-105, 34, 230, 42, 18, 'senila')}
  ${dr(-92, -52, 170, 104, 20, '', '#f5b81f')}
  <path d="M40 -14 H300 V14 H40Z" fill="#dd9d10"/><path d="M290 -34 H336 Q346 0 336 34 H290Z" fill="#4b585e"/>
  ${dr(0, -44, 70, 44, 10, 'parbriz')}${dr(-82, -36, 46, 72, 8, '', '#4b585e')}</g>`;

// Încărcătura stă pe o platformă de la s (spate) la f (față).
function marfa(v, s, f) {
  const l = f - s, m = (s + f) / 2, creasta = l < 240 ? 66 : 110;
  switch (v.marfa) {
    case 'cutie': return `${dr(s, -84, l, 168, 10, '', '#f7fafa')}<path class="coaste" d="${repeta(5, (i) => `M${s + ((i + 1) * l) / 6} -84V84`)}"/>`;
    case 'nisip': return `${dr(s, -84, l, 168, 12, '', '#1f5f96')}<path fill="#e9c46a" d="M${s + 18} 0C${s + 16} -52 ${s + 60} -66 ${m} -69S${f - 16} -56 ${f - 18} 0S${f - 60} 67 ${m} 68S${s + 20} 54 ${s + 18} 0Z"/><path fill="#f4d98f" d="M${m - creasta} -4 Q${m} -52 ${m + creasta} -4 Q${m} 26 ${m - creasta} -4Z"/>`;
    case 'busteni': return `${dr(s, -84, l, 168, 10, '', '#4b585e')}${repeta(4, (i) => `${dr(s + 16 + (i % 2) * 14, -78 + i * 40, l - 46, 36, 18, '', i % 2 ? '#a06a3c' : '#8a5630')}<circle cx="${s + 34 + (i % 2) * 14}" cy="${-60 + i * 40}" r="12" fill="#e6bf8c"/>`)}`;
    case 'malaxor': return `${dr(s, -60, l, 120, 10, '', '#4b585e')}<path d="M${s + 26} -36 Q${m - 60} -88 ${m + 40} -84 Q${f - 10} -80 ${f - 12} 0 Q${f - 10} 80 ${m + 40} 84 Q${m - 60} 88 ${s + 26} 36Z" fill="#e9edef"/>
      <path d="M${m - 90} -74 L${m - 30} 82 H${m + 14} L${m - 46} -83Z M${m + 50} -84 L${m + 110} 72 L${m + 136} 50 L${m + 92} -82Z" fill="#ef7d22"/>${dr(s - 6, -24, 44, 48, 10, '', '#7b8a90')}`;
    case 'lazi': return repeta(3, (i) => `<g transform="translate(${s + l * (0.18 + i * 0.32)} 0)">${dr(-66, -64, 132, 128, 8, '', '#c98f4e')}<path class="scanduri" d="M-58 -56L58 56M58 -56L-58 56M-58 -56H58V56H-58Z"/></g>`);
    case 'tevi': return repeta(5, (i) => `${dr(s + 20, -70 + i * 28, l - 40, 24, 12, '', i % 2 ? '#7fb2c9' : '#99c7da')}`) + `${dr(s + l * 0.25, -78, 12, 156, 4, '', '#e2402f')}${dr(s + l * 0.7, -78, 12, 156, 4, '', '#e2402f')}`;
    case 'masina': return `<g transform="translate(${m} 0) scale(.82)">${caroserieMasina}</g>`;
    case 'excavator': return EXCAVATOR;
    case 'racheta': return `<path fill="#ef7d22" d="M${s + 14} -30L${s + 46} -20V20L${s + 14} 30L${s + 26} 12L${s + 6} 0L${s + 26} -12Z"/><path fill="#e2402f" d="M${s + 40} -74H${s + 80}L${s + 130} -30V30L${s + 80} 74H${s + 40}Z"/>
      <path fill="#f7fafa" d="M${s + 44} -38H${f - 90}Q${f - 30} -34 ${f - 14} 0Q${f - 30} 34 ${f - 90} 38H${s + 44}Z"/><path fill="#e2402f" d="M${f - 90} -38Q${f - 30} -34 ${f - 14} 0Q${f - 30} 34 ${f - 90} 38Z"/>${[0.45, 0.62].map((k) => `<circle class="parbriz" cx="${s + l * k}" r="17"/>`).join('')}`;
    default: return '';
  }
}

// Remorca, cu oiștea spre camion: de la d (față) spre spate.
function remorcaSus(v, d) {
  const r = d - v.lung;
  return `<path class="sasiu" d="M${d - 10} -30 L${d + 80} -7 V7 L${d - 10} 30Z"/>
    ${dr(r, -84, v.lung, 168, 8, 'punte')}<path class="scanduri" d="M${r + 8} -42H${d - 8}M${r + 8} 0H${d - 8}M${r + 8} 42H${d - 8}"/>
    ${dr(r, -72, 9, 28, 4, 'stop')}${dr(r, 44, 9, 28, 4, 'stop')}${marfa(v, r, d)}`;
}

function caroserie(v) {
  const f = v.lung / 2, s = -f;
  if (v.id === 'masina') return caroserieMasina;
  // Întâi coada: oiștea fiecărei remorci intră sub ce e în fața ei.
  if (v.remorca || v.remorci) return `${v.remorci ? [...v.remorci].reverse().map((r) => remorcaSus(r, r.x)).join('') : remorcaSus(v.remorca, -20)}<g transform="translate(${v.camion.x} 0)">${caroserie(v.camion)}</g>`;
  if (v.id.startsWith('autobuz')) {
    return `${dr(f - 30, -98, 14, 18, 5, 'oglinda')}${dr(f - 30, 80, 14, 18, 5, 'oglinda')}${dr(s, -84, v.lung, 168, 26, '', `var(--autobuz, ${v.culoare ?? '#23a094'})`)}
      ${dr(s + 26, -62, v.lung - 90, 124, 18, 'lumina')}<path class="parbriz" d="M${f - 46} -68 Q${f - 10} -64 ${f - 12} 0 Q${f - 10} 64 ${f - 46} 68 Q${f - 34} 0 ${f - 46} -68Z"/>
      ${dr(s + 90, -36, 90, 72, 12, 'trapa')}${dr(s + 330, -36, 90, 72, 12, 'trapa')}${dr(f - 8, -70, 10, 24, 5, 'far-sus')}${dr(f - 8, 46, 10, 24, 5, 'far-sus')}`;
  }
  if (v.id.startsWith('camion')) return `${dr(s + 10, -30, v.lung - 40, 60, 6, 'sasiu')}${marfa(v, s, f - 146)}${cabina(f, `var(--camion, ${v.culoare})`)}`;
  // Platformă: gâtul din față se sprijină pe camionul care o trage.
  const joasa = v.id === 'platforma-joasa';
  return `<path class="sasiu" d="M${f - 190} -52 L${f - 130} -36 H${f - 12} Q${f} -36 ${f} 0 Q${f} 36 ${f - 12} 36 H${f - 130} L${f - 190} 52Z"/><circle class="osie" cx="${f - 60}" r="13"/>
    ${joasa ? `<path class="rampa" d="M${s - 34} -74H${s + 6}V-30H${s - 34}Z M${s - 34} 30H${s + 6}V74H${s - 34}Z"/>` : ''}
    ${dr(s, -84, v.lung - 180, 168, 8, 'punte')}<path class="scanduri" d="M${s + 8} -42H${f - 190}M${s + 8} 0H${f - 190}M${s + 8} 42H${f - 190}"/>
    ${dr(s, -72, 9, 28, 4, 'stop')}${dr(s, 44, 9, 28, 4, 'stop')}${marfa(v, s, f - 180)}`;
}

// O roată pusă; cea din față virează.
export const roataPusa = (l) => `<g transform="translate(${l.x} ${l.y})"><g class="${l.vireaza ? 'vireaza' : ''}">${roataSus()}</g></g>`;
// Vehiculul cu roțile acestea deja puse și cu `locuri` goale.
export const cuRoti = (v, roti, locuri = []) => desenVehicul(v, locuri).replace('<g class="roti">', `<g class="roti">${roti.map(roataPusa).join('')}`);
// O singură bucată, cu osiile și roțile ei; botul în x = 0.
export const remorcaCuRoti = (v) => `<g>${v.osii.map((o) => dr(o - v.lung / 2 - 7, -100, 14, 200, 6, 'osie')).join('')}</g><g class="roti">${v.osii.flatMap((o) => [105, -105].map((y) => roataPusa({ x: o - v.lung / 2, y }))).join('')}</g>${remorcaSus(v, 0)}`;

export const gol = (y) => `<rect class="gol" x="-46" y="${y - 23}" width="92" height="46" rx="12"/>`;
export const perecheSus = () => `<g transform="translate(0 -25)">${roataSus()}</g><g transform="translate(0 25)">${roataSus()}</g>`;

export function desenVehicul(v, locuri) {
  return `<g class="tractor"></g>
    <g>${v.osii.map((o) => dr(o.x - 7, o.dubla ? -150 : -100, 14, o.dubla ? 300 : 200, 6, 'osie')).join('')}</g>
    <g class="locuri">${locuri.map((l) => `<g transform="translate(${l.x} ${l.y})">${l.cate === 2 ? `<g>${gol(-25)}${gol(25)}</g>` : gol(0)}</g>`).join('')}</g>
    <g class="roti"></g>
    <g>${caroserie(v)}</g>`;
}

// Capul tractor care ia platforma; f = capătul din față al platformei.
export function desenTractor(f) {
  const b = f + 190;
  const roata = (x, y, clasa) => `<g transform="translate(${x} ${y})"><g class="${clasa}">${roataSus()}</g></g>`;
  return `${dr(f - 130, -34, 250, 68, 8, 'sasiu')}${dr(b - 102, -100, 14, 200, 6, 'osie')}${dr(f - 82, -100, 14, 200, 6, 'osie')}
    ${roata(b - 95, 105, 'vireaza')}${roata(b - 95, -105, 'vireaza')}${roata(f - 75, 105, '')}${roata(f - 75, -105, '')}${cabina(b, '#7b4fa3')}`;
}

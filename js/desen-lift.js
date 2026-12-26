// Blocul tăiat al jocului „Liftul”: numărul etajului, casa liftului, camera. Sub 0 e pământ, cu subsoluri.
import { scris } from './lift.js';
export const BLOC = { x: 112, sus: 14, jos: 730, lift: 236, latLift: 112, camera: 296, dreapta: 620 };
const L = 'stroke="#23404a" stroke-width="4" stroke-linejoin="round"';
const PERETI = ['#ffe0b0', '#cfe6f7', '#d9efc4', '#ffd3c6', '#e6dbf5'];
// Mobila unei camere, pe podea, la 0,0; scrisă pentru o cameră înaltă de 100.
const MOBILA = [
  `<path fill="#c98f4e" ${L} d="M-34 0V-34H34V0"/><path fill="#fff" ${L} d="M-20 -34V-62H20V-34Z"/><path stroke="#2f7fc1" stroke-width="5" d="M-10 -46H10"/>`,
  `<path fill="#2f7fc1" ${L} d="M-42 0V-46Q-42 -56 -32 -56H32Q42 -56 42 -46V0Z"/><path fill="#6fb0e2" ${L} d="M-30 -8V-28H30V-8Z"/>`,
  `<path fill="#c4532f" ${L} d="M-14 0L-20 -26H20L14 0Z"/><path fill="none" stroke="#2f8f5b" stroke-width="7" stroke-linecap="round" d="M0 -28V-70M0 -40Q-20 -44 -24 -62M0 -46Q20 -48 24 -68"/>`,
  `<path fill="#fff" ${L} d="M-44 0V-26H44V0Z"/><path fill="#e2572f" ${L} d="M-16 -26H44V-40H-16Z"/><path fill="#fff" ${L} d="M-42 -26V-40H-18V-26Z"/>`,
  `<path stroke="#23404a" stroke-width="6" stroke-linecap="round" d="M0 0V-60M-14 0H14"/><path fill="#ffd84d" ${L} d="M-22 -52L-12 -80H12L22 -52Z"/>`,
];
const SUBSOL = [
  `<path fill="#9aa7ad" ${L} d="M-26 0V-58H26V0Z"/><circle fill="#ffb81c" ${L} cy="-34" r="10"/><path fill="none" stroke="#23404a" stroke-width="7" d="M10 -58V-100"/>`,
  `<path fill="#c98f4e" ${L} d="M-44 0V-34H-4V0ZM4 0V-34H44V0ZM-22 -34V-66H20V-34Z"/>`,
  `<path fill="#e2402f" ${L} d="M-52 -10V-28L-32 -34L-20 -52H18L32 -34L52 -28V-10Z"/><circle cx="-28" cy="-9" r="10" fill="#23404a"/><circle cx="28" cy="-9" r="10" fill="#23404a"/>`,
];
const nor = (x, y, s) => `<path fill="#fff" fill-opacity=".85" transform="translate(${x} ${y}) scale(${s})" d="M-50 16Q-68 -8 -38 -16Q-26 -42 2 -28Q32 -40 40 -14Q66 -6 48 16Z"/>`;

export const inaltimea = ([a, b]) => (BLOC.jos - BLOC.sus) / (b - a + 1);
export const podeaua = (etaje, n) => BLOC.jos - (n - etaje[0]) * inaltimea(etaje);

export function blocul(etaje) {
  const h = inaltimea(etaje), [a, b] = etaje, { x, lift, latLift, camera, dreapta } = BLOC, zero = podeaua(etaje, 0);
  const lista = Array.from({ length: b - a + 1 }, (_, i) => a + i), k = h / 100;
  const cer = `<rect x="-2000" y="-1500" width="5200" height="4000" fill="#bfe3f5"/>${nor(700, 60, 0.9)}${nor(1060, 90, 0.7)}`;
  // Pământul se vede doar când se vede și parterul.
  const pamant = a <= 0 ? `<rect x="-2000" y="${zero}" width="5200" height="3000" fill="#9b7350"/><rect x="-2000" y="${zero - 5}" width="5200" height="24" fill="#6fae4f"/>` : '';
  return `${cer}${pamant}<rect x="${x - 6}" y="${BLOC.sus - 6}" width="${dreapta - x + 12}" height="${BLOC.jos - BLOC.sus + 12}" rx="8" fill="#23404a"/>
    ${lista.map((n) => {
    const y = podeaua(etaje, n), subsol = n < 0, m = subsol ? SUBSOL[-n % SUBSOL.length] : MOBILA[n % MOBILA.length];
    return `<g class="etajul" data-etaj="${n}"><rect class="numar-fond" x="${x}" y="${y - h + 2}" width="62" height="${h - 4}" rx="6" fill="${subsol ? '#d8c4b0' : '#fff'}"/><text class="cifra" x="${x + 31}" y="${y - h / 2}" dy=".35em" style="font-size:${Math.min(50, h * 0.62)}px">${scris(n)}</text>
      <rect class="camera" x="${camera}" y="${y - h + 2}" width="${dreapta - camera}" height="${h - 4}" ${((c) => `fill="${c}" data-culoare="${c}"`)(subsol ? '#b9aea4' : PERETI[n % PERETI.length])}/>
      ${subsol ? '' : `<rect x="${dreapta - 62}" y="${y - h * 0.78}" width="42" height="${h * 0.44}" rx="4" fill="#8fd0f0" ${L}/>`}<g transform="translate(${dreapta - 128} ${y - 2}) scale(${k})">${m}</g></g>`;
  }).join('')}
    <rect x="${lift - latLift / 2}" y="${BLOC.sus}" width="${latLift}" height="${BLOC.jos - BLOC.sus}" fill="#4b5a61"/><path stroke="#2e3a40" stroke-width="4" d="M${lift - 40} ${BLOC.sus}V${BLOC.jos}M${lift + 40} ${BLOC.sus}V${BLOC.jos}"/>
    ${lista.map((n) => `<path stroke="#6c7c84" stroke-width="3" d="M${lift - latLift / 2} ${podeaua(etaje, n)}H${lift + latLift / 2}"/>`).join('')}`;
}
// Cabina, cu podeaua la 0; ușile ei se dau în lături.
export const cabina = (h) => `<rect x="-47" y="${-h + 3}" width="94" height="${h - 5}" rx="6" style="fill:var(--lift, #ffe9a8)" ${L}/><path stroke="#c9a227" stroke-width="4" d="M-40 ${-h * 0.4}H40"/>`;
export const USILE = (h) => [-1, 1].map((k) => `<rect class="usa-lift" x="${k < 0 ? -45 : 0}" y="${-h + 5}" width="45" height="${h - 9}" fill="#c3ccd0" fill-opacity=".22" ${L}/>`).join('');
export const sageataEtaj = (sus) => `<path fill="${sus ? '#35a853' : '#2f7fe0'}" ${L} d="${sus ? 'M0 -16L14 2H6V16H-6V2H-14Z' : 'M0 16L14 -2H6V-16H-6V-2H-14Z'}"/>`;
export const placa = (n, plus = '') => `<rect class="eticheta" ${plus} x="-40" y="-40" width="80" height="80" rx="14"/><text class="cifra" dy=".35em" style="font-size:50px">${n}</text>`;
// Butoanele din lift, rotunde, de oțel. `sens`: la „câte etaje”, săgeata de lângă cifră.
export const buton = (n, sens = 0) => `<circle r="68" fill="#8d999f" ${L}/><circle class="buton-fata" r="56" fill="#f4f7f8" ${L}/>${sens ? `<g transform="translate(-24 0) scale(1.15)">${sageataEtaj(sens > 0)}</g>` : ''}<text class="cifra" x="${sens ? 18 : 0}" dy=".35em" style="font-size:62px">${n}</text>`;
export const butonSageata = (sus) => `<circle r="72" fill="#8d999f" ${L}/><circle class="buton-fata" r="60" fill="#f4f7f8" ${L}/><g transform="scale(2.5)">${sageataEtaj(sus)}</g>`;
export const BALON = '<path fill="none" stroke="#23404a" stroke-width="4" d="M0 0Q8 26 0 52"/><path fill="#e2402f" stroke="#23404a" stroke-width="5" d="M0 0Q-34 -26 -26 -56Q0 -88 26 -56Q34 -26 0 0Z"/>';
// Un bloc mic, pentru card și cerințe: `n` = etajele scrise; cabina stă la mijloc.
export const blocMic = (n = ['3', '2', '1', '0', '−1']) => `<path fill="#9b7350" d="M-96 ${-90 + (n.length - 1) * 36}H96V90H-96Z"/><rect x="-62" y="-92" width="124" height="184" rx="6" fill="#23404a"/>${n.map((t, i) => `<rect x="-57" y="${-88 + i * 36}" width="34" height="32" fill="#fff"/><text class="cifra" x="-40" y="${-72 + i * 36}" dy=".35em" style="font-size:26px">${t}</text><rect x="24" y="${-88 + i * 36}" width="33" height="32" fill="${PERETI[i]}"/>`).join('')}<rect x="-19" y="-88" width="39" height="176" fill="#4b5a61"/><rect x="-16" y="-52" width="33" height="33" rx="3" fill="#ffd84d" stroke="#23404a" stroke-width="3"/>`;

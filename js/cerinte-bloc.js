// Bucățile desenate din care se compun cerințele jocului „Construim un bloc”, fiecare în jurul lui (0, 0).
const LINIE = 'stroke="#23404a" stroke-width="4" stroke-linejoin="round"';
export const PLASA = `<path fill="none" stroke="#a3552b" stroke-width="6" stroke-linecap="round" d="${[-48, -24, 0, 24, 48].map((x) => `M${x} -34V34`).join('')}${[-26, 0, 26].map((y) => `M-58 ${y}H58`).join('')}"/>`;
export const TRONSON = '<path fill="none" stroke="#e0a011" stroke-width="6" stroke-linejoin="round" d="M-16 -40H16V40H-16ZM-16 -40L16 0L-16 40"/>';
export const GREUTATE = `<rect x="-24" y="-20" width="48" height="44" rx="5" fill="#a9b0b0" ${LINIE}/><path fill="none" ${LINIE} d="M-9 -20Q0 -38 9 -20"/>`;
export const MACARA = '<path fill="none" stroke="#e0a011" stroke-width="7" stroke-linejoin="round" d="M0 52V-52L70 -38H-46L0 -52M-14 52H14"/><path stroke="#23404a" stroke-width="3" d="M52 -36V-6"/><rect x="42" y="-6" width="20" height="16" fill="#b0482b" stroke="#23404a" stroke-width="3"/>';
export const SCHELET = `<path fill="#c3c8c6" ${LINIE} d="M-52 -28H52V-14H36V40H22V-14H-22V40H-36V-14H-52Z"/>`;
const FIER = '<path fill="none" stroke="#a3552b" stroke-width="5" d="M-26 34V-34M-12 34V-34M12 34V-34M26 34V-34M-32 -20H-6M-32 0H-6M-32 20H-6M6 -20H32M6 0H32M6 20H32"/>';
const COFRAJ = '<path fill="#c98f4e" stroke="#8a5f2c" stroke-width="4" d="M-34 -30H34V-18H-34ZM-28 -18H-12V34H-28ZM12 -18H28V34H12Z"/>';
const BENA = `<path fill="#f2701c" ${LINIE} d="M-30 -20H30L12 26H-12Z"/><path fill="none" ${LINIE} d="M-20 -20L0 -40L20 -20"/>`;
// Aceeași mărime și același rând pentru toate trei: ordinea o află copilul.
export const ETAJ = `${[BENA, FIER, COFRAJ].map((d, i) => `<g transform="translate(${-180 + i * 78} 0) scale(.82)"><g class="balon-pic">${d}</g></g>`).join('')}<path class="balon-arc" d="M38 0H70"/><rect class="balon-gol" x="96" y="-44" width="112" height="84" rx="8"/>`;

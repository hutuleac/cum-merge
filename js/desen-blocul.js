// Desenele din „Blocul meu”: ce se poate lua din tavă, soarele, luna și coșul. La mijlocul unui pătrat de 120.
const C = 'stroke="#23404a" stroke-width="5" stroke-linejoin="round"';
const etaj = (c) => `<rect x="-46" y="-26" width="92" height="52" rx="4" fill="${c}" ${C}/>${[-32, -6, 20].map((x) => `<rect x="${x}" y="-12" width="15" height="22" rx="2" fill="#cfeaf5" stroke="#23404a" stroke-width="3.5"/>`).join('')}`;
const raze = Array.from({ length: 8 }, (_, i) => `<path d="M0 -32V-44" transform="rotate(${i * 45})"/>`).join('');
export const SEMNE_BLOC = {
  caramiziu: etaj('#e07b52'), crem: etaj('#f5dc9a'), albastru: etaj('#6fafcf'), verde: etaj('#8cc47a'),
  copac: `<path fill="#8a5a33" ${C} d="M-7 12H7V46H-7Z"/><path fill="#4f9a45" ${C} d="M0 -46C22 -46 28 -28 24 -20C42 -14 38 14 16 14H-16C-38 14 -42 -14 -24 -20C-28 -28 -22 -46 0 -46Z"/>`,
  tobogan: `<path fill="none" stroke="#23404a" stroke-width="7" stroke-linecap="round" d="M-32 44V-40M-14 44V-22M-32 -4H-14M-32 20H-14"/><path fill="none" stroke="#23404a" stroke-width="19" stroke-linecap="round" d="M-22 -24L22 32H42"/><path fill="none" stroke="#f2701c" stroke-width="10" stroke-linecap="round" d="M-22 -24L22 32H42"/>`,
  leagan: `<path fill="none" stroke="#23404a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M-46 44L-32 -40H32L46 44"/><path stroke="#23404a" stroke-width="4" d="M-14 -40V16M14 -40V16"/><rect x="-22" y="14" width="44" height="11" rx="4" fill="#e2402f" ${C}/>`,
  panou: `<path stroke="#23404a" stroke-width="7" stroke-linecap="round" d="M0 14V42M-18 42H18"/><path fill="#2459a8" ${C} d="M-32 -34H44L30 16H-46Z"/><path stroke="#cfeaf5" stroke-width="3" d="M-7 -34L-21 16M19 -34L5 16M-39 -9H37"/>`,
  soare: `<g stroke="#f0a010" stroke-width="7" stroke-linecap="round">${raze}</g><circle r="23" fill="#ffc42e" ${C}/>`,
  luna: `<path fill="#ffe07a" ${C} d="M12 -40A42 42 0 1 0 38 22A34 34 0 0 1 12 -40Z" transform="translate(-6 2) scale(.92)"/>`,
  cos: '<path fill="#8fa3a6" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="M-36 -30H36L28 46H-28Z"/><path stroke="#23404a" stroke-width="5" stroke-linecap="round" d="M-14 -14L-11 30M14 -14L11 30M0 -14V30M-46 -32H46M-12 -34V-44H12V-34" fill="none"/>',
};

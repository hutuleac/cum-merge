import { creeazaTragere, tineInEcran } from './tragere.js';
import { deblocheaza, ton } from './sunet.js';

const start = document.getElementById('start');
const roata = document.getElementById('roata');
const ecran = document.getElementById('ecran');
const tragere = creeazaTragere();
const RAZA = 90;
let loc = { x: innerWidth / 2, y: innerHeight / 2 };

function aseaza(p) {
  loc = tineInEcran(p, RAZA, innerWidth, innerHeight);
  roata.style.transform = `translate(${loc.x - RAZA}px, ${loc.y - RAZA}px)`;
}
aseaza(loc);
addEventListener('resize', () => aseaza(loc));

start.addEventListener('pointerup', async () => {
  start.hidden = true;
  await deblocheaza();
  ton(330, 660);
});

roata.addEventListener('pointerdown', (e) => {
  if (!tragere.incepe(e.pointerId, e.clientX, e.clientY, loc)) return;
  roata.setPointerCapture(e.pointerId);
  roata.classList.add('tinuta');
  ton(440, 560);
});
roata.addEventListener('pointermove', (e) => {
  const p = tragere.muta(e.pointerId, e.clientX, e.clientY);
  if (p) aseaza(p);
});
async function lasa(e) {
  if (!tragere.termina(e.pointerId)) return;
  roata.classList.remove('tinuta');
  await deblocheaza();
  ton(300, 180);
}
// lostpointercapture vine și după pointerup, și după pointercancel.
for (const tip of ['pointerup', 'pointercancel', 'lostpointercapture']) roata.addEventListener(tip, lasa);

// Safari poate ignora touch-action și user-scalable; oprim derularea și zoomul și de aici.
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Ecran complet din Safari; inutil când jocul e pornit de pe ecranul principal.
const radacina = document.documentElement;
const cere = radacina.requestFullscreen || radacina.webkitRequestFullscreen;
const eComplet = () => document.fullscreenElement || document.webkitFullscreenElement;
const instalat = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const arataButonul = () => { ecran.hidden = !cere || instalat || !!eComplet(); };
arataButonul();
ecran.addEventListener('click', () => cere.call(radacina));
for (const tip of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(tip, arataButonul);

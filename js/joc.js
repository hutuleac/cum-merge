import { deblocheaza } from './sunet.js';
import * as voce from './voce.js';
import roti from './scene/roti.js';
import cate from './scene/cate.js';

const SCENE = [roti, cate];
// ?scena=cate pornește direct o scenă, pentru probe.
const PRIMA = Math.max(0, SCENE.findIndex((s) => s.id === new URLSearchParams(location.search).get('scena')));
const $ = (id) => document.getElementById(id);
const svg = $('scena');
let scena = null;

function curata() {
  scena?.opreste();
  gsap.globalTimeline.getChildren().forEach((t) => t.kill());
  svg.replaceChildren();
}

function porneste(i) {
  curata();
  scena = SCENE[i];
  $('repeta').hidden = !voce.ARE_VOCE;
  scena.porneste(svg, { voce, gata: () => (i + 1 < SCENE.length ? porneste(i + 1) : final()) });
}

// Final adevărat: nimic nu pornește singur.
function final() {
  $('iarasi').hidden = false;
}

$('start').addEventListener('pointerup', async () => {
  $('start').hidden = true;
  // Jocul pornește chiar dacă sunetul nu răspunde.
  await Promise.race([deblocheaza().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
  voce.pregateste(SCENE.flatMap((s) => s.replici));
  porneste(PRIMA);
});
$('iarasi').addEventListener('pointerup', () => {
  $('iarasi').hidden = true;
  porneste(PRIMA);
});
$('repeta').addEventListener('pointerup', async () => {
  await deblocheaza();
  voce.repeta();
});
// Repornește sunetul după blocarea ecranului, la orice ridicare de deget.
addEventListener('pointerup', () => { if (scena) deblocheaza(); }, true);

// Safari poate ignora touch-action și user-scalable; oprim derularea și zoomul și de aici.
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Ecran complet din Safari; inutil când jocul e pornit de pe ecranul principal.
const radacina = document.documentElement;
const cere = radacina.requestFullscreen || radacina.webkitRequestFullscreen;
const eComplet = () => document.fullscreenElement || document.webkitFullscreenElement;
const instalat = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const arataButonul = () => { $('ecran').hidden = !cere || instalat || !!eComplet(); };
arataButonul();
$('ecran').addEventListener('click', () => cere.call(radacina));
for (const tip of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(tip, arataButonul);

import { deblocheaza } from './sunet.js';
import * as voce from './voce.js';
import * as progres from './progres.js';
import roti from './scene/roti.js';
import cate from './scene/cate.js';
import { remorca, perechi } from './aduna.js';
import ridica from './scene/ridica.js';

const SCENE = [roti, cate, remorca, perechi, ridica];
const cereri = new URLSearchParams(location.search);
const indice = (id) => Math.max(0, SCENE.findIndex((s) => s.id === id));
// ?scena=cate pornește direct o scenă; ?proba arată butoanele de salt (pe laptop apar mereu).
const PRIMA = indice(cereri.get('scena'));
const PROBA = cereri.has('proba') || ['localhost', '127.0.0.1'].includes(location.hostname);
const $ = (id) => document.getElementById(id);
const svg = $('scena');
let scena = null, locAcum = null;

// Oprește indiciile și toate animațiile și replicile programate.
function opreste() {
  scena?.opreste();
  gsap.globalTimeline.getChildren().forEach((t) => t.kill());
}

function porneste(i, loc = null) {
  opreste();
  svg.replaceChildren();
  $('iarasi').hidden = true;
  scena = SCENE[i];
  const salveaza = (l) => { locAcum = l; progres.salveaza({ scena: scena.id, loc: l }); };
  salveaza(loc);
  $('proba').hidden = !PROBA;
  $('repeta').hidden = !voce.ARE_VOCE;
  scena.porneste(svg, { voce, loc, salveaza, gata: () => dupa(i) });
}

const dupa = (i) => (i + 1 < SCENE.length ? porneste(i + 1) : final());

// Final adevărat: nimic nu pornește singur.
function final() {
  opreste();
  scena = null;
  progres.sterge();
  $('proba').hidden = true;
  $('repeta').hidden = true;
  $('iarasi').hidden = false;
}

// Butonul mare continuă de unde a rămas; cel mic apare doar atunci și o ia de la început.
const ramas = cereri.has('scena') ? null : progres.citeste();
$('inceput').hidden = !ramas;
$('start').addEventListener('pointerup', () => intra(ramas ? indice(ramas.scena) : PRIMA, ramas?.loc));
$('inceput').addEventListener('pointerup', () => intra(0));

async function intra(i, loc) {
  $('start').hidden = $('inceput').hidden = true;
  // Jocul pornește chiar dacă sunetul nu răspunde.
  await Promise.race([deblocheaza().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
  voce.pregateste(SCENE.flatMap((s) => s.replici));
  porneste(i, loc);
}
$('iarasi').addEventListener('pointerup', () => porneste(PRIMA));
$('pas').addEventListener('click', () => scena?.pas());
$('sari').addEventListener('click', () => {
  if (!scena) return;
  const i = SCENE.indexOf(scena), loc = scena.urmatorul?.(locAcum);
  if (loc) porneste(i, loc); else dupa(i);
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

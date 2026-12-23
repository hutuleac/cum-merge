import { arataAcum } from './indiciu.js';
import { deblocheaza, opresteBucle, bravo } from './sunet.js';
import * as voce from './voce.js';
import * as progres from './progres.js';
import { arataRunde } from './runde.js';
import roti from './scene/roti.js';
import cate from './scene/cate.js';
import { remorca, perechi } from './aduna.js';
import ridica from './scene/ridica.js';
import rampa from './scene/rampa.js';
import drum from './scene/drum.js';
import defect from './scene/defect.js';
import motor from './scene/motor.js';
import desfa from './scene/desfa.js';
import { arataAcasa, REPLICI } from './acasa.js';

const SCENE = [roti, cate, remorca, perechi, ridica, rampa, drum, defect, motor, desfa];
const cereri = new URLSearchParams(location.search);
// ?scena=cate&runda=3 pornește direct o rundă; ?proba arată butoanele de salt (pe laptop apar mereu).
const DIRECT = SCENE.find((s) => s.id === cereri.get('scena'));
const PROBA = cereri.has('proba') || ['localhost', '127.0.0.1'].includes(location.hostname);
const $ = (id) => document.getElementById(id);
const svg = $('scena');
let scena = null, runda = 0, ajutat = 0;

// Oprește indiciile și toate animațiile și replicile programate.
function opreste() {
  scena?.opreste();
  opresteBucle();
  gsap.globalTimeline.getChildren().forEach((t) => t.kill());
}

function porneste(aleasa, r) {
  $('reset').hidden = true;
  opreste();
  svg.replaceChildren();
  scena = aleasa;
  runda = r;
  progres.inceputa(scena.id, runda);
  $('proba').hidden = !PROBA;
  $('repeta').hidden = !voce.ARE_VOCE;
  $('acasa').hidden = $('runde').hidden = $('ajutor').hidden = $('sari').hidden = false;
  ajutat = 0;
  scena.porneste(svg, { voce, runda, gata, acasa });
}

// O rundă terminată o pornește pe următoarea. Ultima e final adevărat: ne întoarcem acasă și nimic nu pornește singur.
function gata() {
  progres.terminata(scena.id, runda);
  if (runda + 1 < scena.runde) { porneste(scena, runda + 1); return; }
  acasa();
  bravo();
}

function alegeRunda() {
  opreste();
  voce.taci();
  $('proba').hidden = $('repeta').hidden = $('runde').hidden = $('ajutor').hidden = $('sari').hidden = true;
  arataRunde(svg, { joc: scena.id, total: scena.runde, facute: progres.citeste(scena.id, scena.runde).facute, acum: runda, alege: (r) => porneste(scena, r) });
}

function acasa() {
  opreste();
  const venit = !!scena;
  scena = null;
  $('proba').hidden = $('repeta').hidden = $('acasa').hidden = $('runde').hidden = $('ajutor').hidden = $('sari').hidden = true;
  $('reset').hidden = false;
  arataAcasa(svg, (id) => {
    const s = SCENE.find((q) => q.id === id);
    intra(s, progres.citeste(id, s.runde).urmatoarea);
  });
  if (venit) voce.spune('acasa-cere');
}

async function intra(aleasa, r) {
  // Jocul pornește chiar dacă sunetul nu răspunde.
  await Promise.race([deblocheaza().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
  voce.pregateste([...REPLICI, ...SCENE.flatMap((s) => [`ajutor-${s.id}`, ...s.replici])]);
  porneste(aleasa, r);
}

if (DIRECT) {
  $('start').hidden = false;
  $('start').addEventListener('pointerup', () => { $('start').hidden = true; intra(DIRECT, Math.max(0, Math.min(DIRECT.runde, Number(cereri.get('runda')) || 1) - 1)); });
} else acasa();
$('acasa').addEventListener('pointerup', acasa);
$('runde').addEventListener('pointerup', alegeRunda);
$('pas').addEventListener('click', () => scena?.pas());
// Ajutorul: întâi explică și arată gestul; la a doua atingere face pasul, ca nimeni să nu rămână blocat.
$('ajutor').addEventListener('pointerup', () => {
  if (!scena) return;
  const acum = performance.now();
  if (ajutat && acum - ajutat < 1200) return; // două atingeri grăbite nu dau răspunsul
  if (ajutat) { ajutat = 0; scena.pas(); return; }
  ajutat = acum;
  voce.spune(`ajutor-${scena.id}`, false);
  arataAcum();
});
svg.addEventListener('pointerdown', () => { ajutat = 0; }, true);
$('sari').addEventListener('pointerup', () => {
  if (!scena) return;
  if (runda + 1 < scena.runde) porneste(scena, runda + 1); else acasa();
});
// Alt copil, de la zero: trebuie ținut apăsat două secunde, ca un copil să nu șteargă din greșeală.
let ceas = null, ascunde = null;
const textReset = $('reset').querySelector('span'), CUM = textReset.textContent;
const vorbesteReset = (text) => { textReset.textContent = text; $('reset').classList.add('spune'); clearTimeout(ascunde); ascunde = setTimeout(() => $('reset').classList.remove('spune'), 3000); };
$('reset').addEventListener('pointerdown', () => {
  vorbesteReset(CUM);
  $('reset').classList.add('tine');
  clearTimeout(ceas);
  ceas = setTimeout(() => { progres.sterge(); $('reset').classList.remove('tine'); bravo(); vorbesteReset('Gata, de la zero!'); }, 2000);
});
for (const tip of ['pointerup', 'pointercancel', 'pointerleave']) $('reset').addEventListener(tip, () => { clearTimeout(ceas); $('reset').classList.remove('tine'); });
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

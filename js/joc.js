import { arataAcum, arataDevreme } from './indiciu.js';
import { arataCerinta, ascundeCerinta } from './cerinte.js';
import { deblocheaza, opresteBucle, bravo, ia, volum, puneVolumul } from './sunet.js';
import * as voce from './voce.js';
import { cuDesene } from './replici.js';
import * as progres from './progres.js';
import { arataRunde } from './runde.js';
import { artificii } from './sarbatoare.js';
import roti from './scene/roti.js';
import cate from './scene/cate.js';
import { remorca, perechi } from './aduna.js';
import ridica from './scene/ridica.js';
import rampa from './scene/rampa.js';
import drum from './scene/drum.js';
import defect from './scene/defect.js';
import motor from './scene/motor.js';
import desfa from './scene/desfa.js';
import scade from './scene/scade.js';
import curse from './scene/curse.js';
import casa from './scene/casa.js';
import bloc from './scene/bloc.js';
import liber from './scene/liber.js';
import semafor from './scene/semafor.js';
import statia from './scene/statia.js';
import convoi from './scene/convoi.js';
import forme from './scene/forme.js';
import construiesc from './scene/construiesc.js';
import { arataAcasa, REPLICI } from './acasa.js';

const SCENE = [roti, cate, scade, remorca, perechi, ridica, statia, convoi, rampa, drum, defect, motor, desfa, curse, casa, bloc, forme, construiesc, liber, semafor];
const cereri = new URLSearchParams(location.search);
// ?scena=cate&runda=3 pornește direct o rundă; ?proba arată butoanele de salt (pe laptop apar mereu).
const DIRECT = SCENE.find((s) => s.id === cereri.get('scena'));
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const PROBA = cereri.has('proba') || LOCAL;
// Fără internet (sw.js). Pe laptop doar cu ?offline; prin tableta.py (http) browserul nu îl are.
if ('serviceWorker' in navigator && (!LOCAL || cereri.has('offline'))) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }));
}
const $ = (id) => document.getElementById(id);
const svg = $('scena');
const replici = cuDesene(voce, (id) => arataCerinta(svg, id), { cate: (id) => progres.vazut(scena.id, id), inca: (id) => progres.incaVazut(scena.id, id) });
let scena = null, runda = 0, ajutat = 0, ceas = null, ascunde = null;

// Oprește indiciile și toate animațiile și replicile programate.
function opreste() {
  scena?.opreste();
  opresteBucle();
  gsap.globalTimeline.getChildren().forEach((t) => t.kill());
}

// Toate butoanele stau în stânga jos. Cât se joacă, sunt strânse într-unul singur; pe celelalte ecrane stau pe un rând.
let strange = null;
function deschideMeniul(da) {
  clearTimeout(strange);
  document.body.classList.toggle('deschis', da);
  $('meniu').setAttribute('aria-expanded', da);
  if (da) strange = setTimeout(() => deschideMeniul(false), 7000); else ascundeVolumul();
}
function strangeButoanele(da) {
  document.body.classList.toggle('strans', da);
  deschideMeniul(false);
}

function porneste(aleasa, r) {
  arataReset(false);
  opreste();
  svg.replaceChildren();
  scena = aleasa;
  runda = r;
  progres.inceputa(scena.id, runda);
  strangeButoanele(true);
  $('proba').hidden = !PROBA;
  document.body.classList.remove('la-acasa');
  $('acasa').hidden = $('runde').hidden = $('ajutor').hidden = $('sari').hidden = false;
  if (scena.runde === 1) $('runde').hidden = $('sari').hidden = true; // joc liber, fără runde
  // Numărul rundei stă pe buton, în aceleași culori ca bulinele.
  $('etapa').hidden = scena.runde === 1;
  $('etapa').textContent = runda + 1;
  $('etapa').classList.toggle('facuta', progres.stadiu(scena.id, scena.runde).facute.includes(runda));
  $('meniu').setAttribute('aria-label', scena.runde === 1 ? 'Butoane' : `Butoane, runda ${runda + 1} din ${scena.runde}`);
  ajutat = 0;
  replici.uita();
  arataDevreme(runda === 0);
  scena.porneste(svg, { voce: replici, runda, gata, acasa });
}

// O rundă terminată o pornește pe următoarea. După ultima, bulinele sar de bucurie și nimic nu pornește singur.
function gata() {
  progres.terminata(scena.id, runda);
  if (runda + 1 < scena.runde) { porneste(scena, runda + 1); return; }
  alegeRunda(true);
  artificii(svg);
}

function alegeRunda(final = false) {
  opreste();
  strangeButoanele(false);
  voce.taci();
  $('proba').hidden = $('runde').hidden = $('ajutor').hidden = $('sari').hidden = true;
  arataReset(true);
  arataRunde(svg, { joc: scena.id, total: scena.runde, facute: progres.citeste(scena.id, scena.runde).facute, acum: final ? -1 : runda, final, alege: (r) => porneste(scena, r) });
}

function acasa() {
  opreste();
  strangeButoanele(false);
  const venit = !!scena;
  scena = null;
  replici.uita();
  $('proba').hidden = $('acasa').hidden = $('runde').hidden = $('ajutor').hidden = $('sari').hidden = true;
  document.body.classList.add('la-acasa');
  arataReset(true);
  arataAcasa(svg, (id) => {
    const s = SCENE.find((q) => q.id === id);
    intra(s, progres.citeste(id, s.runde).urmatoarea);
  }, Object.fromEntries(SCENE.filter((s) => s.runde > 1).map((s) => [s.id, { total: s.runde, ...progres.stadiu(s.id, s.runde) }])));
  if (venit) voce.spune('acasa-cere');
}

async function intra(aleasa, r) {
  // Jocul pornește chiar dacă sunetul nu răspunde.
  await Promise.race([deblocheaza().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
  voce.pregateste([...REPLICI, ...SCENE.flatMap((s) => [`ajutor-${s.id}`, ...s.replici])]);
  porneste(aleasa, r);
}

$('meniu').addEventListener('pointerup', () => deschideMeniul(!document.body.classList.contains('deschis')));
// Cât se folosesc butoanele, meniul rămâne deschis; o atingere pe joc îl strânge.
for (const id of ['repeta', 'volum', 'ajutor']) $(id).addEventListener('pointerdown', () => { if (document.body.classList.contains('deschis')) deschideMeniul(true); });
svg.addEventListener('pointerdown', () => deschideMeniul(false), true);
$('acasa').addEventListener('pointerup', acasa);
$('runde').addEventListener('pointerup', () => alegeRunda());
$('pas').addEventListener('click', () => scena?.pas());
// Ajutorul: întâi explică și arată gestul; la a doua atingere face pasul, ca nimeni să nu rămână blocat.
$('ajutor').addEventListener('pointerup', () => {
  if (!scena) return;
  const acum = performance.now();
  if (ajutat && acum - ajutat < 1200) return; // două atingeri grăbite nu dau răspunsul
  if (ajutat) { ajutat = 0; scena.pas(); return; }
  ajutat = acum;
  voce.spune(`ajutor-${scena.id}`, false);
  replici.deseneaza();
  arataAcum();
});
svg.addEventListener('pointerdown', () => { ajutat = 0; ascundeCerinta(svg); }, true);
$('sari').addEventListener('pointerup', () => {
  if (!scena) return;
  if (runda + 1 < scena.runde) porneste(scena, runda + 1); else alegeRunda();
});
// Alt copil, de la zero: trebuie ținut apăsat două secunde, ca un copil să nu șteargă din greșeală.
// Pe ecranul de acasă șterge tot; pe ecranul cu buline, doar jocul acela.
const textReset = $('reset').querySelector('span');
const lasaReset = () => { clearTimeout(ceas); $('reset').classList.remove('tine'); };
function vorbesteReset(text) {
  textReset.textContent = text;
  $('reset').classList.add('spune');
  clearTimeout(ascunde);
  ascunde = setTimeout(() => $('reset').classList.remove('spune'), 3000);
}
function arataReset(da) {
  lasaReset();
  $('reset').classList.remove('spune');
  $('reset').hidden = !da;
}
$('reset').addEventListener('pointerdown', () => {
  lasaReset();
  vorbesteReset(scena ? 'Ține apăsat: jocul acesta o ia de la zero' : 'Ține apăsat: toate jocurile o iau de la zero');
  $('reset').classList.add('tine');
  ceas = setTimeout(() => {
    if (scena) { progres.stergeJoc(scena.id); runda = 0; alegeRunda(); } else { progres.sterge(); acasa(); }
    lasaReset();
    bravo();
    vorbesteReset('Gata, de la zero!');
  }, 2000);
});
for (const tip of ['pointerup', 'pointercancel', 'pointerleave']) $('reset').addEventListener(tip, lasaReset);
// Difuzorul mare: repetă cerința și arată pentru câteva secunde volumul.
let inchide = null;
function arataVolumul(v) {
  $('volum').style.setProperty('--v', v);
  $('volum').setAttribute('aria-valuenow', Math.round(v * 100));
  $('repeta').classList.toggle('mut', !v);
}
const ascundeVolumul = () => { clearTimeout(inchide); $('volum').hidden = true; };
function tineVolumul() { clearTimeout(inchide); $('volum').hidden = false; inchide = setTimeout(ascundeVolumul, 4000); }
arataVolumul(volum());
$('repeta').addEventListener('pointerup', async () => {
  tineVolumul();
  await deblocheaza();
  replici.repeta();
});
const dupaDeget = (e) => { const r = $('volum').getBoundingClientRect(), m = 26; arataVolumul(puneVolumul(Math.max(0, Math.min(1, (r.bottom - m - e.clientY) / (r.height - 2 * m))))); tineVolumul(); };
$('volum').addEventListener('pointerdown', (e) => { $('volum').setPointerCapture(e.pointerId); dupaDeget(e); });
$('volum').addEventListener('pointermove', (e) => { if ($('volum').hasPointerCapture(e.pointerId)) dupaDeget(e); });
$('volum').addEventListener('pointerup', async () => { await deblocheaza(); if (volum()) ia(); });
$('volum').addEventListener('keydown', (e) => {
  const pas = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1 }[e.key];
  if (pas) { arataVolumul(puneVolumul(volum() + pas)); tineVolumul(); }
});
svg.addEventListener('pointerdown', ascundeVolumul, true);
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

// La sfârșit, după ce toate butoanele sunt gata.
if (DIRECT) {
  $('start').hidden = false;
  $('start').addEventListener('pointerup', () => { $('start').hidden = true; intra(DIRECT, Math.max(0, Math.min(DIRECT.runde, Number(cereri.get('runda')) || 1) - 1)); });
} else acasa();

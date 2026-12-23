import { arataAcum, arataDevreme } from './indiciu.js';
import { arataCerinta, ascundeCerinta } from './cerinte.js';
import { deblocheaza, opresteBucle, bravo, ia, volum, puneVolumul } from './sunet.js';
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
import curse from './scene/curse.js';
import casa from './scene/casa.js';
import { arataAcasa, REPLICI } from './acasa.js';

const SCENE = [roti, cate, remorca, perechi, ridica, rampa, drum, defect, motor, desfa, curse, casa];
const cereri = new URLSearchParams(location.search);
// ?scena=cate&runda=3 pornește direct o rundă; ?proba arată butoanele de salt (pe laptop apar mereu).
const DIRECT = SCENE.find((s) => s.id === cereri.get('scena'));
const PROBA = cereri.has('proba') || ['localhost', '127.0.0.1'].includes(location.hostname);
const $ = (id) => document.getElementById(id);
const svg = $('scena');
// Cerința se aude (dacă există voce) și se vede. Reacțiile doar se aud.
let ceruta = null;
const replici = {
  spune(id, cerinta = true) { voce.spune(id, cerinta); if (cerinta) { ceruta = id; arataCerinta(svg, id); } },
  repeta() { voce.repeta(); if (scena && ceruta) arataCerinta(svg, ceruta); },
};
let scena = null, runda = 0, ajutat = 0, ceas = null, ascunde = null;

// Oprește indiciile și toate animațiile și replicile programate.
function opreste() {
  scena?.opreste();
  opresteBucle();
  gsap.globalTimeline.getChildren().forEach((t) => t.kill());
}

function porneste(aleasa, r) {
  arataReset(false);
  opreste();
  svg.replaceChildren();
  scena = aleasa;
  runda = r;
  progres.inceputa(scena.id, runda);
  $('proba').hidden = !PROBA;
  $('repeta').classList.remove('mic');
  $('acasa').hidden = $('runde').hidden = $('ajutor').hidden = $('sari').hidden = false;
  ajutat = 0;
  ceruta = null;
  arataDevreme(runda === 0);
  scena.porneste(svg, { voce: replici, runda, gata, acasa });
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
  $('proba').hidden = $('runde').hidden = $('ajutor').hidden = $('sari').hidden = true;
  arataReset(true);
  arataRunde(svg, { joc: scena.id, total: scena.runde, facute: progres.citeste(scena.id, scena.runde).facute, acum: runda, alege: (r) => porneste(scena, r) });
}

function acasa() {
  opreste();
  const venit = !!scena;
  scena = null;
  $('proba').hidden = $('acasa').hidden = $('runde').hidden = $('ajutor').hidden = $('sari').hidden = true;
  $('repeta').classList.add('mic');
  arataReset(true);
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
svg.addEventListener('pointerdown', () => { ajutat = 0; ascundeCerinta(svg); }, true);
$('sari').addEventListener('pointerup', () => {
  if (!scena) return;
  if (runda + 1 < scena.runde) porneste(scena, runda + 1); else acasa();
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
    if (scena) { progres.stergeJoc(scena.id); runda = 0; alegeRunda(); } else progres.sterge();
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

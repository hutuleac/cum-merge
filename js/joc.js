import { arataAcum, arataDevreme, arataSemne } from './indiciu.js';
import { arataCerinta, ascundeCerinta } from './cerinte.js';
import { deblocheaza, opresteTot, bravo, ia, volum, puneVolumul } from './sunet.js';
import * as voce from './voce.js';
import * as text from './text.js';
import { cuDesene } from './replici.js';
import * as progres from './progres.js';
import { arataRunde, arataUrmeaza } from './runde.js';
import { planseaza, eGata } from './poze.js';
import { arataGarajul, antetul, ascultaAntetul } from './garaj.js';
import { artificii } from './sarbatoare.js';
import { rundaDeAcum, pasAlegere, inchideAlegerea } from './alegere.js';
import { imbracaTot, sterge as uitaAlesele } from './alegeri.js';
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
import harta from './scene/harta.js';
import robot from './scene/robot.js';
import ferma from './scene/ferma.js';
import semafor from './scene/semafor.js';
import statia from './scene/statia.js';
import convoi from './scene/convoi.js';
import forme from './scene/forme.js';
import construiesc from './scene/construiesc.js';
import blocul from './scene/blocul.js';
import oras from './scene/oras.js';
import masina from './scene/masina.js';
import lift from './scene/lift.js';
import { arataAcasa, arataDosar, DOSARE, dosarulLui } from './acasa.js';

const SCENE = [roti, lift, cate, scade, remorca, perechi, ridica, statia, convoi, rampa, drum, robot, defect, motor, masina, desfa, curse, casa, bloc, ferma, forme, construiesc, blocul, oras, liber, harta, semafor];
const cereri = new URLSearchParams(location.search);
// ?scena=cate&runda=3 pornește direct o rundă (la jocul cu garaj, &masina=otel&runda=3; fără `masina`, garajul); ?proba arată butoanele de salt (pe laptop apar mereu).
imbracaTot();
const DIRECT = SCENE.find((s) => s.id === cereri.get('scena'));
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const PROBA = cereri.has('proba') || LOCAL;
// Fără internet (sw.js). Pe laptop doar cu ?offline; prin tableta.py (http) browserul nu îl are.
if ('serviceWorker' in navigator && (!LOCAL || cereri.has('offline'))) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }));
}
const $ = (id) => document.getElementById(id);
const svg = $('scena');
const replici = cuDesene(voce, (id) => arataCerinta(svg, id), { cate: (id) => progres.vazut(scena.id, id), inca: (id) => progres.incaVazut(scena.id, id) }, text.cere);
// `parte`: mașina aleasă, la jocul cu garaj (`scena.parti`); fiecare are rundele și progresul ei.
let scena = null, parte = null, runda = 0, ajutat = 0, ceas = null, ascunde = null;

const cheie = () => progres.cheia(scena.id, parte), totalul = () => (parte ?? scena).runde;
const stadii = (s) => s.parti.map((p) => ({ total: p.runde, ...progres.stadiu(progres.cheia(s.id, p), p.runde) }));

// Jocurile în care apar semnele discrete dinaintea mâinii (`js/mana.js`). La unul nou, `arata` trece prin `arataMana` sau `arataUna`.
const CU_SEMNE = ['drum', 'harta', 'robot', 'statia', 'rampa'];

// Oprește indiciile și toate animațiile și replicile programate.
function opreste() {
  intreRunde = false;
  scena?.opreste();
  inchideAlegerea();
  opresteTot();
  text.uita();
  gsap.globalTimeline.getChildren().forEach((t) => t.kill());
}

// Două butoane, la fel peste tot: săgeata face un singur pas înapoi (joc, runde, garaj, dosar, acasă), căsuța duce direct acasă.
// Căsuța nu apare când săgeata duce tot acolo.
let peEcran = 'acasa';
function pasulInapoi() {
  if (peEcran === 'joc' && scena.runde !== 1) return alegeRunda;
  if (peEcran === 'runde' && parte) return () => garajul(scena);
  const d = scena && dosarulLui(scena.id);
  return d ? () => dosar(d) : acasa;
}
function ecranul(care) {
  peEcran = care;
  $('inapoi').hidden = care === 'acasa';
  $('acasa').hidden = pasulInapoi() === acasa;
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

function porneste(aleasa, r, p = null) {
  arataReset(false);
  opreste();
  svg.replaceChildren();
  scena = aleasa;
  parte = p;
  if (totalul() > 1) planseaza(plansa());
  runda = r;
  progres.inceputa(cheie(), runda);
  strangeButoanele(true);
  $('proba').hidden = !PROBA;
  document.body.classList.remove('la-acasa');
  $('ajutor').hidden = false;
  $('sari').hidden = scena.runde === 1; // joc liber, fără runde
  ecranul('joc');
  // Numărul rundei stă pe buton, în aceleași culori ca bulinele.
  $('etapa').hidden = scena.runde === 1;
  $('etapa').textContent = runda + 1;
  $('etapa').classList.toggle('facuta', progres.stadiu(cheie(), totalul()).facute.includes(runda));
  $('meniu').setAttribute('aria-label', scena.runde === 1 ? 'Butoane' : `Butoane, runda ${runda + 1} din ${totalul()}`);
  ajutat = 0;
  replici.uita();
  arataDevreme(runda === 0);
  arataSemne(CU_SEMNE.includes(scena.id));
  rundaDeAcum(scena.id, runda, replici);
  scena.porneste(svg, { voce: replici, runda, gata, acasa, parte });
}

// Planșa cu imaginile rundelor: a jocului sau a mașinii din garaj.
const plansa = () => scena.id + (parte ? `-${parte.id}` : '');
let intreRunde = false; // cât se vede ce urmează, scena veche e deja oprită

// O rundă terminată o pornește pe următoarea. După ultima, bulinele sar de bucurie și nimic nu pornește singur.
function gata() {
  progres.terminata(cheie(), runda);
  if (runda + 1 < totalul()) {
    // Întâi o imagine cu ce urmează; dacă planșa nu s-a încărcat, runda pornește direct.
    if (!eGata(plansa())) { porneste(scena, runda + 1, parte); return; }
    opreste();
    $('trei').hidden = true;
    intreRunde = true;
    arataUrmeaza(svg, { plansa: plansa(), total: totalul(), runda: runda + 1, gata: () => porneste(scena, runda + 1, parte) });
    return;
  }
  if (parte) {
    // Mașina gata se întoarce în garaj, cu bifa ei; dacă a sărit runde, vede bulinele rămase.
    if (!progres.stadiu(cheie(), totalul()).gata) { alegeRunda(); return; }
    garajul(scena, parte.id);
    if (progres.stadiuParti(scena.id, scena.parti).gata) artificii(svg);
    return;
  }
  alegeRunda(true);
  artificii(svg);
}

function laAles() {
  opreste();
  strangeButoanele(false);
  voce.taci();
  document.body.classList.remove('la-acasa');
  $('proba').hidden = $('ajutor').hidden = $('sari').hidden = true;
  arataReset(true);
}

// Garajul: întâi mașina, apoi rundele ei.
function garajul(s, abia) {
  laAles();
  scena = s;
  parte = null;
  ecranul('garaj');
  replici.uita();
  s.incalzeste();
  arataGarajul(svg, { joc: s.id, parti: s.parti, stadii: stadii(s), abia, alege: alegeMasina });
  if (!abia) replici.spune(`${s.id}-alege`);
}
// Mașina atinsă își arată bulinele, cu locul la care a rămas.
function alegeMasina(id) {
  parte = scena.parti.find((p) => p.id === id);
  runda = progres.citeste(cheie(), parte.runde).urmatoarea;
  scena.incalzeste(parte);
  alegeRunda();
}

function alegeRunda(final = false) {
  laAles();
  ecranul('runde');
  planseaza(plansa());
  arataRunde(svg, { joc: scena.id, plansa: plansa(), total: totalul(), facute: progres.citeste(cheie(), totalul()).facute, acum: final ? -1 : runda, final, alege: (r) => porneste(scena, r, parte), antet: parte ? antetul(scena.id, scena.parti, stadii(scena), parte.id) : undefined });
  if (parte) ascultaAntetul(svg, alegeMasina);
}

const intraIn = (id) => { const s = SCENE.find((q) => q.id === id); if (s.parti) intra(s); else intra(s, progres.citeste(id, s.runde).urmatoarea); };
const toateStadiile = () => Object.fromEntries(SCENE.filter((s) => s.runde > 1).map((s) => [s.id, s.parti ? { total: s.parti.length, ...progres.stadiuParti(s.id, s.parti) } : { total: s.runde, ...progres.stadiu(s.id, s.runde) }]));
function iese() {
  opreste();
  strangeButoanele(false);
  scena = parte = null;
  replici.uita();
  $('proba').hidden = $('ajutor').hidden = $('sari').hidden = true;
}
function acasa() {
  const venit = !!scena;
  iese();
  ecranul('acasa');
  document.body.classList.add('la-acasa');
  arataReset(true);
  arataAcasa(svg, (id) => (DOSARE[id] ? dosar(id) : intraIn(id)), toateStadiile());
  if (venit) voce.spune('acasa-cere');
}
// Dosarele: construim, numere.
function dosar(id) {
  iese();
  document.body.classList.remove('la-acasa');
  ecranul('dosar');
  arataReset(false);
  arataDosar(svg, intraIn, toateStadiile(), id);
}

async function intra(aleasa, r, p) {
  // Jocul pornește chiar dacă sunetul nu răspunde.
  await Promise.race([deblocheaza().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
  voce.pregateste(aleasa.id, [`ajutor-${aleasa.id}`, ...aleasa.replici]);
  if (aleasa.parti && !p) garajul(aleasa); else porneste(aleasa, r, p);
}

$('meniu').addEventListener('pointerup', () => deschideMeniul(!document.body.classList.contains('deschis')));
// Cât se folosesc butoanele, meniul rămâne deschis; o atingere pe joc îl strânge.
for (const id of ['repeta', 'volum', 'ajutor']) $(id).addEventListener('pointerdown', () => { if (document.body.classList.contains('deschis')) deschideMeniul(true); });
svg.addEventListener('pointerdown', () => deschideMeniul(false), true);
$('acasa').addEventListener('pointerup', () => acasa());
$('inapoi').addEventListener('pointerup', () => pasulInapoi()());
// Un pas de ales deschis peste joc are întâietate.
const pas = () => { if (!pasAlegere()) scena?.pas(); };
$('pas').addEventListener('click', () => { if (!intreRunde) pas(); });
// Ajutorul: întâi explică și arată gestul; la a doua atingere face pasul, ca nimeni să nu rămână blocat.
$('ajutor').addEventListener('pointerup', () => {
  if (!scena || intreRunde) return;
  const acum = performance.now();
  if (ajutat && acum - ajutat < 1200) return; // două atingeri grăbite nu dau răspunsul
  if (ajutat) { ajutat = 0; pas(); return; }
  ajutat = acum;
  voce.spune(`ajutor-${scena.id}`, false);
  replici.deseneaza();
  arataAcum();
});
svg.addEventListener('pointerdown', () => { ajutat = 0; ascundeCerinta(svg); }, true);
$('sari').addEventListener('pointerup', () => {
  if (!scena) return;
  if (runda + 1 < totalul()) porneste(scena, runda + 1, parte); else alegeRunda();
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
  vorbesteReset(parte ? 'Ține apăsat: mașina aceasta o ia de la zero' : scena ? 'Ține apăsat: jocul acesta o ia de la zero' : 'Ține apăsat: toate jocurile o iau de la zero');
  $('reset').classList.add('tine');
  ceas = setTimeout(() => {
    if (scena?.parti && !parte) { for (const p of [null, ...scena.parti]) progres.stergeJoc(progres.cheia(scena.id, p)); garajul(scena); }
    else if (scena) { progres.stergeJoc(cheie()); runda = 0; alegeRunda(); } else { progres.sterge(); uitaAlesele(); acasa(); }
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
  $('start').addEventListener('pointerup', () => { $('start').hidden = true; const p = DIRECT.parti?.find((q) => q.id === cereri.get('masina')); intra(DIRECT, Math.max(0, Math.min((p ?? DIRECT).runde, Number(cereri.get('runda')) || 1) - 1), p); });
} else acasa();

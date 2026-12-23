import { deblocheaza, opresteBucle } from './sunet.js';
import * as voce from './voce.js';
import * as progres from './progres.js';
import roti from './scene/roti.js';
import cate from './scene/cate.js';
import { remorca, perechi } from './aduna.js';
import ridica from './scene/ridica.js';
import rampa from './scene/rampa.js';
import drum from './scene/drum.js';
import defect from './scene/defect.js';
import motor from './scene/motor.js';
import { arataAcasa, REPLICI } from './acasa.js';

const SCENE = [roti, cate, remorca, perechi, ridica, rampa, drum, defect, motor];
const cereri = new URLSearchParams(location.search);
// ?scena=cate pornește direct o scenă; ?proba arată butoanele de salt (pe laptop apar mereu).
const DIRECT = SCENE.find((s) => s.id === cereri.get('scena'));
const PROBA = cereri.has('proba') || ['localhost', '127.0.0.1'].includes(location.hostname);
const $ = (id) => document.getElementById(id);
const svg = $('scena');
let scena = null, locAcum = null;

// Oprește indiciile și toate animațiile și replicile programate.
function opreste() {
  scena?.opreste();
  opresteBucle();
  gsap.globalTimeline.getChildren().forEach((t) => t.kill());
}

function porneste(aleasa, loc = null) {
  opreste();
  svg.replaceChildren();
  scena = aleasa;
  const salveaza = (l) => { locAcum = l; progres.salveaza({ scena: scena.id, loc: l }); };
  salveaza(loc);
  $('proba').hidden = !PROBA;
  $('repeta').hidden = !voce.ARE_VOCE;
  $('acasa').hidden = false;
  scena.porneste(svg, { voce, loc, salveaza, gata });
}

// Final adevărat: după un joc ne întoarcem acasă și nimic nu pornește singur.
function gata() {
  progres.sterge();
  acasa();
}

function acasa() {
  opreste();
  const venit = !!scena;
  scena = null;
  $('proba').hidden = $('repeta').hidden = $('acasa').hidden = true;
  arataAcasa(svg, (id) => {
    // Un joc întrerupt continuă de unde a rămas.
    const ramas = progres.citeste();
    intra(SCENE.find((s) => s.id === id), ramas?.scena === id ? ramas.loc : null);
  });
  if (venit) voce.spune('acasa-cere');
}

async function intra(aleasa, loc) {
  // Jocul pornește chiar dacă sunetul nu răspunde.
  await Promise.race([deblocheaza().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
  voce.pregateste([...REPLICI, ...SCENE.flatMap((s) => s.replici)]);
  porneste(aleasa, loc);
}

if (DIRECT) {
  $('start').hidden = false;
  $('start').addEventListener('pointerup', () => { $('start').hidden = true; intra(DIRECT); });
} else acasa();
$('acasa').addEventListener('pointerup', acasa);
$('pas').addEventListener('click', () => scena?.pas());
$('sari').addEventListener('click', () => {
  if (!scena) return;
  const loc = scena.urmatorul?.(locAcum);
  if (loc) porneste(scena, loc); else gata();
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

// Părțile mașinii răspund la atingere: ursul râde, claxonul sună, farul clipește.
// Doar sunet și mișcare: o replică ar întrerupe cerința.
import * as sunet from './sunet.js';

const zona = (parte, x, y, w, h) => `<rect class="atins viu" data-parte="${parte}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;

const RASPUNS = {
  urs() {
    // Uneori râde, uneori strănută de-i zboară șapca.
    if (Math.random() < 0.35) { sunet.stranut(); sapcaZboara(document, 0.3); return; }
    sunet.hihi();
    gsap.fromTo('#cap', { rotation: -7, transformOrigin: '50% 100%' }, { rotation: 7, duration: 0.12, repeat: 5, yoyo: true, onComplete: () => gsap.set('#cap', { rotation: 0 }) });
    gsap.fromTo('#sapca', { y: 0 }, { y: -30, duration: 0.18, repeat: 1, yoyo: true, ease: 'power2.out' });
  },
  claxon() { sunet.claxonDeJoaca(); gsap.fromTo('#masina .volan', { opacity: 0.4 }, { opacity: 1, duration: 0.3 }); },
  far() { sunet.clic(); gsap.fromTo('#masina .far', { scale: 1.7, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5 }); },
};

// Șapca zboară, se învârte și aterizează strâmb; abia apoi se îndreaptă.
export function sapcaZboara(unde, dupa = 0) {
  const el = unde.querySelector('#sapca');
  if (!el) return;
  gsap.killTweensOf(el);
  gsap.timeline({ delay: dupa })
    .set(el, { transformOrigin: '50% 100%' })
    .call(sunet.sus)
    .to(el, { y: -150, rotation: 400, duration: 0.45, ease: 'power2.out' })
    .to(el, { y: 0, rotation: 742, duration: 0.45, ease: 'power2.in' })
    .call(sunet.boing)
    .to(el, { y: -8, duration: 0.1, yoyo: true, repeat: 1 })
    .to(el, { rotation: 720, duration: 0.4, ease: 'back.out(3)' }, '+=0.7')
    .set(el, { rotation: 0 });
}

// `altfel(parte)` schimbă răspunsul unei părți (un far ars nu clipește). `mica`: mașina e prea mică pentru trei zone.
export function atingeri(svg, { activ, altfel = () => null, mica = false }) {
  const masina = svg.querySelector('#masina');
  masina.insertAdjacentHTML('beforeend', mica ? zona('claxon', -260, -230, 520, 300) : zona('claxon', -100, -94, 200, 130) + zona('urs', -90, -234, 150, 140) + zona('far', 130, -120, 140, 130));
  masina.addEventListener('pointerdown', (e) => {
    const parte = e.target.dataset?.parte;
    if (parte && activ()) (altfel(parte) ?? RASPUNS[parte])();
  });
}

// O jucărie de pe hartă sare și scoate un sunet.
export function jucarie(zonaAtinsa, el, suna) {
  zonaAtinsa.addEventListener('pointerdown', () => {
    suna();
    gsap.fromTo(el, { scale: 1, transformOrigin: '50% 100%' }, { scale: 1.16, duration: 0.13, repeat: 3, yoyo: true, overwrite: true });
  });
}

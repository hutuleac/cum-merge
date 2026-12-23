// „Desfă motorul”: singurul joc 3D. Biblioteca se încarcă abia când e ales, ca restul să pornească repede.
import { MANA } from '../desen.js';

let joc = null, rand = 0;
const panza = () => document.getElementById('trei');

export default {
  id: 'desfa',
  runde: 1,
  replici: ['desfa-alege', 'desfa-cauta', 'desfa-piesa', 'desfa-nu', 'desfa-merge', 'desfa-gata-sport', 'desfa-gata-berlina', 'desfa-gata-otel'],

  porneste(svg, { voce, gata, acasa }) {
    const acum = ++rand;
    svg.innerHTML = `<rect class="perete" x="-2000" y="-1500" width="5200" height="4000"/><g transform="translate(566 372)"><g id="asteapta"><circle class="astept" r="44"/></g></g>${MANA}`;
    gsap.set('#mana', { autoAlpha: 0 });
    gsap.to('#asteapta', { rotation: 360, svgOrigin: '0 0', duration: 1.2, repeat: -1, ease: 'none' });
    this.pas = () => joc?.pas();
    Promise.all([import('../trei/joc.js'), import('../trei/masini.js').then((m) => m.incarcaMasinile())]).then(([j]) => {
      if (acum !== rand) return; // a ieșit între timp
      panza().hidden = false;
      joc = j.porneste(svg, panza(), { voce, gata });
      this.stare = joc.stare;
      svg.querySelector('.perete').setAttribute('fill-opacity', 0);
      gsap.killTweensOf('#asteapta');
      svg.querySelector('#asteapta').remove();
    }).catch((e) => {
      // Fără 3D pe acest dispozitiv: înapoi la celelalte jocuri, nu un ecran gol.
      console.warn('Jocul 3D nu pornește:', e);
      if (acum === rand) acasa();
    });
  },

  opreste() {
    rand++;
    joc?.opreste();
    joc = null;
    panza().hidden = true;
  },
};

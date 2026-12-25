// Învelișul oricărui joc 3D: biblioteca și modelele se încarcă abia când e ales, ca restul să pornească repede.
// `modele(runda, parte)`: ce modele îi trebuie; fără el, cele trei mașini. `parti`: mașinile din garaj, fiecare cu rundele ei; `comune`: ce le trebuie tuturor.
import { MANA } from './desen.js';

const panza = () => document.getElementById('trei');

const masinile = () => import('./trei/masini.js').then((m) => m.incarcaMasinile());

export function scena3d({ id, runde, replici, incarca, modele = masinile, parti, comune }) {
  let joc = null, rand = 0;
  return {
    id, runde, replici, parti,

    // Cât copilul alege, se aduce ce va folosi; dacă nu reușește, se încearcă din nou la pornire.
    incalzeste(parte) {
      Promise.all([incarca(), comune?.(), parte && modele(0, parte.id)]).catch(() => {});
    },

    porneste(svg, { voce, gata, acasa, runda, parte }) {
      const acum = ++rand;
      svg.innerHTML = `<rect class="perete" x="-2000" y="-1500" width="5200" height="4000"/><g transform="translate(566 372)"><g id="asteapta"><circle class="astept" r="44"/></g></g>${MANA}`;
      gsap.set('#mana', { autoAlpha: 0 });
      gsap.to('#asteapta', { rotation: 360, svgOrigin: '0 0', duration: 1.2, repeat: -1, ease: 'none' });
      this.pas = () => joc?.pas();
      Promise.all([incarca(), modele(runda, parte?.id)]).then(([j]) => {
        if (acum !== rand) return; // a ieșit între timp
        panza().hidden = false;
        joc = j.porneste(svg, panza(), { voce, gata, runda, masina: parte?.id });
        this.stare = joc.stare;
        this.desenate = joc.desenate;
        this.proba = joc.proba;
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
}

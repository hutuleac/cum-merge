// Cele trei mașini: modele făcute de alți autori (vezi modele/SURSE.md), fără sigle. Botul e spre +x, roțile pe y = 0.
import * as T from '../../lib/three.min.js';
import { M, cuGranulatie } from './unelte.js';

// Materialele din fișier pe care le înlocuim cu ale noastre, după nume; restul rămân cu texturile lor.
const MATERIALE = {
  sport: { paint: M.vopseaAlbastra, glass: M.geam, plate: M.alb, '930_chromes': M.crom, black: M.negru, '930_lights_refraction': M.sticla },
  berlina: { CarPaint: M.vopseaGalbena, Windows: M.geam, Cover: M.lucios, Plastic: M.negru, Exhaust: M.crom, Mirror: M.oglinda, RearLights: M.stop },
  otel: { Base: M.otel, TeslaBlack: M.negru, 'Material.004': M.geam, TeslaFrontLight: M.lumina, TeslaRearLight: M.stop, 'Material.001': M.lumina },
};
const gata = {};

// Forma din fișier e comprimată în numere mici, mărite de nodul ei; pentru granulație ne trebuie mărimea adevărată.
function laScara(o) {
  const g = o.geometry.toNonIndexed(), { position: p, normal: n } = g.attributes, f = (a) => new T.BufferAttribute(Float32Array.from({ length: a.count * 3 }, (_, i) => a.getComponent(Math.floor(i / 3), i % 3)), 3);
  g.setAttribute('position', f(p));
  g.setAttribute('normal', f(n));
  o.updateMatrix();
  g.applyMatrix4(o.matrix);
  o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1);
  return g;
}

function pregateste(id, scena) {
  scena.traverse((o) => {
    if (o.isMesh) {
      const m = MATERIALE[id][o.material.name];
      o.castShadow = o.receiveShadow = true;
      if (m) {
        o.material = m;
        if (m.bumpMap) {
          o.geometry = cuGranulatie(laScara(o));
        }
        if (m.transparent) { o.castShadow = false; o.renderOrder = 1; }
      }
    }
  });
  return scena;
}

// Se încarcă o singură dată; apoi fiecare joc primește o copie care împarte aceleași forme.
export async function incarcaMasinile() {
  const l = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  await Promise.all(Object.keys(MATERIALE).map(async (id) => { gata[id] ??= pregateste(id, (await l.loadAsync(`modele/${id}.glb`)).scene); }));
}
export const masina = (id) => gata[id].clone();
// Unde stă motorul în mașina adevărată: în spate, în față, respectiv la osia din spate.
export const LOC_MOTOR = { sport: [-1.5, 0.6, 0], berlina: [1.35, 0.6, 0], otel: [-1.42, 0.5, 0] };

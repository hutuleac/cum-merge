// Mașinile: modele făcute de alți autori (vezi modele/SURSE.md), fără sigle. Botul e spre +x, roțile pe y = 0.
import * as T from '../../lib/three.min.js';
import { M, cuGranulatie } from './unelte.js';

// La Vision GT, unele fețe privesc înăuntru; se desenează din ambele părți.
const dublu = (m) => Object.assign(m.clone(), { side: 2 });
// Materialele din fișier pe care le înlocuim cu ale noastre, după nume; restul rămân cu texturile lor.
// Girofarurile: două lumini care clipesc pe rând, de cel mult două ori pe secundă fiecare.
const girofar = (color) => new T.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0, emissive: color, emissiveIntensity: 0.4 });
const ROSU = girofar('#d81f1f'), ALBASTRU = girofar('#1f5fe0');
export const clipeste = (t) => { const prima = t % 0.6 < 0.3; ROSU.emissiveIntensity = prima ? 2.4 : 0.15; ALBASTRU.emissiveIntensity = prima ? 0.15 : 2.4; };
const MATERIALE = {
  sport: { paint: M.vopseaAlbastra, glass: M.geam, plate: M.alb, '930_chromes': M.crom, black: M.negru, '930_lights_refraction': M.sticla },
  berlina: { CarPaint: M.vopseaGalbena, Windows: M.geam, Cover: M.lucios, Plastic: M.negru, Exhaust: M.crom, Mirror: M.oglinda, RearLights: M.stop },
  gt3: { Paint: M.vopseaVerde, Paint_2: M.lucios, Windows: M.geam, Light_Cover: M.sticla, Red_Lights: M.stop, White_Lights: M.lumina, Chrome: M.crom, Mirrors: M.oglinda, Rims: M.auriu },
  vision: { 'Material.004': dublu(M.vopseaAlba), 'Material.005': dublu(M.lucios), 'Material.006': dublu(M.stop), 'Material.007': dublu(M.lumina), 'Material.011': dublu(M.lucios), Material: dublu(M.vopseaRosie), 'Material.001': dublu(M.vopseaAlba), 'Material.002': dublu(M.lucios), 'Material.003': dublu(M.vopseaRosie) },
  g80: { 'Material.015': M.vopseaMov, 'Material.018': M.stop, 'Material.019': M.lumina, 'Material.020': M.lucios, 'Material.029': M.crom },
  bronco: { 'car_paint.001': M.vopseaTurcoaz, white_details: M.vopseaAlba, chrome: M.crom, brake_lights: M.stop, glass: M.geamDeschis },
  // Acestea își păstrează texturile.
  jeep: {}, monstru: {}, clasic: {}, tractare: {},
  politie: { Police_Glass_Red: ROSU, Police_Glass_Blue: ALBASTRU }, pompieri: { tepe_lambas: ALBASTRU },
  otel: { Base: M.otel, TeslaBlack: M.negru, 'Material.004': M.geam, TeslaFrontLight: M.lumina, TeslaRearLight: M.stop, 'Material.001': M.lumina },
};
const gata = {}, vin = {};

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
        // Luminile și dungile lipite chiar pe tablă se desenează după ea, altfel le acoperă.
        if (m.emissiveIntensity > 0 && m.emissive?.getHex() || m.color?.equals(M.vopseaRosie.color)) o.renderOrder = 1;
      }
    }
  });
  return scena;
}

// Fiecare mașină se încarcă o singură dată, când e cerută; apoi fiecare joc primește o copie care împarte aceleași forme.
export const VECHI = ['sport', 'berlina', 'otel'];
export const incarcaMasinile = (ids = VECHI) => Promise.all(ids.map((id) => (vin[id] ??= new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).loadAsync(`modele/${id}.glb`)
  .then((f) => { gata[id] = pregateste(id, f.scene); })
  .catch((e) => { delete vin[id]; throw e; })))); // fără internet acum: data viitoare mai încearcă
export const masina = (id) => gata[id].clone();
export const eIncarcata = (id) => !!gata[id];
// Unde stă motorul în mașina adevărată: în spate, în față, respectiv la osia din spate.
export const LOC_MOTOR = { sport: [-1.5, 0.6, 0], berlina: [1.35, 0.6, 0], otel: [-1.42, 0.5, 0] };

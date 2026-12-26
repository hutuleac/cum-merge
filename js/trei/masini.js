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
  // Tricolorul, P1 și camioneta de curse au caroseria vopsită din fișier (`livrea`, desenată de noi).
  tricolor: { plastic: M.negru, silver: M.otelInchis, under: M.negru, vehicle_generic_doorshut__spec: M.negru, glass: M.geam, grill: M.negru, alcantara: M.negru, leather: M.negru, material: M.negru, chrome: M.crom, mirror: M.oglinda, carpet: M.negru, carpet911: M.negru, rwb_bride: M.vopseaRosie, carbontext: M.lucios, belt: M.vopseaRosie, lights_lod0: M.stop, interior_diffuse: M.negru, generic_leather: M.negru, comet_lights: M.lumina, vehiclelights: M.lumina, vehiclelights128: M.lumina, silver2: M.otelInchis, exhaust: M.crom, brakes: M.otelInchis, material_34: M.otel, tyre: M.cauciuc },
  lat: { Paint: M.vopseaPortocalie, Kit_color: M.vopseaPortocalie, Window: M.geam, Visor: M.lucios, Headlights: M.crom, Headlights_N: M.crom, Headlights_glass: M.sticla, Lenses: M.lumina, foggers_glass: M.lumina, Taillights_glass: M.stop, Taillights_glass_N: M.stop, 'Taillights_clear.001': M.sticla, Glossy_black: M.lucios, Rough_black: M.negru, Zero_black: M.negru, Rubber: M.negru, Bumper_mesh: M.negru, Carbon_fiber: M.lucios, Sunroof: M.lucios, Interior_main: M.negru, Leather: M.negru, Soft_plastic: M.negru, Interior_metal: M.otelInchis, Mirror: M.oglinda, material_39: M.otelInchis, Rim_chrome_shelf: M.crom, Brake_disk: M.otelInchis, caliper_main: M.galben, Spacer: M.otelInchis, 'Tire.001': M.cauciuc, Exhaust_tips_metal: M.crom, Exhaust_muffler_metal: M.otelInchis, Tips_inner: M.negru, Blinkers_bulb: M.portocaliu, Main: M.negru, Normals: M.negru, material: M.negru },
  balena: { 'Material.001': M.vopseaRosie, 'Material.002': M.negru, 'Material.007': M.lumina, 'Material.006': M.stop, 'Material.011': M.stop, 'Material.012': M.sticla, 'Material.009': M.lucios, 'Material.010': M.sticla, 'Material.014': M.geam, 'Material.005': M.crom, 'Material.008': M.cauciuc },
  chiron: { Paint: M.vopseaAlbastra, 'Black.001': M.negru, 'Black.002': M.lucios, material: M.lucios, Red_Lights: M.stop, White_Lights: M.lumina, Mirrors: M.oglinda, Windows: M.geam, Interior: M.negru, Chrome: M.crom, Disk: M.otelInchis, Tire: M.cauciuc, Rims: M.otel, Caliper: M.albastru },
  p1: { Carbon: M.lucios, Vents: M.negru, plastic: M.negru, headlight_inside: M.lucios, headlight_inside_strips: M.lumina, headlight_inside_black: M.negru, headlight_glass: M.sticla, headlight_light: M.lumina, headlight_inside_glass: M.sticla, tires: M.cauciuc, rims: M.lucios, disk: M.otelInchis, disk_circles: M.otelInchis, brake: M.galben, exhaust: M.crom, exhaust_box: M.otelInchis, back_extra_3_lights: M.stop, tail_light_black: M.negru, tail_light_glass: M.sticla, tail_light_light1: M.stop, tail_light_light2: M.stop, tail_light_light13: M.stop, tail_light_light4: M.stop, wing: M.lucios, windshieldwindows: M.geam, interior: M.negru, tail_light_inside: M.negru, side_mirrors: M.lucios, side_mirrors_glass: M.oglinda },
  testarossa: { material: M.vopseaRosie, Black_main: M.negru, Blackest_black: M.negru, White_interior: M.negru, metal: M.crom, rims: M.otel, Tires: M.cauciuc, Lights: M.lumina, Orange_lights: M.portocaliu, Red_light: M.stop, Glass: M.geam, mirror: M.oglinda },
  ccx: { body_color: M.vopseaAlbastra, carbon_fibre: M.lucios, black_metallic: M.negru, engine: M.otelInchis, exhuast: M.crom, glass: M.geam, silver: M.crom, lights: M.lumina, sticla: M.sticla, stop: M.stop, Mesh: M.negru, mirror: M.oglinda, brake_calipers: M.galben, interior: M.negru, leather: M.negru, rubber: M.negru, rims: M.otel, tyre: M.cauciuc, brake_dics: M.otelInchis },
  countach: { BodyMetal: M.vopseaAlba, HoodInterior: M.negru, Black: M.negru, SignalLights: M.stop, Windows: M.geam, Undermetal: M.otelInchis, HeadlightMetal: M.crom, Metal: M.otelInchis, HeadlightGlass: M.sticla, Seating: M.negru, Interior: M.negru, SteeringWheel: M.negru, DashControls: M.negru, Lights: M.lumina, Mirrors: M.oglinda, Handles: M.negru, Tires: M.cauciuc, WheelMetal: M.otel },
  cursier: { glass: M.geam, glass_black: M.lucios, rahnma: M.negru, separ: M.negru, front_light: M.lumina, light_back: M.stop, inside_body: M.negru, dashbord: M.negru, farman: M.negru, miror: M.oglinda, material: M.lucios, ring: M.auriu, ring_plus: M.lucios, lastik: M.cauciuc },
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

// Pânza 3D din spatele desenului: lumină, podea, cameră, ce atinge degetul.
import * as T from '../../lib/three.min.js';
import { corp, cutie, grup } from './unelte.js';
import { punctSvg } from '../atinge.js';
import { creeazaCerul, mediuAfara } from './cer.js';

const PRIVIRE = 30, RAPORT = 1133 / 744;
let randare = null, mediu = null, afaraMediu = null, atelierMediu = null;

let atelier = null; // fotografia HDR, comună jocurilor din atelier
export async function incarcaAtelierul() {
  if (atelier) return;
  const t = await new T.HDRLoader().loadAsync('texturi/atelier.hdr'), d = t.image.data, { fromHalfFloat: din, toHalfFloat: inapoi } = T.DataUtils;
  // Neoanele din fotografie bat în verde: balansul de alb le aduce la alb.
  for (let i = 0; i < d.length; i += 4) { d[i] = inapoi(Math.min(65000, din(d[i]) * 1.01)); d[i + 1] = inapoi(din(d[i + 1]) * 0.9); }
  atelier = t;
}

// O încăpere simplă cu geamuri luminoase, ca metalul să aibă ce oglindi.
function camera() {
  const s = new T.Scene(), alb = (i) => new T.MeshBasicMaterial({ color: new T.Color(i, i, i) });
  s.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: '#8fa3a6', side: 1 })));
  for (const [l, h, x, y, z, i] of [[8, 0.1, 0, 5.8, 0, 9], [0.1, 5, -9.8, 2, 2, 6], [0.1, 5, 9.8, 1, -3, 4], [6, 3, 1, 2, 9.8, 3]]) {
    const o = new T.Mesh(new T.BoxGeometry(l, h, l > 1 && h > 1 ? 0.1 : 7), alb(i));
    o.position.set(x, y, z);
    s.add(o);
  }
  return s;
}

// `departe`: până unde vede camera; `umbre`: cât se întind umbrele în jurul punctului luminat, în metri. `afara`: cer adevărat, cu nori și vreme, în loc de încăpere. `atelier`: fotografia adusă de `incarcaAtelierul()` luminează scena și se vede neclar în spate.
export function creeazaLumea(svg, panza, { departe = 60, umbre = 6, cer = '#d8ebe9', podeaGoala = true, afara = false, atelier: inAtelier = false } = {}) {
  if (!randare) {
    randare = new T.WebGLRenderer({ canvas: panza, antialias: true });
    randare.toneMapping = 7; // neutru: culorile lacului rămân pline, nu se spală spre alb
    randare.toneMappingExposure = 0.95;
    randare.shadowMap.enabled = true;
    randare.localClippingEnabled = true;
    const p = new T.PMREMGenerator(randare);
    mediu = p.fromScene(camera(), 0.03).texture;
    p.dispose();
  }
  const scena = new T.Scene(), ochi = new T.PerspectiveCamera(PRIVIRE, 1, 0.1, departe), masa = new T.Group();
  scena.background = new T.Color(cer);
  scena.environment = afara ? (afaraMediu ??= mediuAfara(randare)) : mediu;
  scena.environmentIntensity = 0.75;
  if (inAtelier && atelier) {
    if (!atelierMediu) { const p = new T.PMREMGenerator(randare); atelierMediu = p.fromEquirectangular(atelier).texture; p.dispose(); }
    scena.background = scena.environment = atelierMediu;
    scena.backgroundBlurriness = 0.1;
    scena.environmentIntensity = 0.9;
    scena.backgroundIntensity = 0.55;
  }
  const soare = new T.DirectionalLight('#fff3dc', 2.1);
  soare.position.set(3.5, 7, 5);
  soare.castShadow = true;
  soare.shadow.mapSize.setScalar(umbre > 6 ? 2048 : 1024);
  Object.assign(soare.shadow.camera, { left: -umbre, right: umbre, top: umbre, bottom: -umbre, far: umbre * 3.4 });
  soare.shadow.normalBias = 0.03;
  const plin = new T.HemisphereLight('#ffffff', '#c9b896', 0.5);
  const podea = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.2 }));
  podea.rotation.x = -Math.PI / 2;
  podea.receiveShadow = true;
  podea.visible = podeaGoala;
  scena.add(soare, soare.target, plin, podea, ochi);
  const cerul = afara && creeazaCerul({ scena, soare, plin });
  if (afara) soare.shadow.radius = 2.5;
  ochi.add(masa); // ce stă pe masă rămâne pe loc când camera se apropie
  ochi.position.set(0, 2.3, 9.4);
  const tinta = new T.Vector3(0, 1, 0);

  let pixeli = 2;
  function masoara() {
    const l = innerWidth, h = innerHeight, a = l / h;
    randare.setPixelRatio(Math.min(devicePixelRatio, pixeli));
    randare.setSize(l, h, false);
    ochi.aspect = a;
    // Aceeași parte din scenă încape ca în desenul SVG, orice formă are ecranul.
    ochi.fov = a >= RAPORT ? PRIVIRE : (2 * Math.atan(Math.tan((PRIVIRE * Math.PI) / 360) * (RAPORT / a)) * 180) / Math.PI;
    ochi.updateProjectionMatrix();
  }
  masoara();
  addEventListener('resize', masoara);
  const deseneaza = () => { ochi.lookAt(tinta); randare.render(scena, ochi); };

  const raza = new T.Raycaster(), v2 = new T.Vector2();
  const spre = (e) => { v2.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); ochi.updateMatrixWorld(); raza.setFromCamera(v2, ochi); return raza; };
  return {
    // Pentru dispozitive care nu țin pasul (vezi js/calitate.js).
    calitate(c) { pixeli = c.pixeli; soare.castShadow = c.umbre; masoara(); },
    T, scena, masa, ochi, tinta, deseneaza, cerul, desenate: () => randare.info.render,
    // Umbrele urmăresc acțiunea când scena e mai mare decât ele.
    lumineaza(x, y = 0) { soare.target.position.set(x, y, 0); soare.position.set(x + umbre * 0.58, y + umbre * 1.17, umbre * 0.83); },
    // Primul obiect din listă atins de deget. `rezerva` = cât de departe de el mai socotim atingerea, în unități SVG.
    ceAtinge(e, obiecte, rezerva = 0, dupaMijloc = false) {
      const r = spre(e), direct = !dupaMijloc && obiecte.map((o) => ({ o, d: r.intersectObject(o, true)[0]?.distance ?? Infinity })).sort((a, b) => a.d - b.d)[0];
      if (direct && direct.d < Infinity) return direct.o;
      const p = punctSvg(svg, e.clientX, e.clientY);
      const langa = obiecte.map((o) => { const q = this.peEcran(o); return { o, d: Math.hypot(q.x - p.x, q.y - p.y) }; }).sort((a, b) => a.d - b.d)[0];
      return langa && langa.d < rezerva ? langa.o : null;
    },
    // Unde cade degetul pe masă, la adâncimea ei.
    peMasa(e, z) {
      const d = spre(e).ray.direction.clone().transformDirection(ochi.matrixWorldInverse);
      return { x: (d.x * z) / d.z, y: (d.y * z) / d.z };
    },
    // Unde cade degetul pe un plan orizontal, la înălțimea `sus`, sau pe peretele nevăzut de la z = `perete`, dacă e mai aproape.
    peSol(e, sus = 0, perete = -8) {
      const { origin: o, direction: d } = spre(e).ray, t = Math.min(...[(sus - o.y) / d.y, (perete - o.z) / d.z].filter((k) => k > 0));
      return { x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t };
    },
    // Un obiect sau un punct din scenă, în unități SVG.
    peEcran(o) {
      const v = o.isVector3 ? o.clone() : o.getWorldPosition(new T.Vector3());
      ochi.updateMatrixWorld();
      v.project(ochi);
      const p = punctSvg(svg, ((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight);
      return { x: p.x, y: p.y };
    },
    inchide() {
      removeEventListener('resize', masoara);
      scena.traverse((o) => { o.geometry?.dispose(); if (o.material?.map?.isCanvasTexture) o.material.map.dispose(); });
      soare.shadow.map?.dispose();
    },
  };
}
export { corp, cutie, grup };

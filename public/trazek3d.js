import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

/*
 * TRAZEK 3D (chłopak i dziewczyna ze Sculptly).
 * Modele to jedna siatka bez szkieletu i bez osobnych kończyn, więc:
 * - ruch robi cała postać (podskok, kołysanie, pochylenie, obrót, squash),
 * - strój przemalowuje shader strefowy (góra / pas / dół / buty),
 *   z zachowaniem twarzy, włosów i skóry rąk oraz nóg,
 * - rower, korona, peleryna i efekty to dokładane bryły 3D.
 * Animacje (data-anim): idle, marsz, bieg, rower, celebrate, tired, wink.
 * Skiny (data-skin): podstawowy, zolty, niebieski, czerwony,
 *                    bohater-trazen, nocny-bohater.
 */

// ---------- palety strojów (cały strój, bez cudzych znaków) ----------
const SKINS = {
  podstawowy:      {mode: 0},
  zolty:           {mode: 1, top: 0xffd21f, bottom: 0xf0a500, accent: 0xfff3b0, shoe: 0x8a5a00, emblem: 0xffffff, sole: 0xffffff},
  niebieski:       {mode: 1, top: 0x1f7aff, bottom: 0x0f3f8f, accent: 0x9fd4ff, shoe: 0x0b2a5e, emblem: 0xffffff, sole: 0xffffff},
  czerwony:        {mode: 1, top: 0xe5322d, bottom: 0x9e1712, accent: 0xffb3ab, shoe: 0x5e0d0a, emblem: 0xffffff, sole: 0xffffff},
  // Bohater TRAZEN: czerwona góra, granatowy dół i peleryna, złoty pas,
  // złote „Z” na piersi i złota korona 3D.
  'bohater-trazen': {mode: 1, top: 0xd92332, bottom: 0x14264f, accent: 0xf5c542, shoe: 0x0e1c3a, emblem: 0xf5c542, sole: 0xffffff, cape: 0x14264f, crown: true},
  // Nocny Bohater: cały strój czarny/grafitowy, twarz bez maski.
  'nocny-bohater':  {mode: 1, top: 0x26262f, bottom: 0x14141b, accent: 0x4a5163, shoe: 0x0b0b0f, emblem: 0xc7ccd6, sole: 0x9aa1ad, cape: 0x101016},
};
const SKIN_ALIASES = {'żółty': 'zolty', 'bohater': 'bohater-trazen', 'nocny': 'nocny-bohater', 'domyslny': 'podstawowy', 'domyślny': 'podstawowy'};
const ANIM_ALIASES = {
  stoi: 'idle', walk: 'marsz', run: 'bieg', bike: 'rower',
  cieszenie: 'celebrate', 'świętowanie': 'celebrate', swietowanie: 'celebrate',
  'przejęcie': 'celebrate', przejecie: 'celebrate', 'radość': 'celebrate', radosc: 'celebrate',
  'zmęczenie': 'tired', zmeczenie: 'tired', 'zmęczony': 'tired', zmeczony: 'tired',
  'mrugnięcie': 'wink', mrugniecie: 'wink', pochylenie: 'wink', 'strój': 'wink', stroj: 'wink',
};
const EVENT_ANIMS = new Set(['celebrate', 'tired', 'wink']); // grają też bez data-live
const MODEL_HEIGHT = 1.02;

const normSkin = s => SKIN_ALIASES[s] || (SKINS[s] ? s : 'podstawowy');
const normAnim = a => ANIM_ALIASES[a] || (['idle', 'marsz', 'bieg', 'rower', 'celebrate', 'tired', 'wink'].includes(a) ? a : 'idle');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// ---------- ładowanie modeli (współdzielone, klonowane na canvas) ----------
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const modelCache = {};
function loadModel(character) {
  const key = character === 'dziewczyna' ? 'girl' : 'boy';
  if (!modelCache[key]) {
    modelCache[key] = new Promise((resolve, reject) =>
      loader.load(`/models/trazek-${key}.glb`, g => {
        g.scene.traverse(o => { if (o.isMesh && o.material.map) o.material.map.anisotropy = 4; });
        resolve(g.scene);
      }, undefined, err => { delete modelCache[key]; reject(err); }));
  }
  return modelCache[key];
}

// ---------- shader stroju ----------
function makeSkinUniforms() {
  return {
    uMode: {value: 0},
    uTop: {value: new THREE.Color(0xffffff)},
    uBottom: {value: new THREE.Color(0xffffff)},
    uAccent: {value: new THREE.Color(0xffffff)},
    uShoe: {value: new THREE.Color(0xffffff)},
    uEmblem: {value: new THREE.Color(0xffffff)},
    uSole: {value: new THREE.Color(0xffffff)},
    uMinY: {value: -1}, uMaxY: {value: 1}, uCenterX: {value: 0}, uHalfW: {value: 1},
  };
}
function applySkinMaterial(material, uniforms) {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;\nvarying vec3 vObjNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;\nvObjNormal = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vObjPos;
        varying vec3 vObjNormal;
        uniform float uMode, uMinY, uMaxY, uCenterX, uHalfW;
        uniform vec3 uTop, uBottom, uAccent, uShoe, uEmblem, uSole;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        if (uMode > 0.5) {
          vec3 orig = diffuseColor.rgb;
          float h = clamp((vObjPos.y - uMinY) / max(uMaxY - uMinY, 0.0001), 0.0, 1.0);
          float lum = dot(orig, vec3(0.2126, 0.7152, 0.0722));
          // Zachowaj cieniowanie materiału, ale nawet ciemny strój ma dostać kolor skina.
          float shade = clamp(0.62 + 0.85 * lum, 0.45, 1.12);
          vec3 outfit = uBottom * shade;
          outfit = mix(uShoe * shade, outfit, smoothstep(0.07, 0.11, h));            // buty
          outfit = mix(uSole * shade, outfit, smoothstep(0.018, 0.035, h));          // podeszwa
          float belt = smoothstep(0.475, 0.50, h) * (1.0 - smoothstep(0.525, 0.55, h));
          outfit = mix(outfit, uAccent * shade, belt);                                // pas
          outfit = mix(outfit, uTop * shade, smoothstep(0.54, 0.60, h));              // góra
          // Własne „Z” TRAZEN na piersi (tylko przód postaci).
          float cx = (vObjPos.x - uCenterX) / max(uHalfW, 0.0001);
          float cy = (h - 0.62) / 0.12;
          float front = smoothstep(0.45, 0.75, vObjNormal.z);
          float inBox = step(abs(cx), 0.26) * step(0.0, cy) * step(cy, 1.0);
          float zShape = max(step(0.80, cy), max(step(cy, 0.20),
                             1.0 - smoothstep(0.10, 0.18, abs(cy - (0.5 + 1.92 * cx)))));
          outfit = mix(outfit, uEmblem * shade, inBox * zShape * front);
          // Nie ruszaj głowy (twarz, włosy, bez maski), skóry dłoni/nóg ani długich włosów.
          float head = smoothstep(0.78, 0.83, h);
          float skinTone = step(orig.g, orig.r) * step(orig.b, orig.g)
                         * step(orig.r * 0.32, orig.g) * step(orig.g * 0.22, orig.b)
                         * step(0.04, orig.r) * smoothstep(0.34, 0.42, h);
          float hairTone = step(orig.g, orig.r) * step(orig.b, orig.g)
                         * step(orig.r * 0.10, orig.g) * step(orig.g, orig.r * 0.50)
                         * step(0.015, orig.r) * smoothstep(0.56, 0.64, h);
          diffuseColor.rgb = mix(outfit, orig, max(head, max(skinTone, hairTone)));
        }`);
  };
  material.customProgramCacheKey = () => 'trazek-skin-v2';
  material.needsUpdate = true;
}

// ---------- bryły dokładane: korona, peleryna, rower, efekty ----------
const std = (color, rough = .6, metal = 0) =>
  new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal});

function makeCrown() {
  const g = new THREE.Group();
  const gold = std(0xf5c542, .28, .85);
  gold.emissive = new THREE.Color(0x3a2400);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.105, .115, .07, 24, 1, true), gold);
  band.material.side = THREE.DoubleSide;
  g.add(band);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.112, .012, 8, 28), gold);
  rim.rotation.x = Math.PI / 2; rim.position.y = -.035; g.add(rim);
  for (let i = 0; i < 5; i++) {
    const a = (i / 4 - .5) * Math.PI * 1.15; // kolce głównie z przodu i po bokach
    const x = Math.sin(a) * .105, z = Math.cos(a) * .105;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(.028, .095, 10), gold);
    spike.position.set(x, .075, z); g.add(spike);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(.017, 10, 8), gold);
    tip.position.set(x, .13, z); g.add(tip);
  }
  const gem = new THREE.Mesh(new THREE.SphereGeometry(.024, 12, 10), std(0xd92332, .2, .1));
  gem.position.set(0, 0, .115); gem.scale.z = .55; g.add(gem);
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.SphereGeometry(.016, 10, 8), std(0x14264f, .2, .1));
    side.position.set(s * .082, 0, .082); side.scale.z = .55; g.add(side);
  }
  g.position.set(0, .525, 0);
  g.rotation.z = .07; g.rotation.x = -.04;
  return g;
}

function makeCape(color) {
  const geo = new THREE.PlaneGeometry(.5, .68, 14, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const down = (.34 - y) / .68; // 0 u góry, 1 na dole
    pos.setX(i, x * (1 + down * .22));                 // rozszerza się ku dołowi
    pos.setZ(i, -Math.pow(Math.abs(x) / .25, 2) * .07 - down * .05); // opływa plecy
  }
  geo.translate(0, -.34, 0); // punkt obrotu na linii ramion
  geo.computeVertexNormals();
  const mat = std(color, .85);
  mat.side = THREE.DoubleSide;
  const cape = new THREE.Mesh(geo, mat);
  cape.position.set(0, .30, -.165);
  return cape;
}

function tube(x1, y1, z1, x2, y2, z2, r, mat) {
  const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2);
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
  m.position.copy(a).add(b).multiplyScalar(.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
  return m;
}

function makeWheel() {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(.175, .021, 10, 36), std(0x1b1b1f, .9));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.152, .007, 8, 36), std(0xc9ced6, .35, .7));
  g.add(tire, rim);
  const spokeMat = std(0x9aa1ad, .4, .6);
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(.0035, .0035, .30, 5), spokeMat);
    s.rotation.z = i * Math.PI / 6;
    g.add(s);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .05, 12), std(0x555b66, .4, .6));
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  const guard = new THREE.Mesh(new THREE.TorusGeometry(.195, .012, 8, 28, Math.PI * .95), std(0x2c2f36, .6));
  guard.rotation.z = Math.PI * .03;
  g.add(guard);
  return g;
}

function makeBike() {
  const g = new THREE.Group();
  const frame = std(0x91f423, .45, .15);       // zielony akcent TRAZEN
  const dark = std(0x22242a, .7);
  const rear = [-.30, -.40], front = [.30, -.40], seatTop = [-.10, -.13],
        headTube = [.20, -.14], crankC = [-.02, -.40];
  const wheels = [];
  for (const [x, y] of [rear, front]) {
    const w = makeWheel(); w.position.set(x, y, 0); g.add(w); wheels.push(w);
  }
  const bar = (p, q, r = .015, mat = frame, z = 0) => g.add(tube(p[0], p[1], z, q[0], q[1], z, r, mat));
  bar(rear, seatTop); bar(rear, crankC); bar(seatTop, crankC);
  bar(seatTop, headTube); bar(crankC, headTube); bar(headTube, front, .013);
  bar(seatTop, [-.11, -.045], .012, dark);                    // sztyca
  const seat = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), dark);
  seat.scale.set(.095, .026, .055); seat.position.set(-.11, -.04, 0); g.add(seat);
  bar(headTube, [.215, -.005], .012, dark);                  // mostek kierownicy
  g.add(tube(.215, 0, -.14, .215, 0, .14, .011, dark)); // kierownica wszerz
  for (const s of [-1, 1]) g.add(tube(.215, 0, s * .095, .215, 0, s * .145, .017, dark)); // chwyty
  // łańcuch i zębatka
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.055, .008, 8, 28), std(0x777e8a, .4, .7));
  ring.position.set(crankC[0], crankC[1], .035); g.add(ring);
  g.add(tube(rear[0], rear[1] + .028, .035, crankC[0], crankC[1] + .052, .035, .005, dark));
  g.add(tube(rear[0], rear[1] - .028, .035, crankC[0], crankC[1] - .052, .035, .005, dark));
  // korba z pedałami w kształcie butów: obrót korby = widoczne pedałowanie
  const crank = new THREE.Group();
  crank.position.set(crankC[0], crankC[1], 0);
  const shoes = [];
  for (const s of [1, -1]) {
    crank.add(tube(0, 0, s * .045, s * .085, 0, s * .045, .009, dark));
    const shoe = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), std(0xffffff, .55));
    upper.scale.set(.078, .03, .042);
    const sole = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), std(0x2c2f36, .8));
    sole.scale.set(.082, .014, .045); sole.position.y = -.022;
    shoe.add(upper, sole);
    shoe.position.set(s * .085, .012, s * .07);
    crank.add(shoe); shoes.push(shoe);
  }
  g.add(crank);
  g.userData = {wheels, crank, shoes};
  return g;
}

function makeShadow() {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(1, 28),
    new THREE.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: .18, depthWrite: false}));
  m.position.set(0, -.555, -.06);
  m.scale.set(.34, .065, 1);
  return m;
}

function makeConfetti() {
  const g = new THREE.Group();
  const colors = [0x91f423, 0xd92332, 0x1f7aff, 0xffd21f, 0xf5c542];
  const geo = new THREE.PlaneGeometry(.035, .055);
  for (let i = 0; i < 36; i++) {
    const mat = new THREE.MeshBasicMaterial({color: colors[i % colors.length], side: THREE.DoubleSide, transparent: true});
    const p = new THREE.Mesh(geo, mat);
    p.userData = {
      seed: Math.random(), angle: Math.random() * Math.PI * 2,
      speed: .55 + Math.random() * .75, spin: 3 + Math.random() * 7, delay: Math.random() * .25,
    };
    g.add(p);
  }
  return g;
}

function makeDust() {
  const g = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(.045, 16),
      new THREE.MeshBasicMaterial({color: 0xd8e2cc, transparent: true, opacity: 0, depthWrite: false}));
    m.userData.seed = i / 8;
    g.add(m);
  }
  return g;
}

function makeSpeedLines() {
  const g = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.17, .013),
      new THREE.MeshBasicMaterial({color: i % 3 ? 0xffffff : 0x91f423, transparent: true, opacity: .3, depthWrite: false}));
    m.position.set(0, -.34 + i * .13, -.12);
    m.userData.seed = Math.random();
    g.add(m);
  }
  return g;
}

function makeSweat() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(.02, 10, 8),
      new THREE.MeshBasicMaterial({color: 0x6ec6ff, transparent: true, opacity: 0}));
    drop.scale.y = 1.45;
    drop.userData = {side: i === 1 ? -1 : 1, seed: i / 3};
    g.add(drop);
  }
  return g;
}

function makeSparkle() {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? .018 : .055, a = i * Math.PI / 4;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    i ? shape.lineTo(x, y) : shape.moveTo(x, y);
  }
  shape.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(shape),
    new THREE.MeshBasicMaterial({color: 0xf5c542, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false}));
  m.position.set(.25, .44, .14);
  return m;
}

// ---------- kontroler jednego canvas ----------
const controllers = new Set();
const byCanvas = new WeakMap();

function styleCanvas(canvas) {
  const s = canvas.style;
  s.touchAction = 'pan-y';               // poziomy ruch palca obraca, pionowy przewija stronę
  s.userSelect = 'none';
  s.webkitUserSelect = 'none';
  s.webkitTapHighlightColor = 'transparent'; // bez niebieskiego zaznaczenia
  s.outline = 'none';
  s.cursor = 'grab';
  if (!canvas.getAttribute('aria-label')) canvas.setAttribute('aria-label', 'TRAZEK 3D');
}

function getController(canvas) {
  let c = byCanvas.get(canvas);
  if (c) return c;
  styleCanvas(canvas);
  c = {
    canvas, state: null, initializing: false, visible: false, observing: false,
    dragging: false, pointerId: null, lastX: 0, lastY: 0, moved: 0, lastMoveAt: 0,
    rotY: 0, targetRotY: 0, velY: 0, rotX: 0, targetRotX: 0,
  };
  byCanvas.set(canvas, c);
  controllers.add(c);

  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    c.dragging = true; c.pointerId = e.pointerId; c.moved = 0;
    c.lastX = e.clientX; c.lastY = e.clientY; c.lastMoveAt = performance.now();
    c.velY = 0;
    canvas.style.cursor = 'grabbing';
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    if (c.state) startLoop(c);
  });
  canvas.addEventListener('pointermove', e => {
    if (!c.dragging || e.pointerId !== c.pointerId) return;
    const now = performance.now();
    const dx = e.clientX - c.lastX, dy = e.clientY - c.lastY;
    c.lastX = e.clientX; c.lastY = e.clientY;
    c.moved += Math.abs(dx) + Math.abs(dy);
    c.targetRotY += dx * .011;
    c.targetRotX = clamp(c.targetRotX + dy * .004, -.16, .26);
    const dt = Math.max(now - c.lastMoveAt, 1) / 1000;
    c.velY = lerp(c.velY, dx * .011 / dt, .45); // prędkość do bezwładności po puszczeniu
    c.lastMoveAt = now;
  });
  const endDrag = e => {
    if (!c.dragging || (e && e.pointerId !== c.pointerId)) return;
    c.dragging = false; c.pointerId = null;
    canvas.style.cursor = 'grab';
    if (performance.now() - c.lastMoveAt > 90) c.velY = 0; // przytrzymanie = brak rzutu
    c.velY = clamp(c.velY, -7, 7);
    if (c.state) startLoop(c);
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', endDrag);
  canvas.addEventListener('click', e => { // przeciągnięcie nie klika w kartę pod spodem
    if (c.moved > 7) { e.preventDefault(); e.stopPropagation(); c.moved = 0; }
  }, true);
  canvas.addEventListener('selectstart', e => e.preventDefault());
  canvas.addEventListener('dragstart', e => e.preventDefault());
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (c.state) stopLoop(c); });
  canvas.addEventListener('webglcontextrestored', () => { if (c.state) { c.state.sizeKey = ''; startLoop(c); } });

  c.io = new IntersectionObserver(entries => {
    c.visible = entries[0].isIntersecting;
    if (c.visible) {
      if (!c.state && !c.initializing) initState(c);
      else if (c.state) {
        if (c.state.anim === 'wink') c.state.animStart = performance.now(); // ukłon widać od wejścia na ekran
        c.state.lastNow = 0;
        startLoop(c);
      }
    } else if (c.state) stopLoop(c); // renderujemy tylko widoczne canvas
  }, {threshold: .01});

  c.attrObserver = new MutationObserver(() => { if (c.state) syncFromDataset(c); });
  c.resizeObserver = new ResizeObserver(() => {
    if (c.state && c.visible) { c.state.sizeKey = ''; startLoop(c); }
  });
  return c;
}

function observe(c) {
  controllers.add(c);
  if (c.observing) return;
  c.observing = true;
  c.io.observe(c.canvas);
  c.attrObserver.observe(c.canvas, {attributes: true, attributeFilter: ['data-anim', 'data-skin', 'data-character', 'data-live']});
  c.resizeObserver.observe(c.canvas);
}

async function initState(c) {
  c.initializing = true;
  const canvas = c.canvas;
  const live = canvas.dataset.live === '1';
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas, alpha: true, antialias: true, stencil: false, premultipliedAlpha: false,
      preserveDrawingBuffer: !live, powerPreference: 'high-performance',
    });
  } catch (_) { return fail(c); }
  renderer.setClearColor(0x000000, 0); renderer.setClearAlpha(0);
  canvas.style.background='transparent';
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, .81, .1, 20);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334433, 2.3));
  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(1.5, 2.5, 2.2); scene.add(sun);
  const rim = new THREE.DirectionalLight(0xbfff8a, .8);
  rim.position.set(-2, 1.2, -2); scene.add(rim);

  const rig = new THREE.Group();       // obrót palcem: postać + rower razem
  const charGroup = new THREE.Group(); // poza animacji
  rig.add(charGroup);
  scene.add(rig);
  const shadow = makeShadow();
  scene.add(shadow);

  const state = {
    renderer, scene, camera, rig, charGroup, shadow,
    model: null, modelMaterials: [], uniforms: makeSkinUniforms(),
    character: canvas.dataset.character || 'chlopak',
    skin: normSkin(canvas.dataset.skin), anim: normAnim(canvas.dataset.anim),
    live, raf: 0, lastNow: 0, lastRender: 0, born: performance.now(),
    animStart: performance.now(), sizeKey: '', camDist: 0, loadToken: 0,
    crown: null, cape: null, bike: null, confetti: null, dust: null,
    lines: null, sweat: null, sparkle: null,
  };
  c.state = state;
  canvas.dataset.ready = '1';
  try {
    await attachModel(c, state.character);
  } catch (_) { return fail(c); }
  c.initializing = false;
  if (!canvas.isConnected) return disposeState(c);
  applySkin(c);
  syncProps(c);
  state.animStart = performance.now();
  startLoop(c);
}

async function attachModel(c, character) {
  const st = c.state;
  const token = ++st.loadToken;
  const src = await loadModel(character);
  if (token !== st.loadToken || !c.state) return;
  if (st.model) {
    st.charGroup.remove(st.model);
    st.modelMaterials.forEach(m => m.dispose()); // geometria i tekstura są współdzielone z cache
    st.modelMaterials = [];
  }
  const model = src.clone(true);
  model.traverse(o => {
    if (!o.isMesh) return;
    o.material = o.material.clone();
    o.material.color = new THREE.Color(0xffffff);
    o.material.roughness = .8;
    o.material.metalness = 0;
    applySkinMaterial(o.material, st.uniforms);
    st.modelMaterials.push(o.material);
    o.geometry.computeBoundingBox();
    const bb = o.geometry.boundingBox;
    st.uniforms.uMinY.value = bb.min.y;
    st.uniforms.uMaxY.value = bb.max.y;
    st.uniforms.uCenterX.value = (bb.min.x + bb.max.x) / 2;
    st.uniforms.uHalfW.value = Math.max((bb.max.x - bb.min.x) / 2, .0001);
  });
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = MODEL_HEIGHT / Math.max(size.y, .001);
  model.scale.setScalar(scale);
  model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  st.model = model;
  st.character = character;
  st.charGroup.add(model);
}

function applySkin(c) {
  const st = c.state;
  const palette = SKINS[st.skin] || SKINS.podstawowy;
  const u = st.uniforms;
  u.uMode.value = palette.mode;
  if (palette.mode) {
    u.uTop.value.setHex(palette.top);
    u.uBottom.value.setHex(palette.bottom);
    u.uAccent.value.setHex(palette.accent);
    u.uShoe.value.setHex(palette.shoe);
    u.uEmblem.value.setHex(palette.emblem);
    u.uSole.value.setHex(palette.sole);
  }
  if (palette.crown && !st.crown) { st.crown = makeCrown(); st.charGroup.add(st.crown); }
  if (st.crown) st.crown.visible = !!palette.crown;
  if (palette.cape && !st.cape) { st.cape = makeCape(palette.cape); st.charGroup.add(st.cape); }
  if (st.cape) {
    st.cape.visible = !!palette.cape;
    if (palette.cape) st.cape.material.color.setHex(palette.cape);
  }
  if (st.bike && palette.mode) st.bike.userData.shoes.forEach(s => s.children[0].material.color.setHex(palette.top));
}

function syncProps(c) {
  const st = c.state;
  const need = (key, make, parent) => {
    if (!st[key]) { st[key] = make(); parent.add(st[key]); }
    return st[key];
  };
  if (st.anim === 'rower') need('bike', makeBike, st.rig);
  if (st.bike) st.bike.visible = st.anim === 'rower';
  if (st.anim === 'celebrate') need('confetti', makeConfetti, st.scene);
  if (st.confetti) st.confetti.visible = st.anim === 'celebrate';
  if (st.anim === 'marsz' || st.anim === 'bieg') need('dust', makeDust, st.scene);
  if (st.dust) st.dust.visible = st.anim === 'marsz' || st.anim === 'bieg';
  if (st.anim === 'bieg' || st.anim === 'rower') need('lines', makeSpeedLines, st.scene);
  if (st.lines) st.lines.visible = st.anim === 'bieg' || st.anim === 'rower';
  if (st.anim === 'tired') need('sweat', makeSweat, st.scene);
  if (st.sweat) st.sweat.visible = st.anim === 'tired';
  if (st.anim === 'wink') need('sparkle', makeSparkle, st.scene);
  if (st.sparkle) st.sparkle.visible = st.anim === 'wink';
  applySkin(c); // kolor butów na pedałach zależy od skina
}

function syncFromDataset(c) {
  const st = c.state, canvas = c.canvas;
  const anim = normAnim(canvas.dataset.anim);
  const skin = normSkin(canvas.dataset.skin);
  const character = canvas.dataset.character || 'chlopak';
  st.live = canvas.dataset.live === '1';
  if (anim !== st.anim) {
    st.anim = anim;
    st.animStart = performance.now();
    syncProps(c);
  }
  if (skin !== st.skin) {
    st.skin = skin;
    applySkin(c);
    if (st.anim === 'wink') st.animStart = performance.now(); // ukłon po zmianie stroju
  }
  if (character !== st.character) {
    attachModel(c, character).then(() => { applySkin(c); startLoop(c); }).catch(() => {});
  }
  startLoop(c);
}

function fail(c) {
  c.initializing = false;
  disposeState(c);
  const div = document.createElement('div');
  div.textContent = 'TRAZEK';
  div.className = 'trazek-fallback';
  div.style.userSelect = 'none';
  c.canvas.replaceWith(div);
}

function disposeState(c) {
  const st = c.state;
  if (!st) return;
  stopLoop(c);
  st.scene.traverse(o => {
    if (o.isMesh && o !== st.model && !(st.model && st.model.children.includes(o))) {
      // bryły dokładane zwalniamy; geometria/tekstura modelu zostają w cache
      if (!st.model || !isDescendant(o, st.model)) {
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
      }
    }
  });
  st.modelMaterials.forEach(m => m.dispose());
  st.renderer.dispose();
  c.state = null;
  delete c.canvas.dataset.ready;
}
function isDescendant(o, root) {
  for (let p = o; p; p = p.parent) if (p === root) return true;
  return false;
}

// ---------- pętla renderu: tylko widoczne, limit DPR, bez migotania ----------
function shouldLoop(c) {
  const st = c.state;
  if (!st || !c.visible || document.hidden) return false;
  if (st.live || st.anim === 'celebrate' || st.anim === 'tired') return true;
  if (st.anim === 'wink' && performance.now() - st.animStart < 1300) return true;
  if (c.dragging || Math.abs(c.velY) > .02) return true;
  return false;
}
function startLoop(c) {
  const st = c.state;
  if (!st || st.raf || !c.visible) return;
  st.raf = requestAnimationFrame(now => frame(c, now));
}
function stopLoop(c) {
  const st = c.state;
  if (st && st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
}
document.addEventListener('visibilitychange', () => {
  controllers.forEach(c => { if (!document.hidden && c.state && c.visible) { c.state.lastNow = 0; startLoop(c); } });
});

function fitCamera(c, w, h, dt) {
  const st = c.state;
  const frameSize = { // [pół-wysokość, pół-szerokość, środek kadru Y]
    idle: [.70, .38, 0], marsz: [.75, .40, .02], bieg: [.80, .46, .03],
    rower: [.73, .55, .07], celebrate: [.82, .48, .02], tired: [.68, .38, -.02],
    wink: [.74, .40, .01],
  }[st.anim] || [.70, .38, 0];
  const aspect = Math.max(w / h, .2);
  const halfTan = Math.tan(THREE.MathUtils.degToRad(st.camera.fov / 2));
  const target = Math.max(frameSize[0], frameSize[1] / aspect) / halfTan;
  st.camDist = st.camDist ? lerp(st.camDist, target, 1 - Math.exp(-6 * dt)) : target;
  st.camera.aspect = aspect;
  st.camera.position.set(0, frameSize[2] + .05, st.camDist);
  st.camera.lookAt(0, frameSize[2], 0);
  st.camera.updateProjectionMatrix();
}

function frame(c, now) {
  const st = c.state;
  if (!st) return;
  st.raf = 0;
  if (!c.canvas.isConnected) { disposeState(c); return; }
  if (!c.visible || document.hidden) return;

  const w = c.canvas.clientWidth || 180, h = c.canvas.clientHeight || 200;
  // Limit DPR i łącznej liczby pikseli; rozmiar zmieniamy tylko gdy naprawdę inny.
  const dprCap = st.live ? 1.75 : 1.5;
  const dpr = clamp(Math.min(window.devicePixelRatio || 1, dprCap, Math.sqrt(1400000 / (w * h))), .75, dprCap);
  const sizeKey = `${w}x${h}@${dpr.toFixed(3)}`;
  const resized = sizeKey !== st.sizeKey;
  if (resized) {
    st.sizeKey = sizeKey;
    st.renderer.setPixelRatio(dpr);
    st.renderer.setSize(w, h, false);
  }

  // Małe podglądy 30 fps (poza przeciąganiem), główny widok pełne odświeżanie.
  const minInterval = (!st.live && !c.dragging && w < 110) ? 33 : 0;
  if (!resized && minInterval && now - st.lastRender < minInterval && shouldLoop(c)) {
    st.raf = requestAnimationFrame(n => frame(c, n));
    return;
  }
  st.lastRender = now;
  const dt = st.lastNow ? clamp((now - st.lastNow) / 1000, .001, .05) : .016;
  st.lastNow = now;

  // Płynny obrót palcem: cel + wygładzanie + bezwładność po puszczeniu.
  if (!c.dragging && Math.abs(c.velY) > .001) {
    c.targetRotY += c.velY * dt;
    c.velY *= Math.exp(-2.6 * dt);
    if (Math.abs(c.velY) < .02) c.velY = 0;
  }
  const smooth = 1 - Math.exp(-16 * dt);
  c.rotY = lerp(c.rotY, c.targetRotY, smooth);
  c.rotX = lerp(c.rotX, c.targetRotX, smooth);

  const animT = (now - st.animStart) / 1000;
  const looping = shouldLoop(c);
  // Statyczny podgląd trzyma jedną pozę; obrót palcem nadal działa.
  const t = (st.live || EVENT_ANIMS.has(st.anim)) ? animT : .65;
  const pose = computePose(c, t, animT, dt);

  st.rig.rotation.y = c.rotY + pose.rigYaw;
  st.rig.rotation.x = c.rotX;
  const g = st.charGroup;
  g.position.set(pose.x, pose.y, 0);
  g.rotation.set(pose.pitch, pose.yaw, pose.roll);
  g.scale.set(pose.scaleX, pose.scaleY, 1);
  if (st.cape && st.cape.visible) {
    const flutter = st.anim === 'bieg' || st.anim === 'rower' ? .30 : st.anim === 'celebrate' ? .22 : .10;
    st.cape.rotation.x = flutter + Math.sin(t * (st.anim === 'bieg' ? 9 : 3.2)) * .07;
  }
  updateEffects(c, t, pose, dt);
  fitCamera(c, w, h, looping ? dt : 1);
  st.renderer.render(st.scene, st.camera);

  if (looping || Math.abs(c.targetRotY - c.rotY) > .0005) {
    st.raf = requestAnimationFrame(n => frame(c, n));
  } else if (!st.live && st.anim === 'wink' && animT > 1.3) {
    // po ukłonie statyczny podgląd zostaje w spokojnej pozie idle
    st.anim = 'idle'; syncProps(c);
    st.raf = requestAnimationFrame(n => frame(c, n));
  }
}

// ---------- pozy animacji (cała postać, bo model nie ma szkieletu) ----------
function computePose(c, t, animT, dt) {
  const st = c.state;
  const p = {x: 0, y: 0, pitch: 0, yaw: 0, roll: 0, rigYaw: 0, scaleX: 1, scaleY: 1, height: 0};
  const breath = Math.sin(t * 2.1);
  switch (st.anim) {
    case 'marsz': {
      const ph = t * Math.PI * 2 * 1.9;                 // ok. 2 kroki na sekundę
      const step = Math.sin(ph), bob = Math.abs(step);
      p.y = bob * .05;
      p.x = step * .018;
      p.roll = step * .075;                             // kołysanie bioder
      p.yaw = step * .16;                               // skręt tułowia w krokach
      p.pitch = .10 + Math.sin(ph * 2) * .02;
      p.scaleY = 1 - .035 * (1 - bob);                  // ugięcie przy lądowaniu kroku
      p.scaleX = 1 + .02 * (1 - bob);
      p.height = p.y;
      break;
    }
    case 'bieg': {
      const ph = t * Math.PI * 2 * 2.9;
      const step = Math.sin(ph), bob = Math.abs(step);
      p.y = bob * .105;                                 // wyraźna faza lotu
      p.x = step * .025;
      p.roll = step * .09;
      p.yaw = -.38 + step * .20;                        // 3/4 profilu, widać pęd
      p.pitch = .30 + Math.sin(ph * 2) * .045;          // mocne pochylenie do przodu
      p.scaleY = 1 + .045 * bob - .04 * (1 - bob);      // rozciągnięcie w locie, squash na ziemi
      p.scaleX = 1 - .025 * bob + .025 * (1 - bob);
      p.height = p.y;
      break;
    }
    case 'rower': {
      const ph = t * Math.PI * 2 * 1.35;                // ok. 81 obr./min korby
      p.x = -.055 + Math.sin(ph) * .008;                // biodra nad siodełkiem
      p.y = .11 + Math.sin(ph * 2) * .014;             // podbijanie w rytm pedałów
      p.roll = Math.sin(ph) * .065;                     // kołysanie na boki przy pedałowaniu
      p.yaw = -.12 + Math.sin(ph) * .05;
      p.pitch = .14 + Math.sin(ph * 2) * .02;
      p.rigYaw = -.5;                                   // rower widać z boku, postać 3/4
      p.height = .08;
      if (st.bike) {
        st.bike.userData.crank.rotation.z = -ph;
        st.bike.userData.shoes.forEach(s => { s.rotation.z = ph; }); // buty poziomo na pedałach
        st.bike.userData.wheels.forEach(wheel => { wheel.rotation.z -= dt * 7.5; });
      }
      break;
    }
    case 'celebrate': {
      const hop = .85, cycle = hop * 3;
      const ct = animT % cycle;
      const hp = (ct % hop) / hop;
      const jump = Math.sin(hp * Math.PI);
      p.y = jump * .14;
      p.roll = Math.sin(animT * Math.PI * 2 / hop) * .12;
      p.pitch = -.07 + Math.sin(hp * Math.PI * 2) * .05; // odchylenie z radości
      // pełny obrót w środkowym podskoku każdego cyklu
      const spinP = clamp((ct - hop) / hop, 0, 1);
      p.yaw = easeInOut(spinP) * Math.PI * 2 + Math.sin(animT * 3) * .08;
      const squash = hp < .16 ? Math.sin(hp / .16 * Math.PI) : 0;
      p.scaleY = 1 - .09 * squash + .05 * jump;
      p.scaleX = 1 + .06 * squash - .03 * jump;
      p.height = p.y;
      break;
    }
    case 'tired': {
      const slow = Math.sin(t * 1.1);
      const sigh = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 / 4.2)), 6); // ciężkie westchnienie co ~4 s
      p.y = -.028 + slow * .008 - sigh * .018;
      p.pitch = .34 + slow * .035 + sigh * .10;          // zgarbienie po treningu
      p.roll = Math.sin(t * .55) * .045;                 // chwianie ze zmęczenia
      p.yaw = Math.sin(t * .4) * .06;
      p.scaleY = .97 + slow * .015;
      p.scaleX = 1.01;
      p.height = 0;
      break;
    }
    case 'wink': {
      const dur = 1.25;
      const wp = clamp(animT / dur, 0, 1);
      const bow = Math.sin(wp * Math.PI);
      if (wp < 1) {
        p.pitch = .38 * bow;                             // ukłon po zmianie stroju
        p.roll = .18 * bow;                              // przechylenie głowy/boku
        p.yaw = -.28 * bow;
        p.y = .05 * Math.sin(clamp((wp - .12) / .76, 0, 1) * Math.PI);
        p.scaleY = 1 + .06 * bow;
        p.scaleX = 1 - .03 * bow;
        p.height = p.y;
      } else {                                           // potem spokojne idle
        p.y = breath * .012;
        p.yaw = Math.sin(t * .7) * .10;
        p.roll = Math.sin(t * .9) * .02;
        p.scaleY = 1 + breath * .012;
      }
      break;
    }
    default: { // idle
      p.y = breath * .012;
      p.pitch = Math.sin(t * 1.3) * .015;
      p.roll = Math.sin(t * .9) * .02;
      p.yaw = Math.sin(t * .7) * .10;
      p.rigYaw = Math.sin(t * .45) * .16;                // delikatne kołysanie widoku
      p.scaleY = 1 + breath * .012;
      p.scaleX = 1 - breath * .006;
    }
  }
  return p;
}

function updateEffects(c, t, pose, dt) {
  const st = c.state;
  // cień pod postacią / rowerem: kurczy się i blednie w podskoku
  const sh = st.shadow;
  if (st.anim === 'rower') {
    sh.position.set(0, -.585, -.06);
    sh.scale.set(.56, .07, 1);
    sh.material.opacity = .20;
  } else {
    const k = clamp(1 - pose.height * 1.7, .5, 1);
    sh.position.set(pose.x * .6, -.555, -.06);
    sh.scale.set(.34 * k, .065 * k, 1);
    sh.material.opacity = .19 * k;
  }
  if (st.dust && st.dust.visible) {
    const fast = st.anim === 'bieg';
    st.dust.children.forEach((m, i) => {
      const life = (t * (fast ? 2.9 : 1.9) + m.userData.seed) % 1;
      const side = i % 2 ? 1 : -1;
      m.position.set(side * .09 - life * (fast ? .30 : .16), -.52 + life * .05, -.03);
      const s = .5 + life * (fast ? 1.6 : 1.1);
      m.scale.set(s, s * .55, 1);
      m.material.opacity = .28 * (1 - life) * Math.min(life * 5, 1);
    });
  }
  if (st.lines && st.lines.visible) {
    const speed = st.anim === 'bieg' ? 1.5 : 1.1;
    st.lines.children.forEach(m => {
      const life = (t * speed + m.userData.seed) % 1;
      m.position.x = .48 - life * .96;
      m.material.opacity = .32 * Math.sin(life * Math.PI);
      m.scale.x = st.anim === 'bieg' ? 1.25 : 1;
    });
  }
  if (st.confetti && st.confetti.visible) {
    st.confetti.children.forEach(m => {
      const u = m.userData;
      const life = ((t / 1.7) + u.seed) % 1;
      const lt = Math.max(life - u.delay * .3, 0);
      m.position.set(
        Math.cos(u.angle) * u.speed * lt * .7,
        Math.sin(lt * Math.PI) * .78 - lt * .28,
        Math.sin(u.angle) * .18 + .08);
      m.rotation.set(t * u.spin, t * u.spin * .7, u.angle);
      m.material.opacity = clamp(1.15 - life * 1.3, 0, 1);
    });
  }
  if (st.sweat && st.sweat.visible) {
    st.sweat.children.forEach(m => {
      const life = (t * .55 + m.userData.seed) % 1;
      m.position.set(m.userData.side * .17, .40 - life * .34, .10);
      m.material.opacity = .85 * Math.sin(life * Math.PI);
    });
  }
  if (st.sparkle && st.sparkle.visible) {
    const wp = clamp((performance.now() - st.animStart) / 1250, 0, 1);
    const k = Math.sin(clamp((wp - .18) / .6, 0, 1) * Math.PI);
    st.sparkle.scale.setScalar(Math.max(k, .001));
    st.sparkle.rotation.z = wp * Math.PI;
    st.sparkle.material.opacity = k;
    st.sparkle.position.y = .44 + pose.y;
  }
}

// ---------- skanowanie DOM ----------
let scanQueued = false;
export function scanTrazek(root = document) {
  root.querySelectorAll('canvas.trazek3d').forEach(canvas => observe(getController(canvas)));
  controllers.forEach(c => {
    if (!c.canvas.isConnected) { if (c.state) disposeState(c); controllers.delete(c); }
  });
}
function queueScan() {
  if (scanQueued) return;
  scanQueued = true;
  requestAnimationFrame(() => { scanQueued = false; scanTrazek(); });
}
if (document.body) {
  new MutationObserver(queueScan).observe(document.body, {childList: true, subtree: true});
}
scanTrazek();

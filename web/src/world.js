/** The model behind every page: one table with a village, a chest, a cloud and a letter. Nothing in here knows about scrolling; it only shows a state. */
import {
  AgXToneMapping, BackSide, BoxGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DynamicDrawUsage, Euler, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Quaternion, RepeatWrapping, Scene, ShadowMaterial, SphereGeometry,
  Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import calm from '../art/world/cloud-calm.webp?url';
import dark from '../art/world/cloud-dark.webp?url';
import flash from '../art/world/cloud-flash.webp?url';
import grainUrl from '../art/world/grain.webp?url';
import plasterUrl from '../art/world/plaster-bump.webp?url';
import modelUrl from '../art/world/world.glb?url';
import data from './world.json';

const SPAN = 12;
const { clamp, lerp } = MathUtils;
const part = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const spring = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-5.5 * x) * Math.cos(7 * x) * (1 - x));

/** What a state may hold; every number runs from 0 to 1. */
export const REST = { dark: 0, rain: 0, lid: 0, fill: 1, pins: 0, letter: 0, seal: 0, tuck: 0, pay: 0, lit: 0, take: 0, back: 0, no: 1 };

const CHEST = new Vector3(1.22, 0.03, 0.62);
const DOOR = new Vector3(-0.42, 0, 0.86);
const PINS = [[-0.42, 0.66, 0.3], [-1.16, 0.58, 0.55], [-1.2, 0.9, -0.3], [-0.5, 0.67, -0.6], [0.2, 0.92, -0.5]];

function studio(renderer) {
  // A quiet photo studio: grey walls, one large window on the left, a strip on the right, a bright ceiling.
  const room = new Scene();
  const add = (color, k, size, at) => { const m = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(k) })); m.position.set(...at); m.lookAt(0, 0, 0); room.add(m); };
  room.add(new Mesh(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ color: new Color('#8d99ad').multiplyScalar(0.5), side: BackSide })));
  add('#fff0dc', 9, [7, 6, 0.1], [-10, 7, 6]);
  add('#dfe9ff', 3.2, [2, 8, 0.1], [11, 5, 2]);
  add('#ffffff', 2.6, [12, 9, 0.1], [0, 13, -1]);
  add('#e8dccb', 0.55, [26, 26, 0.1], [0, -9, 0]);
  add('#141b2c', 1, [3, 7, 0.1], [3, 4, 12]);
  const map = new PMREMGenerator(renderer).fromScene(room, 0.025).texture;
  return map;
}

export async function world(canvas) {
  const small = Math.min(innerWidth, innerHeight) < 600;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, failIfMajorPerformanceCaveat: true, powerPreference: 'high-performance' });
  renderer.toneMapping = AgXToneMapping;
  renderer.toneMappingExposure = 1.5;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const pics = new TextureLoader();
  const [gltf, grain, plaster, ...skies] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(modelUrl),
    ...[grainUrl, plasterUrl, calm, dark, flash].map((u) => pics.loadAsync(u)),
  ]);
  for (const t of [grain, plaster]) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(SPAN, SPAN); t.anisotropy = 8; }
  for (const t of [grain, ...skies]) t.colorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.environment = studio(renderer);
  scene.environmentIntensity = 1.05;

  // The grain picture darkens the wood, so the paint starts brighter.
  const wood = (color, roughness = 0.52) => ({ color: new Color(color).multiplyScalar(1.45), roughness, map: grain, bumpMap: grain, bumpScale: 0.45 });
  const rough = (color, k = 0.6, roughness = 0.88) => ({ color: new Color(color).multiplyScalar(1.12), roughness, normalMap: plaster, normalScale: { x: k, y: k } });
  const looks = {
    oak: wood('#34589f'), trim: wood('#27427a'), inner: wood('#d9a870'), pale: wood('#f3ddb4', 0.62), door: wood('#34589f'), roof: wood('#6480b3', 0.68), roofhome: wood('#dd6238', 0.64), leaf: wood('#94ad8a', 0.72),
    brass: { color: '#deb468', metalness: 1, roughness: 0.28 }, gold: { color: '#f0bd58', metalness: 1, roughness: 0.25 },
    wall: rough('#f1eadd', 0.35), stone: rough('#b9b3a8', 0.6), paper: rough('#fff6e6', 0.3, 0.8), felt: { color: '#1f3158', roughness: 0.95 }, ribbon: { color: '#1f429c', roughness: 0.6 },
    frame: { color: '#faf5ea', roughness: 0.55 }, glass: { color: '#1f2a44', roughness: 0.12 },
    lit: { color: '#1f2a44', roughness: 0.2, emissive: '#ffae45', emissiveIntensity: 0 }, lamp: { color: '#cfd6e2', roughness: 0.15, emissive: '#ffc25e', emissiveIntensity: 0 },
    wax: { color: '#b8341a', roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25 },
  };
  const made = {};
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const name = o.material.name;
    if (!made[name]) {
      const { normalScale, ...look } = looks[name];
      made[name] = new (look.clearcoat ? MeshPhysicalMaterial : MeshStandardMaterial)({ ...look, vertexColors: true });
      if (normalScale) made[name].normalScale.set(normalScale.x, normalScale.y);
    }
    o.material = made[name];
    o.castShadow = o.receiveShadow = true;
  });
  const get = (name) => gltf.scene.children.find((o) => o.name.replace(/[._]?\d+$/, '') === name);
  const table = new Group();
  scene.add(table);
  table.add(get('set'));

  const hinge = new Group();
  hinge.position.fromArray(data.hinge);
  hinge.rotation.y = MathUtils.degToRad(data.turn);
  const lid = new Group();
  lid.add(get('lid'));
  hinge.add(lid);
  table.add(hinge);

  const letter = new Group();
  const wax = new Group();
  wax.add(get('seal'));
  letter.add(get('letter'), wax);
  table.add(letter);

  // Coins: the heap in the chest, the ones that fly, the stacks donors take home.
  const coinMesh = get('coin');
  const single = coinMesh.isMesh ? coinMesh : coinMesh.children[0];
  const heap = data.heap.map((r) => ({ p: new Vector3(r[0], r[1], r[2]), q: new Quaternion(r[3], r[4], r[5], r[6]) })).sort((a, b) => a.p.y - b.p.y);
  const stacks = [];
  [[0.36, 1.06, 7], [0.58, 0.98, 4], [0.14, 1.12, 5]].forEach(([x, z, n]) => { for (let i = 0; i < n; i++) stacks.push(new Vector3(x + Math.sin(i * 9) * 0.006, 0.0105 + i * 0.0208, z + Math.cos(i * 7) * 0.006)); });
  const pay = [[0, 0], [0.19, 0.03], [-0.17, 0.05], [0.02, 0.012, 1], [0.18, 0.05, 1], [0.0, 0.0, 2]].map(([x, z, up = 0]) => new Vector3(DOOR.x + x, 0.0105 + up * 0.0208, DOOR.z + z));
  const total = heap.length + stacks.length + pay.length;
  const coins = new InstancedMesh(single.geometry, made.gold, total);
  coins.instanceMatrix.setUsage(DynamicDrawUsage);
  coins.castShadow = coins.receiveShadow = true;
  coins.frustumCulled = false;
  const low = heap[0].p.y;
  const high = heap.at(-1).p.y;
  for (let i = 0; i < total; i++) { const c = i < heap.length ? lerp(0.32, 1, ((heap[i].p.y - low) / (high - low)) ** 0.8) : 1; coins.setColorAt(i, new Color(c, c, c)); }
  // The mesh keeps its own stored size (it was packed as whole numbers).
  single.updateWorldMatrix(true, false);
  const own = single.matrixWorld.clone();
  table.add(coins);

  // Brass pins mark the homes that were enrolled.
  const pins = PINS.map(([x, y, z]) => {
    const g = new Group();
    const ball = new Mesh(new SphereGeometry(0.043, 28, 20), new MeshStandardMaterial(looks.brass));
    const stem = new Mesh(new CylinderGeometry(0.006, 0.003, 0.2, 10), ball.material);
    ball.position.y = 0.2; stem.position.y = 0.1; ball.castShadow = stem.castShadow = true;
    g.add(ball, stem); g.userData.at = new Vector3(x, y - 0.06, z); table.add(g);
    return g;
  });

  // The cloud is a picture of a real volume, turned to the camera.
  const cloud = new Group();
  const sky = skies.map((map, i) => { const s = new Sprite(new SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: i ? 0 : 1, toneMapped: false })); s.scale.set(3.3, 3.3 * 0.64, 1); s.renderOrder = 2 + i; cloud.add(s); return s; });
  table.add(cloud);
  const drops = 130;
  const rain = new InstancedMesh(new CylinderGeometry(0.0035, 0.0035, 1, 5, 1), new MeshBasicMaterial({ color: '#dfe8f6', transparent: true, opacity: 0.55, depthWrite: false }), drops);
  rain.frustumCulled = false;
  const fall = Array.from({ length: drops }, (_, i) => { const r = (n) => { const v = Math.sin(i * n) * 43758.5; return v - Math.floor(v); }; return { x: (r(12.98) - 0.5) * 2.1, z: (r(78.23) - 0.5) * 1.15, o: r(37.7), v: 0.85 + r(9.1) * 0.5, l: 0.1 + r(4.4) * 0.13 }; });
  table.add(rain);

  // Light: one warm lamp with a shadow, the room, and the lit home.
  const lamp = new DirectionalLight('#ffe9cf', 2.7);
  lamp.position.set(-4.2, 6.2, 4.6);
  lamp.castShadow = true;
  lamp.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(lamp.shadow.camera, { left: -3.3, right: 3.3, top: 3, bottom: -2.6, near: 2, far: 15 });
  lamp.shadow.radius = 5;
  lamp.shadow.normalBias = 0.012;
  lamp.shadow.bias = -0.0004;
  scene.add(lamp);
  const glow = new PointLight('#ffb155', 0, 1.6, 1.8);
  glow.position.set(-0.42, 0.34, 0.92);
  table.add(glow);

  // The table stands on the page itself: only its shadow is drawn.
  const ground = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ color: '#0f1a33', opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.112; ground.receiveShadow = true;
  const soft = document.createElement('canvas');
  soft.width = 512; soft.height = 320;
  const ink = soft.getContext('2d');
  ink.filter = 'blur(26px)'; ink.fillStyle = 'rgb(12 20 42)'; ink.beginPath(); ink.roundRect(86, 86, 340, 156, 30); ink.fill();
  const contact = new Mesh(new PlaneGeometry(4.5 * 512 / 340, 2.7 * 320 / 156 * 0.93), new MeshBasicMaterial({ map: new CanvasTexture(soft), transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }));
  contact.rotation.x = -Math.PI / 2; contact.position.set(0.05, -0.111, 0.1);
  scene.add(ground, contact);

  const camera = new PerspectiveCamera(24, 1, 0.5, 60);
  const M = new Matrix4(); const P = new Vector3(); const Q = new Quaternion(); const E = new Euler(); const Z = new Vector3(); const one = new Vector3(1, 1, 1);
  const place = (i, p, q, k) => { Z.setScalar(k * data.scale); M.compose(p, q, Z).multiply(own); coins.setMatrixAt(i, M); };
  let size = [0, 0];

  function pose(s, t) {
    // Coins.
    const n = heap.length;
    const wave = 60;
    for (let i = 0; i < n; i++) {
      const c = heap[i];
      const x = clamp((s.fill * (n + wave) - i) / wave, 0, 1);
      // The upper part of the heap is what donors take home, from the top down.
      const gone = i > n * 0.5 ? part(s.take * 1.5 - ((n - i) / n), 0, 0.5) : 0;
      P.copy(c.p); P.y += (1 - x * x) * 1.5 + gone * 0.45; Q.copy(c.q);
      if (x < 1 && x > 0) { E.set((1 - x) * 5 + i, i, 0); Q.multiply(new Quaternion().setFromEuler(E).slerp(new Quaternion(), x)); }
      place(i, P, Q, x > 0 ? 1 - gone : 0);
    }
    const arc = (i, from, to, x, lift, turn) => { P.lerpVectors(from, to, x); P.y += lift * 4 * x * (1 - x); E.set((1 - x) * 9.4, turn, (1 - x) * 3.1); place(i, P, Q.setFromEuler(E), x > 0.001 ? 1 : 0); };
    const top = new Vector3(CHEST.x, 0.62, CHEST.z);
    pay.forEach((to, i) => { const x = clamp((s.pay * 1.55 - i * 0.11), 0, 1); arc(n + i, Z.set(top.x - 0.3 + 0.1 * i, top.y, top.z).clone(), to, x, 0.75 + (i % 3) * 0.12, i * 1.7); });
    stacks.forEach((to, i) => { const x = clamp((s.back * 2.1 - i * 0.072), 0, 1); arc(n + pay.length + i, Z.set(top.x - 0.25 + (i % 5) * 0.1, top.y, top.z).clone(), to, x, 0.55 + (i % 4) * 0.1, i * 1.3); });
    coins.instanceMatrix.needsUpdate = true;

    // A refusal rattles the lid without opening it.
    lid.rotation.x = -MathUtils.degToRad(74) * spring(s.lid) - (s.no < 1 ? Math.abs(Math.sin(s.no * Math.PI * 4)) * (1 - s.no) * 0.11 * (1 - s.lid) : 0);
    pins.forEach((g, i) => { const x = spring(clamp(s.pins * 1.9 - i * 0.2, 0, 1)); const y = g.userData.at; g.visible = s.pins > 0.01 && x > 0; g.position.set(y.x, y.y + (1 - x) * 0.9, y.z); g.scale.setScalar(Math.min(1, x * 3)); });

    // The letter comes out of the cloud, is held up, then leans against the chest.
    const a = part(s.letter, 0, 1); const b = part(s.tuck, 0, 1);
    letter.visible = a > 0.02;
    letter.position.set(lerp(lerp(-0.4, 0.25, a), 0.31, b), lerp(lerp(1.95, 1.2, a), 0.27, b) + 0.25 * Math.sin(Math.PI * b) + (1 - b) * a * Math.sin(t * 1.3) * 0.02, lerp(lerp(-0.1, 1.05, a), 0.72, b));
    letter.rotation.set(lerp(lerp(-1.2, -0.1, a), -0.24, b), lerp(lerp(2.2, -0.16, a), 0.16, b), lerp(lerp(0.6, 0.07, a), 0.0, b) + (1 - b) * a * Math.sin(t * 0.9) * 0.012);
    letter.scale.setScalar(lerp(lerp(0.2, 1.15, a), 0.72, b));
    const w = clamp(s.seal, 0, 1);
    wax.visible = w > 0.02;
    wax.position.set(0, -0.045, lerp(0.7, 0.036, part(w, 0, 0.8))); wax.scale.setScalar(lerp(1.7, 1, part(w, 0, 0.8)) * (1 + 0.12 * Math.sin(Math.PI * part(w, 0.8, 1))));

    // Weather.
    cloud.position.set(-0.32 - 0.12 * s.dark + Math.sin(t * 0.35) * 0.05, 2.12 - 0.12 * s.dark + Math.sin(t * 0.6) * 0.022, -0.1);
    const bolt = s.dark > 0.6 ? Math.max(0, 1 - Math.abs(((t + 1.2) % 5.2) - 0.25) * 9, 0.7 - Math.abs(((t + 1.2) % 5.2) - 0.5) * 8) : 0;
    sky[0].material.opacity = 1 - part(s.dark, 0.45, 1); sky[1].material.opacity = part(s.dark, 0, 0.6); sky[2].material.opacity = clamp(bolt, 0, 1) * s.dark;
    rain.visible = s.rain > 0.02; rain.material.opacity = 0.5 * s.rain;
    if (rain.visible) fall.forEach((d, i) => { const y = 1.85 - ((t * d.v * 1.7 + d.o) % 1) * 1.85; M.compose(P.set(d.x - 0.35, y, d.z), Q.identity(), Z.set(1, d.l, 1)); rain.setMatrixAt(i, M); });
    rain.instanceMatrix.needsUpdate = rain.visible;
    lamp.intensity = lerp(2.7, 1.1, s.dark) + bolt * 1.2;
    scene.environmentIntensity = lerp(1.05, 0.72, s.dark);
    lamp.color.set('#ffe9cf').lerp(new Color('#cfdcf5'), s.dark);
    made.lit.emissiveIntensity = 3.4 * s.lit; glow.intensity = 0.9 * s.lit; made.lamp.emissiveIntensity = 0.15 + 3.2 * s.dark;
  }

  return {
    camera, renderer, parts: { table, letter, cloud, rain, ground, contact, coins },
    resize(w, h, dpr) { if (size[0] === w && size[1] === h && size[2] === dpr) return; size = [w, h, dpr]; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; },
    /** `eye`: { az, el, wide, at, x, y }: angles in degrees, the width seen at the target, and where on the screen the target sits. */
    draw(state, eye, t, shadows = true) {
      pose(state, t);
      const [w, h] = size;
      const f = Math.tan(MathUtils.degToRad(camera.fov / 2));
      const tall = eye.tall ?? 0;
      const d = Math.max(eye.wide / (2 * f * camera.aspect), tall / (2 * f));
      const az = MathUtils.degToRad(eye.az); const el = MathUtils.degToRad(eye.el);
      camera.position.set(eye.at[0] + Math.sin(az) * Math.cos(el) * d, eye.at[1] + Math.sin(el) * d, eye.at[2] + Math.cos(az) * Math.cos(el) * d);
      camera.lookAt(...eye.at);
      camera.setViewOffset(w, h, -eye.x * w, -eye.y * h, w, h);
      if (shadows) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
    },
    /** Where a point of the model is on the screen, in pixels. */
    spot(x, y, z) { P.set(x, y, z).project(camera); return [(P.x + 1) / 2 * size[0], (1 - P.y) / 2 * size[1]]; },
    compile: () => renderer.compileAsync(scene, camera),
  };
}

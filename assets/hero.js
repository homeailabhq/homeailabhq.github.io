// Homepage scene: Benji on the night shift beside two running graphics cards, with a stream of tokens coming off them.
// Decorative. The page reads the same without it, and assets/hero-poster.webp stands in when WebGL is missing or motion is reduced.
import * as THREE from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {loadBenji} from './benji.js';

const BX = 5.4; // where Benji stands

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function graphicsCard(glow, mats) {
  const card = new THREE.Group(), fans = [], {metal, dark, blade, light} = mats;
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); card.add(b); return b; };
  box(22, 9, 1.5, dark, 0, 0, -.9);
  const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, 8.4, .8), metal, 74), m4 = new THREE.Matrix4();
  for (let i = 0; i < 74; i++) fins.setMatrixAt(i, m4.makeTranslation(-10.6 + i * .29, 0, -.1));
  card.add(fins);
  box(22.4, .7, 2.6, metal, 0, 4.5, 0); box(22.4, .7, 2.6, metal, 0, -4.5, 0);
  box(.8, 9.6, 2.6, metal, -11.1, 0, 0); box(.8, 9.6, 2.6, metal, 11.1, 0, 0);
  box(21, .16, .16, light, 0, 4.93, 1.2);
  box(9, 1, .7, dark, -4, -5.2, -.6);
  for (const x of [-7.2, 0, 7.2]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.45, .2, 12, 56), metal); ring.position.set(x, 0, 1.35); card.add(ring);
    const fan = new THREE.Group(); fan.position.set(x, 0, 1.25);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.95, 1.05, .6, 28), metal); hub.rotation.x = Math.PI / 2; fan.add(hub);
    const shape = new THREE.Shape(); shape.moveTo(.8, -.32); shape.quadraticCurveTo(2.2, -1.05, 3.25, -.35); shape.quadraticCurveTo(3.4, .3, 3.1, .75); shape.quadraticCurveTo(2, .1, .8, .4);
    const geo = new THREE.ShapeGeometry(shape, 8);
    for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(geo, blade), arm = new THREE.Group(); b.rotation.x = .42; arm.rotation.z = i / 9 * Math.PI * 2; arm.add(b); fan.add(arm); }
    card.add(fan); fans.push(fan);
  }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({map: glow, color: LOOK.light, transparent: true, opacity: LOOK.halo, blending: THREE.AdditiveBlending, depthWrite: false}));
  halo.scale.set(30, 7, 1); halo.position.set(0, 5, .5); card.add(halo);
  return {card, fans, halo};
}

// Colours and light of the "Control room" look.
const LOOK = {bg: 0x03100f, near: 30, floor: 0x061a19, rough: .5, metalness: .7, metal: 0x16302f, dark: 0x061413, blade: 0x1f4a48, light: 0xffb23e, env: .3, key: .7, lamps: [[0x2ff0d0, 520], [0x12a08c, 420], [0xffb23e, 140]], pool: [0x2ff0d0, .2], halo: .3, tokens: [0xffb23e, 0x2ff0d0, 0x12a08c], exposure: 1.1};

export async function startHero(host, {still = false} = {}) {
  const r = new THREE.WebGLRenderer({antialias: true, alpha: false, powerPreference: 'high-performance'});
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = LOOK.exposure;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(LOOK.bg); scene.fog = new THREE.Fog(LOOK.bg, LOOK.near, 92);
  const env = new THREE.PMREMGenerator(r); scene.environment = env.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = LOOK.env;
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 200), glow = glowTexture();

  const key = new THREE.DirectionalLight(0xcfe0ff, LOOK.key); key.position.set(-10, 20, 16); scene.add(key);
  const lamps = [[13, 17, 2], [-4, 12, -12], [4, 5, 9]].map(([x, y, z], i) => { const [c, p] = LOOK.lamps[i]; const l = new THREE.PointLight(c, p, 60, 1.7); l.position.set(x, y, z); scene.add(l); return l; });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 160), new THREE.MeshStandardMaterial({color: LOOK.floor, roughness: LOOK.rough, metalness: LOOK.metalness})); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(54, 26), new THREE.MeshBasicMaterial({map: glow, color: LOOK.pool[0], transparent: true, opacity: LOOK.pool[1], blending: THREE.AdditiveBlending, depthWrite: false})); pool.rotation.x = -Math.PI / 2; pool.position.set(8, .03, 2); scene.add(pool);

  const metal = new THREE.MeshStandardMaterial({color: LOOK.metal, metalness: .85, roughness: .34});
  const dark = new THREE.MeshStandardMaterial({color: LOOK.dark, metalness: .6, roughness: .5});
  const blade = new THREE.MeshStandardMaterial({color: LOOK.blade, metalness: .5, roughness: .42, side: THREE.DoubleSide});
  const light = new THREE.MeshBasicMaterial({color: LOOK.light});
  const mats = {metal, dark, blade, light}, cards = [graphicsCard(glow, mats), graphicsCard(glow, mats)];
  cards[0].card.position.set(12.5, 6.1, -6); cards[0].card.rotation.y = -.42; cards[1].card.position.set(18, 15.6, -13); cards[1].card.rotation.y = -.5;
  cards.forEach(c => scene.add(c.card));
  const post = new THREE.MeshStandardMaterial({color: LOOK.metal, metalness: .8, roughness: .4});
  for (const [x, z] of [[7.4, -12.4], [28.4, -9.6]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.8, 24, .8), post); p.position.set(x, 12, z - 4); scene.add(p); }

  // Tokens: small lit tiles that leave the cards, pass Benji and drift off behind the headline.
  const N = innerWidth < 700 ? 90 : 190, dummy = new THREE.Object3D(), col = new THREE.Color();
  const tokens = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .26, .08), new THREE.MeshBasicMaterial({transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false}), N);
  tokens.frustumCulled = false; scene.add(tokens);
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const path = new THREE.CatmullRomCurve3([[17, 7, -5], [9, 10.5, -3], [0, 8.2, -5], [-12, 11.5, -9], [-26, 8, -15], [-44, 13, -26]].map(p => new THREE.Vector3(...p)));
  const T = Array.from({length: N}, () => ({o: rnd(), s: .7 + rnd() * .6, a: rnd() * 6.28, d: .4 + Math.pow(rnd(), 1.6) * 5, w: .35 + rnd() * 1.1, c: rnd()}));
  const at = new THREE.Vector3();

  const b = await loadBenji(THREE, GLTFLoader, scene, {height: 10.5, url: globalThis.BENJI_MODEL || new URL('./models/RobotExpressive.glb', import.meta.url).href});
  b.root.position.set(BX, 0, 4); b.setStatus(1 / 6);
  b.root.traverse(o => { for (const m of [o.material].flat()) if (m?.emissiveIntensity === 2.2 && m.roughness === .1) m.emissiveIntensity = 1.05; }); // softer eyes in the dark room
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(11, 8), new THREE.MeshBasicMaterial({map: glow, color: 0x000209, transparent: true, opacity: .85, depthWrite: false})); shadow.rotation.x = -Math.PI / 2; shadow.position.set(BX, .05, 4); scene.add(shadow);

  const look = {x: 0, y: 0, tx: 0, ty: 0}; let act = {name: 'Wave', t0: .6}, rush = 0, target = new THREE.Vector3();
  const tricks = ['Wave', 'Jump', 'ThumbsUp', 'Dance', 'Yes'];
  let trick = 0;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight, tall = w / h < .95;
    r.setPixelRatio(Math.min(tall ? 2 : 1.6, devicePixelRatio)); r.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = tall ? 40 : 32;
    base.set(tall ? 5.6 : 0, tall ? 10 : 9.5, tall ? 54 : 43); target.set(tall ? 6.6 : -1.2, tall ? 16.5 : 8.6, 0);
    cam.updateProjectionMatrix(); if (still) frame(2.2);
  }
  const base = new THREE.Vector3();
  function frame(t) {
    look.x += (look.tx - look.x) * .06; look.y += (look.ty - look.y) * .06; rush *= .985;
    cam.position.set(base.x + look.x * 2.2, base.y - look.y * 1.1, base.z); cam.lookAt(target.x + look.x * .6, target.y, target.z);
    cards.forEach((c, i) => { c.fans.forEach((f, j) => { f.rotation.z = -(t * (5 + i) + j) - rush * 9; }); c.card.position.y = (i ? 15.6 : 6.1) + Math.sin(t * .7 + i * 2) * .1; });
    lamps[0].intensity = LOOK.lamps[0][1] * (1 + Math.sin(t * 1.7) * .1);
    for (let i = 0; i < N; i++) {
      const k = T[i], u = (k.o + t * .032 * k.s + rush * .05) % 1; path.getPoint(u, at);
      const sp = k.d * (.25 + u * 1.5);
      dummy.position.set(at.x, at.y + Math.sin(k.a + t * .3) * sp, at.z + Math.cos(k.a) * sp); dummy.scale.set(k.w, 1, 1); dummy.rotation.y = -.25; dummy.updateMatrix(); tokens.setMatrixAt(i, dummy.matrix);
      const f = Math.min(1, u * 9) * Math.pow(1 - u, 1.1), c = LOOK.tokens[k.c > .8 ? 0 : k.c > .4 ? 1 : 2]; tokens.setColorAt(i, col.set(c).multiplyScalar(f * .8));
    }
    tokens.instanceMatrix.needsUpdate = true; tokens.instanceColor.needsUpdate = true;
    const idle = b.acts.Idle.getClip().duration, w = {Idle: [1, t % idle]};
    if (act) { const d = b.acts[act.name].getClip().duration, p = t - act.t0; if (p > d) act = null; else if (p > 0) { const e = Math.min(1, p / .25, (d - p) / .25); w.Idle[0] = 1 - e; w[act.name] = [e, p]; } }
    b.pose(w); b.root.rotation.y = -.08 + look.x * .28;
    const head = b.bones.Head || b.bones.Neck; head.rotateY(look.x * .5); head.rotateX(look.y * .28);
    b.tick(t); r.render(scene, cam);
  }

  resize(); new ResizeObserver(resize).observe(host);
  frame(still ? 2.2 : 0); host.prepend(r.domElement); r.domElement.setAttribute('aria-hidden', 'true'); host.classList.add('live');
  if (still) return {};
  let clock = 0, last = performance.now(), visible = true;
  const tick = now => { clock += Math.min(.05, (now - last) / 1000); last = now; frame(clock); };
  const run = () => { last = performance.now(); r.setAnimationLoop(visible && !document.hidden ? tick : null); };
  new IntersectionObserver(e => { visible = e[0].isIntersecting; run(); }).observe(host); document.addEventListener('visibilitychange', run);
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { look.tx = e.clientX / innerWidth * 2 - 1; look.ty = e.clientY / innerHeight * 2 - 1; }, {passive: true});
  return {
    play() { if (act) return; act = {name: tricks[++trick % tricks.length], t0: clock}; rush = 1; b.setMood('Surprised', .5); setTimeout(() => b.setMood(null), 900); },
    rush() { rush = Math.max(rush, .6); }
  };
}

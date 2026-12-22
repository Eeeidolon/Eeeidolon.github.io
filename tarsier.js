// The tarsier on the home page. Everything is built from simple shapes, so there is no model file.
import * as THREE from './lib/three.js';

export const mat = (color, roughness = .62, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...more });
const ball = (r, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 36), material);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  return m;
};
const limb = (points, r, material) => new THREE.Mesh(
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 40, r, 20), material);

export function stage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .55;
  const key = new THREE.DirectionalLight('#fff3dc', 2.4); key.position.set(-3, 5, 6);
  const rim = new THREE.DirectionalLight('#a9ffd9', 2.2); rim.position.set(5, 2, -4);
  scene.add(key, rim);
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 50);
  camera.position.set(0, .1, 11.4);
  return { renderer, scene, camera };
}

export function tarsier() {
  const fur = mat('#a8693a', .7, { sheen: 1, sheenColor: new THREE.Color('#ffcf9a'), sheenRoughness: .5 });
  const pale = mat('#f0cfa4', .75), dark = mat('#5a3420', .6), pink = mat('#e79a83', .6);
  const amber = mat('#f59a1b', .12, { clearcoat: 1, clearcoatRoughness: .05 }), black = mat('#0d0a08', .1, { clearcoat: 1 });
  const shine = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();

  // body
  body.add(ball(1, fur, 0, -1.25, 0, .82, 1, .74), ball(.8, pale, 0, -1.28, .22, .74, .95, .74));

  // head
  head.position.set(0, .35, .1);
  head.add(ball(1.18, fur, 0, 0, 0, 1.16, .96, .92));
  head.add(ball(.4, pale, 0, -.52, .82, 1.25, .8, .8), ball(.1, dark, 0, -.36, 1.17, 1.3, .8, .8));
  const smile = new THREE.Mesh(new THREE.TorusGeometry(.17, .024, 12, 32, Math.PI * .8), dark);
  smile.rotation.z = Math.PI * 1.1; smile.position.set(0, -.5, 1.13); head.add(smile);
  const eyes = [], lids = [], glints = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.add(ball(.52, fur, 0, 0, 0, .72, 1.1, .28), ball(.4, pink, 0, -.02, .1, .66, 1.05, .2));
    ear.position.set(s * 1.2, .72, -.12); ear.rotation.set(0, s * .25, -s * .62);
    const eye = new THREE.Group(); eye.position.set(s * .52, .08, .72);
    const iris = new THREE.Group();
    iris.add(ball(.47, amber), ball(.25, black, 0, 0, .31, 1, 1, .75));
    const glint = ball(.085, shine, -.14, .19, .44), glint2 = ball(.04, shine, .13, -.12, .47);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(.5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), fur);
    lid.material.side = THREE.DoubleSide;
    eye.add(ball(.53, dark, 0, 0, -.1, 1, 1, .85), iris, glint, glint2, lid);
    glints.push(glint, glint2); eyes.push(iris); lids.push(lid);
    head.add(ear, eye);
  }

  // branch, leaves and tail
  const bark = mat('#6f4a2c', .85), leaf = mat('#1c9a62', .5), leaf2 = mat('#0c7a4c', .5);
  root.add(limb([[-2.75, -2.32, 0], [-1.4, -2.12, .1], [.6, -2.2, .1], [3.2, -1.95, 0], [7, -1.5, 0]], .2, bark), ball(.2, bark, -2.75, -2.32, 0));
  for (const [x, y, z, a, m] of [[-2.6, -1.93, .1, .5, leaf], [-2.25, -2.62, .2, 2.5, leaf2], [2.6, -1.62, .05, -.6, leaf], [2.95, -2.3, .15, -2.2, leaf2], [2.05, -2.5, .2, -2.7, leaf]]) {
    const l = ball(.42, m, x, y, z, .5, 1, .16); l.rotation.set(.3, a * .3, a); root.add(l);
  }
  const tail = new THREE.Group();
  tail.add(limb([[.35, -1.9, -.4], [.95, -2.5, -.4], [.9, -3.05, -.2], [.5, -3.2, 0]], .075, fur), ball(.17, dark, .45, -3.2, .02, 1.3, .9, .9));
  root.add(tail);

  // feet and hands with round fingertips
  const paw = (n, spread = .36, reach = 1) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * spread; const x = Math.sin(a) * reach, z = Math.cos(a) * reach; g.add(limb([[0, 0, 0], [x * .2, .08, z * .12], [x * .36, 0, z * .24]], .055, fur), ball(.092, pale, x * .38, -.02, z * .25)); } return g; };
  for (const s of [-1, 1]) {
    body.add(ball(.52, fur, s * .66, -1.75, .22, .62, .72, .95));
    const foot = paw(4); foot.position.set(s * .62, -2.02, .22); foot.scale.setScalar(1.15); body.add(foot);
  }
  const arm = s => {
    const g = new THREE.Group(); g.position.set(s * .66, -.8, .3);
    g.add(limb([[0, 0, 0], [s * .42, -.4, .16], [s * .5, -1.08, .1]], .135, fur));
    const hand = paw(4); hand.position.set(s * .5, -1.1, .12); hand.scale.setScalar(1.15); g.add(hand);
    return g;
  };
  const left = arm(-1), right = new THREE.Group();
  right.position.set(.66, -.8, .3);
  right.add(limb([[0, 0, 0], [.5, -.28, .2], [.86, .3, .3]], .135, fur));
  const hello = paw(4, .62, 1.25); hello.position.set(.87, .36, .32); hello.rotation.x = -Math.PI / 2 + .1; hello.scale.setScalar(1.3); right.add(hello);
  left.add(ball(.15, fur), ball(.15, fur, -.5, -1.08, .1));
  right.add(ball(.15, fur), ball(.16, fur, .86, .32, .3));
  body.add(left, right);
  root.add(body, head);

  // look: x and y from -1 to 1. wave: seconds left in a wave. blink: 0 open, 1 closed
  const pose = (t, look, wave, blink) => {
    head.rotation.set(-look.y * .22, look.x * .42, Math.sin(t * .8) * .03 - look.x * .05);
    head.position.y = .35 + Math.sin(t * 1.7) * .025;
    body.scale.y = 1 + Math.sin(t * 1.7) * .008;
    tail.rotation.z = Math.sin(t * 1.1) * .06;
    eyes.forEach(e => e.rotation.set(-look.y * .35, look.x * .4, 0));
    lids.forEach(l => { l.rotation.x = -1.05 + blink * 2.1; });
    glints.forEach(g => { g.visible = blink < .35; });
    right.rotation.z = wave > 0 ? Math.sin(wave * 11) * .28 * Math.min(1, wave * 2) : 0;
  };
  pose(0, { x: 0, y: 0 }, 0, 0);
  root.position.y = .72;
  return { root, pose };
}

// Runs the live version: looks at the pointer, blinks, and waves when asked.
export function run(canvas) {
  const { renderer, scene, camera } = stage(canvas), { root, pose } = tarsier();
  scene.add(root);
  const look = { x: 0, y: 0 }, goal = { x: 0, y: 0 };
  let wave = 1.8, blinkAt = 2.5, last = performance.now(), clock = 0, visible = true, frame = 0;
  const size = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const tick = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    for (const k of ['x', 'y']) look[k] += (goal[k] - look[k]) * Math.min(1, dt * 7);
    wave = Math.max(0, wave - dt);
    const since = clock - blinkAt;
    if (since > .26) blinkAt = clock + 2 + Math.random() * 3.5;
    pose(clock, look, wave, since > 0 && since < .26 ? Math.sin(since / .26 * Math.PI) : 0);
    renderer.render(scene, camera);
    frame = visible ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('pointermove', e => {
    const b = canvas.getBoundingClientRect(), clamp = v => Math.max(-1, Math.min(1, v));
    goal.x = clamp((e.clientX - b.left - b.width / 2) / (innerWidth * .45));
    goal.y = clamp(-(e.clientY - b.top - b.height * .4) / (innerHeight * .5));
  }, { passive: true });
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }).observe(canvas);
  size();
  return { wave: () => { wave = 1.6; } };
}

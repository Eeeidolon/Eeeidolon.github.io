// The 3D view of Mayon, made from simple shapes. script.js animates what this returns.
import * as T from './lib/three.js';

export function createScene(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, .1, 140);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new T.RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .6;
  scene.fog = new T.Fog('#f08a80', 24, 75);
  const light = new T.DirectionalLight('#fff1d8', 2.2);
  light.position.set(9, 7, 8);
  scene.add(light);

  const paint = (color, more) => new T.MeshStandardMaterial({ color, roughness: .88, ...more });
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };

  // Mayon: a spun curve, with gullies pressed into the sides
  const curve = [];
  for (let i = 0; i <= 40; i++) { const k = i / 40; curve.push(new T.Vector2(.62 + 7 * (1 - k) + 11 * Math.pow(1 - k, 3.2), k * 11.5)); }
  const cone = new T.LatheGeometry(curve, 96), at = cone.attributes.position, tint = [];
  const low = new T.Color('#5b2a63'), high = new T.Color('#b9506f'), mix = new T.Color();
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i), a = Math.atan2(at.getZ(i), at.getX(i));
    const r = 1 + (Math.sin(a * 17) * .5 + Math.sin(a * 31 + 1) * .3) * .035 * Math.min(1, y / 4);
    at.setX(i, at.getX(i) * r); at.setZ(i, at.getZ(i) * r);
    mix.lerpColors(low, high, y / 11.5); tint.push(mix.r, mix.g, mix.b);
  }
  cone.setAttribute('color', new T.Float32BufferAttribute(tint, 3)); cone.computeVertexNormals();
  const volcano = add(scene, cone, paint('#fff', { vertexColors: true }), 0, -1, -16);

  const disc = color => new T.MeshBasicMaterial({ color, fog: false, toneMapped: false });
  const sun = add(scene, new T.SphereGeometry(3.4, 48, 32), disc('#fff0b8'), 15, 7, -36);
  const moon = add(scene, new T.SphereGeometry(1.7, 48, 32), disc('#fdf6d8'), 0, -20, -40);

  // Hills, and the points on them where house lights come on
  const hillPaint = [paint('#7b2f5c'), paint('#4b2150'), paint('#2c1639')], houses = [];
  const dome = new T.SphereGeometry(5, 48, 24);
  let seed = 7; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const [x, z, s, m, lights] of [[-14, -8, 1.15, 0, 40], [13, -9, 1.2, 0, 40], [27, -10, 1.4, 0, 20], [-28, -11, 1.4, 0, 14], [0, -4, .9, 1, 34], [19, -3, 1, 1, 20], [-10, 0, .75, 1, 14], [9.5, .5, .8, 1, 14], [-3, 4, .55, 2, 0], [5, 4.5, .6, 2, 0]]) {
    add(scene, dome, hillPaint[m], x, -2.2, z).scale.set(s * 1.8, s * .62, s);
    for (let i = 0; i < lights; i++) {
      const around = Math.PI * (.12 + random() * .76), up = .5 + random() * .7;
      houses.push(x + Math.cos(around) * Math.cos(up) * 9.02 * s, -2.2 + Math.sin(up) * 3.15 * s, z + Math.sin(around) * Math.cos(up) * 5.06 * s);
    }
  }

  const palms = [];
  for (const [x, z, s] of [[-7.4, 3, 1.2], [-6.2, 3.6, .9], [6.9, 3.4, 1.15], [8.2, 2.8, 1.45], [5.7, 4, .8]]) {
    const palm = new T.Group(), top = new T.Vector3(s * .35, 2.8 * s, 0);
    add(palm, new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, -1, 0), new T.Vector3(.05, s, 0), top]), 20, .055, 10), hillPaint[2]);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      const leaf = add(palm, new T.SphereGeometry(.7 * s, 20, 10), hillPaint[2], top.x + Math.cos(a) * .6 * s, top.y - .06, Math.sin(a) * .6 * s);
      leaf.scale.set(1, .07, .22); leaf.rotation.set(0, -a, -.42);
    }
    palm.position.set(x, .2, z); palms.push(palm); scene.add(palm);
  }

  const cloudPaint = paint('#fff0df', { roughness: 1, emissive: '#ffb08c', emissiveIntensity: .35 }), puff = new T.SphereGeometry(1, 28, 20);
  const clouds = [[-10, 4, -12, 1.1], [15, 3, -9, .9], [1.6, 11.3, -16, 1], [-4, 2.1, -8, .7], [21, 6.4, -18, 1.3], [31, 9, -15, .8]].map(([x, y, z, s]) => {
    const cloud = new T.Group();
    for (const [i, j, r] of [[-1.2, 0, .6], [-.4, .25, .85], [.5, .2, .95], [1.4, 0, .6], [.1, -.12, .7]]) add(cloud, puff, cloudPaint, i, j, 0).scale.set(1.25 * r, .72 * r, .8 * r);
    cloud.position.set(x, y, z); cloud.scale.setScalar(s); scene.add(cloud); return cloud;
  });

  // Soft round dots for stars and house lights
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  const ink = dot.getContext('2d'), glow = ink.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, '#fff'); glow.addColorStop(.3, '#fffc'); glow.addColorStop(1, '#fff0');
  ink.fillStyle = glow; ink.fillRect(0, 0, 64, 64);
  const map = new T.CanvasTexture(dot);
  const dots = (positions, color, size) => {
    const geometry = new T.BufferGeometry(); geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    const points = new T.Points(geometry, new T.PointsMaterial({ color, size, map, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, blending: T.AdditiveBlending }));
    scene.add(points); return points;
  };
  const sky = [];
  for (let i = 0; i < 420; i++) sky.push((random() - .5) * 130, random() * 60 - 4, -48 - random() * 12);
  const stars = dots(sky, '#ffffff', .42), windows = dots(houses, '#ffc766', .42);

  return { T, renderer, scene, camera, light, volcano, sun, moon, hillPaint, palms, clouds, cloudPaint, stars, windows };
}

const { gsap, ScrollTrigger, SplitText } = window;
const root = document.documentElement, find = s => document.querySelector(s), all = s => gsap.utils.toArray(s);
gsap.registerPlugin(ScrollTrigger, SplitText);
root.classList.add('ready');

let world;
try {
  const { createScene } = await import('./scene.js');
  world = createScene(find('.sky canvas'));
} catch (error) {
  console.info('Showing the still picture instead of 3D.', error);
  find('.sky').classList.add('still-sky');
}
await document.fonts.ready;

const view = { x: 0, y: 3.6, z: 17, tx: 0, ty: 5.6, tz: -6 }, intro = { y: 0, z: 0 }, pointer = { x: 0, y: 0 };
const sections = [find('#about'), find('#skills'), find('#work'), find('#contact')];
let master, still = false, sharpness = Math.min(devicePixelRatio, 1.75);

function draw(time = 0) {
  if (!world) return;
  const { renderer, scene, camera, palms, clouds, stars } = world;
  if (!still) {
    palms.forEach((palm, i) => { palm.rotation.z = Math.sin(time * 1.1 + i) * .025; });
    clouds.forEach((cloud, i) => { cloud.position.x = cloud.userData.x + Math.sin(time * .16 + i * 1.7) * .9; });
    stars.rotation.z = Math.sin(time * .03) * .02;
  }
  camera.position.set(view.x + pointer.x * .9, view.y + intro.y + pointer.y * .4, view.z + intro.z);
  camera.lookAt(view.tx, view.ty, view.tz);
  renderer.render(scene, camera);
}

function resize() {
  if (!world) return;
  const { renderer, camera } = world, canvas = renderer.domElement;
  renderer.setPixelRatio(sharpness);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.aspect = canvas.clientWidth / canvas.clientHeight; camera.updateProjectionMatrix();
}

// One timeline holds the whole evening: 0 sunset, 1 about, 2 skills, 3 dusk, 4 night. Scrolling moves through it.
function buildEvening(wide) {
  master?.kill();
  gsap.set('.late,.violet,.dusk,.night', { opacity: 0 });
  master = gsap.timeline({ paused: true, defaults: { duration: 1, ease: 'sine.inOut' } });
  master.to('.late', { opacity: 1 }, 0).to('.violet', { opacity: 1 }, 1).to('.dusk', { opacity: 1 }, 2).to('.night', { opacity: 1 }, 3);
  if (!world) return;
  const { T, scene, camera, light, volcano, sun, moon, hillPaint, clouds, cloudPaint, stars, windows } = world;
  const shade = (color, stops) => { color.set(stops[0]); stops.slice(1).forEach((stop, i) => { const { r, g, b } = new T.Color(stop); master.to(color, { r, g, b }, i); }); };

  camera.fov = wide ? 38 : 52;
  volcano.position.x = wide ? 8.5 : 0;
  clouds[2].userData.x = wide ? 10.1 : 1.6;
  const stops = wide
    ? [{ x: 0, y: 3.6, z: 17, tx: 0, ty: 5.6, tz: -6 }, { x: 5, y: 3, z: 14, tx: 16, ty: 5, tz: -16 }, { x: 13, y: 4, z: 13, tx: 1, ty: 5.5, tz: -16 }, { x: 3, y: 9.5, z: 7, tx: 8, ty: 9.2, tz: -16 }, { x: 8.5, y: 5, z: 27, tx: 8.5, ty: 11.6, tz: -16 }]
    : [{ x: 0, y: 3.6, z: 21, tx: 0, ty: 7.4, tz: -6 }, { x: -3, y: 3.2, z: 15, tx: 0, ty: 3.4, tz: -16 }, { x: 3, y: 4, z: 17, tx: 0, ty: 3.6, tz: -16 }, { x: 2, y: 9.5, z: 9, tx: 0, ty: 7.4, tz: -16 }, { x: 0, y: 5.5, z: 28, tx: 0, ty: 13, tz: -16 }];
  Object.assign(view, stops[0]);
  if (!still) stops.slice(1).forEach((stop, i) => master.to(view, stop, i));

  sun.position.set(wide ? 18 : 7, wide ? 7 : 9, -36);
  master.to(sun.position, { y: 2.5 }, 0).to(sun.position, { y: -3 }, 1).to(sun.position, { y: -9 }, 2);
  // On tall screens the moon ends between the menu and "Let's connect", so it never sits behind the words.
  let moonX = 25, moonY = 13;
  if (!wide) {
    const end = stops[still ? 0 : 4], { clientWidth: w, clientHeight: h } = world.renderer.domElement;
    const gap = (find('header').offsetTop + find('header').offsetHeight + parseFloat(getComputedStyle(find('footer')).paddingTop)) / 2;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    camera.position.set(end.x, end.y, end.z); camera.lookAt(end.tx, end.ty, end.tz); camera.updateMatrixWorld();
    const ray = new T.Vector3(.5, 1 - gap / h * 2, .5).unproject(camera).sub(camera.position);
    ray.multiplyScalar((-40 - end.z) / ray.z);
    moonX = end.x + ray.x; moonY = end.y + ray.y;
  }
  moon.position.set(moonX, -14, -40);
  master.to(moon.position, { y: moonY }, 3);

  shade(scene.fog.color, ['#f08a80', '#c46a86', '#974f7e', '#6b3576', '#2a2a66']);
  shade(light.color, ['#fff1d8', '#ffc9a0', '#ecb4c0', '#d9a0e0', '#a9bdff']);
  shade(volcano.material.color, ['#ffffff', '#f0d0e0', '#c6abd4', '#9c86c8', '#8fa4ff']);
  shade(hillPaint[0].color, ['#7b2f5c', '#6a2a5c', '#53265a', '#3d2358', '#1d2150']);
  shade(hillPaint[1].color, ['#4b2150', '#44204f', '#371d4b', '#2a1a47', '#14183f']);
  shade(hillPaint[2].color, ['#2c1639', '#291539', '#221336', '#1b1233', '#0a0c26']);
  shade(cloudPaint.color, ['#fff0df', '#ffd9cf', '#c499b1', '#8a5a94', '#3f4585']);
  shade(cloudPaint.emissive, ['#ffb08c', '#e58a8a', '#8f546f', '#3a1f55', '#0c1033']);
  light.intensity = 2.2; master.to(light, { intensity: 1.7 }, 0).to(light, { intensity: 1.5 }, 1).to(light, { intensity: 1.2 }, 2).to(light, { intensity: 1 }, 3);
  scene.environmentIntensity = .6; master.to(scene, { environmentIntensity: .35 }, 2).to(scene, { environmentIntensity: .28 }, 3);
  stars.material.opacity = windows.material.opacity = 0;
  master.to(stars.material, { opacity: .45 }, 2).to(stars.material, { opacity: 1 }, 3).to(windows.material, { opacity: 1 }, 3);
  resize();
}

// Each section brings in the next part of the evening, ending before its heading is halfway up the screen.
const sectionProgress = () => sections.reduce((sum, el) => sum + gsap.utils.clamp(0, 1, (innerHeight - el.getBoundingClientRect().top) / (innerHeight * .55)), 0);
const follow = jump => jump ? master.time(sectionProgress()) : gsap.to(master, { time: sectionProgress(), duration: .7, ease: 'power2.out', overwrite: true });

// Where to scroll for an element's top to reach part of the screen. Uses its resting place, not where its entrance starts from.
const reach = (el, part) => () => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y - innerHeight * part; };

world?.clouds.forEach(cloud => { cloud.userData.x = cloud.position.x; });
let opened = false;

gsap.matchMedia().add({ wide: '(min-aspect-ratio: 1/1)', narrow: '(max-aspect-ratio: 999/1000)', less: '(prefers-reduced-motion: reduce)' }, context => {
  const { wide, less } = context.conditions;
  still = less;
  buildEvening(wide); follow(true); draw();
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => { follow(less); if (less) draw(); }, onRefresh: () => { follow(true); if (less) draw(); } });
  root.classList.remove('wait');
  if (less) return;

  // Opening: the camera settles while Mayon rises and the headline comes up line by line
  if (!opened && scrollY < 80) {
    const open = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.5 } });
    if (world) {
      open.from(intro, { y: -1.6, z: 7, duration: 2.4 }, 0)
        .from(world.volcano.position, { y: -11, duration: 2 }, 0)
        .from(world.sun.scale, { x: .01, y: .01, z: .01, ease: 'back.out(1.6)', duration: 1.1 }, .5)
        .from(world.clouds.map(c => c.scale), { x: .01, y: .01, z: .01, stagger: .09, ease: 'back.out(1.5)', duration: 1 }, .6)
        .from(world.palms.map(p => p.scale), { x: .01, y: .01, z: .01, stagger: .08, ease: 'back.out(1.7)', duration: 1 }, .5);
    }
    SplitText.create('h1', { type: 'lines', mask: 'lines', linesClass: 'line', onSplit: self => { open.from(self.lines, { yPercent: 110, stagger: .11, duration: 1.1, onComplete: () => self.revert() }, .25); } });
    open.from('.hero .actions', { y: 24, autoAlpha: 0, duration: .8 }, .8).from('header', { yPercent: -160, duration: .9 }, .6);
  }
  opened = true;

  gsap.to('.intro', { y: -90, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '25% top', end: '75% top', scrub: true } });
  all('.panel').forEach((panel, i) => {
    gsap.from(panel, { y: 90, rotation: i % 2 ? -2.5 : 2.5, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: panel, start: reach(panel, .85) } });
    gsap.from(panel.querySelectorAll('.row,li,:scope > p'), { y: 34, opacity: 0, stagger: .12, duration: .8, delay: .15, ease: 'power3.out', scrollTrigger: { trigger: panel, start: reach(panel, .85) } });
  });
  gsap.from('.work > h2', { y: 50, autoAlpha: 0, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: '.work > h2', start: reach(find('.work > h2'), .85) } });
  all('.project').forEach((card, i) => {
    gsap.from(card, { y: 110, rotation: i % 2 ? -4 : i ? 4 : 0, autoAlpha: 0, duration: 1.2, delay: wide && i > 1 ? .12 : 0, ease: 'expo.out', scrollTrigger: { trigger: card, start: reach(card, .88) } });
    if (card.querySelector('img')) gsap.fromTo(card.querySelector('img'), { scale: 1.22 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom 60%', scrub: true } });
  });
  SplitText.create('footer h2', { type: 'words,chars', onSplit: self => gsap.from(self.chars, { y: 80, autoAlpha: 0, rotation: () => gsap.utils.random(-14, 14), stagger: .035, duration: .9, ease: 'back.out(1.8)', scrollTrigger: { trigger: 'footer', start: 'top 45%' } }) });

  if (!world) return;
  const lookX = gsap.quickTo(pointer, 'x', { duration: 1.1, ease: 'power3' }), lookY = gsap.quickTo(pointer, 'y', { duration: 1.1, ease: 'power3' });
  const move = e => { if (e.pointerType === 'mouse') { lookX(e.clientX / innerWidth * 2 - 1); lookY(1 - e.clientY / innerHeight * 2); } };
  addEventListener('pointermove', move, { passive: true });

  // Draw with GSAP's clock. If the device struggles, lower the sharpness once.
  let slow = 0;
  const frame = (time, delta) => { draw(time); if (time > 4 && sharpness > 1) { slow = delta > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45) { sharpness = 1; resize(); } } };
  gsap.ticker.add(frame);
  return () => { gsap.ticker.remove(frame); removeEventListener('pointermove', move); };
});

let lastWidth = 0, lastHeight = 0;
new ResizeObserver(([{ contentRect: r }]) => { if (r.width !== lastWidth || r.height !== lastHeight) { lastWidth = r.width; lastHeight = r.height; resize(); draw(gsap.ticker.time); } }).observe(find('.sky'));

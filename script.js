const pet = document.querySelector('.pet'), bubble = document.querySelector('.bubble');
const buttons = [...document.querySelectorAll('[data-say]')];
let live;

// The questions work with or without the 3D version.
buttons.forEach(button => button.addEventListener('click', () => {
  buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
  bubble.textContent = button.dataset.say;
  bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
  live?.wave();
}));

// Load the 3D tarsier after the page is ready. The picture stays if motion is off or 3D isn't available.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const start = async () => {
    try {
      const { run } = await import('./tarsier.js');
      live = run(pet.querySelector('canvas'));
      requestAnimationFrame(() => requestAnimationFrame(() => pet.classList.add('live')));
    } catch (error) { console.info('Showing the still tarsier instead.', error); }
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
}

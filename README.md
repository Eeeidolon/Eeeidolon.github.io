# Aethan Kieth P. Bagasala: personal website

**[Visit my website](https://eeeidolon.github.io/)**

Plain HTML, CSS and JavaScript, with no build step. Serve the folder to see the 3D view, for example with `python -m http.server 8000`.

- `index.html`: all the words and links.
- `scene.js`: Mayon and everything around it, built from simple shapes in Three.js.
- `script.js`: the GSAP animations. One timeline runs from sunset to night as you scroll.
- `img/mayon.webp`: the still picture shown when 3D isn't available.

## Credits

- `lib/three.js`: a trimmed copy of [three.js](https://github.com/mrdoob/three.js) 0.188.0 (MIT, see `lib/LICENSE`).
- `lib/gsap.min.js`, `ScrollTrigger.min.js`, `SplitText.min.js`: [GSAP](https://github.com/greensock/GSAP) 3.15.1, under the [GSAP standard license](https://gsap.com/standard-license).
- `fonts/figtree.woff2`: Figtree, under the licence in `fonts/OFL.txt`.
- Scroll animation ideas from [scroll-3d-landing](https://github.com/dinukamj/scroll-3d-landing), [codrops-cinematic-scroll-animations](https://github.com/JosephASG/codrops-cinematic-scroll-animations) and [gsap-skills](https://github.com/greensock/gsap-skills). The code here is written for this site.

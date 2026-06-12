# Elara Voss — Portfolio

A landing page for a fictional UI/UX & interaction designer, built as a
static site with no build step.

## Run it

ES modules require a server (opening `index.html` from disk won't load the
Three.js scene):

```sh
npx serve .
# or
python3 -m http.server 8080
```

Then open http://localhost:8080.

## What's inside

- **Three.js** — generative particle wave field in the hero, with shader-based
  displacement and mouse parallax. Renders only while the hero is on screen,
  caps device pixel ratio at 2, and degrades gracefully without WebGL.
- **GSAP + ScrollTrigger** — preloader sequence, masked character reveals,
  scroll-scrubbed about statement, stat counters, velocity-reactive marquee.
- **Lenis** — smooth scrolling, driven by GSAP's ticker.
- **Custom cursor, magnetic CTA, floating work previews** — desktop
  (fine-pointer) only; mobile gets inline project art and a full-screen menu.
- **Self-hosted fonts** — Syne and Space Grotesk (Fontsource woff2, inlined as data URIs).
- All libraries are vendored in `vendor/`; the site works fully offline.

## Accessibility & performance notes

- `prefers-reduced-motion` disables the WebGL scene, smooth scroll and all
  animations; content is fully readable without JavaScript-driven reveals.
- No horizontal overflow at 390px or 1440px; verified in headless Chrome.

## Structure

```
index.html        Markup
css/fonts.css     Inlined webfonts (data URIs)
css/style.css     Design system + layout
js/main.js        Interactions and scroll choreography (GSAP/Lenis)
js/scene.js       Hero WebGL scene (Three.js, ES module)
assets/           Project artwork (SVG)
vendor/           gsap, ScrollTrigger, ScrollToPlugin, lenis, three
```

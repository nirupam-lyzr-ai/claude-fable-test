/* Hero background — Three.js particle wave field */
import * as THREE from "../vendor/three.module.min.js";

const canvas = document.getElementById("webgl");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canvas && !reduceMotion) {
  try {
    initScene();
  } catch (e) {
    // WebGL unavailable — the page still works without the backdrop
    canvas.remove();
  }
}

function initScene() {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 2.4, 7.5);
  camera.lookAt(0, 0, 0);

  // Particle grid
  const COLS = 220;
  const ROWS = 120;
  const WIDTH = 26;
  const DEPTH = 14;
  const count = COLS * ROWS;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  let i = 0;
  for (let x = 0; x < COLS; x++) {
    for (let z = 0; z < ROWS; z++) {
      positions[i * 3] = (x / (COLS - 1) - 0.5) * WIDTH;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = (z / (ROWS - 1) - 0.5) * DEPTH;
      seeds[i] = Math.random();
      i++;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

  const uniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uAccent: { value: new THREE.Color("#d9ff3d") },
    uBase: { value: new THREE.Color("#5a5a66") },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uPixelRatio;
      attribute float aSeed;
      varying float vElev;
      varying float vSeed;

      // cheap layered sine "noise"
      float wave(vec2 p, float t) {
        float w = 0.0;
        w += sin(p.x * 0.55 + t * 0.6) * 0.55;
        w += sin(p.y * 0.85 + t * 0.45) * 0.35;
        w += sin((p.x + p.y) * 0.32 - t * 0.35) * 0.45;
        w += sin(length(p) * 0.6 - t * 0.8) * 0.25;
        return w;
      }

      void main() {
        vec3 pos = position;
        float t = uTime;
        float elev = wave(pos.xz, t);

        // gentle bulge toward mouse
        vec2 m = uMouse * vec2(13.0, 7.0);
        float d = length(pos.xz - m);
        elev += smoothstep(5.0, 0.0, d) * 0.9;

        pos.y = elev * 0.8;
        vElev = elev;
        vSeed = aSeed;

        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        float size = (1.3 + aSeed * 1.5) * uPixelRatio;
        gl_PointSize = size * (5.4 / -mv.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uAccent;
      uniform vec3 uBase;
      varying float vElev;
      varying float vSeed;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float a = smoothstep(0.5, 0.1, length(uv));
        float crest = smoothstep(0.2, 1.4, vElev);
        vec3 col = mix(uBase, uAccent, crest * (0.4 + vSeed * 0.6));
        float alpha = a * (0.32 + crest * 0.62);
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.position.y = -1.4;
  scene.add(points);

  // Mouse / touch parallax
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener("pointermove", (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
  });

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  // Only render while the hero is on screen
  let visible = true;
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), {
    threshold: 0,
  }).observe(canvas);

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const t = clock.getElapsedTime();

    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;

    uniforms.uTime.value = t;
    uniforms.uMouse.value.set(mouse.x, mouse.y);

    camera.position.x = mouse.x * 0.6;
    camera.position.y = 2.4 + mouse.y * 0.3;
    camera.lookAt(0, -0.4, 0);

    renderer.render(scene, camera);
  });
}

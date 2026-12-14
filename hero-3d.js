/* ════════════════════════════════════════════
   FourLayerArchitecture3D
   Real-time WebGL hero object for Home 00.
   Four exploded platforms: AI · API · DATA · FRAMEWORKS & PROTOCOLS.
   Built directly on Three.js (no build step in this repo).
════════════════════════════════════════════ */
import * as THREE from './assets/three.module.min.js';

const RED = 0xE74735;

const PLATE_W = 2.0;
const PLATE_D = 2.0;
const PLATE_H = 0.16;

/* AI, API, DATA, FRAMEWORKS & PROTOCOLS — top to bottom */
const LAYERS = [
  { name: 'AI',    y: 2.475,  start: 0.86 },
  { name: 'API',   y: 0.825,  start: 0.59 },
  { name: 'DATA',  y: -0.825, start: 0.32 },
  { name: 'FRAMEWORKS & PROTOCOLS', y: -2.475, start: 0.05 }
];

const ASSEMBLY_DUR = 0.85;
const ASSEMBLY_END = 2.05;

const container = document.getElementById('h00-canvas-wrap');

if (container) {
  try {
    init(container);
  } catch (err) {
    console.error('FourLayerArchitecture3D failed to initialise:', err);
    showFallback(container);
  }
}

/* ── Scene ────────────────────────────────── */
function init(container) {
  const canvas = container.querySelector('#h00-canvas');
  const loader = container.querySelector('#h00-loader');
  const fallback = container.querySelector('#h00-fallback');
  const labelsEl = document.getElementById('h00-labels');
  const labelEls = Array.from(document.querySelectorAll('.h00-label'));
  const visual = document.getElementById('h00-visual');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (e) {
    showFallback(container);
    return;
  }
  if (!renderer.getContext()) {
    showFallback(container);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(7.4, 6.6, 8.4);
  camera.lookAt(0, -0.1, 0);
  camera.updateMatrixWorld();

  /* ── Lighting ───────────────────────────── */
  scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xD9D3C7, 1.35));

  const keyLight = new THREE.DirectionalLight(0xFFFFFF, 2.3);
  keyLight.position.set(5, 9, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -4;
  keyLight.shadow.camera.right = 4;
  keyLight.shadow.camera.top = 4;
  keyLight.shadow.camera.bottom = -4;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  keyLight.shadow.bias = -0.0006;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 3;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xFFFFFF, 0.55);
  fillLight.position.set(-6, 4, -5);
  scene.add(fillLight);

  const signalLight = new THREE.PointLight(RED, 5, 7, 2);
  signalLight.position.set(0.4, 0.4, 1.0);
  scene.add(signalLight);

  /* ── Materials ──────────────────────────── */
  const matPlate = new THREE.MeshStandardMaterial({ color: 0xFBFAF6, roughness: 0.82, metalness: 0.03 });
  const matInset = new THREE.MeshStandardMaterial({ color: 0xF0EDE6, roughness: 0.95, metalness: 0.0 });
  const matSymbol = new THREE.MeshStandardMaterial({ color: 0xFDFCF9, roughness: 0.5, metalness: 0.06 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0xD8D4CB, roughness: 0.7, metalness: 0.04 });
  const matRedAccent = new THREE.MeshStandardMaterial({
    color: RED, emissive: RED, emissiveIntensity: 0.9, roughness: 0.35, metalness: 0.1
  });

  /* ── Geometry helpers ───────────────────── */
  function roundedRectShape(w, d, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r);
    s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d);
    s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function slabGeometry(w, d, h, r) {
    const geo = new THREE.ExtrudeGeometry(roundedRectShape(w, d, r), {
      depth: h,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.022,
      bevelSegments: 2,
      curveSegments: 8
    });
    geo.rotateX(-Math.PI / 2);
    geo.center();
    return geo;
  }

  function frameGeometry(w, d, h, r, thickness) {
    const outer = roundedRectShape(w, d, r);
    const inner = roundedRectShape(w - thickness * 2, d - thickness * 2, Math.max(r - thickness, 0.02));
    outer.holes.push(new THREE.Path(inner.getPoints(32)));
    const geo = new THREE.ExtrudeGeometry(outer, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 8
    });
    geo.rotateX(-Math.PI / 2);
    geo.center();
    return geo;
  }

  function makeTextTexture(text, size, fontPx, color) {
    const cnv = document.createElement('canvas');
    cnv.width = cnv.height = size;
    const ctx = cnv.getContext('2d');
    const texture = new THREE.CanvasTexture(cnv);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = color;
      ctx.font = '700 ' + fontPx + 'px "Space Grotesk", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, size / 2, size / 2 + size * 0.015);
      texture.needsUpdate = true;
    };
    draw();
    if (document.fonts && document.fonts.load) {
      document.fonts.load('700 ' + fontPx + 'px "Space Grotesk"').then(draw).catch(() => {});
    }
    return texture;
  }

  /* ── Symbols ────────────────────────────── */
  function buildAI() {
    const group = new THREE.Group();
    const cubeGroup = new THREE.Group();

    const cube = new THREE.Mesh(slabGeometry(0.54, 0.54, 0.54, 0.1), matSymbol);
    cubeGroup.add(cube);

    const tex = makeTextTexture('AI', 256, 104, '#111111');
    const labelMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const faceZ = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), labelMat);
    faceZ.position.z = 0.294;
    cubeGroup.add(faceZ);

    const faceX = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), labelMat);
    faceX.position.x = 0.294;
    faceX.rotation.y = Math.PI / 2;
    cubeGroup.add(faceX);

    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.009, 8, 48), matRedAccent);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -0.285;
    cubeGroup.add(baseRing);

    group.add(cubeGroup);
    return { group, cubeGroup, finalY: 0.43 };
  }

  function buildAPI() {
    const group = new THREE.Group();
    const barGeo = new THREE.BoxGeometry(0.055, 0.28, 0.07);
    const armRot = 0.836;

    const addBar = (x, y, rot) => {
      const bar = new THREE.Mesh(barGeo, matSymbol);
      bar.position.set(x, y, 0);
      bar.rotation.z = rot;
      group.add(bar);
    };

    /* < */
    addBar(-0.235, 0.095, -armRot);
    addBar(-0.235, -0.095, armRot);
    /* > */
    addBar(0.235, 0.095, armRot);
    addBar(0.235, -0.095, -armRot);

    /* / — set back in depth so the glyph reads clearly */
    const slash = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.06), matDark);
    slash.position.set(0, 0, -0.04);
    slash.rotation.z = -0.328;
    group.add(slash);

    group.position.y = 0.08;
    return { group };
  }

  function buildData() {
    const group = new THREE.Group();
    const discGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.11, 48);
    const ringGeo = new THREE.CylinderGeometry(0.305, 0.305, 0.012, 48);

    for (let i = 0; i < 3; i++) {
      const disc = new THREE.Mesh(discGeo, matSymbol);
      disc.position.y = 0.06 + i * 0.17;
      group.add(disc);
      if (i < 2) {
        const ring = new THREE.Mesh(ringGeo, matRedAccent);
        ring.position.y = disc.position.y + 0.085;
        group.add(ring);
      }
    }

    const cap = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.008, 8, 48), matRedAccent);
    cap.rotation.x = Math.PI / 2;
    cap.position.y = 0.462;
    group.add(cap);

    group.position.y = 0.08;
    group.scale.setScalar(1.1);
    return { group };
  }

  function buildTools() {
    const group = new THREE.Group();

    /* screwdriver */
    const driver = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.24, 20), matSymbol);
    handle.position.y = -0.13;
    driver.add(handle);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 12), matSymbol);
    shaft.position.y = 0.16;
    driver.add(shaft);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.025), matSymbol);
    tip.position.y = 0.345;
    driver.add(tip);
    driver.rotation.z = 0.66;
    group.add(driver);

    /* wrench */
    const wrench = new THREE.Group();
    const handleW = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.04), matSymbol);
    handleW.position.y = -0.07;
    wrench.add(handleW);
    const head = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.032, 12, 28, Math.PI * 1.5), matSymbol);
    head.position.y = 0.17;
    head.rotation.z = Math.PI * 0.75;
    wrench.add(head);
    wrench.rotation.z = -0.66;
    group.add(wrench);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.009, 8, 32), matRedAccent);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.02;
    group.add(collar);

    group.position.y = 0.14;
    group.scale.setScalar(1.3);
    return { group };
  }

  /* ── Build the architecture ─────────────── */
  const architecture = new THREE.Group();
  scene.add(architecture);

  const plateGeo = slabGeometry(PLATE_W, PLATE_D, PLATE_H, 0.26);
  const insetGeo = slabGeometry(1.42, 1.42, 0.02, 0.18);
  const frameGeo = frameGeometry(PLATE_W + 0.02, PLATE_D + 0.02, 0.04, 0.27, 0.035);

  const builders = [buildAI, buildAPI, buildData, buildTools];
  const layerObjs = [];

  LAYERS.forEach((layer, i) => {
    const group = new THREE.Group();
    group.position.y = layer.y;

    const plate = new THREE.Mesh(plateGeo, matPlate);
    plate.castShadow = true;
    plate.receiveShadow = true;
    group.add(plate);

    const inset = new THREE.Mesh(insetGeo, matInset);
    inset.position.y = PLATE_H / 2 + 0.008;
    inset.receiveShadow = true;
    group.add(inset);

    const edgeMat = new THREE.MeshStandardMaterial({
      color: RED, emissive: RED, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.1
    });
    const frame = new THREE.Mesh(frameGeo, edgeMat);
    frame.position.y = PLATE_H / 2 - 0.012;
    frame.castShadow = true;
    group.add(frame);

    const symbol = builders[i]();
    symbol.group.traverse((obj) => {
      if (obj.isMesh && !(obj.material && obj.material.transparent)) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    group.add(symbol.group);

    architecture.add(group);

    layerObjs.push({
      group,
      edgeMat,
      baseY: layer.y,
      start: layer.start,
      hover: 0,
      phase: i * 1.3,
      symbol
    });
  });

  /* hit targets + layer ids */
  const hitTargets = [];
  layerObjs.forEach((layer, i) => {
    layer.group.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.layerIndex = i;
        hitTargets.push(obj);
      }
    });
  });

  /* ── Connecting beam + signal pulse ─────── */
  const beamMat = new THREE.MeshBasicMaterial({
    color: RED,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 5.4, 12), beamMat);
  beam.position.y = 0.1;
  architecture.add(beam);

  const pulseMat = new THREE.MeshBasicMaterial({
    color: RED,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 16), pulseMat);
  pulse.visible = false;
  architecture.add(pulse);

  /* ── Soft ground shadow ─────────────────── */
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.ShadowMaterial({ color: 0x111111, opacity: 0.1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -3.2;
  ground.receiveShadow = true;
  scene.add(ground);

  /* ── Sizing + label alignment ───────────── */
  const wrap = container;

  function resize() {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (!w || !h) return;

    renderer.setSize(w, h, false);

    const aspect = w / h;
    const frustumH = Math.max(7.0, 4.6 / aspect);
    camera.left = -frustumH * aspect / 2;
    camera.right = frustumH * aspect / 2;
    camera.top = frustumH / 2;
    camera.bottom = -frustumH / 2;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    layoutLabels();
    if (reducedMotion) renderer.render(scene, camera);
  }

  function layoutLabels() {
    if (window.matchMedia('(max-width: 900px)').matches) return;
    const wrapRect = wrap.getBoundingClientRect();
    const visRect = visual.getBoundingClientRect();
    const v = new THREE.Vector3();

    layerObjs.forEach((layer, i) => {
      if (!labelEls[i]) return;
      v.set(0, layer.baseY, 0).project(camera);
      const top = (wrapRect.top - visRect.top) + (-v.y * 0.5 + 0.5) * wrapRect.height;
      labelEls[i].style.top = Math.round(top) + 'px';
    });
  }

  /* ── Interaction ────────────────────────── */
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(0, 0);
  const parallax = { x: 0, y: 0 };
  let pointerOverCanvas = false;
  let pointerActive = false;
  let hoverFromScene = -1;
  let hoverFromLabel = -1;
  let hoverTarget = -1;

  function applyHover(index) {
    if (index === hoverTarget) return;
    hoverTarget = index;
    labelEls.forEach((el, i) => el.classList.toggle('is-active', i === index));
  }

  function updateHoverTarget() {
    applyHover(hoverFromLabel >= 0 ? hoverFromLabel : hoverFromScene);
  }

  if (!reducedMotion) {
    container.addEventListener('pointermove', (e) => {
      /* touch scrolling keeps the composition stable */
      if (e.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerOverCanvas = true;
      pointerActive = true;
      parallax.x = pointerNDC.x;
      parallax.y = pointerNDC.y;
    });

    container.addEventListener('pointerleave', () => {
      pointerOverCanvas = false;
      pointerActive = false;
      hoverFromScene = -1;
      parallax.x = 0;
      parallax.y = 0;
      updateHoverTarget();
    });

    labelEls.forEach((el, i) => {
      el.addEventListener('pointerenter', () => { hoverFromLabel = i; updateHoverTarget(); });
      el.addEventListener('pointerleave', () => { hoverFromLabel = -1; updateHoverTarget(); });
    });
  }

  /* ── Animation ──────────────────────────── */
  const clock = new THREE.Clock();
  let elapsed = 0;
  let visible = true;
  let disposed = false;

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  function frame() {
    if (disposed) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    const assembled = elapsed > ASSEMBLY_END;

    layerObjs.forEach((layer, i) => {
      const p = clamp01((elapsed - layer.start) / ASSEMBLY_DUR);
      const rise = (1 - easeOutCubic(p)) * 1.15;

      const targetHover = hoverTarget === i ? 1 : 0;
      layer.hover += (targetHover - layer.hover) * Math.min(1, dt * 9);

      const floatY = assembled ? Math.sin(elapsed * (0.55 + i * 0.06) + layer.phase) * 0.032 : 0;

      layer.group.position.y = layer.baseY - rise + floatY + layer.hover * 0.11;

      const pulseEdge = assembled ? Math.sin(elapsed * 1.25 + i * 0.9) * 0.07 : 0;
      layer.edgeMat.emissiveIntensity = 0.55 + pulseEdge + layer.hover * 1.45;
    });

    /* AI cube rises last and idles */
    const ai = layerObjs[0].symbol;
    const cubeP = clamp01((elapsed - 1.35) / 0.75);
    ai.cubeGroup.position.y = easeOutCubic(cubeP) * ai.finalY;
    if (assembled) ai.cubeGroup.rotation.y += dt * 0.32;

    /* Beam fade-in + travelling signal */
    beamMat.opacity = clamp01((elapsed - 0.15) / 1.35) * 0.42;

    if (assembled) {
      const cycle = 3.2;
      const p = ((elapsed - ASSEMBLY_END) % cycle) / cycle;
      pulse.visible = true;
      pulse.position.y = -2.3 + p * 5.0;
      pulseMat.opacity = Math.sin(p * Math.PI) * 0.85;
      pulse.scale.setScalar(0.85 + Math.sin(p * Math.PI) * 0.35);
    } else {
      pulse.visible = false;
    }

    /* Pointer parallax */
    if (pointerActive) {
      const targetRotY = parallax.x * 0.15;
      const targetRotX = -parallax.y * 0.06;
      architecture.rotation.y += (targetRotY - architecture.rotation.y) * 0.055;
      architecture.rotation.x += (targetRotX - architecture.rotation.x) * 0.055;
    }

    /* Hover raycast */
    if (pointerOverCanvas && pointerActive) {
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      const next = hits.length ? hits[0].object.userData.layerIndex : -1;
      if (next !== hoverFromScene) {
        hoverFromScene = next;
        updateHoverTarget();
      }
    }

    renderer.render(scene, camera);
  }

  function syncLoop() {
    if (reducedMotion) return;
    if (visible && !document.hidden) {
      clock.getDelta();
      renderer.setAnimationLoop(frame);
    } else {
      renderer.setAnimationLoop(null);
    }
  }

  /* ── Reduced motion: stable, assembled composition ── */
  function renderStatic() {
    layerObjs.forEach((layer) => {
      layer.group.position.y = layer.baseY;
      layer.edgeMat.emissiveIntensity = 0.6;
    });
    layerObjs[0].symbol.cubeGroup.position.y = layerObjs[0].symbol.finalY;
    beamMat.opacity = 0.36;
    pulse.visible = false;
    renderer.render(scene, camera);
  }

  /* ── Boot ───────────────────────────────── */
  resize();

  if (reducedMotion) {
    renderStatic();
  } else {
    syncLoop();
  }

  const resizeObserver = new ResizeObserver(() => {
    resize();
    if (reducedMotion) renderStatic();
  });
  resizeObserver.observe(container);

  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    syncLoop();
  }, { threshold: 0.05 });
  io.observe(container);

  document.addEventListener('visibilitychange', syncLoop);

  /* first frame is on screen: reveal */
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (loader) loader.classList.add('is-done');
      if (labelsEl) labelsEl.classList.add('is-ready');
      window.__h00Ready = true;
    });
  });

  if (fallback) {
    fallback.hidden = true;
    fallback.classList.remove('is-on');
  }

  /* ── Cleanup ────────────────────────────── */
  function dispose() {
    if (disposed) return;
    disposed = true;
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', syncLoop);
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
    renderer.dispose();
  }

  window.addEventListener('pagehide', dispose, { once: true });
}

/* ── Fallback for devices without WebGL ───── */
function showFallback(container) {
  const canvas = container.querySelector('#h00-canvas');
  const loader = container.querySelector('#h00-loader');
  const fallback = container.querySelector('#h00-fallback');
  const labelsEl = document.getElementById('h00-labels');

  if (canvas) canvas.style.display = 'none';
  if (loader) loader.classList.add('is-done');
  if (fallback) {
    fallback.hidden = false;
    fallback.classList.add('is-on');
  }
  if (labelsEl) {
    labelsEl.classList.add('is-fallback');
    labelsEl.classList.add('is-ready');
  }
  window.__h00Ready = true;
}

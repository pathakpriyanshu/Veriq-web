/** A small original shield sculpture: no external model or texture requests. */
export async function initSecurityModel(container) {
  const THREE = await import('three');
  const host = container.querySelector('[data-security-model]');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0.2, 9.8);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x272727, 3));
  const key = new THREE.DirectionalLight(0xffffff, 4);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const edge = new THREE.DirectionalLight(0xB8B8B8, 3);
  edge.position.set(4, 0, 2);
  scene.add(edge);

  const sculpture = new THREE.Group();
  scene.add(sculpture);
  const shield = new THREE.Shape();
  shield.moveTo(0, 1.5);
  shield.lineTo(1.25, 0.98);
  shield.lineTo(1.19, -0.18);
  shield.bezierCurveTo(1.1, -1.02, 0.48, -1.52, 0, -1.8);
  shield.bezierCurveTo(-0.48, -1.52, -1.1, -1.02, -1.19, -0.18);
  shield.lineTo(-1.25, 0.98);
  shield.closePath();
  const geometry = new THREE.ExtrudeGeometry(shield, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.09, bevelSegments: 4, curveSegments: 36 });
  const rim = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xBDBDBD, metalness: 0.65, roughness: 0.28 }));
  sculpture.add(rim);
  const inset = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0x163665, metalness: 0.34, roughness: 0.36 }));
  inset.scale.set(0.9, 0.9, 0.7);
  inset.position.z = 0.19;
  sculpture.add(inset);

  const check = new THREE.Shape();
  check.moveTo(-0.58, -0.08);
  check.lineTo(-0.39, 0.1);
  check.lineTo(-0.12, -0.18);
  check.lineTo(0.48, 0.49);
  check.lineTo(0.68, 0.31);
  check.lineTo(-0.1, -0.53);
  check.closePath();
  const tick = new THREE.Mesh(new THREE.ExtrudeGeometry(check, { depth: 0.1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 }), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, metalness: 0.25, roughness: 0.27 }));
  tick.position.z = 0.54;
  sculpture.add(tick);
  sculpture.rotation.set(-0.08, -0.25, -0.04);

  const orbit = new THREE.Group();
  orbit.rotation.set(1.12, 0.25, -0.32);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.012, 8, 128), new THREE.MeshBasicMaterial({ color: 0x838383, transparent: true, opacity: 0.48 }));
  orbit.add(ring);
  const node = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), new THREE.MeshStandardMaterial({ color: 0x383838, metalness: 0.3, roughness: 0.25 }));
  node.position.x = 2.12;
  orbit.add(node);
  scene.add(orbit);
  let visible = false;
  let frame = 0;
  let previous = 0;
  let elapsed = 0;
  let pointerX = 0;
  let pointerY = 0;
  let lost = false;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function render(now = 0) {
    frame = 0;
    if (lost || document.hidden || !visible) return;
    const delta = Math.min((now - previous) / 1000 || 0, 0.05);
    previous = now;
    if (!motion.matches) {
      elapsed += delta;
      const follow = 1 - Math.exp(-delta * 3);
      sculpture.position.y = Math.sin(elapsed * 0.55) * 0.035;
      sculpture.rotation.y += (-0.25 + Math.sin(elapsed * 0.3) * 0.07 + pointerX * 0.14 - sculpture.rotation.y) * follow;
      sculpture.rotation.x += (-0.08 + pointerY * 0.08 - sculpture.rotation.x) * follow;
      ring.rotation.z = elapsed * 0.06;
      node.position.set(Math.cos(elapsed * 0.18) * 2.12, Math.sin(elapsed * 0.18) * 2.12, 0);
    }
    renderer.render(scene, camera);
    if (!motion.matches) frame = requestAnimationFrame(render);
  }
  function start() {
    if (!frame && visible && !document.hidden && !lost) frame = requestAnimationFrame(render);
  }
  const resize = new ResizeObserver(() => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    start();
  });
  resize.observe(host);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; previous = performance.now(); start(); }).observe(container);
  container.addEventListener('pointermove', (event) => {
    const rect = container.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) / rect.width - 0.5;
    pointerY = (event.clientY - rect.top) / rect.height - 0.5;
  });
  container.addEventListener('pointerleave', () => { pointerX = pointerY = 0; });
  document.addEventListener('visibilitychange', () => { previous = performance.now(); start(); });
  motion.addEventListener('change', start);
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
    cancelAnimationFrame(frame);
    frame = 0;
    host.classList.remove('is-ready');
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    lost = false;
    host.classList.add('is-ready');
    start();
  });
  host.append(renderer.domElement);
  host.classList.add('is-ready');
  // Release GPU resources when navigating away (except when entering the back/forward cache).
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    cancelAnimationFrame(frame);
    resize.disconnect();
    scene.traverse((object) => { object.geometry?.dispose(); object.material?.dispose(); });
    renderer.dispose();
  }, { once: true });
}

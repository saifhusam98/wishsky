import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';

const galaxies = {
  aurora: { background: 0x080c20, inner: 0xffc58a, outer: 0x9676ff, seed: 11 },
  ocean: { background: 0x041923, inner: 0x97ffe5, outer: 0x438cff, seed: 31 },
  rose: { background: 0x190b22, inner: 0xffdfaa, outer: 0xff6fa4, seed: 53 }
};

function randomSource(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function disposeGroup(group) {
  group.traverse(object => {
    object.geometry?.dispose();
    if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
    else object.material?.dispose();
  });
  group.clear();
}

function makeGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(.15, 'rgba(255,255,255,.9)');
  gradient.addColorStop(.45, 'rgba(255,255,255,.18)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function positionFor(wish) {
  let hash = 0;
  for (const char of wish.id) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
  return new THREE.Vector3((wish.x - .5) * 13, (.5 - wish.y) * 8, (Math.abs(hash % 100) / 100 - .5) * 3);
}

export function createUniverse(container, { onSelect, onError, reducedMotion }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, .1, 120);
  camera.position.set(0, 1.5, 17);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !reducedMotion;
  controls.enablePan = false;
  controls.minDistance = 5;
  controls.maxDistance = 32;
  controls.rotateSpeed = .55;
  scene.add(new THREE.AmbientLight(0xffffff, 1.3));
  const light = new THREE.DirectionalLight(0xffffff, 2.2);
  light.position.set(-4, 6, 10);
  scene.add(light);
  const stars = new THREE.Group();
  const objects = new THREE.Group();
  scene.add(stars, objects);
  const glow = makeGlowTexture();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let currentGalaxy = 'aurora';
  let currentWishes = [];
  let selectedId = null;
  let active = false;
  let animationId = 0;
  let press = null;
  let hasSize = false;

  function makeGalaxy(id) {
    disposeGroup(stars);
    const config = galaxies[id] || galaxies.aurora;
    scene.background = new THREE.Color(config.background);
    const random = randomSource(config.seed);
    const positions = [];
    const colors = [];
    const inner = new THREE.Color(config.inner);
    const outer = new THREE.Color(config.outer);
    for (let i = 0; i < 2200; i++) {
      const radius = Math.pow(random(), .7) * 12;
      const angle = (i % 3) * Math.PI * 2 / 3 + radius * .5 + (random() - .5) * .75;
      positions.push(Math.cos(angle) * radius, Math.sin(angle) * radius * .55, -7 + (random() - .5) * 2.5);
      const color = inner.clone().lerp(outer, Math.min(1, radius / 10)).multiplyScalar(.45 + random() * .55);
      colors.push(color.r, color.g, color.b);
    }
    for (let i = 0; i < 500; i++) {
      positions.push((random() - .5) * 55, (random() - .5) * 34, -12 - random() * 15);
      const brightness = .5 + random() * .5;
      colors.push(brightness, brightness, brightness);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    stars.add(new THREE.Points(geometry, new THREE.PointsMaterial({
      size: .2, vertexColors: true, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    })));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow, color: config.outer, transparent: true, opacity: .48, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    halo.position.set(0, 0, -8);
    halo.scale.set(18, 12, 1);
    stars.add(halo);
  }

  function makeWish(wish) {
    const kind = wish.kind || 'star';
    const color = new THREE.Color(wish.color);
    const group = new THREE.Group();
    group.position.copy(positionFor(wish));
    group.userData.wishId = wish.id;
    const glowing = kind === 'star' || kind === 'sun';
    const material = new THREE.MeshStandardMaterial({
      color, roughness: .8, metalness: .05,
      emissive: glowing ? color : new THREE.Color(0x080811),
      emissiveIntensity: glowing ? .9 : .1
    });
    const geometry = kind === 'star'
      ? new THREE.OctahedronGeometry(.42, 0)
      : new THREE.SphereGeometry(kind === 'sun' ? .64 : .55, 24, 16);
    group.add(new THREE.Mesh(geometry, material));
    if (kind === 'star') {
      const cross = new THREE.Mesh(new THREE.OctahedronGeometry(.34, 0), material.clone());
      cross.rotation.z = Math.PI / 4;
      cross.scale.set(1, 1, .38);
      group.add(cross);
    }
    if (kind === 'ringed') {
      const ring = new THREE.Mesh(new THREE.RingGeometry(.75, 1.08, 48), new THREE.MeshBasicMaterial({
        color, side: THREE.DoubleSide, transparent: true, opacity: .72
      }));
      ring.rotation.x = 1.05;
      ring.rotation.y = .25;
      group.add(ring);
    }
    if (kind === 'moon') {
      for (const [x, y, radius] of [[-.18, .16, .12], [.16, -.08, .08], [.02, .28, .06]]) {
        const crater = new THREE.Mesh(new THREE.CircleGeometry(radius, 16), new THREE.MeshBasicMaterial({
          color: 0x3b4058, transparent: true, opacity: .38
        }));
        crater.position.set(x, y, Math.sqrt(.55 ** 2 - x ** 2 - y ** 2) + .002);
        group.add(crater);
      }
    }
    if (kind === 'ice') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(.56, .025, 8, 48), new THREE.MeshBasicMaterial({ color: 0xc3eeff }));
      band.rotation.x = 1.2;
      group.add(band);
    }
    if (wish.id === selectedId) {
      const marker = new THREE.Mesh(new THREE.TorusGeometry(1.25, .015, 6, 48), new THREE.MeshBasicMaterial({
        color: 0xffe6ae, transparent: true, opacity: .8
      }));
      group.add(marker);
    }
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow, color, transparent: true, opacity: glowing ? .7 : .28, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    sprite.scale.setScalar(glowing ? 3.5 : 2.7);
    group.add(sprite);
    return group;
  }

  function updateWishes() {
    disposeGroup(objects);
    currentWishes.filter(wish => (wish.galaxy || 'aurora') === currentGalaxy).forEach(wish => objects.add(makeWish(wish)));
  }

  function resetCamera() {
    const distance = Math.min(30, Math.max(17, 7.5 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect)));
    controls.target.set(0, 0, 0);
    camera.position.set(0, distance * .09, distance);
    controls.update();
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (!hasSize) { hasSize = true; resetCamera(); }
  }

  function animate() {
    if (!active) return;
    animationId = requestAnimationFrame(animate);
    if (!reducedMotion) {
      stars.rotation.z += .00015;
      objects.children.forEach((object, index) => {
        object.rotation.y += .002 + index * .00002;
      });
    }
    controls.update();
    renderer.render(scene, camera);
  }

  renderer.domElement.addEventListener('pointerdown', event => { press = { x: event.clientX, y: event.clientY }; });
  renderer.domElement.addEventListener('pointerup', event => {
    if (!press || Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6) { press = null; return; }
    press = null;
    const bounds = renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(objects.children, true).find(result => {
      let object = result.object;
      while (object && !object.userData.wishId) object = object.parent;
      return object?.userData.wishId;
    });
    if (!hit) return;
    let object = hit.object;
    while (object && !object.userData.wishId) object = object.parent;
    if (object) onSelect(object.userData.wishId);
  });
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    onError();
  });
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  makeGalaxy(currentGalaxy);

  return {
    setGalaxy(id) {
      if (!galaxies[id] || id === currentGalaxy) return;
      currentGalaxy = id;
      resetCamera();
      makeGalaxy(id);
      updateWishes();
    },
    setWishes(wishes, selected) {
      currentWishes = wishes;
      selectedId = selected;
      updateWishes();
    },
    focusWish(id) {
      selectedId = id;
      const wish = currentWishes.find(item => item.id === selectedId);
      if (!wish || (wish.galaxy || 'aurora') !== currentGalaxy) return;
      controls.target.copy(positionFor(wish));
      camera.position.copy(controls.target).add(new THREE.Vector3(0, 1, 7));
      controls.update();
    },
    setActive(value) {
      if (active === value) return;
      active = value;
      if (active) { resize(); animate(); }
      else { cancelAnimationFrame(animationId); animationId = 0; }
    },
    snapshot() {
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL('image/png');
    }
  };
}

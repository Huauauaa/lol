import * as THREE from 'three';
import { createSummoner } from './summoner.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0b1220');
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 200);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight), 0.48, 0.5, 0.82
);
composer.addPass(bloom);
composer.addPass(new OutputPass());

scene.add(new THREE.HemisphereLight('#9db9e0', '#2a3340', 1.1));
const key = new THREE.DirectionalLight('#ffe0b0', 1.6);
key.position.set(6, 10, 8);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
scene.add(key);
const fill = new THREE.DirectionalLight('#7ea8ff', 0.95);
fill.position.set(-8, 5, 4);
scene.add(fill);
const rim = new THREE.DirectionalLight('#8fe8ff', 1.8);
rim.position.set(-2, 7, -9);
scene.add(rim);

const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(2.6, 2.9, 0.35, 48),
  new THREE.MeshStandardMaterial({ color: '#263043', roughness: 0.75, metalness: 0.2 })
);
pedestal.position.y = -0.2;
pedestal.receiveShadow = true;
scene.add(pedestal);
const pedestalRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.65, 0.035, 8, 64),
  new THREE.MeshBasicMaterial({ color: '#d8b46a', transparent: true, opacity: 0.7 })
);
pedestalRing.rotation.x = Math.PI / 2;
pedestalRing.position.y = -0.01;
scene.add(pedestalRing);

const summoner = createSummoner();
summoner.group.position.y = 0;
scene.add(summoner.group);

const view = new URLSearchParams(location.search).get('view') || 'front';
const angles = { front: 0, back: Math.PI, side: Math.PI / 2 };
let yaw = angles[view] ?? 0;
let pitch = 0.12;
let distance = 10.5;
let walking = new URLSearchParams(location.search).has('walk');

let dragging = false;
let px = 0;
let py = 0;
canvas.addEventListener('pointerdown', (e) => {
  dragging = true; px = e.clientX; py = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  yaw -= (e.clientX - px) * 0.006;
  pitch = THREE.MathUtils.clamp(pitch + (e.clientY - py) * 0.004, -0.35, 0.8);
  px = e.clientX; py = e.clientY;
});
canvas.addEventListener('pointerup', () => { dragging = false; });
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  distance = THREE.MathUtils.clamp(distance + e.deltaY * 0.008, 5, 20);
}, { passive: false });
window.addEventListener('keydown', (e) => {
  if (e.code === 'Digit1') yaw = 0;
  if (e.code === 'Digit2') yaw = Math.PI;
  if (e.code === 'Digit3') yaw = Math.PI / 2;
  if (e.code === 'Space') { walking = !walking; e.preventDefault(); }
});
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  summoner.update(dt, walking ? 0.72 : 0, false);
  const target = new THREE.Vector3(0, 2.45, 0);
  camera.position.set(
    Math.sin(yaw) * distance * Math.cos(pitch),
    target.y + distance * Math.sin(pitch) + 0.3,
    Math.cos(yaw) * distance * Math.cos(pitch)
  );
  camera.lookAt(target);
  composer.render();
}
animate();
window.__showcaseReady = true;

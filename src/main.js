import * as THREE from 'three';
import { buildWorld } from './world.js';
import { createSummoner } from './summoner.js';
import { createHud } from './hud.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0c121c');

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 1400);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.68, 0.45, 0.78
);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const world = buildWorld(scene);
const summoner = createSummoner();
scene.add(summoner.group);

summoner.group.position.set(-52, world.heightAt(-52, -52), -52);
summoner.group.rotation.y = Math.PI / 4;

const hud = createHud(world);

const state = {
  keys: new Set(),
  yaw: Math.PI / 4,
  pitch: 0.42,
  distance: 16.5,
  firstPerson: false,
  overhead: false,
  dragging: false,
  pointerX: 0,
  pointerY: 0,
  facing: Math.PI / 4,
};

if (location.search.includes('overhead')) {
  state.overhead = true;
  camera.up.set(0, 0, 1);
  scene.rotation.y = -Math.PI / 2;
}

const tmpForward = new THREE.Vector3();
const tmpRight = new THREE.Vector3();
const tmpDir = new THREE.Vector3();
const camTarget = new THREE.Vector3();
const desiredPos = new THREE.Vector3();

function onKeyDown(e) {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  state.keys.add(e.code);
  if (e.code === 'KeyV') {
    state.firstPerson = !state.firstPerson;
    summoner.group.visible = !state.firstPerson;
    hud.setMode(state.firstPerson);
  }
  if (e.code === 'KeyO') {
    state.overhead = !state.overhead;
    camera.up.set(0, state.overhead ? 0 : 1, state.overhead ? 1 : 0);
    scene.rotation.y = state.overhead ? -Math.PI / 2 : 0;
  }
  if (e.code === 'KeyH') document.body.classList.toggle('ui-hidden');
}

function onKeyUp(e) {
  state.keys.delete(e.code);
}

window.addEventListener('keydown', onKeyDown);
window.addEventListener('keyup', onKeyUp);
window.addEventListener('blur', () => state.keys.clear());

canvas.addEventListener('pointerdown', (e) => {
  state.dragging = true;
  state.pointerX = e.clientX;
  state.pointerY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!state.dragging) return;
  const dx = e.clientX - state.pointerX;
  const dy = e.clientY - state.pointerY;
  state.pointerX = e.clientX;
  state.pointerY = e.clientY;
  state.yaw -= dx * 0.0045;
  state.pitch = THREE.MathUtils.clamp(state.pitch + dy * 0.0035, 0.08, 1.05);
});
canvas.addEventListener('pointerup', (e) => {
  state.dragging = false;
  if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
});
canvas.addEventListener('pointercancel', () => { state.dragging = false; });
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  state.distance = THREE.MathUtils.clamp(state.distance + e.deltaY * 0.012, 6, 30);
}, { passive: false });

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
let elapsed = 0;
let firstFrame = true;
let cameraInitialized = false;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  tmpForward.set(Math.sin(state.yaw), 0, Math.cos(state.yaw));
  tmpRight.set(-Math.cos(state.yaw), 0, Math.sin(state.yaw));
  tmpDir.set(0, 0, 0);

  const k = state.keys;
  if (k.has('KeyW') || k.has('ArrowUp')) tmpDir.add(tmpForward);
  if (k.has('KeyS') || k.has('ArrowDown')) tmpDir.sub(tmpForward);
  if (k.has('KeyD') || k.has('ArrowRight')) tmpDir.add(tmpRight);
  if (k.has('KeyA') || k.has('ArrowLeft')) tmpDir.sub(tmpRight);

  const moving = tmpDir.lengthSq() > 0.0001;
  let moveAmount = 0;
  if (moving) {
    tmpDir.normalize();
    const sprinting = k.has('ShiftLeft') || k.has('ShiftRight');
    const speed = sprinting ? 26 : 13;
    const pos = summoner.group.position;
    pos.x = THREE.MathUtils.clamp(pos.x + tmpDir.x * speed * dt, -128, 128);
    pos.z = THREE.MathUtils.clamp(pos.z + tmpDir.z * speed * dt, -128, 128);
    pos.y = world.heightAt(pos.x, pos.z);

    const targetFacing = Math.atan2(tmpDir.x, tmpDir.z);
    let delta = targetFacing - state.facing;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    state.facing += delta * (1 - Math.exp(-10 * dt));
    summoner.group.rotation.y = state.facing;
    moveAmount = sprinting ? 1 : 0.68;
  } else {
    moveAmount = 0;
  }

  summoner.update(dt, moveAmount, k.has('ShiftLeft') || k.has('ShiftRight'));
  world.update(elapsed, dt);

  const pos = summoner.group.position;
  if (state.overhead) {
    camera.position.set(0, 330, 0.01);
    camera.lookAt(0, 0, 0);
  } else if (state.firstPerson) {
    const look = new THREE.Vector3(Math.sin(state.facing), 0, Math.cos(state.facing));
    camera.position.set(pos.x, pos.y + 2.95, pos.z);
    camera.lookAt(pos.x + look.x * 20, pos.y + 2.95 - Math.tan(state.pitch) * 6, pos.z + look.z * 20);
  } else {
    camTarget.set(pos.x, pos.y + 2.35, pos.z);
    const horiz = state.distance * Math.cos(state.pitch);
    desiredPos.set(
      camTarget.x - Math.sin(state.yaw) * horiz,
      camTarget.y + state.distance * Math.sin(state.pitch),
      camTarget.z - Math.cos(state.yaw) * horiz
    );
    const floor = world.heightAt(desiredPos.x, desiredPos.z) + 1.8;
    desiredPos.y = Math.max(desiredPos.y, floor);
    const smooth = 1 - Math.exp(-9 * dt);
    if (cameraInitialized) camera.position.lerp(desiredPos, smooth);
    else { camera.position.copy(desiredPos); cameraInitialized = true; }
    camera.lookAt(camTarget);
  }

  composer.render();

  hud.drawMap(pos.x, pos.z, state.facing);
  hud.updateLabel(pos.x, pos.z, performance.now());

  if (firstFrame) {
    firstFrame = false;
    requestAnimationFrame(() => {
      const loading = document.getElementById('loading');
      loading.classList.add('done');
      window.setTimeout(() => { loading.style.display = 'none'; }, 950);
      window.__sceneReady = true;
    });
  }
}

animate();

import './style.css';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// --- THREE.JS SETUP ---
const canvasContainer = document.getElementById('canvas-container');

// Scene
const scene = new THREE.Scene();
// Optional: If you want to use a video or photo background later, you can map it to scene.background
// scene.background = new THREE.Color('#050505'); 
// scene.fog = new THREE.Fog('#050505', 10, 50);

// Camera
const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 0, 10);
scene.add(camera);

// Renderer
const renderer = new THREE.WebGLRenderer({
  alpha: true, // transparent background for now to see css background
  antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// Enable shadows for realism when loading custom models
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

canvasContainer.appendChild(renderer.domElement);

// Lights
const ambientLight = new THREE.AmbientLight('#ffffff', 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight('#ffffff', 2);
directionalLight.position.set(5, 5, 5);
directionalLight.castShadow = true;
scene.add(directionalLight);

// Setup GLTFLoader for the custom model
const gltfLoader = new GLTFLoader();
// Example Usage (commented out until you provide a model):
/*
gltfLoader.load(
  '/models/your-model.gltf', // Path to your model
  (gltf) => {
    const model = gltf.scene;
    scene.add(model);
    // You can apply GSAP animations to this model here
  },
  (progress) => {
    console.log('Loading progress:', progress.loaded / progress.total);
  },
  (error) => {
    console.error('An error occurred loading the model', error);
  }
);
*/

// Placeholder Object (Abstract Floating Shape)
const geometry = new THREE.IcosahedronGeometry(2, 1);
const material = new THREE.MeshStandardMaterial({
  color: 0xff3366,
  wireframe: true,
});
const shape = new THREE.Mesh(geometry, material);
shape.castShadow = true;
scene.add(shape);

// Mouse interaction for parallax effect
let mouse = { x: 0, y: 0 };
let targetMouse = { x: 0, y: 0 };
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
  mouse.x = (event.clientX - windowHalfX) * 0.001;
  mouse.y = (event.clientY - windowHalfY) * 0.001;
});

// Animation Loop
const clock = new THREE.Clock();

function tick() {
  const elapsedTime = clock.getElapsedTime();

  // Rotate placeholder object
  shape.rotation.y = 0.2 * elapsedTime;
  shape.rotation.x = 0.1 * elapsedTime;

  // Parallax effect using mouse
  targetMouse.x += (mouse.x - targetMouse.x) * 0.05;
  targetMouse.y += (mouse.y - targetMouse.y) * 0.05;
  
  // Apply parallax to shape
  shape.position.x = targetMouse.x * 2;
  shape.position.y = -targetMouse.y * 2;

  // Render
  renderer.render(scene, camera);

  // Call tick again on the next frame
  window.requestAnimationFrame(tick);
}

tick();

// Window Resize Handling
window.addEventListener('resize', () => {
  // Update camera
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  // Update renderer
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});


// --- GSAP UI ANIMATIONS ---
window.addEventListener('load', () => {
  const tl = gsap.timeline();

  // Initial state for SplitText equivalent (using simple word wrapping in CSS)
  gsap.set('.word', { y: '100%', opacity: 0 });
  gsap.set(['.hero-subtitle', '.cta-button', '.navbar', '.scroll-prompt'], { opacity: 0, y: 20 });
  gsap.set(shape.scale, { x: 0, y: 0, z: 0 });

  // Animate 3D Shape Entrance
  tl.to(shape.scale, {
    x: 1, y: 1, z: 1,
    duration: 2,
    ease: "elastic.out(1, 0.5)"
  });

  // Animate Typography Entrance
  tl.to('.word', {
    y: '0%',
    opacity: 1,
    duration: 1,
    stagger: 0.2,
    ease: "power4.out"
  }, "-=1.5"); // Start slightly before the shape animation finishes

  // Animate remaining UI
  tl.to(['.hero-subtitle', '.cta-button'], {
    opacity: 1,
    y: 0,
    duration: 0.8,
    stagger: 0.2,
    ease: "power3.out"
  }, "-=0.8");

  tl.to(['.navbar', '.scroll-prompt'], {
    opacity: 1,
    y: 0,
    duration: 1,
    stagger: 0.2,
    ease: "power2.out"
  }, "-=0.5");
});

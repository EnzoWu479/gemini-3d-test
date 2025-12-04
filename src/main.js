import './style.css';
import * as THREE from 'three';
import { ParticleSystem } from './particleSystem.js';
import { HandTracker } from './handTracking.js';

// Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('app').appendChild(renderer.domElement);

camera.position.z = 5;

// Particle System
const particleSystem = new ParticleSystem(scene);

// Hand Tracking
const videoElement = document.getElementById('input_video');
const statusText = document.getElementById('status-text');

const handTracker = new HandTracker(videoElement, (results) => {
  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    statusText.innerText = `Hands detected: ${results.multiHandLandmarks.length}`;
    
    if (results.multiHandLandmarks.length === 2) {
      // Calculate distance between wrists (landmark 0)
      const hand1 = results.multiHandLandmarks[0][0];
      const hand2 = results.multiHandLandmarks[1][0];
      
      const dx = hand1.x - hand2.x;
      const dy = hand1.y - hand2.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      // Map distance to scale (approx 0.1 to 0.8 distance -> 0.5 to 3.0 scale)
      const scale = Math.max(0.5, Math.min(3.0, distance * 4));
      particleSystem.setHandScale(scale);
    } else if (results.multiHandLandmarks.length === 1) {
        // Maybe use hand openness? For now just default or keep last
        // Or use x position to rotate?
    }
  } else {
    statusText.innerText = "No hands detected";
  }
});

handTracker.init();
handTracker.start();

// UI Controls
document.querySelectorAll('.button-group button').forEach(btn => {
  btn.addEventListener('click', (e) => {
    // Remove active class from all
    document.querySelectorAll('.button-group button').forEach(b => b.classList.remove('active'));
    // Add to clicked
    e.target.classList.add('active');
    
    const template = e.target.dataset.template;
    particleSystem.setTemplate(template);
  });
});

// Set default active
document.querySelector('button[data-template="heart"]').classList.add('active');

document.getElementById('color-picker').addEventListener('input', (e) => {
  particleSystem.setColor(e.target.value);
});

// Resize Handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
function animate() {
  requestAnimationFrame(animate);
  particleSystem.update();
  renderer.render(scene, camera);
}

animate();

// The home page's animated three.js background, drawn on <canvas id="background-canvas">.
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.158.0/three.module.min.js';

// Setup
const canvas = document.getElementById('background-canvas');
const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 30;

// Moving points
const gridSize = 100;
const pointsGeometry = new THREE.BufferGeometry();
const pointsMaterial = new THREE.PointsMaterial({
    color: 0x5ceba5,
    size: 0.2,
    transparent: true,
    opacity: 0.5
});

const pointsCount = 1000;
const positions = new Float32Array(pointsCount * 3);

for (let i = 0; i < pointsCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * gridSize;
    positions[i * 3 + 1] = (Math.random() - 0.5) * gridSize;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
}

pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const points = new THREE.Points(pointsGeometry, pointsMaterial);
scene.add(points);

// Animate
function animate() {
    requestAnimationFrame(animate);

    // Rotate points
    points.rotation.z += 0.001;
    points.rotation.y += 0.0005;

    renderer.render(scene, camera);
}

// Responsive
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

animate();

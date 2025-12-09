// Year
document.getElementById('year').textContent = new Date().getFullYear();

// THREE.js scene
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0b0f1a, 20, 120);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
camera.position.set(0, 1.2, 6);

// Lights
const hemi = new THREE.HemisphereLight(0x99ccff, 0x0b0f1a, 0.7);
scene.add(hemi);
const dir = new THREE.DirectionalLight(0xffffff, 0.6);
dir.position.set(3, 4, 2);
scene.add(dir);

// Gradient background
const bgGeo = new THREE.PlaneGeometry(40, 40);
const bgMat = new THREE.MeshBasicMaterial({
    color: 0x0b0f1a,
    transparent: true,
    opacity: 0.7
});
const bg = new THREE.Mesh(bgGeo, bgMat);
bg.position.set(0, 0, -10);
scene.add(bg);

// Group of floating shapes
const group = new THREE.Group();
scene.add(group);

const palette = [0x7c87ff, 0x56e0a3, 0xff9c6e, 0x60c3ff];
const objects = [];

function addShape(type, size, color, pos) {
    let geo;
    switch (type) {
        case 'box': geo = new THREE.BoxGeometry(size, size, size); break;
        case 'sphere': geo = new THREE.SphereGeometry(size * 0.6, 32, 32); break;
        case 'torus': geo = new THREE.TorusGeometry(size * 0.5, size * 0.18, 24, 64); break;
        default: geo = new THREE.IcosahedronGeometry(size * 0.6, 0);
    }
    const mat = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.4,
        roughness: 0.25,
        envMapIntensity: 0.8
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.castShadow = false;
    group.add(mesh);
    objects.push(mesh);
}

for (let i = 0; i < 16; i++) {
    const type = ['box', 'sphere', 'torus', 'ico'][i % 4];
    const size = 0.6 + Math.random() * 0.8;
    const color = palette[i % palette.length];
    const pos = new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        Math.random() * 3.5,
        (Math.random() - 0.5) * 6
    );
    addShape(type, size, color, pos);
}

// Subtle particle field
const pCount = 1200;
const pGeo = new THREE.BufferGeometry();
const positions = new Float32Array(pCount * 3);
for (let i = 0; i < pCount; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = Math.random() * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 16;
}
pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const pMat = new THREE.PointsMaterial({ color: 0x7c87ff, size: 0.02, transparent: true, opacity: 0.6 });
const points = new THREE.Points(pGeo, pMat);
scene.add(points);

// Mouse parallax
let mouseX = 0, mouseY = 0;
window.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;
    mouseX = x; mouseY = y;
});

function animate(t = 0) {
    requestAnimationFrame(animate);
    const time = t * 0.001;

    group.rotation.y = time * 0.15;
    group.position.y = Math.sin(time * 0.8) * 0.1 + 0.1;

    objects.forEach((m, i) => {
        m.rotation.x += 0.003 + i * 0.0001;
        m.rotation.y += 0.002 + i * 0.0001;
        m.position.y += Math.sin(time * 0.5 + i) * 0.0008;
    });

    points.rotation.y = time * 0.02;
    camera.position.x += (mouseX * 0.8 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 0.5 + 1.2 - camera.position.y) * 0.05;
    camera.lookAt(0, 1, 0);

    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
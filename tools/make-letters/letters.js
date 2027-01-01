// Makes the metal letters once. The pictures are saved, so the website never has to draw them
import * as THREE from "three";
import opentype from "opentype.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.NeutralToneMapping;
document.body.append(renderer.domElement);
RectAreaLightUniformsLib.init();

const load = (u) => new THREE.TextureLoader().loadAsync(u);
const fonts = {};
for (const name of ["press-start-2p", "bungee", "goldman", "orbitron"]) fonts[name] = opentype.parse(await (await fetch(`/${name}.ttf`)).arrayBuffer());
const [bumps, rough] = await Promise.all([load("/mn.jpg"), load("/mr.jpg")]);
for (const t of [bumps, rough]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.35, 0.35); t.anisotropy = 16; }

// A photo studio with soft light all around, one warm lamp and one blue lamp
function studio() {
  const s = new THREE.Scene();
  const dome = new THREE.SphereGeometry(40, 48, 32);
  const paint = [];
  const top = new THREE.Color("#8d8f98"), middle = new THREE.Color("#3a3a44"), low = new THREE.Color("#1a120e");
  for (let i = 0; i < dome.attributes.position.count; i++) {
    const y = dome.attributes.position.getY(i) / 40;
    const c = y > 0 ? middle.clone().lerp(top, y) : middle.clone().lerp(low, -y);
    paint.push(c.r, c.g, c.b);
  }
  dome.setAttribute("color", new THREE.Float32BufferAttribute(paint, 3));
  s.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const lamp = (color, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  lamp("#fff6ea", 8, 16, 4, 0, 12, 4);
  lamp("#8fb8ff", 7, 4, 10, -12, 2, 1);
  lamp("#ff9440", 11, 4, 10, 12, 1, 1);
  lamp("#fff0dc", 1.2, 14, 3, 0, 7, 12);
  return new THREE.PMREMGenerator(renderer).fromScene(s, 0.01, 0.1, 100).texture;
}
const scene = new THREE.Scene();
scene.environment = studio();
const sun = new THREE.DirectionalLight("#fff1de", 2.0); sun.position.set(-4, 7, 6);
sun.castShadow = true; renderer.shadowMap.enabled = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6 });
scene.add(sun);

// Each era is a different kind of game logo
const LOOKS = {
  "80s": { font: "press-start-2p", stops: [[0, "#ffe866"], [0.66, "#ffcf2e"], [0.661, "#ff8a1e"], [0.82, "#ff8a1e"], [0.821, "#e8341c"], [1, "#e8341c"]], frame: "#1b1440", side: "#c4201a", bevel: 0.004, border: 0.075, shine: 0.45, lean: 0 },
  "90s": { font: "bungee", stops: [[0, "#6ff3ff"], [0.45, "#4b9bff"], [0.72, "#8a4dff"], [1, "#d13bff"]], frame: "#151127", side: "#3a1a86", bevel: 0.03, border: 0.07, shine: 0.3, lean: 0.06 },
  "00s": { font: "goldman", stops: [[0, "#ffffff"], [0.46, "#dfe3ee"], [0.5, "#9aa2b8"], [0.75, "#f4f6fb"], [1, "#c3c9d8"]], frame: "#e0202a", side: "#7d0d16", bevel: 0.03, border: 0.075, shine: 0.2, lean: 0.26 },
  "10s": { font: "orbitron", stops: [[0, "#ffffff"], [0.16, "#8af1ff"], [0.42, "#4f7dff"], [0.6, "#c04bff"], [0.8, "#ff6ad5"], [1, "#7fd8ff"]], slant: true, frame: "#2a1b78", side: "#1b2a9c", bevel: 0.035, border: 0.06, shine: 0.16, lean: 0.2 },
};

function paint(look) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const c = canvas.getContext("2d");
  const fall = look.slant ? c.createLinearGradient(0, 0, 330, 512) : c.createLinearGradient(0, 0, 0, 512);
  look.stops.forEach(([at, color]) => fall.addColorStop(at, color));
  c.fillStyle = fall;
  c.fillRect(0, 0, 512, 512);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  return map;
}

// One line of letters, stretched to fit its place
function line(text, look, width, maxHeight) {
  const font = fonts[look.font];
  const all = [];
  let x = 0;
  for (const letter of text) {
    const glyph = font.charToGlyph(letter);
    all.push([glyph, x]);
    x += glyph.advanceWidth / font.unitsPerEm + 0.03;
  }
  const edge = { x1: Infinity, x2: -Infinity, y1: Infinity, y2: -Infinity };
  const seen = all.map(([glyph, at]) => glyph.getPath(at, 0, 1));
  seen.forEach((p) => { const b = p.getBoundingBox(); edge.x1 = Math.min(edge.x1, b.x1); edge.x2 = Math.max(edge.x2, b.x2); edge.y1 = Math.min(edge.y1, -b.y2); edge.y2 = Math.max(edge.y2, -b.y1); });
  const kx = width / (edge.x2 - edge.x1);
  const ky = Math.min(kx * 1.22, maxHeight / (edge.y2 - edge.y1));
  const height = (edge.y2 - edge.y1) * ky;
  const X = (v) => (v - edge.x1) * kx - width / 2;
  const Y = (v) => (-v - edge.y1) * ky;
  const group = new THREE.Group();
  const face = new THREE.MeshPhysicalMaterial({ map: paint(look), roughness: look.shine, metalness: 0.15, clearcoat: look.shine < 0.4 ? 1 : 0.3, clearcoatRoughness: 0.05, emissive: "#ffffff", emissiveIntensity: 0.16 });
  face.emissiveMap = face.map;
  const frame = new THREE.MeshPhysicalMaterial({ color: look.frame, roughness: 0.25, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.08 });
  const side = new THREE.MeshPhysicalMaterial({ color: look.side, roughness: 0.3, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, emissive: look.side, emissiveIntensity: 0.25 });
  if (look.font === "press-start-2p") {
    // Pixel letters: one small block for each dot, like an old game console
    const pen = document.createElement("canvas").getContext("2d");
    const cell = [kx / 8, ky / 8];
    const layer = (depth, grow, z, material) => seen.forEach((p, n) => {
      const ink = new Path2D(p.toPathData(6));
      const at = all[n][1];
      for (let row = -1; row < 9; row++) for (let col = 0; col < 8; col++) {
        const px = at + (col + 0.5) / 8, py = -(row + 0.5) / 8;
        if (!pen.isPointInPath(ink, px, py)) continue;
        const g = new THREE.BoxGeometry(cell[0] + grow * 2, cell[1] + grow * 2, depth);
        g.translate(X(px), Y(py), 0);
        for (let i = 0; i < 24; i++) g.attributes.uv.setXY(i, g.attributes.position.getX(i) / width + 0.5, (Y(py) - cell[1] * 0.45 + (g.attributes.position.getY(i) > Y(py) ? cell[1] * 0.9 : 0)) / height);
        const m = new THREE.Mesh(g, material);
        m.position.z = z + depth / 2;
        m.castShadow = m.receiveShadow = true;
        group.add(m);
      }
    });
    layer(0.62, look.border * 0.98, -0.3, side);
    layer(0.06, look.border, 0.32, frame);
    layer(0.1, 0.0005, 0.36, face);
    group.userData.height = height;
    return group;
  }
  for (const p of seen) {
    const path = new THREE.ShapePath();
    for (const c of p.commands) {
      if (c.type === "M") path.moveTo(X(c.x), Y(c.y));
      if (c.type === "L") path.lineTo(X(c.x), Y(c.y));
      if (c.type === "Q") path.quadraticCurveTo(X(c.x1), Y(c.y1), X(c.x), Y(c.y));
      if (c.type === "C") path.bezierCurveTo(X(c.x1), Y(c.y1), X(c.x2), Y(c.y2), X(c.x), Y(c.y));
    }
    const shapes = path.toShapes(true);
    const layer = (depth, offset, z, material) => {
      const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: look.bevel, bevelSize: look.bevel, bevelOffset: offset - look.bevel, bevelSegments: 6, curveSegments: 20 });
      const spot = g.attributes.position;
      const uv = g.attributes.uv;
      for (let i = 0; i < spot.count; i++) uv.setXY(i, spot.getX(i) / width + 0.5, spot.getY(i) / height);
      g.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, look.lean, 0, 0, 0));
      const m = new THREE.Mesh(g, material);
      m.position.z = z;
      m.castShadow = m.receiveShadow = true;
      group.add(m);
    };
    layer(0.6, look.border * 0.9, -0.3, side);
    layer(0.05, look.border, 0.32, frame);
    layer(0.05, 0, 0.4, face);
  }
  group.userData.height = height;
  return group;
}

function word(lines, era, width, maxHeight) {
  const look = LOOKS[era];
  const group = new THREE.Group();
  let y = 0;
  for (const text of [...lines].reverse()) {
    const row = line(text, look, width, maxHeight);
    row.position.set(y * look.lean, y, 0);
    y += row.userData.height + 0.3;
    group.add(row);
  }
  return group;
}

// Draw a word, or its mirror image in the floor
window.shoot = (lines, { w, h, yaw, z, fov, mirror, era, width, maxHeight, x = 0, y = 1 }) => {
  renderer.setSize(w, h);
  const camera = new THREE.PerspectiveCamera(fov, w / h, 0.1, 100);
  camera.position.set(0, 0.5, z);
  camera.lookAt(0, y, 0);
  const g = word(lines, era, width, maxHeight);
  g.rotation.y = yaw; g.position.x = x;
  const holder = new THREE.Group(); holder.add(g);
  if (mirror) { holder.scale.y = -1; holder.position.y = -0.03; }
  scene.add(holder);
  renderer.render(scene, camera);
  scene.remove(holder);
  return renderer.domElement.toDataURL("image/png");
};
window.ready = true;

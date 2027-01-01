import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EXRLoader } from "three/addons/loaders/EXRLoader.js";
import { loadPhotos, makeCover, makeScreen, makeSpine, toTexture } from "./covers";
import woodUrl from "./assets/room/wood.webp";
import woodNormalUrl from "./assets/room/wood-normal.webp";
import planksUrl from "./assets/room/planks.webp";
import planksNormalUrl from "./assets/room/planks-normal.webp";
import boomboxUrl from "./assets/room/boombox.glb?url";
import roomLightUrl from "./assets/room/room-light.exr?url";

export const SHELF_GAP = 2.2;
const WALL_Z = -1.25;

// Each era has its own wall, shelf and lamp
export const ROOMS = {
  "80s": { wall: "#c98a58", shelf: "#d9a06a", lamp: "#ffc489", power: 430, air: 0.34 },
  "90s": { wall: "#4f5f86", shelf: "#f0b478", lamp: "#ffe0ba", power: 300, air: 0.3 },
  "00s": { wall: "#b9cfdd", shelf: "#f4f4f1", lamp: "#fff6e8", power: 190, air: 0.26 },
  "10s": { wall: "#4a4d53", shelf: "#3a3c40", lamp: "#fff3e2", power: 270, air: 0.35, led: "#8fc4ff" },
};

// Load the real photos and the boombox once
export async function loadRoomFiles() {
  const pictures = new THREE.TextureLoader();
  const photo = async (url, isColor) => {
    const texture = await pictures.loadAsync(url);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    if (isColor) texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };
  const [wood, woodNormal, planks, planksNormal, boombox, roomLight] = await Promise.all([
    photo(woodUrl, true), photo(woodNormalUrl), photo(planksUrl, true), photo(planksNormalUrl),
    new GLTFLoader().loadAsync(boomboxUrl), new EXRLoader().loadAsync(roomLightUrl), loadPhotos(),
  ]);
  wood.repeat.set(5, 0.4);
  woodNormal.repeat.copy(wood.repeat);
  for (const texture of [planks, planksNormal]) {
    texture.rotation = Math.PI / 2;
    texture.repeat.set(3, 6);
  }
  roomLight.mapping = THREE.EquirectangularReflectionMapping;
  return { wood, woodNormal, planks, planksNormal, boombox: boombox.scene, roomLight };
}

const plastic = (color, roughness = 0.45, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...more });
const metal = (color = "#c9ccd0") => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: 0.28 });

function add(group, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
const box = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 4, r);

// Painted walls are never one flat colour: soft stains, tiny bumps
function paintBumps() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const c = canvas.getContext("2d");
  const dots = c.createImageData(512, 512);
  for (let i = 0; i < dots.data.length; i += 4) {
    dots.data[i] = dots.data[i + 1] = dots.data[i + 2] = 110 + Math.random() * 60;
    dots.data[i + 3] = 255;
  }
  c.putImageData(dots, 0, 0);
  c.filter = "blur(1.5px)";
  c.drawImage(canvas, 0, 0);
  const texture = toTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 5);
  return texture;
}

// The wall and the shelves
export function makeRoom(era, files, shelves) {
  const room = ROOMS[era];
  const group = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({ color: room.wall, roughness: 0.9 });
  if (era === "80s") {
    wall.map = files.planks;
    wall.normalMap = files.planksNormal;
  } else {
    wall.bumpMap = paintBumps();
    wall.bumpScale = 1.2;
  }
  add(group, new THREE.PlaneGeometry(44, 22), wall, 0, 0, WALL_Z).castShadow = false;

  const wooden = era === "80s" || era === "90s";
  const board = wooden
    ? new THREE.MeshPhysicalMaterial({ color: room.shelf, map: files.wood, normalMap: files.woodNormal, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 })
    : plastic(room.shelf, era === "00s" ? 0.35 : 0.55);
  if (era === "90s") board.color.multiplyScalar(2.2);
  for (const y of shelves) {
    add(group, box(44, 0.13, 1.75, 0.02), board, 0, y - 0.065, WALL_Z + 0.875);
    if (room.led) {
      const strip = new THREE.MeshBasicMaterial({ color: new THREE.Color(room.led).multiplyScalar(2.5) });
      add(group, new THREE.BoxGeometry(44, 0.025, 0.03), strip, 0, y - 0.145, WALL_Z + 0.06).castShadow = false;
      // Light that falls down the wall from the strip
      const canvas = document.createElement("canvas");
      canvas.width = 4;
      canvas.height = 128;
      const c = canvas.getContext("2d");
      const fall = c.createLinearGradient(0, 0, 0, 128);
      fall.addColorStop(0, "rgba(143,196,255,0.75)");
      fall.addColorStop(0.3, "rgba(143,196,255,0.22)");
      fall.addColorStop(1, "rgba(143,196,255,0)");
      c.fillStyle = fall;
      c.fillRect(0, 0, 4, 128);
      const shine = new THREE.MeshBasicMaterial({ map: toTexture(canvas), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
      add(group, new THREE.PlaneGeometry(44, 1.9), shine, 0, y - 1.1, WALL_Z + 0.02).castShadow = false;
    }
  }
  return group;
}

// One game, packed the way games were sold in that era. "tall" comes from its sales
export function makeGame(game, year, era, tall) {
  const group = new THREE.Group();
  const cover = makeCover(game, year, era);
  const front = new THREE.MeshPhysicalMaterial({ map: cover, roughness: 0.5 });

  if (era === "80s") {
    // Thick cardboard box
    const w = tall * 0.727;
    const d = 0.34;
    const side = new THREE.MeshStandardMaterial({ map: makeSpine(game), roughness: 0.65 });
    const plain = new THREE.MeshStandardMaterial({ color: "#1d1a18", roughness: 0.8 });
    front.roughness = 0.55;
    front.clearcoat = 0.25;
    front.clearcoatRoughness = 0.35;
    add(group, new THREE.BoxGeometry(w, tall, d), [side, side, plain, plain, front, plain], 0, tall / 2);
  } else if (era === "90s") {
    // Grey plastic cartridge with a paper label
    const h = tall * 0.86;
    const w = h * 1.02;
    const shell = plastic("#8f8f92", 0.55);
    add(group, box(w, h, 0.24, 0.06), shell, 0, h / 2);
    add(group, box(w * 0.86, h * 0.1, 0.27, 0.02), plastic("#7b7b7f", 0.6), 0, h * 0.09);
    for (let i = 0; i < 4; i++) {
      add(group, box(0.05, h * 0.5, 0.262, 0.01), plastic("#737377", 0.6), -w * 0.47 + i * 0.001, h * 0.55);
      add(group, box(w * 0.86, 0.012, 0.275, 0.004), plastic("#5f5f63", 0.7), 0, h * (0.055 + i * 0.023));
    }
    front.roughness = 0.4;
    front.clearcoat = 0.5;
    front.clearcoatRoughness = 0.3;
    add(group, new THREE.BoxGeometry(w * 0.84, h * 0.72, 0.01), front, 0, h * 0.56, 0.124);
  } else {
    // Plastic case with the cover under clear film
    const thick = era === "00s" ? 0.17 : 0.13;
    const w = tall * (era === "00s" ? 0.71 : 0.78);
    const shell = plastic(era === "00s" ? "#17181b" : "#23324a", 0.3, { clearcoat: 0.6, clearcoatRoughness: 0.25 });
    add(group, box(w, tall, thick, 0.03), shell, 0, tall / 2);
    front.roughness = 0.35;
    front.clearcoat = 1;
    front.clearcoatRoughness = 0.06;
    add(group, new THREE.BoxGeometry(w * 0.93, tall * 0.95, 0.008), front, w * 0.015, tall / 2, thick / 2 + 0.002);
    const spine = new THREE.MeshPhysicalMaterial({ map: makeSpine(game), roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 });
    add(group, new THREE.BoxGeometry(0.008, tall * 0.95, thick * 0.72), spine, -w / 2 - 0.002, tall / 2);
  }
  return group;
}

// Curved glass with the picture behind it
function makeGlass(w, h, curve, texture) {
  const shape = new THREE.PlaneGeometry(w, h, 32, 24);
  const spot = shape.attributes.position;
  for (let i = 0; i < spot.count; i++) {
    const x = spot.getX(i) / (w / 2);
    const y = spot.getY(i) / (h / 2);
    spot.setZ(i, curve * (1 - (x * x + y * y) / 2));
  }
  shape.computeVertexNormals();
  const glass = new THREE.MeshPhysicalMaterial({ color: "#050505", emissive: "#ffffff", emissiveMap: texture, emissiveIntensity: 1.15, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 });
  return [shape, glass];
}

// The television or monitor of the era
export function makeTelevision(game, year, era, files) {
  const group = new THREE.Group();
  const picture = makeScreen(game, year, era);
  if (era === "80s" || era === "90s") {
    const old = era === "80s";
    const body = old
      ? new THREE.MeshPhysicalMaterial({ map: files.wood.clone(), color: "#ffd9b0", normalMap: files.woodNormal, roughness: 0.45, clearcoat: 0.3 })
      : plastic("#26272a", 0.5);
    if (old) body.map.repeat.set(1, 0.6);
    const screenX = old ? -0.2 : 0;
    add(group, box(1.95, 1.5, 1.05, 0.07), body, 0, 0.8);
    add(group, box(1.83, 1.38, 0.06, 0.05), plastic("#15151a", 0.4), 0, 0.8, 0.52);
    add(group, box(old ? 1.36 : 1.6, old ? 1.14 : 1.16, 0.05, 0.1), plastic("#08080a", 0.25), screenX, old ? 0.82 : 0.86, 0.545);
    add(group, ...makeGlass(old ? 1.26 : 1.48, old ? 1.02 : 1.04, 0.07, picture), screenX, old ? 0.82 : 0.86, 0.572);
    if (old) {
      for (const y of [1.25, 0.98]) {
        const knob = add(group, new THREE.CylinderGeometry(0.095, 0.105, 0.09, 40), metal(), 0.7, y, 0.58);
        knob.rotation.x = Math.PI / 2;
        add(group, box(0.02, 0.15, 0.03, 0.005), plastic("#222", 0.4), 0.7, y, 0.63);
      }
      for (let i = 0; i < 9; i++) add(group, box(0.26, 0.018, 0.02, 0.005), metal("#8d8a84"), 0.7, 0.36 + i * 0.05, 0.56);
    } else {
      for (let i = 0; i < 5; i++) add(group, box(0.1, 0.035, 0.03, 0.01), plastic("#3a3b3f", 0.4), 0.2 + i * 0.14, 0.19, 0.56);
    }
    for (const x of [-0.75, 0.75]) add(group, box(0.16, 0.08, 0.8, 0.02), plastic("#111", 0.7), x, 0.04);
  } else {
    const silver = era === "00s";
    const w = silver ? 1.95 : 2.15;
    const h = w * 0.5625;
    const frame = silver ? plastic("#b9bdc2", 0.3, { metalness: 0.6 }) : plastic("#101114", 0.35);
    const edge = silver ? 0.09 : 0.03;
    add(group, box(w + edge * 2, h + edge * 2 + (silver ? 0.12 : 0), silver ? 0.16 : 0.06, 0.03), frame, 0, 0.9 - (silver ? 0.06 : 0));
    add(group, ...makeGlass(w, h, 0, picture), 0, 0.9, silver ? 0.084 : 0.034);
    add(group, box(0.16, 0.5, 0.06, 0.02), frame, 0, 0.25, -0.05);
    add(group, box(0.8, 0.04, 0.5, 0.018), frame, 0, 0.02);
  }
  return group;
}

// Something else that people had near their games
export function makeProp(era, files) {
  const group = new THREE.Group();
  if (era === "80s" || era === "90s") {
    const boombox = files.boombox.clone();
    boombox.scale.setScalar(72);
    boombox.rotation.y = 0;
    boombox.position.y = 0.7;
    boombox.traverse((part) => { part.castShadow = part.receiveShadow = true; });
    group.add(boombox);
  } else if (era === "00s") {
    // A stack of discs, and one disc standing up
    const shiny = new THREE.MeshPhysicalMaterial({ color: "#d5d8de", metalness: 1, roughness: 0.2, iridescence: 0.25, iridescenceIOR: 1.4 });
    const ring = new THREE.Shape().absarc(0, 0, 0.6, 0, Math.PI * 2);
    ring.holes.push(new THREE.Path().absarc(0, 0, 0.075, 0, Math.PI * 2));
    const disc = new THREE.ExtrudeGeometry(ring, { depth: 0.012, bevelEnabled: false, curveSegments: 72 });
    for (let i = 0; i < 14; i++) add(group, disc, shiny, Math.sin(i * 5) * 0.02, 0.05 + i * 0.026, 0.1).rotation.x = -Math.PI / 2;
    add(group, new THREE.CylinderGeometry(0.68, 0.68, 0.045, 64), plastic("#111215", 0.35), 0, 0.022, 0.1);
    add(group, new THREE.CylinderGeometry(0.06, 0.07, 0.62, 32), plastic("#111215", 0.35), 0, 0.33, 0.1);
    add(group, disc, shiny, 0.1, 0.62, -0.5).rotation.x = -0.12;
  } else {
    // Headphones on a stand
    const dark = plastic("#17181b", 0.42);
    const soft = plastic("#0d0d0f", 0.75, { sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color("#444") });
    add(group, box(0.75, 0.05, 0.5, 0.02), metal("#9a9ea5"), 0, 0.025);
    add(group, new THREE.CylinderGeometry(0.035, 0.035, 1.25, 32), metal("#9a9ea5"), 0, 0.65);
    add(group, new THREE.TorusGeometry(0.52, 0.045, 20, 64, Math.PI), dark, 0, 0.84).scale.z = 2.2;
    add(group, new THREE.TorusGeometry(0.47, 0.04, 20, 48, Math.PI * 0.6), soft, 0, 0.84).rotation.z = Math.PI * 0.2;
    for (const side of [-1, 1]) {
      const cup = add(group, new THREE.CylinderGeometry(0.27, 0.24, 0.16, 56), dark, side * 0.53, 0.66);
      cup.rotation.z = (-side * Math.PI) / 2;
      const pad = add(group, new THREE.TorusGeometry(0.19, 0.08, 20, 56), soft, side * 0.42, 0.66);
      pad.rotation.y = Math.PI / 2;
      const cap = add(group, new THREE.CylinderGeometry(0.15, 0.15, 0.02, 48), metal("#8a8e96"), side * 0.617, 0.66);
      cap.rotation.z = Math.PI / 2;
      add(group, box(0.06, 0.24, 0.1, 0.02), metal("#9a9ea5"), side * 0.53, 0.86);
    }
  }
  return group;
}

// Give the memory back when we change the year
export function throwAway(object) {
  object.traverse((part) => {
    part.geometry?.dispose();
    for (const material of [part.material].flat()) {
      if (!material) continue;
      for (const key of ["map", "emissiveMap", "bumpMap"]) if (material[key]?.isCanvasTexture) material[key].dispose();
      material.dispose();
    }
  });
}

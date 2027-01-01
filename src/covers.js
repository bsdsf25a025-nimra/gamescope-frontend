import * as THREE from "three";

// Three colours for each genre: dark, middle, light
export const COLORS = {
  Action: ["#16090a", "#7c2320", "#f0a070"], Adventure: ["#07161a", "#1f6068", "#f2cf94"],
  Fighting: ["#140912", "#6b2450", "#f2a3b4"], Misc: ["#100d1c", "#4b3f86", "#cdbcf5"],
  Platform: ["#07160f", "#2a6b48", "#dcecaa"], Puzzle: ["#17110a", "#8a6420", "#ffe09c"],
  Racing: ["#150c06", "#a04d16", "#ffc987"], "Role-Playing": ["#080f20", "#284f8c", "#bcdcff"],
  Shooter: ["#0d0f10", "#4a555c", "#dce6e8"], Simulation: ["#06161a", "#257080", "#c5f2f0"],
  Sports: ["#07140a", "#356f2c", "#eefad0"], Strategy: ["#0f0e0b", "#665a3c", "#ecdcb2"],
};
const FONTS = { "80s": "Georgia, serif", "90s": "'Arial Black', Impact, sans-serif", "00s": "'Trebuchet MS', sans-serif", "10s": "'Segoe UI', system-ui, sans-serif" };

const photoUrls = import.meta.glob("./assets/room/photos/*.webp", { eager: true, query: "?url", import: "default" });
const photos = {};
let grain = null;

export async function loadPhotos() {
  await Promise.all(Object.entries(photoUrls).map(async ([path, url]) => {
    const photo = new Image();
    photo.src = url;
    await photo.decode();
    photos[path.split("/").pop().replace(".webp", "")] = photo;
  }));
}

// The same name always gives the same "random" numbers, so a game keeps its cover
function dice(text) {
  let seed = 7;
  for (const letter of text) seed = (seed * 31 + letter.charCodeAt(0)) >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function toTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function newCanvas(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext("2d")];
}

// Write long words on many lines, and make the letters smaller until they fit
function writeTitle(c, text, x, y, width, maxHeight, font, size) {
  let lines;
  for (; size > 16; size -= 2) {
    c.font = `800 ${size}px ${font}`;
    lines = [""];
    for (const word of text.split(" ")) {
      const longer = (lines.at(-1) + " " + word).trim();
      if (c.measureText(longer).width <= width || !lines.at(-1)) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    if (lines.length * size * 1.08 <= maxHeight && lines.every((l) => c.measureText(l).width <= width)) break;
  }
  lines.forEach((line, i) => c.fillText(line, x, y + i * size * 1.08));
}

// A real photo for each genre, coloured with the colours of that genre
function paintArt(c, w, h, genre, roll) {
  const [dark, middle, light] = COLORS[genre] || COLORS.Misc;
  const photo = photos[genre] || photos.Misc;
  const scale = Math.max(w / photo.width, h / photo.height) * (1 + roll() * 0.35);
  const spareX = photo.width * scale - w;
  const spareY = photo.height * scale - h;
  c.save();
  if (roll() > 0.5) {
    c.translate(w, 0);
    c.scale(-1, 1);
  }
  c.filter = "contrast(1.1) saturate(1.15) brightness(1.12)";
  c.drawImage(photo, -spareX * roll(), -spareY * roll(), photo.width * scale, photo.height * scale);
  c.restore();

  const tint = (mode, color, strength) => {
    c.globalCompositeOperation = mode;
    c.globalAlpha = strength;
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
  };
  tint("color", middle, 0.28);
  tint("soft-light", light, 0.25);
  const edges = c.createRadialGradient(w / 2, h * 0.55, h * 0.2, w / 2, h * 0.55, h * 0.75);
  edges.addColorStop(0, dark + "00");
  edges.addColorStop(1, dark + "a8");
  tint("source-over", edges, 1);
}

// Draw the front of one game: our own picture for the genre, with the real name and numbers
export function makeCover(game, year, era) {
  const wide = era === "90s";
  const w = 512;
  const h = wide ? 440 : 704;
  const [canvas, c] = newCanvas(w, h);
  const roll = dice(game.Name);
  paintArt(c, w, h, game.Genre, roll);

  const shade = c.createLinearGradient(0, 0, 0, h * 0.5);
  shade.addColorStop(0, "#00000099");
  shade.addColorStop(1, "#00000000");
  c.fillStyle = shade;
  c.fillRect(0, 0, w, h * 0.5);

  c.textAlign = "center";
  c.textBaseline = "top";
  c.fillStyle = "#fbf6ea";
  c.shadowColor = "#000000d0";
  c.shadowBlur = 14;
  c.shadowOffsetY = 3;
  writeTitle(c, game.Name, w / 2, h * 0.07, w * 0.86, h * 0.36, FONTS[era], 76);
  c.shadowColor = "transparent";

  c.fillStyle = "#0a0a0ccc";
  c.fillRect(0, h - 64, w, 64);
  c.fillStyle = "#f1ece0";
  c.font = `600 25px ${FONTS["10s"]}`;
  c.textBaseline = "middle";
  c.textAlign = "left";
  c.fillText(`${game.Genre}  ·  ${game.Platform}`, 22, h - 31);
  c.textAlign = "right";
  c.fillText(String(year), w - 22, h - 31);

  // Tiny dots, like ink on real paper
  if (!grain) {
    let dots;
    [grain, dots] = newCanvas(512, 704);
    for (let i = 0; i < 2600; i++) {
      dots.fillStyle = i % 2 ? "#ffffff0d" : "#00000014";
      dots.fillRect(roll() * 512, roll() * 704, 2, 2);
    }
  }
  c.drawImage(grain, 0, 0);
  return toTexture(canvas);
}

// The narrow side of a box
export function makeSpine(game) {
  const [canvas, c] = newCanvas(96, 704);
  const [dark, middle] = COLORS[game.Genre] || COLORS.Misc;
  const paint = c.createLinearGradient(0, 0, 0, 704);
  paint.addColorStop(0, middle);
  paint.addColorStop(1, dark);
  c.fillStyle = paint;
  c.fillRect(0, 0, 96, 704);
  c.translate(48, 352);
  c.rotate(Math.PI / 2);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#f5efe2";
  c.font = `700 40px ${FONTS["80s"]}`;
  c.fillText(game.Name, 0, 0, 640);
  return toTexture(canvas);
}

// What the television shows: the year and its best seller
export function makeScreen(game, year, era) {
  const [canvas, c] = newCanvas(1024, era === "80s" || era === "90s" ? 768 : 576);
  const { width: w, height: h } = canvas;
  paintArt(c, w, h, game?.Genre || "Misc", dice(game?.Name || "GameScope"));
  c.fillStyle = "#00000048";
  c.fillRect(0, 0, w, h);
  c.textAlign = "center";
  c.textBaseline = "top";
  c.fillStyle = "#fffaf0";
  c.shadowColor = "#000";
  c.shadowBlur = 20;
  c.font = `800 ${h * 0.36}px ${FONTS[era]}`;
  c.fillText(String(year), w / 2, h * 0.1);
  if (game) {
    c.font = `600 ${h * 0.065}px ${FONTS["10s"]}`;
    c.fillText("Best seller of the year", w / 2, h * 0.5);
    writeTitle(c, game.Name, w / 2, h * 0.6, w * 0.86, h * 0.2, FONTS[era], h * 0.11);
    c.font = `600 ${h * 0.06}px ${FONTS["10s"]}`;
    c.fillText(`${game.Global_Sales} million sold`, w / 2, h * 0.84);
  }
  c.shadowColor = "transparent";
  if (era === "80s" || era === "90s") {
    c.fillStyle = "#00000038";
    for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 3);
  }
  return toTexture(canvas);
}

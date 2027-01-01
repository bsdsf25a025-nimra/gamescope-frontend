import { useEffect, useRef } from "react";
import * as THREE from "three";
import { loadRoomFiles, makeGame, makeProp, makeRoom, makeTelevision, ROOMS, SHELF_GAP, throwAway } from "./room3d";

const seeHeight = (camera) => 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);

function createWorld(holder) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // shadows are made again only when the games change
  holder.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);

  const lamp = new THREE.SpotLight("#ffffff", 400, 0, 0.75, 0.9);
  lamp.position.set(-4, 8.5, 13);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 2048);
  lamp.shadow.radius = 3;
  lamp.shadow.bias = -0.0004;
  lamp.shadow.normalBias = 0.02;
  scene.add(lamp, lamp.target);

  let files = null;
  let stage = null;
  let room = null;
  let roomKey = "";
  let last = null;
  let closed = false;
  let waiting = 0;

  // The room is drawn once for each year, like taking a photo. After that it costs nothing
  const draw = () => {
    waiting = 0;
    if (!closed) renderer.render(scene, camera);
  };
  const askDraw = () => {
    if (!waiting) waiting = requestAnimationFrame(draw);
  };

  // Each game stands on a shelf. The best sellers get the places near the edges, where the page does not hide them
  async function build() {
    if (!files || !last) return;
    const { games, year, era } = last;
    const mine = last; // if the year changes while we work, we stop and the newer year continues
    const breathe = () => new Promise((done) => setTimeout(done));
    const look = ROOMS[era];
    const next = new THREE.Group();

    const phone = camera.aspect < 1;
    const rows = phone ? 7 : 4;
    const shelves = Array.from({ length: rows }, (_, i) => ((rows - 1) / 2 - i) * SHELF_GAP - 1);
    const edge = (seeHeight(camera) * camera.aspect) / 2;
    // The walls and shelves stay the same inside one era, so we keep them
    const sameRoom = roomKey === era + rows;
    const nextRoom = sameRoom ? room : makeRoom(era, files, [...shelves, shelves[0] + SHELF_GAP]);

    const put = (object, x, y, turn, z = -0.15) => {
      object.position.set(x, y, z);
      object.rotation.y = turn;
      next.add(object);
    };
    const tvRow = phone ? 2 : 1;
    const propRow = phone ? 4 : 2;
    const television = makeTelevision(games[0], year, era, files);
    television.scale.setScalar(0.84);
    put(television, -edge + 1.05, shelves[tvRow], 0.2);
    put(makeProp(era, files), edge - 1.05, shelves[propRow], -0.3);

    const places = [];
    for (let column = 0; column < 3; column++) {
      for (let row = 0; row < rows; row++) {
        for (const side of [-1, 1]) {
          const taken = (side < 0 && row === tvRow) || (side > 0 && row === propRow);
          if (taken && column === 0) continue;
          const x = edge - 0.9 - column * 1.5 - (taken ? 0.4 : 0);
          if (x > 0.7) places.push({ x: side * x, row, side });
        }
      }
    }
    const biggest = games[0]?.Global_Sales || 1;
    for (const [i, game] of games.slice(0, places.length).entries()) {
      const { x, row, side } = places[i];
      const tall = 1.25 + 0.5 * Math.cbrt(game.Global_Sales / biggest);
      put(makeGame(game, year, era, tall), x, shelves[row], -side * 0.28 + Math.sin(i * 7) * 0.12, -0.05 + Math.sin(i * 3) * 0.1);
      // Send the new covers to the graphics chip one by one, and let the page breathe in between
      next.children.at(-1).traverse((part) => [part.material].flat().forEach((m) => m?.map && renderer.initTexture(m.map)));
      await breathe();
      if (closed || last !== mine) {
        throwAway(next);
        if (!sameRoom) throwAway(nextRoom);
        return;
      }
    }

    // First draw the new games, then throw the old ones away, so nothing is prepared twice
    const old = [stage, sameRoom ? null : room].filter(Boolean);
    scene.remove(...old);
    scene.add(next, nextRoom);
    stage = next;
    room = nextRoom;
    roomKey = era + rows;
    lamp.color.set(look.lamp);
    lamp.intensity = look.power * (phone ? 2.2 : 1);
    lamp.position.z = phone ? 19 : 13;
    scene.environmentIntensity = look.air;
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    old.forEach(throwAway);
    holder.classList.add("ready");
  }

  let oldShape = 0;
  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.position.z = camera.aspect < 1 ? 22 : 13.5;
    camera.updateProjectionMatrix();
    if (Math.abs(camera.aspect - oldShape) > 0.02) build();
    oldShape = camera.aspect;
    askDraw();
  };
  resize();
  window.addEventListener("resize", resize);

  loadRoomFiles()
    .then((loaded) => {
      if (closed) return;
      files = loaded;
      scene.environment = loaded.roomLight;
      build();
    })
    .catch((error) => console.warn("The 3D room could not load", error));

  return {
    show(games, year, era) {
      last = { games, year, era };
      build();
    },
    close() {
      closed = true;
      cancelAnimationFrame(waiting);
      window.removeEventListener("resize", resize);
      throwAway(scene);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

export default function Background3D({ games, year, era }) {
  const holder = useRef(null);
  const world = useRef(null);

  useEffect(() => {
    try {
      world.current = createWorld(holder.current);
    } catch {
      return; // This computer cannot draw 3D, so the site keeps its normal background
    }
    return () => {
      world.current.close();
      world.current = null;
    };
  }, []);

  useEffect(() => {
    world.current?.show(games, year, era);
  }, [games, year, era]);

  return <div ref={holder} className="background-3d" aria-hidden="true" />;
}

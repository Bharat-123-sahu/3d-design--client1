import * as THREE from "three";
import { Parts } from "../../../three/toys/parts.js";
import { createToyMaterial } from "../../../three/toys/toyMaterial.js";
import { services } from "../../../data/details.js";
import { decal, dials, release } from "./kit.js";

const GOLD = "#f2b93b", RED = "#c8172e", CREAM = "#fff1d6", BLACK = "#1b1114";

/** A strip of film circles the orb, carrying a frame for every service. */
export function createReel() {
  const group = new THREE.Group();
  const material = createToyMaterial();

  const shots = services.map(({ art, color }) => {
    const image = new Image();
    image.src = art;
    return { image, color };
  });
  const frame = 256;
  const radius = 1.62;
  const band = new THREE.CylinderGeometry(radius, radius, 0.94, 160, 4, true);
  // A gentle wave, so it reads as film and not as a hoop.
  const at = band.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const a = Math.atan2(at.getZ(i), at.getX(i));
    const k = 1 + Math.sin(a * 3) * 0.035 + at.getY(i) * Math.sin(a * 2) * 0.1;
    at.setXYZ(i, at.getX(i) * k, at.getY(i) + Math.sin(a * 2 + 1) * 0.12, at.getZ(i) * k);
  }
  band.computeVertexNormals();
  const strip = decal(
    frame * shots.length,
    300,
    (pen, w, h) => {
      pen.fillStyle = "#140c0f";
      pen.fillRect(0, 0, w, h);
      shots.forEach(({ image, color }, i) => {
        const x = i * frame + 10;
        const wide = frame - 20;
        const glow = pen.createRadialGradient(x + wide / 2, h / 2, 10, x + wide / 2, h / 2, wide * 0.7);
        glow.addColorStop(0, "#fff4dc");
        glow.addColorStop(0.35, color);
        glow.addColorStop(1, color);
        pen.fillStyle = glow;
        pen.fillRect(x, 46, wide, h - 92);
        if (!image.complete || !image.naturalWidth) return;
        const k = Math.min(wide / image.naturalWidth, (h - 100) / image.naturalHeight);
        pen.drawImage(image, x + (wide - image.naturalWidth * k) / 2, h / 2 - (image.naturalHeight * k) / 2, image.naturalWidth * k, image.naturalHeight * k);
      });
      pen.globalCompositeOperation = "destination-out";
      for (let x = 8; x < w; x += 32) for (const y of [12, h - 32]) pen.fillRect(x, y, 17, 20);
      pen.globalCompositeOperation = "source-over";
    },
    band,
    { glow: 1.08 },
  );
  const ring = new THREE.Group();
  ring.rotation.set(0.34, 0, -0.24);
  ring.add(strip.mesh);
  group.add(ring);
  shots.forEach(({ image }) => (image.complete ? strip.draw() : image.addEventListener("load", strip.draw, { once: true })));

  // Clapperboard, in front and to the left.
  const clapper = new THREE.Group();
  clapper.position.set(-0.92, -1.3, 1.1);
  clapper.rotation.set(-0.1, 0.35, 0.12);
  const slate = new Parts();
  slate.box([0, -0.35, 0], [1.2, 0.78, 0.09], BLACK, { round: 0.04 });
  slate.box([0, 0.1, 0], [1.2, 0.15, 0.1], CREAM, { round: 0.02 });
  for (let i = 0; i < 4; i++) slate.box([-0.42 + i * 0.29, 0.1, 0.004], [0.12, 0.15, 0.1], BLACK, { round: 0.01 });
  for (const y of [-0.2, -0.36]) slate.box([0, y, 0.05], [1.06, 0.014, 0.01], CREAM, { round: 0.004 });
  slate.box([-0.16, -0.12, 0.05], [0.7, 0.07, 0.01], CREAM, { round: 0.01 });
  slate.box([0.08, -0.52, 0.05], [0.5, 0.16, 0.01], RED, { round: 0.01 });
  clapper.add(slate.build(material));
  const armParts = new Parts();
  armParts.box([0.6, 0.08, 0], [1.2, 0.15, 0.1], CREAM, { round: 0.02 });
  for (let i = 0; i < 4; i++) armParts.box([0.18 + i * 0.29, 0.08, 0.004], [0.12, 0.15, 0.1], BLACK, { round: 0.01 });
  armParts.drum([0.03, 0.06, 0], 0.07, 0.14, GOLD, { turn: [Math.PI / 2, 0, 0], metal: 0.8 });
  const arm = armParts.build(material);
  arm.position.set(-0.6, 0.18, 0);
  clapper.add(arm);
  group.add(clapper);

  // Popcorn, on the other side.
  const snack = new Parts();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    snack.rod([Math.cos(a) * 0.25, -0.36, Math.sin(a) * 0.25], [Math.cos(a) * 0.36, 0.3, Math.sin(a) * 0.36], 0.072, 0.098, i % 2 ? RED : CREAM, { sides: 8 });
  }
  snack.drum([0, -0.04, 0], 0.26, 0.64, CREAM, { top: 0.35 });
  snack.drum([0, -0.37, 0], 0.3, 0.06, GOLD);
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4;
    const r = 0.33 * Math.sqrt((i + 0.5) / 30);
    const [x, y, z] = [Math.cos(a) * r, 0.4 + (0.33 - r) * 0.6, Math.sin(a) * r];
    for (let k = 0; k < 3; k++) snack.blob([x + Math.cos(k * 2.1 + i) * 0.04, y + (k === 1 ? 0.045 : 0), z + Math.sin(k * 2.1 + i) * 0.04], [0.065, 0.06, 0.065], k === 2 ? "#ffd977" : "#fff6dd", { detail: 8, gloss: 0.15 });
  }
  const popcorn = snack.build(material);
  popcorn.position.set(1.22, -1.2, 1.0);
  popcorn.rotation.z = -0.14;
  group.add(popcorn);

  let turn = 0;
  let clap = 0;
  return {
    group,
    angle: [0.02, 0, 0],
    fade: dials(group),
    update(delta, elapsed, push) {
      turn += delta * (0.24 + push * 1.6);
      ring.rotation.y = turn;
      ring.rotation.x = 0.34 + Math.sin(elapsed * 0.6) * 0.05;
      // Claps by itself now and then, and whenever the orb is knocked.
      if (push > 0.7 && clap <= 0) clap = 1;
      if (clap <= 0 && elapsed % 7 < delta) clap = 1;
      clap = Math.max(0, clap - delta * 1.7);
      const open = clap > 0 ? Math.min(1, Math.abs(1 - clap * 2) * 1.25) : 1;
      arm.rotation.z = 0.5 * open ** 2;
      clapper.position.y = -1.3 + Math.sin(elapsed * 1.1) * 0.04;
      popcorn.position.y = -1.2 + Math.sin(elapsed * 1.3 + 2) * 0.04;
    },
    dispose: () => release(group),
  };
}

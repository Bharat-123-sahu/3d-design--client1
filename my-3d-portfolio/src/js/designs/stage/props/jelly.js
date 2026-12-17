import * as THREE from "three";
import { dials, release } from "./kit.js";
import { Parts } from "../../../three/toys/parts.js";

const raw = (hex) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
const dither = /* glsl */ `
  if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) >= uOpacity) discard;`;

/** The orb becomes the bell of a jellyfish, with a school of fish going round. */
export function createJelly(detail = 1) {
  const group = new THREE.Group();
  const time = { value: 0 };
  const push = { value: 0 };
  const opacity = { value: 1 };

  // Frill: a skirt of glass around the lower half of the orb.
  const frill = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 1, 160, 14, true),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uTime: time, uPush: push, uOpacity: opacity, uA: { value: raw("#ff8a6b") }, uB: { value: raw("#8df7e4") } },
      vertexShader: /* glsl */ `
        uniform float uTime, uPush;
        varying float vDown, vAround;
        varying vec3 vN, vW;
        void main() {
          float down = 0.5 - position.y, a = atan(position.z, position.x);
          float beat = sin(uTime * 2.1) * 0.5 + 0.5;
          float hem = sin(a * 14.0 + uTime * 1.6) * 0.055 + sin(a * 5.0 - uTime) * 0.04;
          float y = -0.12 - down * (0.74 + 0.1 * beat + hem * 1.6);
          float shell = sqrt(max(0.0, 1.06 - y * y * 0.62));
          float r = mix(shell + 0.02, shell * (1.12 - beat * 0.16 - uPush * 0.08) + hem, smoothstep(0.25, 1.0, down));
          vec3 at = vec3(cos(a) * r, y, sin(a) * r);
          vDown = down; vAround = a;
          vN = mat3(modelMatrix) * normalize(vec3(cos(a), -0.25, sin(a)));
          vec4 world = modelMatrix * vec4(at, 1.0);
          vW = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uA, uB;
        uniform float uOpacity, uTime;
        varying float vDown, vAround;
        varying vec3 vN, vW;
        void main() {
          float rim = pow(1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW))), 1.6);
          float ribs = pow(0.5 + 0.5 * cos(vAround * 28.0), 8.0);
          float hem = smoothstep(0.86, 0.99, vDown);
          vec3 color = mix(uB, uA, smoothstep(0.0, 0.9, vDown));
          float alpha = (0.2 + rim * 0.5 + ribs * 0.28 + hem * 0.6) * smoothstep(0.0, 0.25, vDown);
          gl_FragColor = vec4(mix(color, vec3(1.0), hem * 0.5 + ribs * 0.2), min(alpha, 0.95) * uOpacity);
        }`,
    }),
  );
  frill.frustumCulled = false;
  frill.renderOrder = 6;
  group.add(frill);

  // Tentacles: thin threads and a few wide, ruffled arms, one draw call.
  const threads = 22, arms = 5, steps = 46;
  const along = [], side = [], seed = [], index = [];
  for (let k = 0; k < threads + arms; k++) {
    const first = along.length;
    for (let i = 0; i <= steps; i++)
      for (const s of [-1, 1]) {
        along.push(i / steps);
        side.push(s);
        seed.push(k < threads ? k / threads : (k - threads) / arms, k < threads ? 0 : 1, Math.abs(Math.sin(k * 91.7)));
      }
    for (let i = 0; i < steps; i++) {
      const a = first + i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const ribbon = new THREE.BufferGeometry();
  ribbon.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(along.length * 3), 3));
  ribbon.setAttribute("aAlong", new THREE.Float32BufferAttribute(along, 1));
  ribbon.setAttribute("aSide", new THREE.Float32BufferAttribute(side, 1));
  ribbon.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 3));
  ribbon.setIndex(index);
  const tentacles = new THREE.Mesh(
    ribbon,
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uTime: time, uPush: push, uOpacity: opacity, uA: { value: raw("#ff9f80") }, uB: { value: raw("#7df5e0") } },
      vertexShader: /* glsl */ `
        attribute float aAlong, aSide;
        attribute vec3 aSeed;
        uniform float uTime, uPush;
        varying float vAlong, vSide, vArm;
        void main() {
          float a = aSeed.x * 6.2832, v = aAlong;
          float r = mix(0.82, 0.3, aSeed.y);
          float len = mix(1.9 + aSeed.z * 1.5, 1.7 + aSeed.z * 0.7, aSeed.y) * (1.0 + uPush * 0.18);
          float wave = uTime * 1.5 - v * 5.0 + aSeed.z * 9.0;
          vec3 at = vec3(cos(a) * r * (1.0 - v * 0.35), -0.62 - v * len, sin(a) * r * (1.0 - v * 0.35));
          at.x += (sin(wave) * 0.2 + sin(wave * 0.43 + 2.0) * 0.18) * v;
          at.z += cos(wave * 0.8) * 0.16 * v;
          at.x -= v * v * 0.35;
          float ruffle = sin(v * 46.0 + uTime * 2.0) * 0.045 * aSeed.y;
          float wide = mix(0.011 * (1.2 - v), 0.13 * sin(min(1.0, v * 1.4 + 0.18) * 3.0), aSeed.y);
          vec4 view = modelViewMatrix * vec4(at, 1.0);
          float scale = length(modelMatrix[0].xyz);
          view.x += (aSide * wide + ruffle) * scale;
          view.y += ruffle * aSide * scale * 0.6;
          vAlong = v; vSide = aSide; vArm = aSeed.y;
          gl_Position = projectionMatrix * view;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uA, uB;
        uniform float uOpacity, uTime;
        varying float vAlong, vSide, vArm;
        void main() {
          // Light runs down each thread, as it does on the real animal.
          float pulse = pow(0.5 + 0.5 * sin(vAlong * 16.0 - uTime * 3.4), 10.0);
          vec3 color = mix(uA, uB, smoothstep(0.05, 0.8, vAlong)) + pulse * 0.5;
          float edge = mix(1.0, 0.35 + 0.65 * smoothstep(0.3, 1.0, abs(vSide)), vArm);
          gl_FragColor = vec4(min(color, 1.0), (1.0 - vAlong * 0.85) * edge * mix(0.95, 0.72, vArm) * uOpacity);
        }`,
    }),
  );
  tentacles.frustumCulled = false;
  tentacles.renderOrder = 5;
  group.add(tentacles);

  // Fish.
  const body = new Parts();
  body.blob([0, 0, 0], [0.5, 0.24, 0.13], "#ffb13d", { detail: 14 });
  body.blob([0.05, 0, 0], [0.12, 0.235, 0.134], "#fff6e2", { detail: 12 });
  body.plate([-0.6, 0, 0], (s) => { s.moveTo(0.18, 0); s.quadraticCurveTo(-0.1, 0.1, -0.26, 0.3); s.quadraticCurveTo(-0.14, 0, -0.26, -0.3); s.quadraticCurveTo(-0.1, -0.1, 0.18, 0); }, 0.02, "#ff6b4a", { bevel: 0.008 });
  body.plate([0.02, 0.23, 0], (s) => { s.moveTo(-0.22, 0); s.quadraticCurveTo(-0.16, 0.2, 0.0, 0.16); s.lineTo(0.16, 0); s.lineTo(-0.22, 0); }, 0.02, "#ff6b4a", { bevel: 0.006 });
  for (const z of [-0.105, 0.105]) body.blob([0.32, 0.05, z], [0.05, 0.05, 0.02], "#10182a", { detail: 8 });
  const count = Math.round(34 * detail);
  const shapeOfFish = body.build(new THREE.MeshBasicMaterial());
  shapeOfFish.material.dispose();
  const fishGeometry = new THREE.InstancedBufferGeometry().copy(shapeOfFish.geometry);
  shapeOfFish.geometry.dispose();
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const r = (k) => Math.abs((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1);
    // Two loose shoals rather than an even ring.
    seeds.set([(i % 2 ? 0.5 : 0) + r(1) * 0.24, r(2), r(3), r(4)], i * 4);
  }
  fishGeometry.setAttribute("aFish", new THREE.InstancedBufferAttribute(seeds, 4));
  fishGeometry.instanceCount = count;
  const drift = { value: 0 };
  const fish = new THREE.Mesh(
    fishGeometry,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uTime: time, uDrift: drift, uOpacity: opacity },
      vertexShader: /* glsl */ `
        attribute vec3 aColA;
        attribute vec4 aFish;
        uniform float uTime, uDrift;
        varying vec3 vColor, vN;
        vec3 way(float a) {
          float r = 1.75 + aFish.y * 0.85;
          vec3 at = vec3(cos(a) * r * 1.15, 0.0, sin(a) * r);
          at.y = sin(a * 1.0 + aFish.z) * 0.4 + (aFish.z - 0.5) * 0.95;
          return at;
        }
        void main() {
          float a = aFish.x * 6.2832 + uDrift;
          vec3 at = way(a);
          vec3 ahead = normalize(way(a + 0.02) - at);
          vec3 flank = normalize(cross(ahead, vec3(0.0, 1.0, 0.0)));
          vec3 up = cross(flank, ahead);
          mat3 turn = mat3(ahead, up, flank);
          vec3 p = position * (0.15 + aFish.w * 0.13);
          p.z += sin(position.x * 3.4 + uTime * 11.0 + aFish.y * 9.0) * 0.06 * (0.6 - position.x) * 0.5;
          vec4 world = modelMatrix * vec4(at + turn * p, 1.0);
          vN = mat3(modelMatrix) * turn * normal;
          vColor = mix(aColA, aColA.gbr, step(0.72, aFish.w));
          gl_Position = projectionMatrix * viewMatrix * world;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying vec3 vColor, vN;
        void main() {
          ${dither}
          float lit = 0.62 + 0.5 * smoothstep(-0.5, 1.0, dot(normalize(vN), normalize(vec3(0.2, 0.9, 0.5))));
          gl_FragColor = vec4(pow(min(vColor * lit, 1.0), vec3(1.0 / 2.2)), 1.0);
        }`,
    }),
  );
  fish.frustumCulled = false;
  fish.renderOrder = 3;
  group.add(fish);

  return {
    group,
    angle: [0.12, 0, 0.1],
    fade: dials(group),
    update(delta, elapsed, strength) {
      time.value = elapsed;
      push.value += (Math.min(1, strength) - push.value) * (1 - Math.exp(-delta * 3));
      drift.value -= delta * (0.22 + strength * 1.1);
      group.position.y += Math.sin(elapsed * 2.1) * 0.002;
    },
    dispose: () => release(group),
  };
}

import * as THREE from "three";
import { boardTexture, techFragments } from "./techBackdrops.js";
import { sceneFragments } from "./sceneBackdrops.js";

/**
 * Full-screen environments, one fragment program per design. They are written in
 * display space and drawn first, so they replace the liquid background outright.
 *
 * uTone  0 = dark theme, 1 = light theme (animated)
 * uCalm  0 = hero, 1 = reading; detail recedes behind the copy
 * uHalo  where the subject sits, in -1..1 screen space
 */
const header = /* glsl */ `
  precision highp float;
  uniform float uTime, uTone, uCalm, uAspect;
  uniform vec2 uHalo, uPointer;
  varying vec2 vUv;
  #define PI 3.14159265
  float hash(vec2 p) { p = fract(p * vec2(234.34, 435.35)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  // Half-width of a line in field units, always at least one pixel soft.
  float stroke(float d, float w) { float a = fwidth(d); return 1.0 - smoothstep(w, w + a * 1.5, abs(d)); }
`;

const fragments = {
  ...techFragments,
  ...sceneFragments,

  /* Peacock-dark night with a slowly turning gold mandala behind the bird. */
  garud: /* glsl */ `
    void main() {
      vec2 p = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);
      vec2 q = p - uHalo * vec2(uAspect, 1.0);
      float r = length(q), a = atan(q.y, q.x);
      vec3 dark = mix(vec3(0.008, 0.055, 0.065), vec3(0.015, 0.13, 0.14), smoothstep(1.9, 0.1, r));
      vec3 light = mix(vec3(0.86, 0.93, 0.89), vec3(0.97, 0.99, 0.95), smoothstep(1.9, 0.1, r));
      vec3 color = mix(dark, light, uTone);
      vec3 gold = mix(vec3(0.93, 0.66, 0.24), vec3(0.72, 0.43, 0.06), uTone);
      float t = uTime * 0.03, ink = 0.0;
      ink += stroke(r - 0.62, 0.0022) + stroke(r - 0.645, 0.001) + stroke(r - 0.94, 0.002) + stroke(r - 1.21, 0.0012);
      // Two rings of lotus petals, counter-rotating.
      float lobe = abs(sin((a + t) * 8.0));
      ink += stroke(r - (0.66 + 0.15 * pow(lobe, 0.6)), 0.0018) * step(0.645, r);
      float lobe2 = abs(sin((a - t * 0.7) * 12.0));
      ink += stroke(r - (0.955 + 0.13 * pow(lobe2, 0.55)), 0.0016) * 0.8;
      ink += stroke(r - (0.955 + 0.075 * pow(lobe2, 0.8)), 0.001) * 0.5;
      // Radial ticks and beads.
      float tick = stroke(sin((a - t) * 54.0), 0.12) * smoothstep(1.215, 1.22, r) * smoothstep(1.275, 1.27, r);
      float bead = 1.0 - smoothstep(0.008, 0.011, length(vec2((fract((a + t) / (2.0 * PI) * 32.0) - 0.5) * 2.0 * PI / 32.0 * r, r - 0.895)));
      ink += tick * 0.7 + bead;
      float rays = pow(max(0.0, sin(a * 16.0 + uTime * 0.05)), 6.0) * smoothstep(2.1, 0.3, r) * 0.05;
      float fade = mix(1.0, 0.16, uCalm);
      color = mix(color, gold, clamp(ink, 0.0, 1.0) * mix(0.62, 0.5, uTone) * fade);
      color += gold * (rays + 0.2 * exp(-r * r * 3.2)) * fade * mix(1.0, 0.35, uTone);
      gl_FragColor = vec4(color, 1.0);
    }`,

  /* Alpine ridgelines in mist: blue hour or high noon. */
  eagle: /* glsl */ `
    float ridge(float x, float seed) {
      float h = 0.0, amp = 0.5, f = 1.0;
      for (int i = 0; i < 5; i++) {
        float n = noise(vec2(x * f + seed, seed * 3.1));
        h += amp * (1.0 - abs(n * 2.0 - 1.0));
        f *= 2.13; amp *= 0.46;
      }
      return h;
    }
    void main() {
      vec2 p = vUv;
      vec2 sun = vec2(uHalo.x * 0.5 + 0.5, 0.36);
      vec3 top = mix(vec3(0.035, 0.06, 0.15), vec3(0.36, 0.6, 0.83), uTone);
      vec3 mid = mix(vec3(0.21, 0.2, 0.39), vec3(0.72, 0.86, 0.95), uTone);
      vec3 low = mix(vec3(0.95, 0.5, 0.3), vec3(1.0, 0.95, 0.88), uTone);
      vec3 color = mix(low, mid, smoothstep(0.22, 0.56, p.y));
      color = mix(color, top, smoothstep(0.45, 1.0, p.y));
      float d = length((p - sun) * vec2(uAspect, 1.0));
      color += mix(vec3(1.0, 0.5, 0.22), vec3(1.0, 0.95, 0.8), uTone) * exp(-d * 4.5) * 0.42;
      float cloud = noise(vec2(p.x * 3.0 * uAspect + uTime * 0.02, p.y * 11.0)) * noise(vec2(p.x * 7.0 - uTime * 0.03, p.y * 24.0));
      color = mix(color, low, smoothstep(0.25, 0.75, cloud) * 0.28 * smoothstep(0.3, 0.6, p.y));
      for (int i = 0; i < 4; i++) {
        float k = float(i);
        float drift = uPointer.x * 0.012 * (k + 1.0) + uTime * 0.0012 * (k + 1.0);
        float scale = 1.5 + k * 0.55;
        float x = (p.x * uAspect + drift) * scale;
        float base = 0.33 - k * 0.095 - uCalm * 0.05 * (4.0 - k);
        float h = base + ridge(x, 4.7 + k * 9.3) * (0.23 - k * 0.028) + uPointer.y * 0.006 * (k + 1.0);
        float inside = smoothstep(h + 0.0016, h - 0.0016, p.y);
        float depth = k / 3.0;
        vec3 rock = mix(mix(vec3(0.43, 0.3, 0.44), vec3(0.035, 0.05, 0.11), pow(depth, 0.6)),
                        mix(vec3(0.58, 0.73, 0.86), vec3(0.83, 0.9, 0.95), depth), uTone);
        // Snow holds on the near side of each facet, just under the crest.
        float facet = ridge(x + 0.02, 4.7 + k * 9.3) - ridge(x - 0.02, 4.7 + k * 9.3);
        float snow = smoothstep(0.1, 0.0, h - p.y + (noise(vec2(x * 46.0, p.y * 38.0)) * 0.6 + noise(vec2(x * 131.0, p.y * 97.0)) * 0.4) * 0.05) * step(k, 1.5);
        rock = mix(rock, mix(vec3(1.0, 0.7, 0.58), vec3(1.0), uTone), snow * (0.3 + 0.5 * smoothstep(-0.02, 0.06, facet)));
        rock = mix(rock, mix(low * 0.8, mid, uTone), smoothstep(0.16, 0.0, p.y - h + 0.2) * (0.4 - depth * 0.3));
        color = mix(color, rock, inside);
      }
      vec3 still = mix(vec3(0.045, 0.065, 0.14), vec3(0.89, 0.94, 0.97), uTone);
      gl_FragColor = vec4(mix(color, still, uCalm * 0.8), 1.0);
    }`,

  /* Embers and smoke lifting off a furnace core. */
  phoenix: /* glsl */ `
    void main() {
      vec2 p = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);
      vec2 q = p - uHalo * vec2(uAspect, 1.0);
      vec2 w = vec2(q.x * 1.4, q.y * 0.8 - uTime * 0.11);
      float warp = noise(w * 1.3 + 7.0);
      float n = noise(w * 1.7 + warp * 1.6) * 0.6 + noise(w * 3.9 - warp) * 0.28 + noise(w * 8.5 + uTime * 0.07) * 0.12;
      float core = exp(-dot(q * vec2(0.85, 0.7), q * vec2(0.85, 0.7)) * 1.2);
      float heat = smoothstep(0.32, 0.98, n + core * 0.45) * (0.16 + core * 0.95);
      vec3 fire = mix(vec3(0.45, 0.02, 0.07), vec3(1.0, 0.34, 0.05), smoothstep(0.1, 0.65, heat));
      fire = mix(fire, vec3(1.0, 0.76, 0.32), smoothstep(0.6, 1.05, heat));
      vec3 night = mix(vec3(0.047, 0.016, 0.027), vec3(0.11, 0.022, 0.03), vUv.y * 0.4 + core * 0.6);
      vec3 dark = night + fire * heat * mix(0.9, 0.2, uCalm);
      vec3 day = mix(vec3(1.0, 0.925, 0.875), vec3(1.0, 0.8, 0.66), heat * mix(0.95, 0.25, uCalm));
      gl_FragColor = vec4(mix(dark, day, uTone), 1.0);
    }`,

  /* One huge sheet of folded paper; light slides across it with the pointer. */
  origami: /* glsl */ `
    void main() {
      vec2 p = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);
      vec2 g = p * 1.15 + vec2(0.3, 0.1);
      // Skewed grid split into triangles, each facet with its own tilt.
      vec2 s = vec2(g.x - g.y * 0.5, g.y * 1.1);
      vec2 cell = floor(s), f = fract(s);
      float upper = step(1.0, f.x + f.y);
      float id = hash(cell + upper * 17.0);
      vec2 tilt = vec2(hash(cell + 3.0 + upper * 5.0), hash(cell + 9.0 + upper * 7.0)) * 2.0 - 1.0;
      float light = dot(tilt, normalize(vec2(0.5 + uPointer.x * 0.5, 0.8 + uPointer.y * 0.4)));
      vec3 base = mix(vec3(0.115, 0.17, 0.44), vec3(0.62, 0.84, 0.9), uTone);
      vec3 high = mix(vec3(0.17, 0.25, 0.6), vec3(0.75, 0.92, 0.95), uTone);
      vec3 color = mix(base, high, light * 0.4 + 0.5 + (id - 0.5) * 0.2);
      float edge = min(min(f.x, f.y), min(min(1.0 - f.x, 1.0 - f.y), abs(1.0 - f.x - f.y) * 0.707));
      color = mix(color, color * 0.86, stroke(edge, 0.001));
      color += smoothstep(0.03, 0.004, edge) * 0.018;
      color -= hash(floor(gl_FragCoord.xy)) * 0.018;
      vec3 still = mix(vec3(0.095, 0.14, 0.37), vec3(0.8, 0.93, 0.95), uTone);
      gl_FragColor = vec4(mix(color, still, uCalm * 0.72), 1.0);
    }`,

  /* Flat poster colour with halftone falloff. */
  pop: /* glsl */ `
    void main() {
      vec2 px = gl_FragCoord.xy / max(1.0, (gl_FragCoord.y / max(vUv.y, 0.0001)) / 900.0);
      vec2 p = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);
      vec3 paper = mix(vec3(0.043, 0.04, 0.043), vec3(1.0, 0.965, 0.9), uTone);
      vec3 ink = mix(vec3(1.0, 0.36, 0.07), vec3(1.0, 0.42, 0.1), uTone);
      mat2 m = mat2(0.866, -0.5, 0.5, 0.866);
      vec2 g = m * (px + vec2(uTime * 5.0, 0.0)) / 17.0;
      float dotD = length(fract(g) - 0.5);
      float wave = sin(uTime * 0.25 + p.x * 0.8) * 0.12;
      float tone = smoothstep(0.35 + wave, -1.25, p.y + p.x * 0.16) * 0.62 + smoothstep(0.75, 1.9, p.y - p.x * 0.3) * 0.3;
      tone *= mix(1.0, 0.25, uCalm);
      float spot = 1.0 - smoothstep(tone * 0.72 - 0.05, tone * 0.72 + 0.02, dotD);
      gl_FragColor = vec4(mix(paper, ink, spot * step(0.03, tone)), 1.0);
    }`,
};

export class Backdrop {
  constructor(name) {
    this.uniforms = {
      uTime: { value: 0 },
      uTone: { value: 0 },
      uCalm: { value: 0 },
      uAspect: { value: 1 },
      uHalo: { value: new THREE.Vector2() },
      uPointer: { value: new THREE.Vector2() },
    };
    if (name === "rail") this.uniforms.uBoard = { value: boardTexture() };
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
        fragmentShader: header + fragments[name],
        uniforms: this.uniforms,
        depthTest: false,
        depthWrite: false,
      }),
    );
    this.mesh.renderOrder = -1000;
    this.mesh.frustumCulled = false;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.uniforms.uBoard?.value.dispose();
  }
}

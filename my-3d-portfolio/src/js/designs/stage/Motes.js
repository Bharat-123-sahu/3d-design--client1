import * as THREE from "three";

/**
 * Drifting particles in a camera-locked box. All motion is in the vertex shader,
 * so a field costs one draw and no per-frame uploads.
 */
export class Motes {
  constructor({ count = 260, color = "#ffffff", colorB = color, size = 1, rise = 0.1, sway = 0.2, shape = "soft", additive = true }) {
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    const raw = (hex) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
    this.uniforms = {
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uSize: { value: size },
      uRise: { value: rise },
      uSway: { value: sway },
      uOpacity: { value: 1 },
      uColorA: { value: raw(color) },
      uColorB: { value: raw(colorB) },
    };
    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      defines: shape === "soft" ? {} : shape === "petal" ? { PETAL: 1 } : { SHARD: 1 },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime, uAspect, uSize, uRise, uSway;
        varying float vLife;
        varying vec2 vTint;
        void main() {
          float life = fract(aSeed.y + uTime * uRise * (0.5 + aSeed.z));
          vec2 p = vec2(aSeed.x * 2.0 - 1.0, life * 2.3 - 1.15);
          p.x += sin(uTime * (0.4 + aSeed.z) + aSeed.w * 6.28) * uSway * (0.3 + aSeed.w) / uAspect;
          vLife = smoothstep(0.0, 0.12, life) * smoothstep(1.0, 0.7, life);
          vTint = vec2(aSeed.w, uTime * (0.6 + aSeed.z * 1.6) + aSeed.x * 6.28);
          gl_Position = vec4(p, 0.0, 1.0);
          gl_PointSize = uSize * (1.5 + aSeed.z * aSeed.z * 8.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColorA, uColorB;
        uniform float uOpacity;
        varying float vLife;
        varying vec2 vTint;
        void main() {
          vec2 q = gl_PointCoord - 0.5;
          #ifdef SHARD
            float c = cos(vTint.y), s = sin(vTint.y);
            q = mat2(c, -s, s, c) * q;
            q.x /= max(0.2, abs(cos(vTint.y * 1.7)));
            if (abs(q.x) + abs(q.y) > 0.42 || q.x + q.y * 0.4 > 0.16) discard;
            float shape = 1.0;
          #elif defined(PETAL)
            float c = cos(vTint.y * 0.7), s = sin(vTint.y * 0.7);
            q = mat2(c, -s, s, c) * q;
            q.x /= 0.3 + 0.5 * abs(sin(vTint.y));
            if (length(q) > 0.44 || q.y + abs(q.x) * 0.5 > 0.34) discard;
            float shape = 1.0;
          #else
            float shape = smoothstep(0.5, 0.0, length(q));
            shape *= shape;
          #endif
          gl_FragColor = vec4(mix(uColorA, uColorB, vTint.x), shape * vLife * uOpacity);
        }`,
    });
    this.mesh = new THREE.Points(geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}

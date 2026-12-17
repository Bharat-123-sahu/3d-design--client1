import * as THREE from "three";

const POINTS = 26;
const FEATHERS = 12;
const v = new THREE.Vector3();
const side = new THREE.Vector3();
const along = new THREE.Vector3();
const view = new THREE.Vector3();

/** What a bird leaves behind: light streaming off the wingtips, loose feathers. */
export class Wake {
  constructor(bird, color, additive) {
    this.bird = bird;
    this.group = new THREE.Group();
    this.strength = 0;
    this.ribbons = [];
    this.material = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: color }, uStrength: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uStrength;
        varying vec2 vUv;
        void main() {
          float core = pow(1.0 - abs(vUv.x * 2.0 - 1.0), 2.0);
          gl_FragColor = vec4(mix(uColor, vec3(1.0), core * 0.5), core * pow(vUv.y, 1.6) * uStrength);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    // Two streaks per wing: one from the tip, one from further in.
    for (const wing of bird.wings)
      for (const [x, z, width] of [[0.78, -0.22, 0.034], [0.5, -0.42, 0.016]]) this.ribbons.push(this.ribbon(wing.wrist, x, z, width));
    this.feathers = bird.shed?.(FEATHERS) ?? null;
    if (this.feathers) {
      this.feathers.visible = false;
      this.group.add(this.feathers);
      this.loose = Array.from({ length: FEATHERS }, () => ({ at: new THREE.Vector3(), speed: new THREE.Vector3(), spin: new THREE.Vector3(), turn: new THREE.Euler(), size: 1 }));
    }
    this.age = 9;
    this.group.traverse((object) => (object.frustumCulled = false));
  }

  ribbon(joint, x, z, width) {
    const geometry = new THREE.BufferGeometry();
    const position = new THREE.BufferAttribute(new Float32Array(POINTS * 6), 3).setUsage(THREE.DynamicDrawUsage);
    const uv = new Float32Array(POINTS * 4);
    const index = [];
    for (let i = 0; i < POINTS; i++) {
      uv.set([0, 1 - i / (POINTS - 1), 1, 1 - i / (POINTS - 1)], i * 4);
      if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    }
    geometry.setAttribute("position", position);
    geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geometry.setIndex(index);
    const mesh = new THREE.Mesh(geometry, this.material);
    mesh.renderOrder = 5;
    this.group.add(mesh);
    return { joint, local: new THREE.Vector3(x, 0, z), width, position, trail: Array.from({ length: POINTS }, () => new THREE.Vector3()), fresh: true };
  }

  /** Shake a few feathers loose where the bird stands. */
  burst(at, size) {
    if (!this.feathers) return;
    this.age = 0;
    this.feathers.visible = true;
    for (const item of this.loose) {
      const a = Math.random() * Math.PI * 2;
      item.at.copy(at).add(v.set(Math.cos(a) * 0.5, 0.2 + Math.random() * 0.8, Math.sin(a) * 0.3).multiplyScalar(size));
      item.speed.set(Math.cos(a) * 0.9, 0.5 + Math.random() * 0.9, Math.sin(a) * 0.6).multiplyScalar(size);
      item.spin.set(Math.random() * 4 - 2, Math.random() * 4 - 2, Math.random() * 5 - 2.5);
      item.turn.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      item.size = size * (0.5 + Math.random() * 0.5);
    }
  }

  update(delta, camera, target, scale) {
    this.strength += (target - this.strength) * (1 - Math.exp(-delta * (target > this.strength ? 9 : 2.6)));
    this.material.uniforms.uStrength.value = this.strength;
    const on = this.strength > 0.01;
    for (const ribbon of this.ribbons) {
      const { trail, position, joint, local, width } = ribbon;
      joint.localToWorld(v.copy(local));
      if (!on || ribbon.fresh) trail.forEach((point) => point.copy(v));
      else {
        trail.unshift(trail.pop());
        trail[0].copy(v);
      }
      ribbon.fresh = !on;
      if (!on) continue;
      for (let i = 0; i < POINTS; i++) {
        const point = trail[i];
        along.subVectors(trail[Math.max(0, i - 1)], trail[Math.min(POINTS - 1, i + 1)]);
        side.crossVectors(along, view.subVectors(camera.position, point)).normalize().multiplyScalar(width * scale * (1 - (i / POINTS) * 0.6));
        position.setXYZ(i * 2, point.x + side.x, point.y + side.y, point.z + side.z);
        position.setXYZ(i * 2 + 1, point.x - side.x, point.y - side.y, point.z - side.z);
      }
      position.needsUpdate = true;
    }
    this.ribbons.forEach((_, i) => (this.group.children[i].visible = on));

    if (!this.feathers?.visible) return;
    this.age += delta;
    if (this.age > 2.6) this.feathers.visible = false;
    const matrix = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    this.loose.forEach((item, i) => {
      const size = item.size;
      item.speed.multiplyScalar(Math.exp(-delta * 1.7));
      item.speed.y -= delta * size * 0.75;
      item.at.addScaledVector(item.speed, delta);
      item.at.x += Math.sin(this.age * 3 + i) * delta * size * 0.35;
      item.turn.x += item.spin.x * delta;
      item.turn.y += item.spin.y * delta;
      item.turn.z += item.spin.z * delta;
      const fade = 1 - THREE.MathUtils.smoothstep(this.age, 1.5, 2.6);
      matrix.compose(item.at, turn.setFromEuler(item.turn), v.set(size * 0.11 * fade, size * 0.34 * fade, size * 0.34 * fade));
      this.feathers.setMatrixAt(i, matrix);
    });
    this.feathers.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.group.traverse((object) => object.geometry?.dispose());
    this.material.dispose();
    this.feathers?.dispose();
  }
}

import * as THREE from "three";

const RAD = Math.PI / 180;
const POSES = {
  hover: { pitch: -46, nod: 40, sweep: -24, raise: 14, beat: 0.3, rate: 1.9 },
  fly: { pitch: -14, nod: 10, sweep: -4, raise: 16, beat: 0.85, rate: 4.6 },
  surge: { pitch: -20, nod: 8, sweep: -8, raise: 14, beat: 1.1, rate: 9 },
  coil: { pitch: -34, nod: 22, sweep: -26, raise: 46, beat: 0.1, rate: 2 },
};

const vertexShader = /* glsl */ `
  attribute vec3 aEdge;
  attribute vec2 aSheet; // accent amount, per-facet seed
  varying vec3 vView;
  varying vec3 vEdge;
  varying vec3 vLocal;
  varying vec2 vSheet;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vView = view.xyz;
    vEdge = aEdge;
    vLocal = position;
    vSheet = aSheet;
    gl_Position = projectionMatrix * view;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uFront;
  uniform vec3 uBack;
  uniform vec3 uAccent;
  uniform vec3 uShade;
  uniform vec3 uKeyDir;
  uniform vec3 uFade;
  uniform float uFadeAmount;
  uniform float uReveal;
  varying vec3 vView;
  varying vec3 vEdge;
  varying vec3 vLocal;
  varying vec2 vSheet;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    // Sheets unfold one facet at a time.
    if (vSheet.y > uReveal * 1.05) discard;
    vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
    float light = clamp(dot(n, uKeyDir) * 0.6 + 0.5, 0.0, 1.0);
    vec3 paper = mix(gl_FrontFacing ? uFront : uBack, uAccent, vSheet.x);
    float fibre = hash(floor(vLocal.xz * 260.0)) * 0.035;
    vec3 color = mix(paper * mix(uShade, vec3(0.72), vSheet.x), paper, smoothstep(0.08, 0.85, light)) - fibre;
    color += pow(light, 8.0) * 0.1;
    float edge = min(vEdge.x, min(vEdge.y, vEdge.z));
    float width = fwidth(edge);
    float crease = 1.0 - smoothstep(width * 0.4, width * 1.6, edge);
    color = mix(color, color * 0.74, crease * 0.6);
    gl_FragColor = vec4(mix(clamp(color, 0.0, 1.0), uFade, uFadeAmount), 1.0);
  }
`;

// Colours are authored and written in display space, hence the linear constructor.
const display = (hex) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);

class Sheet {
  constructor() {
    this.position = [];
    this.edge = [];
    this.sheet = [];
  }
  tri(a, b, c, accent = 0) {
    const seed = Math.random();
    this.position.push(...a, ...b, ...c);
    this.edge.push(1, 0, 0, 0, 1, 0, 0, 0, 1);
    for (let i = 0; i < 3; i++) this.sheet.push(accent, seed);
  }
  quad(a, b, c, d, accent) {
    this.tri(a, b, c, accent);
    this.tri(a, c, d, accent);
  }
  build(material) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.position, 3));
    geometry.setAttribute("aEdge", new THREE.Float32BufferAttribute(this.edge, 3));
    geometry.setAttribute("aSheet", new THREE.Float32BufferAttribute(this.sheet, 2));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    return mesh;
  }
}

/** Folded-paper hawk. Same interface as RaptorRig so stages can swap them. */
export class OrigamiBird {
  constructor() {
    this.uniforms = {
      uFront: { value: display("#fffaf2") },
      uBack: { value: display("#ffd9c2") },
      uAccent: { value: display("#f2401f") },
      uShade: { value: display("#8d93c4") },
      uKeyDir: { value: new THREE.Vector3(-0.4, 0.8, 0.5).normalize() },
      uFade: { value: new THREE.Color() },
      uFadeAmount: { value: 0 },
      uReveal: { value: 1 },
    };
    this.material = new THREE.ShaderMaterial({
      vertexShader, fragmentShader, uniforms: this.uniforms, side: THREE.DoubleSide,
    });
    this.group = new THREE.Group();
    this.body = new THREE.Group();
    this.group.add(this.body);
    this.pose = { ...POSES.hover };
    this.phase = 0;
    this.impulse = 0;
    this.gaze = { x: 0, y: 0 };
    this.wings = [];
    this.fold();
    this.apply();
  }

  fold() {
    const hull = new Sheet();
    for (const s of [-1, 1]) {
      const flank = [s * 0.14, 0.01, 0.06];
      const neck = [0, 0.06, 0.34];
      const back = [0, 0.13, 0.04];
      const keel = [0, -0.17, 0.02];
      const tail = [0, 0.02, -0.46];
      hull.tri(neck, flank, back);
      hull.tri(back, flank, tail);
      hull.tri(neck, keel, flank, 0.12);
      hull.tri(flank, keel, tail, 0.12);
      // Tail fan: three pleats a side.
      const root = [0, 0.05, -0.24];
      const ribs = [
        [0, 0.07, -0.98], [s * 0.12, 0.0, -0.95], [s * 0.2, 0.06, -0.86], [s * 0.31, -0.01, -0.76],
      ];
      for (let i = 0; i < 3; i++) hull.tri(root, ribs[i], ribs[i + 1], i === 2 ? 1 : 0);
    }
    this.body.add(hull.build(this.material));

    this.head = new THREE.Group();
    this.head.position.set(0, 0.04, 0.33);
    this.head.scale.setScalar(1.35);
    const head = new Sheet();
    for (const s of [-1, 1]) {
      const cheek = [s * 0.075, 0.13, 0.17];
      const nape = [0, 0.02, -0.04];
      const crown = [0, 0.22, 0.13];
      const brow = [0, 0.19, 0.25];
      const throat = [0, 0.03, 0.14];
      const beakTop = [0, 0.15, 0.31];
      const beakTip = [0, 0.03, 0.4];
      head.tri(nape, cheek, crown);
      head.tri(nape, throat, cheek);
      head.tri(crown, cheek, brow);
      head.tri(brow, cheek, beakTop);
      const hinge = [s * 0.034, 0.075, 0.298];
      head.tri(beakTop, cheek, hinge);
      head.tri(beakTop, hinge, beakTip, 1);
      head.tri(cheek, throat, hinge);
      head.tri(hinge, throat, beakTip, 1);
      // Folded-back crest.
      head.tri(crown, [s * 0.045, 0.13, 0.04], [0, 0.27, -0.16], 1);
    }
    this.head.add(head.build(this.material));
    this.body.add(this.head);

    for (const side of [1, -1]) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.07, 0.07, 0.04);
      shoulder.scale.x = side;
      const wrist = new THREE.Group();
      const SPAN = 0.56;
      wrist.position.x = SPAN;
      shoulder.add(wrist);
      this.body.add(shoulder);
      this.wings.push({ shoulder, wrist, side });

      const ridge = (i) => (i % 2 ? -0.045 : 0.04);
      const PLEATS = 5;
      const rootZ = (i) => 0.27 - (0.52 * i) / PLEATS;
      const wristZ = (i) => 0.36 - (0.86 * i) / PLEATS;
      const inner = new Sheet();
      const outer = new Sheet();
      // Each outer pleat runs to its own point, giving the slotted wingtip of a hawk.
      const reach = [0.86, 0.94, 0.84, 0.66, 0.44];
      const rake = [0.12, -0.14, -0.34, -0.5, -0.62];
      for (let i = 0; i < PLEATS; i++) {
        const a = [-0.06, ridge(i) * 0.5, rootZ(i)];
        const b = [-0.06, ridge(i + 1) * 0.5, rootZ(i + 1)];
        const c = [SPAN, ridge(i + 1), wristZ(i + 1)];
        const d = [SPAN, ridge(i), wristZ(i)];
        inner.quad(a, b, c, d, i === 0 ? 1 : 0);
        const p = [0, ridge(i), wristZ(i)];
        const q = [0, ridge(i + 1), wristZ(i + 1)];
        const shoulderZ = (wristZ(i) + rake[i]) / 2 + 0.09;
        const mid = [reach[i] * 0.6, ridge(i) * 0.9, shoulderZ];
        const low = [reach[i] * 0.6, ridge(i + 1) * 0.9, shoulderZ - 0.17];
        const tip = [reach[i], 0, rake[i]];
        outer.quad(p, q, low, mid, i === 0 ? 1 : 0);
        outer.tri(mid, low, tip, i === 0 || i === 4 ? 1 : 0);
      }
      shoulder.add(inner.build(this.material));
      wrist.add(outer.build(this.material));
    }
  }

  flap(strength = 1) {
    this.impulse = Math.min(1.5, this.impulse + strength);
  }

  apply() {
    const beat = Math.min(1.2, this.pose.beat + this.impulse * 0.7);
    const swing = Math.sin(this.phase);
    const lag = Math.sin(this.phase - 0.9);
    this.body.position.y = 0.4 - swing * 0.05 * beat;
    this.body.rotation.x = this.pose.pitch * RAD;
    this.head.rotation.set(this.pose.nod * RAD - this.gaze.y * 0.3, this.gaze.x * 0.5, 0);
    for (const { shoulder, wrist, side } of this.wings) {
      shoulder.rotation.set(
        0, side * this.pose.sweep * RAD, side * (this.pose.raise + swing * 34 * beat) * RAD,
      );
      wrist.rotation.z = (-14 + lag * 30 * beat) * RAD;
    }
  }

  update(delta, gaze) {
    this.phase += delta * (this.pose.rate + this.impulse * 5);
    this.impulse *= Math.exp(-delta * 1.8);
    const ease = 1 - Math.exp(-delta * 4);
    this.gaze.x += ((gaze?.x ?? 0) - this.gaze.x) * ease;
    this.gaze.y += ((gaze?.y ?? 0) - this.gaze.y) * ease;
    this.apply();
  }

  blend(name, amount) {
    const target = POSES[name] ?? POSES.hover;
    for (const key in target) this.pose[key] += (target[key] - this.pose[key]) * amount;
  }

  dispose() {
    this.group.traverse((object) => object.geometry?.dispose());
    this.material.dispose();
  }
}

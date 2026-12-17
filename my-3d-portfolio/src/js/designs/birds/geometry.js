import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Interpolate evenly spaced keyframes with a Catmull-Rom spline. */
export function keyed(values, t) {
  const last = values.length - 1;
  const x = Math.min(0.99999, Math.max(0, t)) * last;
  const i = Math.floor(x);
  const f = x - i;
  const at = (k) => values[Math.min(last, Math.max(0, k))];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return (
    0.5 *
    (2 * b +
      (c - a) * f +
      (2 * a - 5 * b + 4 * c - d) * f * f +
      (3 * b - a - 3 * c + d) * f * f * f)
  );
}

/** Unit feather: grows along +Y, 1 wide, gently cambered. uv = (side -1..1, along 0..1). */
export function featherGeometry(rows = 8) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const index = [];
  const sides = [-1, -0.5, 0, 0.5, 1];
  for (let r = 0; r <= rows; r++) {
    const y = r / rows;
    const cap = Math.max(0, (y - 0.6) / 0.4);
    const width =
      smooth(0, 0.14, y + 0.03) *
      (0.6 + 0.4 * smooth(0, 0.5, y)) *
      Math.sqrt(Math.max(0, 1 - Math.pow(cap, 2.5)));
    for (const side of sides) {
      positions.push(
        side * 0.5 * width,
        y - Math.abs(side) * 0.02,
        -0.07 * side * side * width,
      );
      normals.push(0.28 * side, 0, 1);
      uvs.push(side, y);
    }
  }
  const n = sides.length;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < n - 1; c++) {
      const a = r * n + c;
      index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  return geometry;
}

const X = new THREE.Vector3();
const Y = new THREE.Vector3();
const Z = new THREE.Vector3();
const scratch = new THREE.Color();

/** Collects feather placements, then emits a single instanced draw. */
export class FeatherSet {
  constructor() {
    this.items = [];
  }

  add(item) {
    this.items.push(item);
  }

  build(material, rows = 8, shape = null) {
    const base = shape?.() ?? featherGeometry(rows);
    const count = this.items.length;
    const a = new Float32Array(count * 3);
    const b = new Float32Array(count * 3);
    const m = new Float32Array(count * 4);
    const f = new Float32Array(count * 2);
    const mesh = new THREE.InstancedMesh(base, material, count);
    const matrix = new THREE.Matrix4();
    this.items.forEach((item, i) => {
      Y.copy(item.dir).normalize();
      Z.copy(item.normal).addScaledVector(Y, -item.normal.dot(Y)).normalize();
      X.crossVectors(Y, Z);
      if (item.roll) {
        X.applyAxisAngle(Y, item.roll);
        Z.applyAxisAngle(Y, item.roll);
      }
      matrix.makeBasis(
        X.multiplyScalar(item.width),
        Y.multiplyScalar(item.length),
        Z.multiplyScalar(item.length),
      );
      matrix.setPosition(item.pos);
      mesh.setMatrixAt(i, matrix);
      scratch.set(item.colA).toArray(a, i * 3);
      scratch.set(item.colB ?? item.colA).toArray(b, i * 3);
      m.set(
        [item.metal ?? 0, item.gloss ?? 0.25, item.glow ?? 0, item.seed ?? Math.random()],
        i * 4,
      );
      f.set([item.flex ?? 0.3, item.bars ?? 0], i * 2);
    });
    base.setAttribute("aColA", new THREE.InstancedBufferAttribute(a, 3));
    base.setAttribute("aColB", new THREE.InstancedBufferAttribute(b, 3));
    base.setAttribute("aMat", new THREE.InstancedBufferAttribute(m, 4));
    base.setAttribute("aForm", new THREE.InstancedBufferAttribute(f, 2));
    mesh.frustumCulled = false;
    return mesh;
  }
}

/** Tag a plain geometry with the plumage attributes. */
export function paint(
  geometry,
  colorValue,
  { metal = 0, gloss = 0.35, glow = 0, seed = 0.5 } = {},
) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const count = g.attributes.position.count;
  scratch.set(colorValue);
  const a = new Float32Array(count * 3);
  const m = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    scratch.toArray(a, i * 3);
    m.set([metal, gloss, glow, seed], i * 4);
  }
  g.setAttribute("aColA", new THREE.BufferAttribute(a, 3));
  g.setAttribute("aColB", new THREE.BufferAttribute(a.slice(), 3));
  g.setAttribute("aMat", new THREE.BufferAttribute(m, 4));
  if (!g.attributes.uv)
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  return g;
}

/** Closed tube whose spine lies in the YZ plane. `at(t)` returns {y, z, rx, ry}. */
export function loft(at, { rings = 18, sides = 16 } = {}) {
  const positions = [];
  const index = [];
  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    const p = at(t);
    const before = at(Math.max(0, t - 0.01));
    const after = at(Math.min(1, t + 0.01));
    const angle = Math.atan2(after.y - before.y, after.z - before.z);
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2;
      const lift = Math.sin(a) * p.ry;
      positions.push(
        Math.cos(a) * p.rx,
        p.y + lift * Math.cos(angle),
        p.z - lift * Math.sin(angle),
      );
    }
  }
  for (let r = 0; r < rings; r++)
    for (let s = 0; s < sides; s++) {
      const a = r * sides + s;
      const b = r * sides + ((s + 1) % sides);
      index.push(a, b, a + sides, b, b + sides, a + sides);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Round limb between two points, radius a -> b. */
export function limb(from, to, a, b, sides = 10) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const direction = end.clone().sub(start);
  const geometry = new THREE.CylinderGeometry(b, a, direction.length(), sides, 1);
  geometry.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize(),
    ),
  );
  const middle = start.add(end).multiplyScalar(0.5);
  return geometry.translate(middle.x, middle.y, middle.z);
}

export const ball = (x, y, z, rx, ry = rx, rz = rx, detail = 14) =>
  new THREE.SphereGeometry(1, detail, Math.ceil(detail * 0.7))
    .scale(rx, ry, rz)
    .translate(x, y, z);

export const merge = (parts) => mergeGeometries(parts, false);

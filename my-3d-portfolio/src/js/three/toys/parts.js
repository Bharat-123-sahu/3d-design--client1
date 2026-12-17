import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { ball, limb, merge, paint } from "../../designs/birds/geometry.js";

/** Collects painted shapes and bakes them into one mesh, so a toy stays cheap. */
export class Parts {
  constructor() {
    this.list = [];
  }

  add(geometry, color, options) {
    const painted = paint(geometry, color, { gloss: 0.5, ...options });
    for (const name of Object.keys(painted.attributes))
      if (!["position", "normal", "aColA", "aMat"].includes(name)) painted.deleteAttribute(name);
    this.list.push(painted);
    return this;
  }

  /** Ellipsoid, optionally tilted: at [x, y, z], size [rx, ry, rz], turn [x, y, z]. */
  blob(at, size, color, options = {}) {
    const g = ball(0, 0, 0, ...size, options.detail ?? 26);
    return this.add(place(g, at, options.turn), color, options);
  }

  box(at, size, color, options = {}) {
    const radius = options.round ?? Math.min(...size) * 0.28;
    const g = new RoundedBoxGeometry(...size, 3, Math.min(radius, Math.min(...size) / 2.02));
    return this.add(place(g, at, options.turn), color, options);
  }

  rod(from, to, a, b, color, options = {}) {
    return this.add(limb(from, to, a, b, options.sides ?? 18), color, options);
  }

  drum(at, radius, height, color, options = {}) {
    const g = new THREE.CylinderGeometry(options.top ?? radius, radius, height, options.sides ?? 40);
    return this.add(place(g, at, options.turn), color, options);
  }

  ring(at, radius, tube, color, options = {}) {
    const g = new THREE.TorusGeometry(radius, tube, 12, options.sides ?? 40, options.arc);
    return this.add(place(g, at, options.turn), color, options);
  }

  /** Tube through points. */
  wire(points, radius, color, options = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return this.add(new THREE.TubeGeometry(curve, options.steps ?? 20, radius, 8), color, options);
  }

  /** Profile [[radius, height], ...] spun around Y. */
  spin(at, profile, color, options = {}) {
    const points = profile.map(([x, y]) => new THREE.Vector2(x, y));
    const outline = options.crisp
      ? points
      : new THREE.SplineCurve(points).getPoints(profile.length * 5).map((p) => p.setX(Math.max(0, p.x)));
    const g = new THREE.LatheGeometry(outline, options.sides ?? 40);
    return this.add(place(g, at, options.turn), color, options);
  }

  /** Flat outline with rounded thickness. `draw` receives a THREE.Shape. */
  plate(at, draw, depth, color, options = {}) {
    const shape = new THREE.Shape();
    draw(shape);
    const bevel = options.bevel ?? depth * 0.3;
    const g = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 16,
    });
    g.translate(0, 0, -depth / 2);
    if (options.scale) g.scale(options.scale, options.scale, 1);
    return this.add(place(g, at, options.turn), color, options);
  }

  build(material) {
    const mesh = new THREE.Mesh(merge(this.list.map(flat)), material);
    this.list = [];
    return mesh;
  }
}

const flat = (g) => (g.index ? g.toNonIndexed() : g);

function place(geometry, [x, y, z], turn) {
  if (turn) geometry.rotateX(turn[0] ?? 0).rotateY(turn[1] ?? 0).rotateZ(turn[2] ?? 0);
  return geometry.translate(x, y, z);
}

export const star = (outer, inner = outer * 0.5, points = 5) => (shape) => {
  for (let i = 0; i <= points * 2; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / points;
    const r = i % 2 ? inner : outer;
    shape[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
};

export const heart = (s) => (shape) => {
  shape.moveTo(0, -0.9 * s);
  shape.bezierCurveTo(-1.5 * s, 0.1 * s, -0.9 * s, 1.1 * s, 0, 0.42 * s);
  shape.bezierCurveTo(0.9 * s, 1.1 * s, 1.5 * s, 0.1 * s, 0, -0.9 * s);
};

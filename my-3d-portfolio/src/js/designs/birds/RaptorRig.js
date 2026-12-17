import * as THREE from "three";
import { FeatherSet, ball, keyed, limb, loft, merge, paint } from "./geometry.js";
import { createPlumageMaterial, createPlumageUniforms } from "./plumageMaterial.js";

const RAD = Math.PI / 180;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = THREE.MathUtils.lerp;

/**
 * Joint angles in degrees. Body space: +Z is the head, +Y the back, X the span.
 * sweep turns a wing inside its own plane, raise beats it out of that plane.
 */
export const POSES = {
  perch: {
    pitch: -60, lift: 0.5, neck: 24, head: 34,
    sweep: -48, raise: -12, elbowSweep: 8, elbowRaise: -8, wristSweep: -6, wristRaise: -10,
    hip: 60, knee: 0, foot: 0, tail: 14, fan: 1.15, beat: 0.1, rate: 1.15, bob: 0.008,
  },
  fly: {
    pitch: -8, lift: 0.42, neck: -8, head: 14,
    sweep: -4, raise: 10, elbowSweep: -14, elbowRaise: 0, wristSweep: 16, wristRaise: 4,
    hip: 80, knee: -14, foot: 44, tail: 2, fan: 1, beat: 1, rate: 5.2, bob: 0.05,
  },
  glide: {
    pitch: -14, lift: 0.42, neck: -6, head: 18,
    sweep: -8, raise: 12, elbowSweep: -12, elbowRaise: -4, wristSweep: 12, wristRaise: 8,
    hip: 76, knee: -16, foot: 40, tail: 4, fan: 1.25, beat: 0.16, rate: 1.5, bob: 0.025,
  },
  carry: {
    pitch: -24, lift: 0.5, neck: -2, head: 22,
    sweep: -14, raise: 20, elbowSweep: -10, elbowRaise: -6, wristSweep: 8, wristRaise: 6,
    hip: 24, knee: -8, foot: 8, tail: 2, fan: 1.35, beat: 0.2, rate: 1.7, bob: 0.02,
  },
  // Garud's welcome: chest out, wings lifted high, head turned in profile.
  bless: {
    pitch: -58, lift: 0.5, neck: 20, head: 36,
    sweep: -40, raise: 4, elbowSweep: 12, elbowRaise: 8, wristSweep: -14, wristRaise: 4,
    hip: 58, knee: 0, foot: 0, tail: 12, fan: 1.25, beat: 0.12, rate: 1.1, bob: 0.008,
  },
  // Crouched with the wings cocked, the instant before a take-off.
  coil: {
    pitch: -36, lift: 0.4, neck: 6, head: 24,
    sweep: -30, raise: 44, elbowSweep: 10, elbowRaise: 12, wristSweep: -16, wristRaise: 12,
    hip: 34, knee: 10, foot: -6, tail: 22, fan: 1.4, beat: 0.1, rate: 2, bob: 0,
  },
  // Big rowing strokes, legs tucked: how it leaves the page.
  surge: {
    pitch: -20, lift: 0.42, neck: -12, head: 16,
    sweep: -10, raise: 10, elbowSweep: -8, elbowRaise: 4, wristSweep: 8, wristRaise: 2,
    hip: 82, knee: -14, foot: 46, tail: 6, fan: 1.25, beat: 1.15, rate: 9.5, bob: 0.06,
  },
  strike: {
    pitch: -42, lift: 0.5, neck: 10, head: 30,
    sweep: -26, raise: 26, elbowSweep: -4, elbowRaise: -10, wristSweep: 2, wristRaise: -8,
    hip: 22, knee: -10, foot: 10, tail: -8, fan: 1.5, beat: 0.5, rate: 3.6, bob: 0.03,
  },
};

const BODY_Z = [-0.52, -0.32, -0.08, 0.14, 0.3, 0.4];
const BODY_R = [0.045, 0.105, 0.168, 0.212, 0.2, 0.135];

export class RaptorRig {
  /** @param {object} look colours and anatomy, see species.js */
  constructor(look, { detail = 1 } = {}) {
    this.look = look;
    this.detail = detail;
    this.uniforms = createPlumageUniforms(look.light);
    this.feathers = createPlumageMaterial(this.uniforms, look.blade ? { FEATHER: 1, PLATE: 1 } : { FEATHER: 1 });
    this.solid = createPlumageMaterial(this.uniforms);
    this.group = new THREE.Group();
    this.body = new THREE.Group();
    this.group.add(this.body);
    this.wings = [];
    this.legs = [];
    this.time = Math.random() * 4;
    this.phase = 0;
    this.impulse = 0;
    this.pose = { ...POSES[look.pose ?? "perch"] };
    this.gaze = { x: 0, y: 0 };
    this.buildBody();
    this.buildHead();
    this.buildTail();
    this.buildWing(1);
    this.buildWing(-1);
    this.buildLeg(1);
    this.buildLeg(-1);
    this.apply();
  }

  mesh(parts) {
    const mesh = new THREE.Mesh(merge(parts), this.solid);
    mesh.frustumCulled = false;
    return mesh;
  }

  /** Cover a loft with overlapping contour feathers that point toward -Z. */
  cover(set, at, { from, to, rows, size, spacing, color, skip, lift = 0.16, flex = 0.12, ruffle = 0, slim = 1 }) {
    for (let r = 0; r < rows; r++) {
      const t = lerp(from, to, r / (rows - 1));
      const p = at(t);
      const q = at(Math.max(0, t - 0.02));
      const back = t > 0.02 ? v(0, q.y - p.y, q.z - p.z).normalize() : v(0, 0, -1);
      const up = v(0, -back.z, back.y);
      if (up.y < 0) up.negate();
      const s = size(t);
      // Follow the surface where the form swells, or the feathers sink into it.
      const run = Math.hypot(q.y - p.y, q.z - p.z) || 1;
      const slope = t > 0.02 ? (q.rx + q.ry - p.rx - p.ry) / 2 / run : 0;
      const count = Math.max(6, Math.round(((2 * Math.PI * p.rx) / (s * spacing)) * this.detail));
      for (let i = 0; i < count; i++) {
        const a = ((i + (r % 2) * 0.5) / count) * Math.PI * 2;
        if (skip?.(t, a)) continue;
        const normal = v(Math.cos(a), 0, 0).addScaledVector(up, Math.sin(a)).normalize();
        // Real contour feathers never line up; a little disorder kills the scales look.
        const stray = () => (Math.random() - 0.5) * (this.look.ruffle ?? ruffle);
        const side = v(-Math.sin(a), 0, 0).addScaledVector(up, Math.cos(a));
        set.add({
          pos: v(Math.cos(a) * p.rx, p.y, p.z).addScaledVector(up, Math.sin(a) * p.ry),
          dir: back.clone().addScaledVector(normal, lift + stray() * 0.35 + Math.max(-0.4, slope)).addScaledVector(side, stray()),
          normal,
          width: s * 0.95 * slim * (1 + stray()),
          length: (s * 1.75 * (1 + stray() * 1.4)) / Math.sqrt(slim),
          flex,
          ...color(t, Math.sin(a), Math.random()),
        });
      }
    }
  }

  buildBody() {
    const { look } = this;
    const at = (t) => ({
      z: keyed(BODY_Z, t),
      y: -0.012 * Math.sin(t * Math.PI),
      rx: keyed(BODY_R, t) * 0.98,
      ry: keyed(BODY_R, t) * 1.04,
    });
    this.body.add(
      this.mesh([paint(loft(at, { rings: 22, sides: 20 }), look.under, { gloss: 0.1 })]),
    );
    const set = new FeatherSet();
    this.cover(set, at, {
      from: 1, to: 0.04, rows: Math.round(21 * this.detail),
      size: (t) => lerp(0.056, 0.078, 1 - t), spacing: 0.5, color: look.body, ruffle: 0.42, slim: 0.82,
    });
    this.body.add(set.build(this.feathers, 4, this.look.blade));
  }

  buildHead() {
    const { look } = this;
    this.neck = new THREE.Group();
    this.neck.position.set(0, 0.01, 0.34);
    this.body.add(this.neck);
    const neckAt = (t) => ({
      z: lerp(-0.05, (look.neckLength ?? 0.2) + 0.01, t), y: 0, rx: lerp(0.135, 0.088, t), ry: lerp(0.142, 0.094, t),
    });
    const neckParts = [paint(loft(neckAt, { rings: 8, sides: 16 }), look.under, { gloss: 0.1 })];
    if (look.ornament) neckParts.push(...look.ornament("neck"));
    this.neck.add(this.mesh(neckParts));
    const ruff = new FeatherSet();
    this.cover(ruff, neckAt, {
      from: 1, to: 0, rows: 12, size: (t) => lerp(0.064, 0.042, t), spacing: 0.5,
      color: look.neck, lift: 0.2, ruffle: 0.36, slim: 0.72,
    });
    this.neck.add(ruff.build(this.feathers, 4, this.look.blade));

    this.head = new THREE.Group();
    this.head.position.set(0, 0, look.neckLength ?? 0.2);
    this.head.scale.setScalar(look.headScale ?? 1);
    this.neck.add(this.head);
    // A raptor skull: broad at the cheeks, flat-crowned, tapering into the beak.
    const headAt = (t) => ({
      z: lerp(-0.07, 0.185, t),
      y: keyed([0.0, 0.016, 0.022, 0.016, 0.004, -0.004], t),
      rx: keyed([0.052, 0.09, 0.095, 0.083, 0.06, 0.034], t),
      ry: keyed([0.058, 0.092, 0.094, 0.079, 0.056, 0.036], t),
    });
    const parts = [
      paint(loft(headAt, { rings: 16, sides: 18 }), look.faceBase ?? look.under, { gloss: 0.15 }),
    ];

    // Upper mandible: thick cere, then a long hook that overshoots the jaw.
    const beak = (t) => ({
      z: 0.15 + 0.118 * Math.sin(Math.min(1, t * 1.02) * 1.55),
      y: 0.01 + 0.012 * Math.sin(t * 2.2) - 0.098 * Math.pow(t, 2.8),
      rx: 0.033 * Math.pow(1 - t, 0.62) + 0.0012,
      ry: 0.037 * Math.pow(1 - t, 0.6) + 0.0012,
    });
    const jaw = (t) => ({
      z: 0.14 + 0.078 * t,
      y: -0.026 - 0.008 * t,
      rx: 0.028 * Math.pow(1 - t, 0.5) + 0.001,
      ry: 0.015 * Math.pow(1 - t, 0.5) + 0.001,
    });
    const horn = { gloss: 0.8, metal: look.beakMetal ?? 0.1 };
    parts.push(
      paint(loft(beak, { rings: 16, sides: 14 }), look.beak, horn),
      paint(loft(jaw, { rings: 6, sides: 10 }), look.beak, horn),
      paint(ball(0, 0.012, 0.158, 0.041, 0.043, 0.026), look.cere ?? look.beak, { gloss: 0.5 }),
    );
    for (const side of [-1, 1]) {
      const eye = v(side * 0.069, 0.036, 0.092);
      const gaze = v(side * 0.8, 0.02, 0.6).normalize();
      const sphere = (depth, radius, color, options) => {
        const p = eye.clone().addScaledVector(gaze, depth);
        return paint(ball(p.x, p.y, p.z, radius), color, options);
      };
      parts.push(
        sphere(-0.004, 0.0245, "#0b0806", { gloss: 0.4 }),
        sphere(0.003, 0.0205, look.iris, { gloss: 1, glow: look.irisGlow ?? 0.25 }),
        sphere(0.0145, 0.0115, "#020202", { gloss: 1 }),
        paint(
          ball(eye.x + gaze.x * 0.023 + 0.004, eye.y + 0.008, eye.z + gaze.z * 0.022, 0.0032),
          "#ffffff",
          { glow: 1.4 },
        ),
      );
      // The brow ridge is what makes the stare read as an eagle's.
      const brow = new THREE.SphereGeometry(1, 14, 8).scale(0.013, 0.012, 0.05);
      brow.rotateX(0.36).rotateY(side * -0.42).translate(side * 0.072, 0.06, 0.098);
      parts.push(
        paint(brow, look.brow ?? look.under, { gloss: 0.3 }),
        paint(ball(side * 0.03, 0.026, 0.178, 0.005, 0.004, 0.007, 8), "#1a0f08"),
      );
    }
    if (look.halo) {
      this.halo = this.mesh(look.halo());
      this.halo.position.set(0, 0.05, -0.1);
      this.head.add(this.halo);
    }
    if (look.ornament) parts.push(...look.ornament("head"));
    this.head.add(this.mesh(parts));

    const set = new FeatherSet();
    this.cover(set, headAt, {
      from: 0.78, to: 0.02, rows: 13, size: (t) => lerp(0.046, 0.024, t), spacing: 0.6,
      color: look.head, lift: 0.13,
      // Leave the eye socket bare.
      skip: (t, a) => t > 0.48 && Math.sin(a) > -0.1 && Math.sin(a) < 0.6,
    });
    for (const c of look.crest ?? [])
      for (const side of c.x === 0 ? [1] : [-1, 1])
        set.add({
          flex: 0.5, gloss: 0.4, ...c,
          pos: v(side * c.x, c.y, c.z),
          dir: v(side * (c.splay ?? 0.2), c.rise, -1),
          normal: v(side * 0.5, 1, 0.4),
        });
    this.head.add(set.build(this.feathers, 6, this.look.blade));
  }

  buildTail() {
    const { look } = this;
    this.tail = new THREE.Group();
    this.tail.position.set(0, 0.01, -0.44);
    this.body.add(this.tail);
    const set = new FeatherSet();
    const count = 12;
    for (let i = 0; i < count; i++) {
      const u = (i / (count - 1)) * 2 - 1;
      const a = u * 30 * RAD;
      set.add({
        pos: v(u * 0.035, -Math.abs(u) * 0.012 + i * 0.0008, 0),
        dir: v(Math.sin(a), 0, -Math.cos(a)),
        normal: v(u * 0.15, 1, 0),
        width: 0.125,
        length: (look.tailLength ?? 0.52) * (1 - Math.abs(u) * 0.1),
        flex: 0.35,
        ...look.tail(Math.abs(u), Math.random()),
      });
    }
    for (const face of [1, -1])
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < 9; i++) {
          const u = (i / 8) * 2 - 1;
          const a = u * 26 * RAD;
          set.add({
            pos: v(u * 0.045, face * (0.016 + row * 0.014), 0.03 + row * 0.05),
            dir: v(Math.sin(a), face * 0.05, -Math.cos(a)),
            normal: v(0, face, 0),
            width: 0.085,
            length: 0.24 - row * 0.05,
            flex: 0.2,
            ...look.body(0.2, face, Math.random()),
          });
        }
    this.tail.add(set.build(this.feathers, 8, this.look.blade));
    if (look.plumes) {
      const plumes = new FeatherSet();
      for (const p of look.plumes)
        plumes.add({
          flex: 1, gloss: 0.5, ...p,
          pos: v(p.x * 0.05, 0.01, -0.02),
          dir: v(p.x * p.splay, p.rise, -1),
          normal: v(0, 1, 0),
        });
      this.plumeMaterial = createPlumageMaterial(this.uniforms, { FEATHER: 1, PLUME: 1 });
      this.tail.add(plumes.build(this.plumeMaterial, 26));
    }
  }

  buildWing(side) {
    const { look } = this;
    const L = { upper: 0.27, fore: 0.4, hand: 0.24 };
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.115, 0.06, 0.25);
    shoulder.scale.x = side; // One set of angles drives both mirrored wings.
    const elbow = new THREE.Group();
    elbow.position.x = L.upper;
    const wrist = new THREE.Group();
    wrist.position.x = L.fore;
    shoulder.add(elbow);
    elbow.add(wrist);
    this.body.add(shoulder);
    this.wings.push({ shoulder, elbow, wrist, side });

    const bone = (geometry, extra = []) =>
      this.mesh([paint(geometry, look.arm ?? look.under, { gloss: 0.1 }), ...extra]);
    shoulder.add(bone(limb([-0.04, 0, 0], [L.upper, 0, 0], 0.062, 0.044)));
    elbow.add(bone(limb([0, 0, 0], [L.fore, 0, 0], 0.044, 0.032), look.ornament?.("arm")));
    wrist.add(bone(limb([0, 0, 0], [L.hand, 0, -0.01], 0.032, 0.01)));

    const span = look.span ?? 1;
    const inner = new FeatherSet();
    const mid = new FeatherSet();
    const outer = new FeatherSet();
    const place = (set, { x, z, y, angle, length, width, role, u, flex, face = 1 }) =>
      set.add({
        pos: v(x, y, z),
        dir: v(Math.sin(angle * RAD), 0, -Math.cos(angle * RAD)),
        normal: v(0, face, 0),
        roll: 0.1 * face,
        length: length * span,
        width,
        flex: flex * face,
        ...look.wing(role, u, face, Math.random()),
      });

    // Flight feathers: tertials on the upper arm, secondaries on the forearm, primaries on the hand.
    const flight = { z: -0.01, role: "flight" };
    for (let i = 0; i < 7; i++)
      place(inner, {
        ...flight, x: lerp(0, L.upper, i / 6.5), y: i * 0.0011, angle: lerp(-10, 2, i / 6),
        length: lerp(0.36, 0.46, i / 6), width: 0.125, u: (i / 6) * 0.2, flex: 0.35,
      });
    for (let i = 0; i < 13; i++)
      place(mid, {
        ...flight, x: lerp(0, L.fore, i / 12.5), y: 0.004 + i * 0.0011, angle: lerp(2, 9, i / 12),
        length: lerp(0.47, 0.5, i / 12), width: 0.115, u: 0.2 + (i / 12) * 0.35, flex: 0.4,
      });
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      place(outer, {
        ...flight, x: lerp(0, L.hand, Math.pow(u, 0.8)), y: 0.016 + i * 0.0014,
        angle: lerp(10, 80, Math.pow(u, 1.12)),
        length: keyed([0.52, 0.62, 0.74, 0.82, 0.8, 0.68], u), width: lerp(0.112, 0.086, u),
        u: 0.55 + u * 0.45, flex: lerp(0.5, 0.85, u),
      });
    }
    // Coverts, mirrored on the underside because a raised wing shows its belly side.
    const rows = [
      { role: "greater", y: 0.012, length: 0.27, width: 0.092, z: 0.0, n: [6, 11, 9] },
      { role: "median", y: 0.024, length: 0.185, width: 0.074, z: 0.014, n: [7, 13, 8] },
      { role: "lesser", y: 0.037, length: 0.12, width: 0.056, z: 0.02, n: [9, 16, 8] },
      { role: "lesser", y: 0.044, length: 0.095, width: 0.05, z: 0.045, n: [9, 16, 7] },
      { role: "lesser", y: 0.036, length: 0.095, width: 0.05, z: 0.066, n: [9, 16, 7] },
    ];
    for (const face of [1, -1])
      rows.forEach((row, r) => {
        const thin = (n) => Math.max(4, Math.round(n * (r > 1 ? this.detail : 1)));
        const { role, length, width, z } = row;
        const y = row.y * face;
        const [a, b, c] = row.n.map(thin);
        for (let i = 0; i < a; i++)
          place(inner, {
            role, length, width, z, face, flex: 0.15, x: lerp(-0.03, L.upper, i / (a - 0.5)),
            y: y + face * i * 0.0008, angle: lerp(-8, 2, i / a), u: 0.1,
          });
        for (let i = 0; i < b; i++)
          place(mid, {
            role, length, width, z: z * 0.9, face, flex: 0.15, x: lerp(0, L.fore, i / (b - 0.5)),
            y: y * 0.85 + face * i * 0.0008, angle: lerp(3, 14, i / b), u: 0.2 + 0.35 * (i / b),
          });
        for (let i = 0; i < c; i++) {
          const u = i / (c - 1);
          place(outer, {
            role, face, flex: 0.2, x: lerp(0, L.hand * 0.95, u), z: z * 0.6 * (1 - u),
            y: y * lerp(0.75, 0.45, u) + face * i * 0.0008, angle: lerp(14, 78, u),
            length: length * lerp(1.05, 1.15, u), width: width * lerp(1, 0.85, u), u: 0.55 + 0.4 * u,
          });
        }
      });
    // Small feathers wrap the leading edge, which faces the viewer in flight.
    for (const [set, length, n] of [[inner, L.upper, 6], [mid, L.fore, 9], [outer, L.hand, 6]])
      for (const tilt of [-0.75, 0, 0.75])
        for (let i = 0; i < n; i++)
          set.add({
            pos: v(lerp(-0.02, length * 0.96, i / (n - 1)), tilt * 0.036, 0.044 * (1 - Math.abs(tilt) * 0.3)),
            dir: v(1, tilt * 0.25, -0.16), normal: v(-0.2, tilt, 1), width: 0.058, length: 0.12, flex: 0.05,
            ...look.wing("lesser", 0.3, 1, Math.random()),
          });
    shoulder.add(inner.build(this.feathers, 8, this.look.blade));
    elbow.add(mid.build(this.feathers, 8, this.look.blade));
    wrist.add(outer.build(this.feathers, 10, this.look.blade));
  }

  buildLeg(side) {
    const { look } = this;
    const hip = new THREE.Group();
    hip.position.set(side * 0.072, -0.085, -0.02);
    const knee = new THREE.Group();
    knee.position.set(0, -0.2, 0);
    const foot = new THREE.Group();
    foot.position.set(0, -0.16, 0);
    hip.add(knee);
    knee.add(foot);
    this.body.add(hip);
    this.legs.push({ hip, knee, foot });

    const skin = { gloss: 0.55, metal: look.legMetal ?? 0 };
    const thigh = new THREE.SphereGeometry(1, 14, 10).scale(0.084, 0.16, 0.1).translate(0, -0.06, 0);
    hip.add(this.mesh([paint(thigh, look.under)]));
    const set = new FeatherSet();
    for (let r = 0; r < 8; r++) {
      const t = r / 7;
      const radius = keyed([0.082, 0.094, 0.078, 0.042], t);
      for (let i = 0; i < 10; i++) {
        const a = ((i + (r % 2) / 2) / 10) * Math.PI * 2;
        const normal = v(Math.cos(a), 0, Math.sin(a));
        set.add({
          pos: v(normal.x * radius, lerp(0.02, -0.17, t), normal.z * radius),
          dir: v(normal.x * 0.16, -1, normal.z * 0.16),
          normal, width: 0.052, length: 0.1, flex: 0.1,
          ...look.body(0.3, -0.6, Math.random()),
        });
      }
    }
    hip.add(set.build(this.feathers, 4, this.look.blade));
    const tarsus = [paint(limb([0, 0.03, 0], [0, -0.16, 0], 0.021, 0.016), look.leg, skin)];
    if (look.ornament) tarsus.push(...look.ornament("ankle"));
    knee.add(this.mesh(tarsus));

    const toes = [paint(ball(0, 0, 0, 0.024, 0.018, 0.026), look.leg, skin)];
    for (const [angle, length] of [[-32, 0.095], [0, 0.11], [32, 0.095], [180, 0.065]]) {
      const x = Math.sin(angle * RAD);
      const z = Math.cos(angle * RAD);
      const p = (d, y) => [x * d, y, z * d];
      toes.push(
        paint(limb(p(0, 0), p(length * 0.55, 0.012), 0.0165, 0.0145, 8), look.leg, skin),
        paint(ball(...p(length * 0.55, 0.012), 0.0155), look.leg, skin),
        paint(limb(p(length * 0.55, 0.012), p(length, -0.016), 0.0145, 0.0115, 8), look.leg, skin),
        paint(limb(p(length * 0.96, -0.013), p(length * 1.2, -0.034), 0.0105, 0.006, 8), look.claw, { gloss: 1 }),
        paint(limb(p(length * 1.2, -0.034), p(length * 1.28, -0.066), 0.006, 0.0008, 8), look.claw, { gloss: 1 }),
      );
    }
    foot.add(this.mesh(toes));
  }

  /** A handful of this bird's own flight feathers, for the wake to throw about. */
  shed(count) {
    const set = new FeatherSet();
    for (let i = 0; i < count; i++)
      set.add({ pos: v(0, 0, 0), dir: v(0, 1, 0), normal: v(0, 0, 1), width: 0.1, length: 0.3, flex: 0.6, ...this.look.wing(["flight", "greater", "median", "lesser"][i % 4], Math.random(), 1, Math.random()) });
    return set.build(this.feathers, 6, this.look.blade);
  }

  /** Wing beat that fires on clicks, landings and design changes. */
  flap(strength = 1) {
    this.impulse = Math.min(1.6, this.impulse + strength);
  }

  apply() {
    const p = this.pose;
    const beat = Math.min(1.25, p.beat + this.impulse * 0.75);
    const swing = Math.sin(this.phase);
    const lag = Math.sin(this.phase - 0.75);
    const tipLag = Math.sin(this.phase - 1.45);
    this.body.position.y = p.lift - swing * p.bob;
    this.body.rotation.x = p.pitch * RAD;
    this.neck.rotation.set(p.neck * RAD - this.gaze.y * 0.2, this.gaze.x * 0.3, 0);
    this.head.rotation.set(
      p.head * RAD - this.gaze.y * 0.3, this.gaze.x * 0.55, -this.gaze.x * 0.12,
    );
    this.tail.rotation.x = (p.tail + lag * 4 * beat) * RAD;
    this.tail.scale.x = p.fan;
    for (const { shoulder, elbow, wrist, side } of this.wings) {
      shoulder.rotation.set(
        lag * 0.1 * beat,
        side * (p.sweep + swing * 4 * beat) * RAD,
        side * (p.raise + swing * 34 * beat) * RAD,
      );
      elbow.rotation.set(
        0, (p.elbowSweep - lag * 6 * beat) * RAD, (p.elbowRaise + lag * 20 * beat) * RAD,
      );
      wrist.rotation.set(
        0, (p.wristSweep + lag * 10 * beat) * RAD, (p.wristRaise + tipLag * 24 * beat) * RAD,
      );
    }
    for (const { hip, knee, foot } of this.legs) {
      hip.rotation.x = p.hip * RAD;
      knee.rotation.x = p.knee * RAD;
      foot.rotation.x = p.foot * RAD;
    }
    if (this.halo) {
      // The aureole belongs to the resting deity; it folds away in flight.
      this.halo.scale.setScalar(Math.max(0.001, THREE.MathUtils.smoothstep(-p.pitch, 42, 56)));
      this.halo.rotation.z = this.time * 0.12;
    }
    this.uniforms.uBend.value = -Math.cos(this.phase - 0.9) * 0.16 * beat + 0.05;
  }

  update(delta, gaze) {
    this.time += delta;
    this.phase += delta * (this.pose.rate + this.impulse * 5);
    this.impulse *= Math.exp(-delta * 1.9);
    const ease = 1 - Math.exp(-delta * 4);
    this.gaze.x += ((gaze?.x ?? 0) - this.gaze.x) * ease;
    this.gaze.y += ((gaze?.y ?? 0) - this.gaze.y) * ease;
    this.uniforms.uTime.value = this.time;
    this.apply();
  }

  /** Blend joints toward a named pose. Call every frame. */
  blend(name, amount) {
    const target = POSES[name];
    for (const key in target) this.pose[key] += (target[key] - this.pose[key]) * amount;
  }

  dispose() {
    this.group.traverse((object) => {
      object.geometry?.dispose();
      object.dispose?.();
    });
    this.feathers.dispose();
    this.solid.dispose();
    this.plumeMaterial?.dispose();
  }
}

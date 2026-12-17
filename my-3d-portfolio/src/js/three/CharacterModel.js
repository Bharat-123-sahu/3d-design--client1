import * as THREE from "three";
import { characterConfig } from "../data/experienceConfig.js";
import { builders } from "./toys/characters.js";
import { Parts } from "./toys/parts.js";
import { createToyMaterial } from "./toys/toyMaterial.js";

// Joint positions, with the joint each one hangs from.
const JOINTS = {
  body: [null, [0, 0, 0]],
  head: ["body", [0, 1.03, 0.02]],
  eyeL: ["head", [0, 0, 0]],
  eyeR: ["head", [0, 0, 0]],
  armL: ["body", [-0.235, 0.74, 0]],
  armR: ["body", [0.235, 0.74, 0]],
  legL: ["body", [-0.125, 0.34, 0]],
  legR: ["body", [0.125, 0.34, 0]],
  tail: ["body", [0, 0, 0]],
};

/**
 * The guide: one articulated skeleton that can wear any character from
 * ./toys/characters.js. Shared by the world and companion cameras.
 */
export class CharacterModel {
  constructor(id = "bolt") {
    this.root = new THREE.Group();
    this.root.name = "GuideCharacter";
    this.root.userData.isCharacter = true;
    this.parts = {};
    this.time = 0;
    this.state = "idle";
    this.restState = "idle";
    this.reactionUntil = 0;
    this.gaitPhase = 0;
    this.locomotionSpeed = 0;
    this.runBlend = 0;
    this.material = createToyMaterial();
    for (const [name, [parent, position]] of Object.entries(JOINTS)) {
      const joint = (this.parts[name] = new THREE.Group());
      joint.position.set(...position);
      (parent ? this.parts[parent] : this.root).add(joint);
    }
    this.shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.34, 32),
      new THREE.MeshBasicMaterial({ color: "#05050c", transparent: true, opacity: 0.28, depthWrite: false }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.004;
    this.shadow.scale.y = 0.72;
    this.root.add(this.shadow);
    this.setCharacter(id);
  }

  /** Change who the guide is without touching where it stands or what it does. */
  setCharacter(id) {
    const build = builders[id];
    if (!build || id === this.id) return;
    this.id = id;
    for (const mesh of this.meshes ?? []) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
    const parts = Object.fromEntries(Object.keys(JOINTS).map((name) => [name, new Parts()]));
    const { eyeL, eyeR } = build(parts);
    this.parts.eyeL.position.set(...eyeL);
    this.parts.eyeR.position.set(...eyeR);
    this.meshes = [];
    for (const [name, part] of Object.entries(parts)) {
      if (!part.list.length) continue;
      const mesh = part.build(this.material);
      this.parts[name].add(mesh);
      this.meshes.push(mesh);
    }
    const visible = this.root.layers.isEnabled(0);
    this.root.traverse((object) => {
      object.layers.enable(1);
      if (!visible) object.layers.disable(0);
    });
  }

  setPresentationOpacity(opacity) {
    this.material.uniforms.uOpacity.value = opacity;
    this.shadow.material.opacity = 0.28 * opacity;
  }

  setState(state) {
    this.state = this.restState = state;
    this.reactionUntil = 0;
    if (!["walk", "run", "transition"].includes(state))
      this.locomotionSpeed = 0;
  }
  setLocomotion(speed, allowRun) {
    const state =
      allowRun && speed > characterConfig.travel.runThreshold ? "run" : "walk";
    if (this.state !== state) this.setState(state);
    this.locomotionSpeed = speed;
  }
  react(state) {
    this.state = state;
    this.reactionUntil = this.time + 2.5;
  }

  update(delta, reduced = false) {
    this.time += delta;
    if (this.reactionUntil && this.time > this.reactionUntil) {
      this.reactionUntil = 0;
      this.state = this.restState;
    }
    const t = reduced ? 0 : this.time;
    const p = this.parts;
    const walking =
      this.state === "walk" ||
      this.state === "run" ||
      this.state === "transition";
    this.runBlend = THREE.MathUtils.damp(
      this.runBlend,
      this.state === "run" ? 1 : 0,
      7,
      delta,
    );
    const speed = this.locomotionSpeed;
    if (walking && !reduced)
      this.gaitPhase += delta * Math.min(18, (speed * 4.6) / this.root.scale.x);
    const stride =
      walking && !reduced
        ? Math.sin(this.gaitPhase) *
          (0.36 + this.runBlend * 0.12) *
          Math.min(1, speed / 0.65)
        : 0;
    const sitting = this.restState === "sit";
    const wave = this.state === "wave";
    const celebrate = this.state === "celebrate";
    const thinking = ["thinking", "curious", "inspect"].includes(this.state);
    const point = ["point", "interact"].includes(this.state);
    // Lift the pelvis by the rotated foot's actual extent so neither foot
    // penetrates the floor as the stride blends in and out.
    const footBottom =
      0.34 -
      0.277 * Math.cos(stride) -
      0.065 * Math.abs(Math.sin(stride)) -
      Math.hypot(0.06 * Math.cos(stride), 0.16 * Math.sin(stride));
    const blend = 1 - Math.exp(-characterConfig.poseBlend * delta);
    const approach = (object, key, target) =>
      (object[key] = THREE.MathUtils.lerp(object[key], target, blend));
    approach(p.legL.rotation, "x", sitting ? -Math.PI / 2 : stride);
    approach(p.legR.rotation, "x", sitting ? -Math.PI / 2 : -stride);
    approach(p.armL.rotation, "x", -stride * 0.7);
    approach(
      p.armR.rotation,
      "x",
      point ? -1.3 : thinking ? -0.85 : stride * 0.7,
    );
    approach(p.armL.rotation, "z", celebrate ? -2.2 : sitting ? -0.83 : 0.12);
    approach(
      p.armR.rotation,
      "z",
      wave
        ? 2.3 + Math.sin(t * 10) * 0.25
        : celebrate
          ? 2.2
          : thinking
            ? 0.7
            : -0.12,
    );
    approach(
      p.body.position,
      "y",
      sitting
        ? characterConfig.studio.seatHeight / this.root.scale.x - 0.25
        : walking
          ? Math.max(0, -footBottom) + Math.abs(stride) * 0.02
          : celebrate
            ? Math.abs(Math.sin(t * 6)) * 0.09
            : 0,
    );
    if (!sitting) {
      const clearance = [p.legL.rotation.x, p.legR.rotation.x].map(
        (angle) =>
          -(
            0.34 -
            0.277 * Math.cos(angle) -
            0.065 * Math.abs(Math.sin(angle)) -
            Math.hypot(0.06 * Math.cos(angle), 0.16 * Math.sin(angle))
          ),
      );
      p.body.position.y = Math.max(p.body.position.y, ...clearance);
    }
    approach(
      p.head.rotation,
      "y",
      this.state === "look"
        ? Math.sin(t * 0.8) * 0.35
        : this.state === "turn"
          ? 0.35
          : 0,
    );
    approach(p.head.rotation, "z", thinking ? -0.16 : wave ? 0.09 : 0);
    approach(p.head.rotation, "x", thinking ? 0.1 : 0);
    p.body.scale.y = 1 + (walking || reduced ? 0 : Math.sin(t * 2) * 0.006);
    const blink = !reduced && t % 4.6 > 4.45 ? 0.12 : 1;
    p.eyeL.scale.y = p.eyeR.scale.y = blink;
    p.tail.rotation.y = reduced ? 0 : Math.sin(t * 1.9) * 0.08;
  }

  dispose() {
    this.root.traverse((object) => object.geometry?.dispose());
    this.material.dispose();
    this.shadow.material.dispose();
    this.root.removeFromParent();
  }
}

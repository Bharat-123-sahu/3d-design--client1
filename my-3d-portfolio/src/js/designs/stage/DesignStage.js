import * as THREE from "three";
import gsap from "gsap";
import { Backdrop } from "./backdrops.js";
import { Motes } from "./Motes.js";
import { Wake } from "./Wake.js";
import { soundFX } from "../../effects/SoundFX.js";

const damp = (rate, delta) => 1 - Math.exp(-rate * delta);
const display = (hex) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
const BLOCKED =
  'a,button,input,textarea,select,label,nav,.character-nav,.jelly-controls,[role="dialog"],.work-card,.gallery-card,.service-row,.work-cinematic,.stack-carousel,.gallery-track-wrap';

/**
 * Everything a design adds to the shared WebGL scene: an environment, particles
 * and (for the bird designs) a creature that perches on the sticker orb in the
 * hero, takes off when the visitor scrolls, and lands again at the closing CTA.
 * Follow a link and it carries you there: see takeOff().
 */
export class DesignStage {
  constructor(three, spec) {
    this.three = three;
    this.spec = spec;
    this.backdrop = new Backdrop(spec.backdrop);
    this.motes = spec.motes ? new Motes(spec.motes) : null;
    this.bird = spec.createBird?.({ detail: three.profile.lowPower ? 0.7 : 1 }) ?? null;
    this.root = new THREE.Group();
    this.root.visible = false;
    this.root.add(this.backdrop.mesh);
    if (this.motes) this.root.add(this.motes.mesh);
    this.turn = new THREE.Group();
    if (this.bird) {
      this.turn.add(this.bird.group);
      this.root.add(this.turn);
      this.wake = new Wake(this.bird, display(spec.motes?.color ?? "#ffffff"), spec.motes?.additive !== false);
      this.root.add(this.wake.group);
    }
    // Designs without a bird dress the sticker orb itself.
    this.prop = spec.createProp?.(three.profile.lowPower ? 0.6 : 1) ?? null;
    this.propReveal = { value: 1 };
    if (this.prop) this.root.add(this.prop.group);
    three.scene.add(this.root);

    this.state = { x: 0.4, y: 0.2, scale: 0.3, dim: 1, perch: 0, calm: 0, yaw: 0, roll: 0, distance: 4 };
    this.spin = 0;
    this.spinVelocity = 0;
    this.scrollY = 0;
    this.anchor = new THREE.Vector3();
    this.free = new THREE.Vector3();
    this.up = new THREE.Vector3();
    this.projected = new THREE.Vector3();
    this.lookAway = new THREE.Quaternion();
    this.euler = new THREE.Euler(0, 0, 0, "YXZ");
    this.point = new THREE.Vector3();
    this.aim = new THREE.Vector3();
    this.enabled = false;
    this.setTheme(three.theme, false);
  }

  get bloom() {
    return this.spec.bloom ?? 0;
  }

  /** Compile every program up front so the reveal never waits on the driver. */
  async prepare() {
    const { renderer, scene, camera, postProcessing } = this.three;
    const visible = this.root.visible;
    const target = renderer.getRenderTarget();
    this.root.visible = true;
    renderer.setRenderTarget(postProcessing.composer.renderTarget1);
    const compiled = renderer.compileAsync(this.root, camera, scene);
    renderer.setRenderTarget(target);
    this.root.visible = visible;
    await Promise.race([compiled, new Promise((resolve) => setTimeout(resolve, 2500))]);
  }

  enable() {
    if (this.enabled) return;
    this.enabled = true;
    this.root.visible = true;
    this.events = new AbortController();
    const options = { signal: this.events.signal, passive: true };
    if (this.bird) {
      document.addEventListener("pointerdown", (event) => this.grab(event), options);
      document.addEventListener("pointermove", (event) => this.drag(event), options);
      for (const name of ["pointerup", "pointercancel"])
        document.addEventListener(name, () => this.release(), options);
    }
  }

  disable() {
    this.enabled = false;
    this.land();
    this.root.visible = false;
    this.events?.abort();
    this.release();
  }

  /** Feathers gather into the bird, which announces itself with a wing beat. */
  enter() {
    if (this.prop && !this.three.reduceMotion) {
      gsap.killTweensOf(this.propReveal);
      gsap.fromTo(this.propReveal, { value: 0.55 }, { value: 1, duration: 1.5, ease: "elastic.out(1, 0.55)" });
    }
    if (!this.bird) return;
    const reveal = this.bird.uniforms.uReveal;
    gsap.killTweensOf(reveal);
    if (this.three.reduceMotion) {
      reveal.value = 1;
      return;
    }
    this.spin = -1.1;
    this.spinVelocity = 0;
    this.bird.flap(1.4);
    gsap.fromTo(reveal, { value: 0 }, { value: 1, duration: 1.3, ease: "power2.out" });
  }

  setTheme(theme, animate = true) {
    const light = theme === "light";
    const duration = animate ? 0.8 : 0;
    gsap.to(this.backdrop.uniforms.uTone, { value: light ? 1 : 0, duration, ease: "power2.inOut" });
    const { fade, motes } = this.spec;
    if (this.bird) this.bird.uniforms.uFade.value.copy(display(light ? fade[1] : fade[0]));
    if (this.motes && motes.light) {
      this.motes.uniforms.uColorA.value.copy(display(light ? motes.light : motes.color));
      this.motes.uniforms.uColorB.value.copy(display(light ? motes.light : (motes.colorB ?? motes.color)));
      // Additive light cannot show on a pale page.
      this.motes.material.blending =
        light || motes.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending;
    }
  }

  /**
   * Leap off the perch, sweep past the link that was clicked and out of the top
   * of the page. `away` settles when the page may start to fade, `gone` when the
   * bird has left; the router waits for both.
   */
  takeOff(from) {
    if (!this.enabled || !this.bird || this.flight || this.state.hold > 0 || this.three.reduceMotion) return null;
    const rect = this.three.container.getBoundingClientRect();
    const tx = from ? THREE.MathUtils.clamp(((from.x - rect.left) / rect.width) * 2 - 1, -0.85, 0.85) : 0;
    const ty = from ? THREE.MathUtils.clamp(1 - ((from.y - rect.top) / rect.height) * 2, -0.75, 0.62) : 0.5;
    const { camera } = this.three;
    const start = this.turn.position.clone().project(camera);
    const x = THREE.MathUtils.clamp(start.x, -1.3, 1.3);
    const y = THREE.MathUtils.clamp(start.y, -1.2, 1.2);
    const across = tx >= x ? 1 : -1;
    const near = this.state.scale;
    const flight = {
      time: 0,
      crouch: this.state.perch > 0.5 ? 0.2 : 0,
      // x, y in screen halves; the third value is size, which stands in for depth.
      // The origin is at the feet, so aim low for the body to cross the link.
      path: new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(x, y, near),
          new THREE.Vector3(x - across * 0.1, y + 0.2, near * 1.08),
          new THREE.Vector3(tx, ty - near * 0.5, near * 0.8),
          new THREE.Vector3(tx + across * 0.42, 1.4, near * 0.26),
        ],
        false,
        "centripetal",
      ),
      across,
    };
    const signal = (key) => new Promise((resolve) => (flight[key] = resolve));
    const away = signal("leave");
    const gone = signal("finish");
    this.flight = flight;
    this.held = null;
    // Frames stop in a hidden tab; never hold the visitor's page hostage to them.
    flight.guard = setTimeout(() => this.land(), 2200);
    soundFX.wingBeat();
    return { away, gone };
  }

  land() {
    const { flight } = this;
    if (!flight) return;
    clearTimeout(flight.guard);
    this.flight = null;
    flight.leave();
    flight.finish();
    // Come back in over the far shoulder, small, then settle on the new page.
    Object.assign(this.state, { climb: 0, x: -flight.across * 1.5, y: 0.95, scale: this.state.scale * 0.35, perch: 0, hold: 0.5, yaw: 0, roll: 0 });
    this.spin = this.spinVelocity = 0;
  }

  /** One frame of the flight path. Returns false when there is none. */
  fly(delta, halfWidth, halfHeight, distance) {
    const { flight, bird, state: s, wake } = this;
    const { camera } = this.three;
    if (!flight) return false;
    flight.time += delta;
    const t = flight.time - flight.crouch;
    if (t < 0) {
      bird.blend("coil", damp(16, delta));
    } else {
      if (!flight.launched) {
        flight.launched = true;
        bird.flap(1.2);
        wake.burst(this.turn.position, s.scale * halfHeight);
      }
      if (t > 0.16) flight.leave();
      const k = Math.min(1, t / 0.94);
      const eased = k * k * (1.9 - 0.9 * k);
      const at = flight.path.getPoint(eased, this.point);
      const aim = flight.path.getTangent(Math.min(1, eased + 0.02), this.aim);
      const heading = Math.atan2(aim.x * halfWidth, aim.z * halfHeight * 2.2);
      const climb = Math.atan2(aim.y * halfHeight, Math.hypot(aim.x * halfWidth, aim.z * halfHeight * 2.2));
      const current = s.yaw + this.spin;
      const turn = Math.atan2(Math.sin(heading - current), Math.cos(heading - current));
      const grip = damp(9, delta);
      this.spin = 0;
      s.yaw = current + turn * grip;
      s.roll += (THREE.MathUtils.clamp(-turn * 1.1, -1, 1) - s.roll) * damp(7, delta);
      s.climb = (s.climb ?? 0) + (-climb * 0.75 - (s.climb ?? 0)) * grip;
      s.scale = at.z;
      s.dim *= Math.exp(-delta * 8);
      camera.updateMatrixWorld();
      this.turn.position.set(at.x * halfWidth, at.y * halfHeight, -distance).applyMatrix4(camera.matrixWorld);
      this.turn.scale.setScalar(Math.max(0.0001, at.z * halfHeight));
      this.euler.set(s.climb, s.yaw, s.roll);
      this.turn.quaternion.copy(camera.quaternion).multiply(this.lookAway.setFromEuler(this.euler));
      bird.blend("surge", damp(10, delta));
      bird.uniforms.uFadeAmount.value = s.dim;
      if (k > 0.82) flight.finish(); // The next page may open under its tail.
      if (k >= 1) {
        this.land();
      }
    }
    bird.update(delta, null);
    this.turn.updateMatrixWorld(true);
    wake.update(delta, camera, t > 0.05 ? 0.85 : 0, s.scale * halfHeight);
    return true;
  }

  grab(event) {
    if (event.button !== 0 || !event.isPrimary || event.target.closest?.(BLOCKED)) return;
    if (this.state.perch < 0.5 || document.documentElement.dataset.appState !== "content") return;
    const rect = this.three.container.getBoundingClientRect();
    const x = rect.left + ((this.screen.x + 1) * rect.width) / 2;
    const y = rect.top + ((1 - this.screen.y) * rect.height) / 2;
    if (Math.hypot(event.clientX - x, event.clientY - y) > rect.height * 0.42) return;
    this.held = { x: event.clientX, id: event.pointerId, time: performance.now() };
    document.documentElement.classList.add("is-turning-bird");
  }

  drag(event) {
    if (!this.held || event.pointerId !== this.held.id) return;
    const now = performance.now();
    const dx = (event.clientX - this.held.x) * 0.0095;
    this.spin += dx;
    this.spinVelocity = dx / Math.max(0.008, (now - this.held.time) / 1000);
    this.held.x = event.clientX;
    this.held.time = now;
  }

  release() {
    if (!this.held) return;
    this.held = null;
    this.spinVelocity = THREE.MathUtils.clamp(this.spinVelocity, -9, 9);
    document.documentElement.classList.remove("is-turning-bird");
  }

  update(delta, elapsed, interaction) {
    if (!this.enabled) return;
    const { camera, profile, liquidBlob: blob, reduceMotion } = this.three;
    const app = document.documentElement.dataset.appState;
    const reading = app === "content";
    const orb = reading && blob.group.visible && blob.reveal.value > 0.02;
    const focus = reading ? (orb ? blob.focus : 1) : 0;
    const mobile = profile.width <= 700;
    const s = this.state;

    const uniforms = this.backdrop.uniforms;
    s.calm += ((reading ? focus : app === "intro" ? 0.35 : 0.55) - s.calm) * damp(4, delta);
    uniforms.uCalm.value = s.calm;
    uniforms.uTime.value = elapsed;
    uniforms.uAspect.value = camera.aspect;
    uniforms.uPointer.value.set(interaction.x, interaction.y);
    if (this.motes) {
      this.motes.uniforms.uTime.value = elapsed;
      this.motes.uniforms.uAspect.value = camera.aspect;
      this.motes.uniforms.uSize.value = (this.spec.motes.size ?? 1) * profile.dpr;
      this.motes.uniforms.uOpacity.value = 1 - s.calm * 0.65;
    }

    if (!this.bird) {
      const rest = orb ? blob.layout : { x: 0, y: 0 };
      uniforms.uHalo.value.set(rest.x, rest.y);
      if (this.prop) this.dressOrb(delta, elapsed, interaction, orb && focus < 0.4 ? 1 : 0);
      return;
    }

    // Short phones leave less room between the navbar and the copy.
    const squeeze = mobile ? 1 - THREE.MathUtils.clamp((800 - profile.height) / 160, 0, 1) * 0.3 : 1;
    const layout = { bird: this.spec.layout[mobile ? "mobile" : "desktop"].bird * squeeze };
    // In the world it soars behind the signposts; on a page it comes forward.
    if (!this.flight) s.distance += ((app === "intro" || reading ? 4 : 11) - s.distance) * (reduceMotion ? 1 : damp(3.2, delta));
    const { distance } = s;
    const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * distance;
    const halfWidth = halfHeight * camera.aspect;

    if (this.fly(delta, halfWidth, halfHeight, distance)) return;

    // Where the bird would fly if it were not sitting on the orb.
    const scrollY = window.scrollY;
    const travelled = scrollY - this.scrollY;
    this.scrollY = scrollY;
    let target;
    if (app === "intro") target = { x: 0, y: -0.86, scale: layout.bird * 1.45, dim: 0.5 };
    else if (!reading) {
      const t = reduceMotion ? 0 : elapsed * 0.35;
      target = { x: Math.cos(t) * 0.7, y: 0.6 + Math.sin(t * 2) * 0.04, scale: layout.bird * 0.28, dim: 0.1 };
    } else {
      const path = reduceMotion ? 0 : scrollY / (profile.height * 1.35);
      target = {
        x: Math.cos(path * Math.PI) * (mobile ? 0.5 : 0.74), y: 0.16 + Math.sin(path * 2.3) * 0.2,
        scale: layout.bird * (mobile ? 0.5 : 0.62), dim: mobile ? 0.74 : 0.5,
      };
    }
    // The tree on the Work page: hop between branches with the story.
    const branch = reading && !reduceMotion ? this.branch(mobile) : null;
    if (branch) target = { ...target, ...branch, dim: 0 };
    const perching = orb && !branch ? 1 - THREE.MathUtils.smoothstep(focus, 0.25, 0.8) : 0;
    const ease = reduceMotion ? 1 : damp(branch ? 9 : 3.2, delta);
    s.hold = Math.max(0, (s.hold ?? 0) - delta);
    s.perch += ((s.hold ? 0 : perching) - s.perch) * (reduceMotion ? 1 : damp(4.5, delta));
    const before = s.x;
    const beforeY = s.y;
    s.x += (target.x - s.x) * ease;
    s.y += (target.y - s.y) * ease;
    s.scale += (THREE.MathUtils.lerp(target.scale, layout.bird, s.perch) - s.scale) * ease;
    s.dim += (target.dim * (1 - s.perch) - s.dim) * ease;
    const heading = delta > 0 ? THREE.MathUtils.clamp((s.x - before) / delta, -1.2, 1.2) * (1 - s.perch) : 0;
    s.yaw += (heading * 0.75 - s.yaw) * ease;
    s.roll += (-heading * 0.32 - s.roll) * ease;

    camera.updateMatrixWorld();
    this.free.set(s.x * halfWidth, s.y * halfHeight, -distance).applyMatrix4(camera.matrixWorld);
    this.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    this.anchor
      .copy(blob.group.position)
      .addScaledVector(this.up, blob.group.scale.y * (this.spec.footing ?? 0.965));
    this.turn.position.lerpVectors(this.free, this.anchor, orb || s.perch > 0.02 ? s.perch : 0);
    this.turn.scale.setScalar(Math.max(0.0001, s.scale * halfHeight));

    // Drag to turn, coast, then settle back to the composed angle.
    if (!this.held) {
      this.spin += this.spinVelocity * delta;
      this.spinVelocity *= Math.exp(-delta * 2.2);
      if (Math.abs(this.spinVelocity) < 0.35) {
        const home = Math.round(this.spin / (Math.PI * 2)) * Math.PI * 2;
        this.spin += (home - this.spin) * (reduceMotion ? 1 : damp(1.5, delta));
      }
    }
    const pose = this.spec.angle ?? [0, 0, 0];
    const sway = reduceMotion ? 0 : Math.sin(elapsed * 0.45) * 0.07;
    this.euler.set(
      pose[0] * s.perch - interaction.y * 0.05,
      (pose[1] + sway) * s.perch + this.spin + s.yaw + interaction.x * 0.12,
      pose[2] * s.perch + s.roll,
    );
    this.turn.quaternion.copy(camera.quaternion).multiply(this.lookAway.setFromEuler(this.euler));

    // Wing beats: scrolling, orb hits and landings all add energy.
    if (!reduceMotion) {
      if (Math.abs(travelled) > 6 && s.perch < 0.6) this.bird.flap(Math.min(0.16, Math.abs(travelled) * 0.0016));
      if (orb && Math.abs(blob.velocity) > 1.3 && elapsed - (this.lastHit ?? -9) > 0.7) {
        this.lastHit = elapsed;
        this.bird.flap(0.9);
      }
    }
    const speed = Math.hypot((s.x - before) / Math.max(delta, 0.001), (s.y - beforeY) / Math.max(delta, 0.001));
    const flying = branch ? (speed > 0.16 ? "surge" : "perch") : speed > 0.75 ? "surge" : reading || app === "intro" ? "glide" : "fly";
    const rest = this.spec.pose;
    this.bird.blend(s.perch > 0.45 || app === "intro" ? rest : flying, reduceMotion ? 1 : damp(3, delta));
    this.bird.uniforms.uFadeAmount.value = s.dim;
    this.bird.update(reduceMotion ? 0 : delta, this.held ? null : interaction);

    this.turn.updateMatrixWorld(true);
    this.wake.update(delta, camera, s.perch > 0.5 || !reading ? 0 : Math.min(0.6, speed * 0.5), s.scale * halfHeight);

    this.projected.copy(this.turn.position).addScaledVector(this.up, s.scale * halfHeight * 0.55).project(camera);
    uniforms.uHalo.value.set(this.projected.x, this.projected.y);
  }

  /** Keep the prop wrapped round the orb; it bows out as the reading begins. */
  dressOrb(delta, elapsed, interaction, shown) {
    const { prop, three } = this;
    const { camera, liquidBlob: blob, reduceMotion } = three;
    const { group } = prop;
    // Comes and goes by the clock, so it never lingers half faded behind words.
    this.worn = (this.worn ?? 0) + (shown - (this.worn ?? 0)) * (reduceMotion ? 1 : damp(6, delta));
    shown = this.worn * Math.min(1, blob.reveal.value);
    group.visible = shown > 0.01;
    const scrolled = Math.abs(window.scrollY - this.scrollY);
    this.scrollY = window.scrollY;
    if (!group.visible) return;
    const kick = Math.min(2, scrolled * 0.02 + Math.abs(blob.velocity) * 0.35);
    this.kick = (this.kick ?? 0) + (kick - (this.kick ?? 0)) * damp(kick > (this.kick ?? 0) ? 14 : 2.6, delta);
    const [x, y, z] = prop.angle;
    this.euler.set(x - interaction.y * 0.06, y + interaction.x * 0.16, z);
    group.quaternion.copy(camera.quaternion).multiply(this.lookAway.setFromEuler(this.euler));
    group.position.copy(blob.group.position);
    // Follow the orb's size but not its wobble.
    group.scale.setScalar(Math.max(0.0001, Math.cbrt(Math.abs(blob.group.scale.x * blob.group.scale.y * blob.group.scale.z)) * this.propReveal.value));
    prop.fade(shown);
    prop.update(reduceMotion ? 0 : delta, reduceMotion ? 0 : elapsed, reduceMotion ? 0 : this.kick);
  }

  /** Screen position of the story's bird, while its section is pinned. */
  branch(mobile) {
    const now = performance.now();
    if (now - (this.perchesAt ?? 0) > 600) {
      this.perchesAt = now;
      this.perches = document.querySelector(".work-cinema--bird.is-cinematic .story-bird") ?? false;
    }
    if (!this.perches || !this.perches.isConnected) return null;
    const box = this.perches.getBoundingClientRect();
    const { width, height } = this.three.profile;
    const stage = this.perches.parentElement.getBoundingClientRect();
    if (stage.top > height * 0.55 || stage.bottom < height * 0.45) return null;
    return {
      x: ((box.left + box.width / 2) / width) * 2 - 1,
      y: 1 - ((box.top + box.height) / height) * 2,
      scale: mobile ? 0.12 : 0.2,
    };
  }

  get screen() {
    return this.backdrop.uniforms.uHalo.value;
  }

  dispose() {
    this.disable();
    this.three.scene.remove(this.root);
    this.backdrop.dispose();
    this.motes?.dispose();
    this.wake?.dispose();
    this.bird?.dispose();
    this.prop?.dispose();
  }
}

import * as THREE from "three";
import gsap from "gsap";
import vertexShader from "../shaders/liquid/jellyVertex.glsl";
import fragmentShader from "../shaders/liquid/jellyFragment.glsl";
import { stickerLibrary } from "../data/stickerData.js";
import { SurfaceStickers } from "./SurfaceStickers.js";
import { StickerField } from "./StickerField.js";
import { ClickStarBurst } from "./ClickStarBurst.js";
import { soundFX } from "./SoundFX.js";

/** Persistent gel sphere; the CPU surface and shared GPU displacement agree. */
export class LiquidBlob {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);
    this.geometry = new THREE.SphereGeometry(1, 80, 56);
    this.rest = this.geometry.attributes.position.array.slice();
    this.geometry.setAttribute(
      "aRest",
      new THREE.BufferAttribute(this.rest, 3),
    );
    this.impactNormal = new THREE.Vector3(0, 0, 1);
    this.uniforms = {
      uColorA: { value: new THREE.Color() },
      uColorB: { value: new THREE.Color() },
      uGlow: { value: new THREE.Color() },
      uBase: { value: new THREE.Color("#050612") },
      uTime: { value: 0 },
      uSpring: { value: 0 },
      uReduced: { value: 0 },
      uImpact: { value: this.impactNormal },
      uLight: { value: 1 },
      uFocus: { value: 0 },
    };
    this.mesh = new THREE.Mesh(
      this.geometry,
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: this.uniforms,
      }),
    );
    // The shader displaces the sphere itself; CPU vertices only serve picking.
    this.mesh.frustumCulled = false;
    this.designLayout = null;
    this.group.add(this.mesh);
    this.surfaceStickers = new SurfaceStickers(this.mesh, this.uniforms);
    this.stickerField = new StickerField(this);
    this.clickStarBurst = new ClickStarBurst(this.scene);
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.scratch = new THREE.Vector3();
    this.stickers = [];
    this.hasStage = true;
    this.scroll = this.focus = this.spring = this.velocity = this.time = 0;
    this.punchScale = new THREE.Vector3(1, 1, 1);
    this.punchTimeline = null;
    this.reveal = { value: 0 };
    this.layout = { x: 0, y: 0, z: 4, scale: 0.7 };
    this.hovered = false;
    this.hoverZoom = 0;
    this.ctaReveal = 0;
    this.ctaBlur = 0;
    this.burst = { scale: 1 };
    this.bursting = false;
    this.burstCount = 0;
  }

  get interactive() {
    const isFocused = this.focus < 0.38 || this.ctaReveal > 0.5;
    return isFocused && !this.bursting && this.group.visible && this.reveal.value > 0.6;
  }

  configure(config, id) {
    this.destination = id;
    this.config = config;
    this.scroll = 0;
    this.ctaReveal = 0;
    this.ctaBlur = 0;
    this.hovered = false;
    this.focus = this.hasStage && (id === "home" || id === "contact") ? 0 : 1;
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!this.configured) this.mesh.rotation.set(...config.rotation);
    this.configured = true;
    this.recolor();
    gsap.to(this.uniforms.uLight, {
      value: config.environmentIntensity,
      duration: 0.8,
      overwrite: true,
    });
    this.group.visible = true;
    gsap.to(this.reveal, {
      value: 1,
      duration: this.reduced ? 0 : 0.8,
      ease: "power3.out",
      overwrite: true,
    });
  }

  /** Ease to the current palette without disturbing scroll, stickers or motion. */
  recolor() {
    const { config } = this;
    if (!config) return;
    for (const [key, color] of Object.entries({
      uColorA: config.colorA,
      uColorB: config.colorB,
      uGlow: config.glow,
      uBase: config.base,
    })) {
      const target = new THREE.Color(color);
      gsap.to(this.uniforms[key].value, {
        r: target.r,
        g: target.g,
        b: target.b,
        duration: this.reduced ? 0 : 0.9,
        overwrite: true,
      });
    }
  }

  /** Bring the CPU copy up to date with the shader, just before a ray test. */
  syncSurface() {
    const position = this.geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
      this.deform(
        this.rest[i * 3],
        this.rest[i * 3 + 1],
        this.rest[i * 3 + 2],
        this.scratch,
      );
      position.setXYZ(i, this.scratch.x, this.scratch.y, this.scratch.z);
    }
    this.geometry.computeBoundingSphere();
  }

  hide(immediate = false) {
    this.hovered = false;
    this.stickerField.hide();
    this.preview(null);
    gsap.to(this.reveal, {
      value: 0,
      duration: immediate || this.reduced ? 0 : 0.45,
      overwrite: true,
      onComplete: () => {
        this.group.visible = false;
      },
    });
  }

  // The same expression lives in jellySurface.glsl. Never changes topology.
  deform(x, y, z, target, offset = 0) {
    const dot =
      x * this.impactNormal.x +
      y * this.impactNormal.y +
      z * this.impactNormal.z;
    const dp = Math.max(-1, Math.min(1, dot));
    const dent = this.spring * (0.52 - Math.pow(Math.max(0, dp), 2.8) * 1.25);
    const dist = Math.acos(dp);
    const ripple = this.reduced
      ? 0
      : Math.sin(dist * 6.5 - this.time * 15.0) *
        Math.exp(-dist * 1.6) *
        this.spring *
        0.16;
    const breath = this.reduced
      ? 0
      : (Math.sin(x * 3.5 + y * 2.5 + this.time * 2.4) * 0.014 +
         Math.cos(y * 3.0 + z * 2.8 + this.time * 1.8) * 0.011) *
        (1.0 + (this.focus || 0) * 0.35);
    const radius = 1 + dent + ripple + breath + offset;
    return target.set(
      x * radius * (1 + this.spring * 0.45),
      y * radius * (1 - this.spring * 0.52),
      z * radius * (1 + this.spring * 0.28),
    );
  }

  impact(hit, strength = 1) {
    if (!hit || this.reduced) return;
    this.impactNormal
      .copy(this.mesh.worldToLocal(hit.point.clone()))
      .normalize();
    this.velocity = THREE.MathUtils.clamp(
      this.velocity + strength * 2.8,
      -3.6,
      3.6,
    );
  }

  triggerImpact(hit, strength = 1) {
    if (!hit) return;
    this.impact(hit, strength);
    soundFX.jellyBoing(Math.min(1.4, 0.8 + strength * 0.3));

    // Dynamic squash-and-stretch spring-damped scale punch
    if (!this.reduced) {
      this.punchTimeline?.kill();
      this.punchTimeline = gsap.timeline();

      const localHit = this.mesh.worldToLocal(hit.point.clone()).normalize();
      const nx = Math.abs(localHit.x),
        ny = Math.abs(localHit.y),
        nz = Math.abs(localHit.z);

      // Squash along normal axis, stretch outward along perpendicular axes (volume conservation)
      const punchX = THREE.MathUtils.lerp(1.24, 0.72, nx);
      const punchY = THREE.MathUtils.lerp(1.24, 0.72, ny);
      const punchZ = THREE.MathUtils.lerp(1.24, 0.72, nz);

      // Rebound overshoot
      const reboundX = THREE.MathUtils.lerp(0.92, 1.16, nx);
      const reboundY = THREE.MathUtils.lerp(0.92, 1.16, ny);
      const reboundZ = THREE.MathUtils.lerp(0.92, 1.16, nz);

      this.punchTimeline
        .to(this.punchScale, {
          x: punchX,
          y: punchY,
          z: punchZ,
          duration: 0.08,
          ease: "power2.out",
        })
        .to(this.punchScale, {
          x: reboundX,
          y: reboundY,
          z: reboundZ,
          duration: 0.14,
          ease: "power1.inOut",
        })
        .to(this.punchScale, {
          x: 1,
          y: 1,
          z: 1,
          duration: 0.75,
          ease: "elastic.out(1.3, 0.26)",
        });

      // Rotational torque impulse wobble
      const torqueX = (Math.random() - 0.5) * 0.28 * strength;
      const torqueZ = (Math.random() - 0.5) * 0.28 * strength;
      gsap.to(this.mesh.rotation, {
        x: `+=${torqueX}`,
        z: `+=${torqueZ}`,
        duration: 0.12,
        ease: "power2.out",
        onComplete: () => {
          gsap.to(this.mesh.rotation, {
            x: this.config?.rotation ? this.config.rotation[0] : 0,
            z: this.config?.rotation ? this.config.rotation[2] : 0,
            duration: 0.65,
            ease: "elastic.out(1.2, 0.3)",
          });
        },
      });
    }

    let normal = null;
    if (hit.face?.normal) {
      normal = hit.face.normal
        .clone()
        .transformDirection(this.mesh.matrixWorld)
        .normalize();
    } else {
      const ballWorldPos = new THREE.Vector3();
      this.mesh.getWorldPosition(ballWorldPos);
      normal = hit.point.clone().sub(ballWorldPos).normalize();
    }

    const colors =
      this.config?.clickBurstColors ||
      (this.config
        ? [this.config.colorA, this.config.colorB, this.config.glow, "#ffffff"]
        : null);

    const lowPower =
      this.reduced ||
      this.lowPower ||
      (typeof window !== "undefined" && window.innerWidth <= 700);

    this.clickStarBurst.trigger({
      position: hit.point,
      normal,
      colors,
      intensity: strength,
      lowPower,
    });
  }

  hitTest(clientX, clientY, camera, rect) {
    if (!this.interactive) return null;
    this.pointer.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      (-(clientY - rect.top) / rect.height) * 2 + 1,
    );
    camera.updateMatrixWorld();
    this.group.updateMatrixWorld(true);
    this.raycaster.setFromCamera(this.pointer, camera);
    // Reject distant pointers before paying for the surface.
    const reach = this.group.scale.x * 1.5;
    if (
      this.raycaster.ray.distanceSqToPoint(this.group.position) >
      reach * reach
    )
      return null;
    this.syncSurface();
    return this.raycaster.intersectObject(this.mesh, false)[0] || null;
  }

  surfaceFrame(hit) {
    const center = this.mesh.worldToLocal(hit.point.clone()).normalize();
    const normal = hit.face.normal.clone().normalize();
    // Align the sticker's up direction with the current camera view at placement.
    const viewUp = new THREE.Vector3(0, 1, 0).applyQuaternion(
      this.mesh.quaternion.clone().invert(),
    );
    const tangent = viewUp.cross(normal).normalize();
    if (tangent.lengthSq() < 0.1) tangent.set(1, 0, 0);
    tangent.addScaledVector(center, -tangent.dot(center)).normalize();
    return { center, tangent };
  }

  currentSticker() {
    return (
      this.stickerField?.target?.id ||
      this.stickerField?.pickRandomAvailable()?.id ||
      Object.keys(stickerLibrary)[0]
    );
  }

  preview(hit) {
    this.surfaceStickers.showPreview(null, null);
    if (!hit) {
      this.stickerField.pointer = null;
      this.stickerField.clearTarget();
    }
  }

  async addSticker(id, hit) {
    if (!hit || !this.config || !this.interactive) return false;
    let stickerId = id;
    if (!stickerId || !stickerLibrary[stickerId]) {
      stickerId = this.currentSticker();
    }
    if (!stickerLibrary[stickerId]) return false;

    // Ensure artwork is loaded
    await this.surfaceStickers.load(stickerId).catch(() => {});
    if (this.destroyed || !this.interactive) return false;

    const { center, tangent } = this.surfaceFrame(hit);
    let target = this.stickerField?.target;
    let attached = null;

    if (target && target.id === stickerId && this.stickerField?.visible) {
      attached = await this.stickerField.fly(target, center, tangent);
    } else {
      // Direct add to 3D surface (reliable for mobile & touch)
      const index = this.surfaceStickers.add(
        stickerId,
        center,
        tangent,
        this.reduced,
      );
      attached = { id: stickerId, index, center, tangent };
      if (this.stickerField) {
        this.stickerField.target = null;
        const next = this.stickerField.pickRandomAvailable();
        if (next) {
          this.stickerField.target = next;
          this.stickerField.setState(next, "TARGETED");
        }
      }
    }

    if (!attached || this.destroyed) return false;
    soundFX.stickerPop();
    this.triggerImpact(hit, 1.35);
    this.stickers.push({
      id: stickerId,
      center,
      tangent,
      index: attached.index,
      record: attached,
    });
    this.preview(hit);
    // A full surface starts a new play cycle; the complete SVG library stays available.
    if (this.stickers.length >= 24) this.burstAndRecover();
    return true;
  }

  burstAndRecover() {
    if (this.bursting) return;
    this.bursting = true;
    this.hovered = false;
    this.burstCount++;
    this.punchTimeline?.kill();
    this.punchScale.set(1, 1, 1);
    const reset = () => {
      this.surfaceStickers.count = 0;
      this.surfaceStickers.mesh.geometry.instanceCount = 0;
      this.stickers.length = 0;
      this.stickerField.reset();
      this.spring = this.velocity = 0;
    };
    if (this.reduced) {
      reset();
      this.bursting = false;
      return;
    }
    soundFX.recoveryChime();
    this.burstTimeline = gsap.timeline({ onComplete: () => {
      this.bursting = false;
      window.dispatchEvent(new CustomEvent("orbRecovered"));
    }});
    this.burstTimeline.to(this.burst, { scale: 1.18, duration: 0.22, ease: "power2.in" })
      .call(() => {
        this.clickStarBurst.trigger({ position: this.group.position.clone(),
          normal: new THREE.Vector3(0, 0, 1).applyQuaternion(this.group.quaternion),
          colors: this.config.clickBurstColors, intensity: 2, lowPower: this.lowPower });
      })
      .to(this.burst, { scale: 0.001, duration: 0.18, ease: "power3.in" })
      .call(reset)
      .to(this.burst, { scale: 1, duration: 1.1, delay: 0.18, ease: "elastic.out(1, 0.45)" });
  }

  update(delta, camera, profile, postProcessing) {
    this.lowPower = profile.lowPower;
    this.clickStarBurst.update(delta);
    if (!this.group.visible || !this.config) return;
    this.reduced = profile.reduced;
    this.time += this.reduced ? 0 : delta;
    for (let remaining = Math.min(delta, 0.1); remaining > 0; ) {
      const dt = Math.min(remaining, 1 / 120);
      this.velocity += (-52 * this.spring - 5.6 * this.velocity) * dt;
      this.spring = THREE.MathUtils.clamp(
        this.spring + this.velocity * dt,
        -0.38,
        0.38,
      );
      remaining -= dt;
    }
    if (this.reduced) this.spring = this.velocity = 0;
    const ease = this.reduced ? 1 : 1 - Math.exp(-delta * 7);
    const isHeroDestination = this.hasStage && (this.destination === "home" || this.destination === "contact");
    let focusTarget = 1;
    if (isHeroDestination) {
      focusTarget = this.scroll;
    } else {
      const ctaFocus = THREE.MathUtils.lerp(0.08, 1.0, this.ctaBlur || 0);
      focusTarget = THREE.MathUtils.lerp(1.0, ctaFocus, this.ctaReveal);
    }
    this.focus += (focusTarget - this.focus) * ease;
    this.hoverZoom += ((this.hovered && this.interactive ? 1 : 0) - this.hoverZoom) * ease;
    const mobile = profile.width <= 700;
    const layout = mobile ? this.config.mobile : this.config;
    const p = this.focus;
    // A design may place the orb elsewhere, for example under a bird's feet.
    const placed = this.designLayout?.[mobile ? "mobile" : "desktop"];
    const between = (key) =>
      THREE.MathUtils.lerp(placed.hero[key], placed.back[key], p);
    const growth = placed
      ? 1
      : THREE.MathUtils.lerp(1, this.config.scroll.scale, p);
    const targets = placed
      ? {
          x: between("x"),
          // Short phones: the copy takes more of the screen, so sit higher.
          y: between("y") + (mobile ? THREE.MathUtils.clamp((800 - window.innerHeight) / 160, 0, 1) * 0.19 * (1 - p) : 0),
          z: 4,
          scale: between("scale"),
        }
      : {
          x: THREE.MathUtils.lerp(layout.position.x, 0, p),
          y: THREE.MathUtils.lerp(layout.position.y, 0, p),
          z: layout.position.z + p * this.config.scroll.depth,
          scale: layout.scale * growth,
        };
    for (const key of Object.keys(targets))
      this.layout[key] += (targets[key] - this.layout[key]) * ease;
    const { x, y, z: distance } = this.layout;
    const halfHeight =
      Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * distance;
    const widthCap = halfHeight * camera.aspect * (mobile ? 0.81 : 0.72);
    const scale = Math.max(
      0.0001,
      Math.min(
        halfHeight * this.layout.scale,
        widthCap * growth,
      ) * Math.max(0.0001, this.reveal.value) * this.burst.scale *
        (1 + this.hoverZoom * 0.09),
    );

    const floatY = (Math.sin(this.time * 2.1) * 0.026 + Math.cos(this.time * 3.4) * 0.015) * halfHeight;
    const floatX = (Math.cos(this.time * 1.6) * 0.02) * halfHeight * camera.aspect;
    const scrollWobble = (Math.sin(this.time * 6.2) * 0.025 * p) * halfHeight;

    camera.updateMatrixWorld();
    this.group.position
      .set(
        (x * halfHeight * camera.aspect) + (this.reduced ? 0 : floatX),
        (y * halfHeight) + (this.reduced ? 0 : floatY + scrollWobble),
        -distance,
      )
      .applyMatrix4(camera.matrixWorld);
    this.group.quaternion.copy(camera.quaternion);
    this.group.scale.set(
      scale * this.punchScale.x,
      scale * this.punchScale.y,
      scale * this.punchScale.z,
    );
    this.mesh.rotation.y += this.reduced
      ? 0
      : delta * this.config.rotationSpeed;
    if (!this.reduced) {
      const tiltX = Math.sin(this.time * 1.8) * 0.038 + Math.cos(this.time * 3.2) * 0.018 + Math.sin(this.time * 5.0) * 0.028 * p;
      const tiltZ = Math.cos(this.time * 1.9) * 0.032 + Math.sin(this.time * 2.9) * 0.016 + Math.cos(this.time * 4.6) * 0.024 * p;
      this.mesh.rotation.x = tiltX;
      this.mesh.rotation.z = tiltZ;
    }
    this.uniforms.uTime.value = this.time;
    this.uniforms.uSpring.value = this.spring;
    this.uniforms.uReduced.value = this.reduced ? 1 : 0;
    this.uniforms.uFocus.value = p;
    this.surfaceStickers.update(delta);
    this.group.updateMatrixWorld(true);
    this.stickerField.update(delta, camera, profile);
    const focusRadius =
      halfHeight > 0.0001 ? (scale / halfHeight / 2) * 1.08 : 0;
    postProcessing.setJellyFocus(
      (x + 1) / 2,
      (y + 1) / 2,
      focusRadius,
      placed
        ? 0
        : p * (mobile ? this.config.scroll.mobileBlur : this.config.scroll.blur),
    );
  }

  destroy() {
    this.destroyed = true;
    this.hide(true);
    this.punchTimeline?.kill();
    this.burstTimeline?.kill();
    gsap.killTweensOf(this.reveal);
    this.clickStarBurst.destroy();
    this.stickerField.destroy();
    this.surfaceStickers.destroy();
    for (const key of ["uColorA", "uColorB", "uGlow", "uBase"])
      gsap.killTweensOf(this.uniforms[key].value);
    gsap.killTweensOf(this.uniforms.uLight);
    this.geometry.dispose();
    this.mesh.material.dispose();
    this.scene.remove(this.group);
  }
}

import * as THREE from "three";
import gsap from "gsap";
import { getPath, navigationNodes } from "../data/navigationData.js";
import { getViewportProfile } from "../utils/responsive.js";
import { createLandmark } from "./toys/landmarks.js";
import { createToyMaterial, setToyRim } from "./toys/toyMaterial.js";

/* ── Ground ───────────────────────────────────────────────────────── */

function createGround(scene) {
  // Large dark floor
  const geo = new THREE.PlaneGeometry(30, 30);
  const mat = new THREE.MeshStandardMaterial({
    color: "#040609",
    roughness: 0.9,
    metalness: 0.1,
  });
  const floor = new THREE.Mesh(geo, mat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.62;
  floor.receiveShadow = true;
  scene.add(floor);

  // Grid overlay
  const gridHelper = new THREE.GridHelper(30, 40, "#111622", "#0d111a");
  gridHelper.position.y = -1.6;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.55;
  floor.add(gridHelper);
  gridHelper.rotation.x = Math.PI / 2;
  gridHelper.position.set(0, 0, 0.02);

  return floor;
}

/* ── Glowing Red Path ─────────────────────────────────────────────── */

const PATH_RED = "#ff2200";
const PATH_GLOW_RED = "#ff3300";

function buildPathSegment(points, scene) {
  const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);
  const tubeGeo = new THREE.TubeGeometry(curve, 80, 0.018, 8, false);
  const tubeMat = new THREE.MeshBasicMaterial({
    color: PATH_RED,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tube = new THREE.Mesh(tubeGeo, tubeMat);

  // Glow duplicate (slightly thicker)
  const glowGeo = new THREE.TubeGeometry(curve, 80, 0.06, 8, false);
  const glowMat = new THREE.MeshBasicMaterial({
    color: PATH_GLOW_RED,
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glow = new THREE.Mesh(glowGeo, glowMat);

  const group = new THREE.Group();
  group.add(tube, glow);
  scene.add(group);

  return { group, curve, tubeMat, glowMat };
}

function createAllPaths(scene) {
  const routes = ["about", "work", "value", "experience", "feedback", "contact"].map((id) => ["home", id]);
  routes.push(["about", "work"], ["work", "value"], ["value", "experience"]);
  return routes.map(([from, to]) =>
    buildPathSegment(getPath(from, to).map((point) => point.clone().setY(-1.59)), scene),
  );
}

/* ── Destination Signs (floating text sprites) ────────────────────── */

function paintSign(canvas, label, color) {
  const ctx = canvas.getContext("2d");

  // Background pill
  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = "rgba(8,8,16,0.82)";
  ctx.beginPath();
  ctx.roundRect(8, 20, 496, 88, 18);
  ctx.fill();

  // Red border glow
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.shadowColor = color;
  ctx.shadowBlur = 22;
  ctx.stroke();

  // Text
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 56px Inter, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 256, 64);

  // Red glow on text
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.35;
  ctx.fillText(label, 256, 64);
  ctx.globalAlpha = 1.0;
}

function createSignSprite(label, pos, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  paintSign(canvas, label, color);

  const texture = new THREE.CanvasTexture(canvas);
  const spriteMat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.5, 0.375, 1);
  sprite.position.copy(pos);
  return sprite;
}

/* ── Path Particles ───────────────────────────────────────────────── */

function createPathParticles(scene, pathSegments) {
  const count = 24;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: PATH_RED,
    size: 0.055,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // Store path data for animation
  const particleData = [];
  for (let i = 0; i < count; i++) {
    particleData.push({
      t: Math.random(),
      speed: 0.08 + Math.random() * 0.12,
      segIndex: Math.floor(Math.random() * pathSegments.length),
    });
  }

  return { points, geo, particleData, pathSegments };
}

/* ── Ambient Colored Point Lights at Nodes ────────────────────────── */

const nodeColorMap = {
  home: "#ff3322",
  about: "#e54b99",
  work: "#ff6600",
  value: "#00e5ff",
  services: "#00e5ff",
  experience: "#7055ff",
  feedback: "#ffaa33",
  contact: "#ff8844",
};

function createNodeLights(scene) {
  const lights = {};
  for (const [id, node] of Object.entries(navigationNodes)) {
    const color = nodeColorMap[id] || "#ff2200";
    const light = new THREE.PointLight(color, 0.0, 4.2);
    light.position.set(node.position.x, node.position.y + 1.2, node.position.z);
    scene.add(light);
    lights[id] = light;
  }
  return lights;
}

/* ── WorldScene Class ─────────────────────────────────────────────── */

const LANDMARKS = ["home", "about", "work", "value", "experience", "contact", "feedback"];

export class WorldScene {
  constructor(scene, camera, container = null) {
    this.scene = scene;
    this.camera = camera;
    this.container = container;
    this.isActive = false;
    this.worldGroup = new THREE.Group();
    this.worldGroup.name = "WorldSceneGroup";
    this.worldGroup.visible = false;
    this.scene.add(this.worldGroup);
    this.markers = {};
    this.signs = {};
    this.interactiveObjects = [];
    this.onDestinationSelect = null;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hoveredNode = null;
    this.pathSegments = [];
    this.pathParticles = null;
    this.nodeLights = {};
    this.activeNode = null;
    this.elapsed = 0;

    this._build();
    this._bindPointerEvents();
  }

  _build() {
    // Ground
    this.ground = createGround(this.worldGroup);

    // Paths
    this.pathSegments = createAllPaths(this.worldGroup);

    // One landmark per page, all sharing a single self-lit material.
    this.toys = createToyMaterial();
    const proxy = new THREE.BoxGeometry(2, 1.95, 1.5).translate(0, 0.97, -0.75);
    for (const id of LANDMARKS) {
      const marker = createLandmark(id, this.toys);
      marker.position.copy(navigationNodes[id].position);
      this.worldGroup.add(marker);
      this.markers[id] = marker;
      // A plain box is far cheaper to point at than the detailed model.
      const target = new THREE.Mesh(proxy);
      target.visible = false;
      marker.add(target);
      this._registerInteractive(target, id);
    }

    // Destination signs
    for (const id of LANDMARKS) {
      const node = navigationNodes[id];
      const sign = createSignSprite(node.label, node.signPosition, node.color);
      this.worldGroup.add(sign);
      this.signs[id] = sign;
    }

    for (const [id, sign] of Object.entries(this.signs)) {
      this._registerInteractive(sign, id);
    }

    // Path particles
    this.pathParticles = createPathParticles(
      this.worldGroup,
      this.pathSegments,
    );

    // Node lights
    this.nodeLights = createNodeLights(this.worldGroup);

    // Initial responsive scaling
    this.handleResize(getViewportProfile());

    // Start hidden, activate after intro
    this._setVisibility(false);
  }

  _registerInteractive(object, nodeId) {
    object.userData.navNode = nodeId;
    this.interactiveObjects.push(object);
  }

  /** The corner view frames one landmark only, or it would fill with strangers. */
  setCompanionNode(nodeId) {
    if (this.companionNode === nodeId) return;
    this.companionNode = nodeId;
    for (const [id, marker] of Object.entries(this.markers))
      marker.traverse((object) =>
        id === nodeId ? object.layers.enable(1) : object.layers.disable(1),
      );
  }

  setPresentationOpacity(opacity) {
    if (!this.isActive) {
      this.worldGroup.visible = false;
      return;
    }
    this.presentationOpacity = opacity;
    const isHidden = opacity <= 0.001;
    this.worldGroup.visible = !isHidden;

    this.toys.uniforms.uOpacity.value = opacity;

    for (const sign of Object.values(this.signs)) {
      if (!sign?.material) continue;
      if (sign.material.userData.baseOpacity === undefined) {
        sign.material.userData.baseOpacity = sign.material.opacity || 0.92;
        sign.material.transparent = true;
      }
      sign.material.opacity = sign.material.userData.baseOpacity * opacity;
      sign.visible = !isHidden;
    }

    for (const light of Object.values(this.nodeLights)) {
      if (!light) continue;
      if (light.userData.baseIntensity === undefined) {
        light.userData.baseIntensity = light.intensity || 1.5;
      }
      light.intensity = light.userData.baseIntensity * opacity;
    }

    if (this.ground?.material) {
      if (this.ground.material.userData.baseOpacity === undefined) {
        this.ground.material.userData.baseOpacity =
          this.ground.material.opacity || 1;
        this.ground.material.transparent = true;
      }
      this.ground.material.opacity =
        this.ground.material.userData.baseOpacity * opacity;
      this.ground.visible = !isHidden;
    }

    for (const seg of this.pathSegments) {
      if (seg.tubeMat) seg.tubeMat.opacity = 0.85 * opacity;
      if (seg.glowMat) seg.glowMat.opacity = 0.18 * opacity;
      if (seg.group) seg.group.visible = !isHidden;
    }

    if (this.pathParticles?.points?.material) {
      this.pathParticles.points.material.opacity = 0.75 * opacity;
      this.pathParticles.points.visible = !isHidden;
    }
  }

  _bindPointerEvents() {
    if (!this.container) return;

    this._handlePointerMove = (event) => {
      if (!this.isActive || !this.isShown) return;
      const hit = this._pickDestination(event);
      const nodeId = hit?.object?.userData?.navNode || null;
      this.hoveredNode = nodeId;
      this.container.style.cursor = nodeId ? "pointer" : "";
    };

    this._handlePointerLeave = () => {
      this.hoveredNode = null;
      this.container.style.cursor = "";
    };

    this._handleClick = (event) => {
      if (!this.isActive || !this.isShown) return;
      const hit = this._pickDestination(event);
      const nodeId = hit?.object?.userData?.navNode;
      if (nodeId) {
        event.preventDefault();
        this.onDestinationSelect?.(nodeId);
      }
    };

    this.container.addEventListener("pointermove", this._handlePointerMove);
    this.container.addEventListener("pointerleave", this._handlePointerLeave);
    this.container.addEventListener("click", this._handleClick);
  }

  _pickDestination(event) {
    if (!this.container || !this.interactiveObjects.length) return null;

    const rect = this.container.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const hits = this.raycaster.intersectObjects(this.interactiveObjects, false);
    return hits.find((hit) => hit.object?.userData?.navNode) || null;
  }

  setDestinationSelectHandler(handler) {
    this.onDestinationSelect = handler;
  }

  setContentMode(content) {
    // Keep 3D world elements, paths, and destination markers active in the scene.
    // Ensure layer 0 remains enabled across all states.
    const roots = [
      this.ground,
      ...Object.values(this.markers),
      ...Object.values(this.signs),
      ...Object.values(this.nodeLights),
      ...this.pathSegments.map((segment) => segment.group),
      this.pathParticles.points,
    ];
    roots.forEach((root) =>
      root?.traverse?.((object) => object.layers.enable(0)),
    );
  }

  _setVisibility(visible) {
    this.worldGroup.visible = visible && this.isActive;
    const opacity = visible ? 1 : 0;
    for (const seg of this.pathSegments) {
      seg.tubeMat.opacity = visible ? 0.85 : 0;
      seg.glowMat.opacity = visible ? 0.18 : 0;
    }
    this.pathParticles.points.material.opacity = visible ? 0.75 : 0;
    for (const sign of Object.values(this.signs)) {
      sign.material.opacity = visible ? 0.92 : 0;
    }
    this.ground.visible = visible;
    Object.values(this.markers).forEach((marker) => {
      marker.visible = visible;
    });
  }

  /** Call after introComplete. The map stays hidden until the visitor opens it. */
  activate() {
    if (this.isActive) return;
    this.isActive = true;
    this._setVisibility(true);
    this.setPresentationOpacity(0);
  }

  get isShown() {
    return (this.presentationOpacity ?? 0) > 0.5;
  }

  /**
   * Highlight the active node — brighten its light and sign.
   */
  setActiveNode(nodeId) {
    if (this.activeNode === nodeId) return;
    this.activeNode = nodeId;

    for (const [id, light] of Object.entries(this.nodeLights)) {
      const target = id === nodeId ? 2.8 : 0.0;
      gsap.to(light, {
        intensity: target,
        duration: 0.8,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    // Brighten active sign
    for (const [id, sign] of Object.entries(this.signs)) {
      gsap.to(sign.material, {
        opacity: id === nodeId ? 1.0 : 0.85,
        duration: 0.6,
      });
    }

    // Brighten active path segments slightly
    this.pathSegments.forEach((seg) => {
      gsap.to(seg.glowMat, {
        opacity: 0.22,
        duration: 0.4,
      });
    });
  }

  /**
   * Highlight path that is currently being traveled.
   * pathPoints: array of THREE.Vector3 waypoints
   */
  highlightActivePath(from, to) {
    // All paths dim
    this.pathSegments.forEach((seg) => {
      gsap.to(seg.glowMat, { opacity: 0.08, duration: 0.3 });
      gsap.to(seg.tubeMat, { opacity: 0.4, duration: 0.3 });
    });
  }

  /** Recolour paths, signs and floor for a design; null restores the original. */
  setPalette(palette) {
    this.palette = palette;
    setToyRim(palette?.path);
    // Tint the unlit floor so it meets the design's backdrop without a seam.
    const floor = this.ground.material;
    floor.emissiveIntensity = palette ? 1 : 0;
    // A translucent floor lets the backdrop carry on below the horizon.
    floor.transparent = true;
    floor.userData.baseOpacity = palette ? 0.62 : 1;
    if (this.ground.visible) floor.opacity = floor.userData.baseOpacity;
    this.ground.renderOrder = palette ? -10 : 0;
    const path = palette?.path;
    this.pathSegments.forEach((segment) => {
      for (const [material, original] of [
        [segment.tubeMat, PATH_RED],
        [segment.glowMat, PATH_GLOW_RED],
      ]) {
        material.color.set(path ?? original);
      }
    });
    this.pathParticles.points.material.color.set(path ?? PATH_RED);
    for (const [id, sign] of Object.entries(this.signs)) {
      const { label, color } = navigationNodes[id];
      paintSign(sign.material.map.image, label, palette?.sign ?? color);
      sign.material.map.needsUpdate = true;
      sign.material.blending = palette
        ? THREE.NormalBlending
        : THREE.AdditiveBlending;
    }
  }

  setTheme(theme) {
    const dark = theme === "dark";
    const floorColor =
      this.palette?.ground[dark ? 0 : 1] ?? (dark ? "#040609" : "#e8edf5");
    const floor = new THREE.Color();
    if (this.palette) floor.setStyle(floorColor, THREE.LinearSRGBColorSpace);
    else floor.set(floorColor);
    this.ground.material.emissive.copy(floor);
    gsap.to(this.ground.material.color, {
      r: floor.r,
      g: floor.g,
      b: floor.b,
      duration: 0.8,
    });
  }

  update(delta, elapsed) {
    if (!this.isActive) return;
    this.elapsed = elapsed;
    const open = (this.presentationOpacity ?? 0) > 0.001;
    for (const [id, marker] of Object.entries(this.markers))
      if (open || id === this.companionNode) marker.userData.animate(elapsed);
    if (!open) return;

    // Animate path particles along curves
    const { particleData, geo, pathSegments } = this.pathParticles;
    const pos = geo.attributes.position;

    for (let i = 0; i < particleData.length; i++) {
      const p = particleData[i];
      p.t += delta * p.speed;
      if (p.t > 1) {
        p.t -= 1;
        p.segIndex = (p.segIndex + 1) % pathSegments.length;
      }

      const curve = pathSegments[p.segIndex]?.curve;
      if (curve) {
        const pt = curve.getPoint(p.t);
        pos.setXYZ(i, pt.x, pt.y + 0.04, pt.z);
      }
    }
    pos.needsUpdate = true;

    // Subtle sign bob
    for (const sign of Object.values(this.signs)) {
      const node = navigationNodes[sign.userData.navNode];
      if (node)
        sign.position.y =
          node.signPosition.y +
          Math.sin(elapsed * 1.2 + sign.position.x) * 0.015;
    }

    // Flicker path glow
    this.pathSegments.forEach((seg, i) => {
      const flicker = 0.15 + 0.08 * Math.sin(elapsed * 3.5 + i * 1.2);
      seg.glowMat.opacity = Math.max(
        0.06,
        seg.glowMat.opacity + (flicker - seg.glowMat.opacity) * 0.08,
      );
    });

    this.interactiveObjects.forEach((object) => {
      if (object.isSprite && object.userData.navNode === this.hoveredNode) object.position.y += 0.06;
    });
  }

  handleResize(profile = getViewportProfile()) {
    // Preserve full 1.0 world scale across mobile and desktop so destinations have
    // spacious distance and travel journeys feel substantial and clear.
    this.worldGroup.scale.setScalar(1.0);
  }

  destroy() {
    this.worldGroup?.removeFromParent();
    const geometries = new Set(),
      materials = new Set();
    const roots = [
      this.ground,
      ...Object.values(this.markers),
      ...Object.values(this.signs),
      ...Object.values(this.nodeLights),
      ...this.pathSegments.map((segment) => segment.group),
      this.pathParticles.points,
    ];
    roots.forEach((root) => {
      root.traverse((object) => {
        gsap.killTweensOf(object);
        if (object.geometry) geometries.add(object.geometry);
        for (const material of [object.material].flat().filter(Boolean))
          materials.add(material);
      });
      root.removeFromParent();
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => {
      gsap.killTweensOf(material);
      material.map?.dispose();
      material.dispose();
    });
    if (this.container) {
      this.container.removeEventListener(
        "pointermove",
        this._handlePointerMove,
      );
      this.container.removeEventListener(
        "pointerleave",
        this._handlePointerLeave,
      );
      this.container.removeEventListener("click", this._handleClick);
      this.container.style.cursor = "";
    }
  }
}

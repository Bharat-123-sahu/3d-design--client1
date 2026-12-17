import * as THREE from "three";

/**
 * Navigation world node definitions.
 * action    — what the character does on arrival
 * color     — accent color for this node's glow
 */
export const navigationNodes = {
  home: {
    id: "home",
    route: "/",
    target: "/",
    rotation: 0,
    scale: 1,
    environment: { effect: "campaignHalo", bloom: 0.5, marker: "home" },
    label: "HOME",
    action: "idle",
    color: "#ff3322",
    markerType: "house",
  },
  about: {
    id: "about",
    route: "/about",
    target: "/about",
    rotation: 0,
    scale: 1,
    environment: { effect: "plasmaRings", bloom: 0.5, marker: "about" },
    label: "ABOUT",
    action: "sit",
    color: "#ff3322",
    markerType: "chair",
  },
  work: {
    id: "work",
    route: "/work",
    target: "/work",
    rotation: 0,
    scale: 1,
    environment: { effect: "glassCards", bloom: 0.3, marker: "work" },
    label: "WORK",
    action: "look",
    color: "#ff3322",
    markerType: "monitor",
  },
  value: {
    id: "value",
    route: "/services",
    target: "/services",
    rotation: 0,
    scale: 1,
      environment: { effect: "flowRibbon", bloom: 0.35, marker: "value" },
    label: "SERVICES",
    action: "inspect",
    color: "#00e5ff",
    markerType: "board",
  },
  contact: {
    id: "contact",
    route: "/contact",
    target: "/contact",
    rotation: 0,
    scale: 1,
    environment: { effect: "magnetAttractor", bloom: 0.5, marker: "contact" },
    label: "CONTACT",
    action: "interact",
    color: "#ff3322",
    markerType: "desk",
  },
};

// Extend the existing registry rather than maintaining separate route maps.
Object.assign(navigationNodes, {
  experience: {
    id: "experience",
    route: "/experience",
    target: "/experience",
    rotation: 0,
    scale: 1,
      environment: {
      effect: "constellationGraph",
      bloom: 0.5,
      marker: "experience",
    },
    label: "EXPERIENCE",
    action: "point",
    color: "#7055ff",
    markerType: "board",
  },
  feedback: {
    id: "feedback",
    route: "/feedback",
    target: "/feedback",
    rotation: 0,
    scale: 1,
      environment: { effect: "campaignHalo", bloom: 0.5, marker: "feedback" },
    label: "FEEDBACK",
    action: "curious",
    color: "#ffaa33",
    markerType: "board",
  },
  services: navigationNodes.value,
});

// The 3D map: four places along the back, Home and two more in front.
// position is where the guide stands; the landmark rises right behind it.
const GROUND_Y = -1.6;
const places = {
  about: [-4.2, -3.3],
  work: [-1.45, -3.3],
  value: [1.45, -3.3],
  experience: [4.2, -3.3],
  feedback: [-3.7, 0.7],
  home: [0, 0.9],
  contact: [3.7, 0.7],
};
for (const [id, [x, z]] of Object.entries(places))
  Object.assign(navigationNodes[id], {
    position: new THREE.Vector3(x, GROUND_Y, z),
    // Over the back row, but at the feet of the front row, so no sign hides a place.
    signPosition: z > 0 ? new THREE.Vector3(x, -1.36, z + 0.95) : new THREE.Vector3(x, 0.72, z - 0.6),
    cameraPosition: new THREE.Vector3(x * 0.85, 1.1, z + 4.6),
    cameraLookAt: new THREE.Vector3(x, -0.6, z - 0.4),
  });
export const characterDestinations = navigationNodes;
// Hero framing uses normalized camera-view x/y and a world-unit depth (z).
// Extend the existing destination registry; Services keeps its existing value ID.
const ballThemes = {
  home: ["#853dff", "#245dff", "#f197ff", "#120b26", "home"],
  work: ["#ed6519", "#ffc24c", "#ffe6a0", "#24140a", "work"],
  value: ["#08b397", "#39c9ff", "#a2ffda", "#082420", "services"],
  about: ["#e54b99", "#9868ed", "#ffbedb", "#211020", "about"],
  experience: ["#427bf4", "#95cdff", "#d0dcff", "#0d182c", "experience"],
  contact: ["#d66991", "#ffaf76", "#ffe0bd", "#22131c", "contact"],
};
const burstPalettes = {
  home: ["#9d50ff", "#3b72ff", "#f197ff", "#b388ff", "#ffffff"],
  work: ["#ff5e1a", "#ff9900", "#ffc24c", "#ffe6a0", "#ffffff"],
  value: ["#00d2ad", "#39c9ff", "#a2ffda", "#5affce", "#ffffff"],
  about: ["#e54b99", "#9868ed", "#ffbedb", "#ffffff"],
  experience: ["#427bf4", "#70a5ff", "#b8d5ff", "#ffffff"],
  contact: ["#e0608b", "#ff9457", "#ffe0bd", "#ffffff"],
};
for (const [
  id,
  [colorA, colorB, glow, atmosphere, stickerCategory],
] of Object.entries(ballThemes)) {
  navigationNodes[id].ball = {
    colorA,
    colorB,
    glow,
    atmosphere,
    stickerCategory,
    clickBurstColors: burstPalettes[id] || [colorA, colorB, glow, "#ffffff"],
    base: id === "work" ? "#100d0c" : id === "value" ? "#051310" : "#09091b",
    environmentIntensity: 1.1,
    position: { x: 0, y: 0.015, z: 4 },
    scale: 0.7,
    background: { x: 0.62, y: 0.24 },
    rotation: [0, 0, -0.08],
    rotationSpeed: 0.028,
    mobile: {
      position: { x: 0, y: 0.06, z: 4 },
      scale: 0.53,
      background: { x: 0.4, y: 0.25 },
    },
    scroll: {
      depth: 1.6,
      scale: 1.25,
      blur: 11.5,
      mobileBlur: 7.2,
      distance: 0.9,
    },
  };
}
// Contact shows its words on the first screen, so the orb steps aside.
Object.assign(navigationNodes.contact.ball, { position: { x: 0.5, y: 0.02, z: 4 }, scale: 0.56 });
Object.assign(navigationNodes.contact.ball.mobile, { position: { x: 0, y: 0.36, z: 4 }, scale: 0.34 });
export const destinationOrder = [
  "home",
  "work",
  "value",
  "about",
  "experience",
  "contact",
  "feedback",
];

/**
 * Waypoints between two places, kept on open ground so nobody walks through a
 * landmark: the front row uses the lane before it, the back row its own lane,
 * and the two meet through the gaps beside the house.
 */
export function getPath(fromId, toId) {
  const from = navigationNodes[fromId].position;
  const to = navigationNodes[toId].position;
  const at = (x, z) => new THREE.Vector3(x, GROUND_Y, z);
  const front = (point) => point.z > 0;
  if (front(from) === front(to)) {
    const lane = front(from) ? 1.5 : -2.3;
    return [from, at(from.x * 0.6 + to.x * 0.4, lane), at(from.x * 0.4 + to.x * 0.6, lane), to];
  }
  const [near, far] = front(from) ? [from, to] : [to, from];
  const gate = Math.sign(far.x) * 1.8;
  const path = [near, at((near.x + gate) / 2, near.z + 0.45), at(gate, -0.5), at((gate + far.x) / 2, -2), far];
  return front(from) ? path : path.reverse();
}

/**
 * Walk speed: units per second
 */
export const WALK_SPEED = 2.2;

/**
 * Camera smooth factor (lerp per frame)
 */
export const CAMERA_LERP = 0.035;

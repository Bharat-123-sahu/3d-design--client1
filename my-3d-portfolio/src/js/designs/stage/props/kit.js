import * as THREE from "three";

/** A painted canvas on a surface, shown in display space like the toys. */
export function decal(width, height, paint, geometry, { glow = 1 } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  const draw = () => {
    pen.clearRect(0, 0, width, height);
    paint(pen, width, height);
    texture.needsUpdate = true;
  };
  draw();
  const material = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: texture }, uOpacity: { value: 1 }, uGlow: { value: glow }, uSlide: { value: 0 } },
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vN, vWorld;
      void main() {
        vUv = uv;
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        vN = mat3(modelMatrix) * normal;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uOpacity, uGlow, uSlide;
      varying vec2 vUv;
      varying vec3 vN, vWorld;
      void main() {
        vec4 ink = texture2D(uMap, vec2(fract(vUv.x + uSlide), vUv.y));
        float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        if (ink.a < 0.5 || noise >= uOpacity) discard;
        vec3 n = normalize(vN), eye = normalize(cameraPosition - vWorld);
        float lit = 0.78 + 0.3 * abs(dot(n, normalize(vec3(0.42, 0.72, 0.55))));
        float sheen = pow(1.0 - abs(dot(n, eye)), 3.0) * 0.25;
        gl_FragColor = vec4(min(ink.rgb * lit * uGlow + sheen, 1.0), 1.0);
      }`,
  });
  texture.wrapS = THREE.RepeatWrapping;
  return { mesh: new THREE.Mesh(geometry, material), material, texture, draw };
}

/** Free everything below a prop. */
export function release(group) {
  group.traverse((node) => {
    node.geometry?.dispose();
    for (const material of [node.material].flat().filter(Boolean)) {
      material.uniforms?.uMap?.value.dispose();
      material.dispose();
    }
    node.dispose?.();
  });
}

/** Collect the opacity dials of every material below a group. */
export function dials(group) {
  const found = new Set();
  group.traverse((node) => node.material?.uniforms?.uOpacity && found.add(node.material.uniforms.uOpacity));
  return (value) => found.forEach((dial) => (dial.value = value));
}

import * as THREE from "three";

/**
 * Soft vinyl-toy shading for the guide characters and the world landmarks.
 *
 * Self-lit on purpose: the scene keeps a dozen coloured lights that change with
 * every route, which used to turn these models into dark silhouettes.
 * Colours come from the `aColA` / `aMat` attributes written by paint().
 */
const vertexShader = /* glsl */ `
  attribute vec3 aColA;
  attribute vec4 aMat; // metal, gloss, glow, seed
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying vec3 vColor;
  varying vec4 vMat;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = mat3(modelMatrix) * normal;
    vColor = aColA;
    vMat = aMat;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uRim;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying vec3 vColor;
  varying vec4 vMat;

  const vec3 KEY = vec3(0.42, 0.72, 0.55);

  // A photographer's tent: one tall softbox, a strip light and a warm floor.
  vec3 studio(vec3 r) {
    vec3 c = mix(vec3(0.16, 0.13, 0.15), vec3(0.62, 0.68, 0.8), smoothstep(-0.5, 0.9, r.y));
    float box = smoothstep(0.1, 0.22, r.x) * smoothstep(0.78, 0.62, r.x) * smoothstep(0.25, 0.4, r.y) * smoothstep(0.96, 0.84, r.y);
    float strip = smoothstep(-0.92, -0.86, r.x) * smoothstep(-0.7, -0.76, r.x) * smoothstep(-0.2, 0.1, r.y);
    return c + vec3(1.5) * box + uRim * strip * 1.1;
  }

  void main() {
    if (uOpacity < 0.999) {
      // Ordered noise instead of blending, so overlapping parts never show through.
      float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      if (noise >= uOpacity) discard;
    }
    vec3 n = normalize(vNormalW);
    if (!gl_FrontFacing) n = -n;
    vec3 eye = normalize(cameraPosition - vWorld);
    float facing = max(dot(n, eye), 0.0);
    float wrap = smoothstep(-0.55, 1.0, dot(n, normalize(KEY)));
    vec3 ambient = mix(vec3(0.34, 0.27, 0.3), vec3(0.62, 0.68, 0.82), n.y * 0.5 + 0.5);
    vec3 diffuse = vColor * (ambient * 0.72 + vec3(1.0, 0.95, 0.86) * wrap * 0.95);
    // Light bleeding through soft plastic warms the shadow edge.
    diffuse += vColor * vColor * smoothstep(0.5, 0.0, wrap) * 0.14;
    float fresnel = pow(1.0 - facing, 4.0);
    vec3 mirror = studio(reflect(-eye, n));
    vec3 lit = mix(diffuse, vColor * mirror * 1.5 + diffuse * 0.3, vMat.x);
    lit += mirror * mix(0.035, 1.0, fresnel) * vMat.y * (1.0 - vMat.x * 0.5) * 0.55;
    lit += uRim * pow(1.0 - facing, 3.0) * 0.28;
    lit += vColor * vMat.z;
    lit = (lit * (2.51 * lit + 0.03)) / (lit * (2.43 * lit + 0.59) + 0.14);
    gl_FragColor = vec4(pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }
`;

const rim = { value: new THREE.Color("#9fd8ff") };

/** Every toy shares the rim colour, so a design can tint them all in one write. */
export function setToyRim(color) {
  rim.value.set(color ?? "#9fd8ff");
}

export function createToyMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { uOpacity: { value: 1 }, uRim: rim },
    side: THREE.DoubleSide,
  });
}

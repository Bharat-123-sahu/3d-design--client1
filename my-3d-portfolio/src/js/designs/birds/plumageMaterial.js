import * as THREE from "three";

/**
 * One self-lit shader for every bird part.
 *
 * It deliberately ignores the scene lights: the world keeps a dozen of them and
 * retunes them per route, which would both cost fill rate and recolour the bird.
 */
const vertexShader = /* glsl */ `
  attribute vec3 aColA;
  attribute vec3 aColB;
  attribute vec4 aMat; // metal, gloss, glow, seed
  uniform float uTime;
  #ifdef FEATHER
    attribute vec2 aForm; // flex, bars
    uniform float uBend;
    uniform float uFlutter;
  #endif
  varying vec3 vNormalV;
  varying vec3 vViewPos;
  varying vec3 vLocal;
  varying vec3 vColA;
  varying vec3 vColB;
  varying vec4 vMat;
  varying vec2 vVane;
  varying float vBars;

  void main() {
    vec3 p = position;
    vec3 n = normal;
    vVane = uv;
    vBars = 0.0;
    #ifdef FEATHER
      float along = uv.y;
      float phase = aMat.w * 6.2831;
      float flex = aForm.x;
      float bend = (uBend + sin(uTime * 2.1 + phase + along * 2.5) * uFlutter) * flex;
      #ifdef PLUME
        float wave = sin(uTime * 1.5 - along * 5.2 + phase);
        p.x += cos(uTime * 1.1 - along * 4.0 + phase) * 1.1 * along * along;
        bend += wave * 0.16;
      #endif
      p.z += bend * along * along;
      n.y -= 2.0 * bend * along;
      vec3 s2 = vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz),
                     dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz),
                     dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz));
      n = mat3(instanceMatrix) * (n / s2);
      p = (instanceMatrix * vec4(p, 1.0)).xyz;
      vBars = aForm.y;
    #endif
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    vNormalV = normalize(normalMatrix * n);
    vViewPos = -view.xyz;
    vLocal = p;
    vColA = aColA;
    vColB = aColB;
    vMat = aMat;
    gl_Position = projectionMatrix * view;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uKeyDir;
  uniform vec3 uKeyColor;
  uniform vec3 uSky;
  uniform vec3 uGround;
  uniform vec3 uRim;
  uniform vec3 uFade;
  uniform float uFadeAmount;
  uniform float uReveal;
  uniform float uExposure;
  uniform float uGlow;
  uniform float uIridescence;
  varying vec3 vNormalV;
  varying vec3 vViewPos;
  varying vec3 vLocal;
  varying vec3 vColA;
  varying vec3 vColB;
  varying vec4 vMat;
  varying vec2 vVane;
  varying float vBars;

  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.5453); }

  vec3 studio(vec3 r) {
    vec3 c = mix(uGround, uSky, smoothstep(-0.7, 0.8, r.y));
    c += uKeyColor * pow(max(dot(r, uKeyDir), 0.0), 18.0) * 2.4;
    c += uRim * smoothstep(0.7, 0.98, abs(r.x)) * 0.9;
    return c;
  }

  void main() {
    if (uReveal < 0.999) {
      // Feathers materialise from a drifting grain, hottest at the front edge.
      float grain = hash(floor(vLocal * 42.0)) * 0.8 + vMat.w * 0.2;
      if (grain > uReveal) discard;
    }
    vec3 n = normalize(vNormalV);
    if (!gl_FrontFacing) n = -n;
    vec3 eye = normalize(vViewPos);
    vec3 color = vColA;
    float occlusion = 1.0;

    #ifdef FEATHER
      float side = vVane.x;
      float y = vVane.y;
      float strand = y * 74.0 + abs(side) * 20.0;
      float barb = sin(strand) * 0.5 + 0.5;
      barb = mix(barb, 0.5, smoothstep(0.7, 2.2, fwidth(strand)));
      float tip = smoothstep(0.42, 0.88, y + abs(side) * 0.1 + (barb - 0.5) * 0.1 + (vMat.w - 0.5) * 0.12);
      color = mix(vColA, vColB, tip);
      color *= 1.0 - vBars * smoothstep(0.1, 0.5, sin(y * 24.0 + abs(side) * 2.5)) * 0.5;
      color *= 0.84 + 0.24 * barb;
      color *= 0.9 + vMat.w * 0.2;
      float rachis = 1.0 - smoothstep(0.03, 0.1, abs(side));
      color = mix(color, color * 1.7 + 0.03, rachis * (1.0 - y) * 0.75);
      occlusion = mix(0.3, 1.0, smoothstep(0.02, 0.5, y)) * (1.0 - 0.4 * smoothstep(0.68, 1.0, abs(side)));
      n = normalize(n + vec3(side * 0.22, 0.0, 0.0));
      #ifdef PLATE
        // Cut steel: clean faces, a bright worn edge, no barbs.
        color = mix(vColA, vColB, smoothstep(0.25, 0.95, y)) * (0.94 + vMat.w * 0.12);
        float wear = smoothstep(0.84, 0.97, max(abs(side), y));
        color = mix(color, vec3(0.86, 0.92, 0.95), wear * 0.55);
        occlusion = mix(0.4, 1.0, smoothstep(0.0, 0.34, y));
        n = normalize(vNormalV) * (gl_FrontFacing ? 1.0 : -1.0);
      #endif
    #endif

    float facing = max(dot(n, eye), 0.0);
    float key = dot(n, uKeyDir);
    float wrap = smoothstep(-0.45, 1.0, key);
    vec3 ambient = mix(uGround, uSky, n.y * 0.5 + 0.5);
    vec3 diffuse = color * (ambient * 0.75 + uKeyColor * wrap * 1.35);
    vec3 reflected = studio(reflect(-eye, n));
    float shine = 0.9;
    #ifdef PLATE
      // Broad flat blades would otherwise blow out to white in one frame.
      reflected = min(reflected, vec3(0.95));
      shine = 0.28;
    #endif
    float gloss = vMat.y;
    vec3 halfway = normalize(uKeyDir + eye);
    float specular = pow(max(dot(n, halfway), 0.0), mix(8.0, 70.0, gloss)) * gloss;
    float fresnel = pow(1.0 - facing, 3.0);

    vec3 lit = mix(diffuse, color * reflected * 1.7 + diffuse * 0.25, vMat.x);
    lit += uKeyColor * specular * mix(vec3(0.5), color, vMat.x) * shine;
    if (uIridescence > 0.0) {
      vec3 film = 0.5 + 0.5 * cos(6.2831 * (facing * 1.1 + vec3(0.0, 0.33, 0.67)) + vLocal.x * 2.0);
      lit += film * uIridescence * (0.15 + fresnel) * (ambient + 0.2);
    }
    lit *= occlusion;
    lit += uRim * fresnel * (0.35 + 0.65 * max(n.y * 0.5 + 0.5, 0.0)) * occlusion;
    lit += color * vMat.z * uGlow;
    if (uReveal < 0.999) lit += uRim * (1.0 - uReveal) * 1.2;

    lit *= uExposure;
    lit = (lit * (2.51 * lit + 0.03)) / (lit * (2.43 * lit + 0.59) + 0.14);
    lit = pow(clamp(lit, 0.0, 1.0), vec3(1.0 / 2.2));
    gl_FragColor = vec4(mix(lit, uFade, uFadeAmount), 1.0);
  }
`;

const color = (value) => ({ value: new THREE.Color(value) });

/** Uniforms shared by all parts of one bird, so one write reaches every draw. */
export function createPlumageUniforms(light = {}) {
  return {
    uTime: { value: 0 },
    uBend: { value: 0 },
    uFlutter: { value: 0.012 },
    uKeyDir: { value: new THREE.Vector3(0.45, 0.75, 0.6).normalize() },
    uKeyColor: color(light.key ?? "#fff1d8"),
    uSky: color(light.sky ?? "#7fa4c8"),
    uGround: color(light.ground ?? "#2a2018"),
    uRim: color(light.rim ?? "#ffd089"),
    uFade: color("#000000"),
    uFadeAmount: { value: 0 },
    uReveal: { value: 1 },
    uExposure: { value: light.exposure ?? 1 },
    uGlow: { value: 1 },
    uIridescence: { value: light.iridescence ?? 0 },
  };
}

export function createPlumageMaterial(uniforms, defines = {}) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    defines,
    side: THREE.DoubleSide,
  });
}

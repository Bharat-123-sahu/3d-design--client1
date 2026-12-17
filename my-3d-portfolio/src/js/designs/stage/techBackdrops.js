import * as THREE from "three";

/** Environments for the machine designs. Same uniforms as backdrops.js. */
export const techFragments = {
  /* A workshop wall: meshed gears turning behind riveted plate. */
  yantra: /* glsl */ `
    mat2 spin(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
    // Signed distance to a gear with n teeth, pitch radius r.
    float gear(vec2 q, float r, float n) {
      float a = atan(q.y, q.x), d = length(q);
      float tooth = smoothstep(-0.32, 0.32, sin(a * n)) - 0.5;
      float rim = d - r - tooth * 0.075;
      float spokes = abs(sin(a * 3.0)) * d;
      float hole = max(max(0.3 * r - d, d - 0.74 * r), 0.055 - spokes * 0.55);
      return max(max(rim, -hole), 0.1 * r - d);
    }
    // Height of one gear as a bevelled plate; 0 outside.
    vec4 plate(vec2 p, vec2 at, float r, float n, float turn) {
      vec2 q = spin(turn) * (p - at);
      float d = gear(q, r, n);
      vec2 e = vec2(0.006, 0.0);
      vec2 grad = vec2(gear(q + e.xy, r, n) - d, gear(q + e.yx, r, n) - d) / e.x;
      float bevel = smoothstep(-0.03, 0.0, d) * step(d, 0.0);
      vec2 tilt = (grad * spin(turn)) * bevel;
      return vec4(tilt, d, length(q));
    }
    void main() {
      vec2 p = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);
      vec2 halo = uHalo * vec2(uAspect, 1.0);
      vec2 light = normalize(vec2(-0.5 + uPointer.x * 0.4, 0.8 + uPointer.y * 0.3));
      vec3 wall = mix(vec3(0.085, 0.098, 0.106), vec3(0.79, 0.815, 0.82), uTone);
      vec3 metal = mix(vec3(0.15, 0.17, 0.182), vec3(0.87, 0.89, 0.893), uTone);
      vec3 edge = mix(vec3(0.5, 0.56, 0.58), vec3(1.0), uTone);
      vec3 shade = mix(vec3(0.03, 0.036, 0.04), vec3(0.55, 0.585, 0.6), uTone);
      vec3 hot = mix(vec3(0.83, 1.0, 0.23), vec3(0.42, 0.56, 0.0), uTone);

      // Wall panels with rivets along the seams.
      vec2 panel = vec2(p.x / 0.9 + 0.5, p.y / 0.62 + 0.5), cell = fract(panel);
      vec2 seam = min(cell, 1.0 - cell) * vec2(0.9, 0.62);
      float line = min(seam.x, seam.y);
      vec3 color = wall + (hash(floor(panel)) - 0.5) * 0.018;
      color += (noise(vec2(p.x * 3.0, p.y * 220.0)) - 0.5) * 0.016;
      color = mix(color, shade, (1.0 - smoothstep(0.002, 0.005, line)) * 0.8);
      vec2 rivet = vec2(fract(p.x / 0.15) - 0.5, seam.y / 0.15 - 0.2) * 0.15;
      float stud = 1.0 - smoothstep(0.009, 0.012, length(rivet));
      color = mix(color, mix(shade, edge, smoothstep(-0.01, 0.01, dot(rivet, vec2(-light.x, light.y)))), stud * 0.55);

      // One big gear behind the bird drives two smaller ones. Teeth mesh, so the
      // speed of each follows from its tooth count.
      float t = uTime * 0.09;
      vec2 a = halo + vec2(0.0, 0.02);
      vec4 gears[3];
      gears[2] = plate(p, a + vec2(-1.02, -0.66), 0.46, 23.0, -t * 40.0 / 23.0 + 0.04);
      gears[1] = plate(p, a + vec2(0.82, -0.82), 0.4, 20.0, -t * 2.0 + 0.09);
      gears[0] = plate(p, a, 0.78, 40.0, t);
      float fade = mix(1.0, 0.22, uCalm);
      for (int i = 2; i >= 0; i--) {
        vec4 g = gears[i];
        float shadow = smoothstep(0.09, -0.02, g.z) * 0.6;
        color = mix(color, shade, shadow * fade);
        float inside = smoothstep(0.003, -0.003, g.z);
        float brushed = 0.5 + 0.5 * sin(g.w * 190.0);
        vec3 face = metal * (0.86 + 0.1 * brushed * (1.0 - smoothstep(0.6, 1.6, fwidth(g.w * 190.0))) + 0.22 * max(0.0, dot(normalize(p - a + 0.001), light)));
        float lit = dot(g.xy, light);
        face = mix(face, lit > 0.0 ? edge : shade, clamp(abs(lit), 0.0, 1.0) * 0.8);
        color = mix(color, face, inside * fade);
      }
      // A lamp sweeps round the main gear.
      float angle = atan(p.y - a.y, p.x - a.x);
      float ringAt = length(p - a);
      float lamp = pow(0.5 + 0.5 * cos(angle - uTime * 0.9), 24.0);
      color += hot * stroke(ringAt - 0.9, 0.0025) * (0.16 + lamp * 0.95) * fade * mix(1.0, 0.8, uTone);
      float tick = stroke(sin(angle * 60.0), 0.1) * step(0.92, ringAt) * step(ringAt, 0.945);
      color = mix(color, edge, tick * 0.5 * fade);
      color *= mix(1.0 - 0.34 * smoothstep(0.5, 2.2, length(p)), 1.0, uTone);
      gl_FragColor = vec4(color, 1.0);
    }`,

  /* A wall of LEDs: the station board itself, with a train going past. */
  rail: /* glsl */ `
    uniform sampler2D uBoard;
    void main() {
      vec2 p = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);
      float rows = 108.0;
      vec2 grid = vec2((vUv.x - 0.5) * uAspect, vUv.y) * rows;
      vec2 cell = floor(grid), f = fract(grid) - 0.5;
      float y = cell.y;
      // Scroll by whole lamps: real boards do not glide.
      float step1 = floor(uTime * 21.0), step2 = floor(uTime * 34.0);
      vec3 lamp = vec3(0.0);
      // The texture is 1024 lamps wide: message on rows 0-31, train on 32-63.
      float top = 92.0;
      if (y < top && y >= top - 32.0)
        lamp = texture2D(uBoard, vec2(fract((cell.x + step1 + 0.5) / 1024.0), 1.0 - (top - y - 0.5) / 64.0)).rgb;
      float low = 34.0;
      if (y < low && y >= low - 32.0)
        lamp = texture2D(uBoard, vec2(fract((cell.x + step2 + 0.5) / 1024.0), 0.5 - (low - y - 0.5) / 64.0)).rgb;
      float on = max(lamp.r, max(lamp.g, lamp.b));
      // A finger on the glass: lamps near the pointer flicker up.
      float touch = exp(-length(p - uPointer * vec2(uAspect, 1.0)) * 5.0) * step(0.55, hash(cell + floor(uTime * 9.0)));
      float dotSize = length(f);
      float bead = 1.0 - smoothstep(0.34, 0.44, dotSize);
      float calm = mix(1.0, 0.1, uCalm);
      vec3 night = vec3(0.012, 0.036, 0.105);
      vec3 dark = night + vec3(0.022, 0.034, 0.075) * bead;
      dark += lamp * bead * calm;
      dark += lamp * exp(-dotSize * 2.2) * 0.16 * calm;
      dark += vec3(1.0, 0.75, 0.1) * bead * touch * 0.4 * (1.0 - on) * calm;
      // By day it is a flip-dot board: painted discs, dark blue on cream.
      vec3 day = vec3(0.985, 0.955, 0.87);
      day = mix(day, vec3(0.945, 0.9, 0.79), bead * 0.7);
      vec3 disc = mix(vec3(0.05, 0.16, 0.45), vec3(0.8, 0.12, 0.07), step(0.45, lamp.r - lamp.g));
      day = mix(day, disc, bead * step(0.2, on) * calm);
      day = mix(day, vec3(1.0, 0.75, 0.05), bead * touch * 0.7 * (1.0 - step(0.2, on)) * calm);
      vec3 color = mix(dark, day, uTone);
      gl_FragColor = vec4(color, 1.0);
    }`,

  /* Solder mask and gold traces; signals run outwards from the chip. */
  circuit: /* glsl */ `
    float segment(vec2 p, vec2 a, vec2 b) { vec2 h = b - a, q = p - a; return length(q - h * clamp(dot(q, h) / dot(h, h), 0.0, 1.0)); }
    // Every tile joins the middles of its sides, so traces always meet.
    vec2 tile(vec2 q, float id) {
      float d = 9.0, via = 9.0;
      if (id < 0.3) { d = min(segment(q, vec2(-0.5, 0.0), vec2(0.0, 0.5)), segment(q, vec2(0.5, 0.0), vec2(0.0, -0.5))); }
      else if (id < 0.6) { d = min(segment(q, vec2(-0.5, 0.0), vec2(0.0, -0.5)), segment(q, vec2(0.5, 0.0), vec2(0.0, 0.5))); }
      else if (id < 0.72) { d = segment(q, vec2(-0.5, 0.0), vec2(0.5, 0.0)); d = min(d, min(segment(q, vec2(0.0, 0.5), vec2(0.0, 0.24)), segment(q, vec2(0.0, -0.5), vec2(0.0, -0.24)))); via = min(length(q - vec2(0.0, 0.2)), length(q + vec2(0.0, 0.2))); }
      else if (id < 0.84) { d = segment(q, vec2(0.0, -0.5), vec2(0.0, 0.5)); d = min(d, min(segment(q, vec2(0.5, 0.0), vec2(0.24, 0.0)), segment(q, vec2(-0.5, 0.0), vec2(-0.24, 0.0)))); via = min(length(q - vec2(0.2, 0.0)), length(q + vec2(0.2, 0.0))); }
      else { d = min(segment(q, vec2(-0.5, 0.0), vec2(-0.2, 0.0)), min(segment(q, vec2(0.5, 0.0), vec2(0.2, 0.0)), min(segment(q, vec2(0.0, 0.5), vec2(0.0, 0.2)), segment(q, vec2(0.0, -0.5), vec2(0.0, -0.2))))); via = min(min(length(q - vec2(0.16, 0.0)), length(q + vec2(0.16, 0.0))), min(length(q - vec2(0.0, 0.16)), length(q + vec2(0.0, 0.16)))); }
      return vec2(d, via);
    }
    void main() {
      vec2 p = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);
      vec2 halo = uHalo * vec2(uAspect, 1.0);
      vec2 g = p * 5.2 + uPointer * 0.08;
      vec2 cell = floor(g), q = fract(g) - 0.5;
      vec2 hit = tile(q, hash(cell + 3.7));
      float w = fwidth(g.x);
      float trace = 1.0 - smoothstep(0.045, 0.045 + w * 1.4, hit.x);
      float under = 1.0 - smoothstep(0.075, 0.13, hit.x);
      float pad = 1.0 - smoothstep(0.1, 0.1 + w * 1.4, hit.y);
      float drill = 1.0 - smoothstep(0.045, 0.045 + w * 1.4, hit.y);
      vec3 mask = mix(vec3(0.115, 0.03, 0.2), vec3(0.925, 0.9, 0.955), uTone);
      vec3 copper = mix(vec3(0.21, 0.07, 0.34), vec3(0.83, 0.77, 0.9), uTone);
      vec3 gold = mix(vec3(0.93, 0.7, 0.32), vec3(0.72, 0.47, 0.08), uTone);
      vec3 signal = mix(vec3(0.42, 1.0, 0.78), vec3(0.0, 0.48, 0.36), uTone);
      float fade = mix(1.0, 0.3, uCalm);
      vec3 color = mask + (noise(p * 160.0) - 0.5) * 0.012;
      // Wide copper pours under some parts of the board.
      color = mix(color, copper, smoothstep(0.52, 0.56, noise(p * 1.3 + 4.0)) * 0.35 * fade);
      color = mix(color, color * mix(0.6, 0.94, uTone), under * 0.6 * fade);
      color = mix(color, copper * mix(1.45, 0.86, uTone), trace * fade);
      color = mix(color, gold, pad * fade);
      color = mix(color, mask * 0.35, drill * fade);
      // Pulses: rings leaving the chip, visible only on the traces they cross.
      float r = length(p - halo);
      float wave = pow(0.5 + 0.5 * sin(r * 9.0 - uTime * 2.6 + hash(cell) * 2.4), 14.0);
      float reachOut = smoothstep(2.6, 0.2, r);
      color = mix(color, signal, trace * wave * reachOut * fade);
      color += signal * under * wave * reachOut * 0.13 * fade * (1.0 - uTone);
      // The chip's footprint: rows of gold pins around the orb.
      vec2 c = abs(p - halo);
      float body = max(c.x, c.y);
      float along = c.x > c.y ? (p - halo).y : (p - halo).x;
      float pins = step(abs(fract(along * 11.0) - 0.5), 0.27) * step(0.64, body) * step(body, 0.74) * step(min(c.x, c.y), 0.59);
      color = mix(color, gold, pins * fade);
      float outline = 1.0 - smoothstep(0.004, 0.004 + fwidth(body) * 1.5, abs(body - 0.8));
      color = mix(color, mix(vec3(0.94, 0.9, 1.0), vec3(0.2, 0.08, 0.32), uTone), outline * 0.75 * fade);
      vec3 still = mix(vec3(0.085, 0.024, 0.15), vec3(0.945, 0.925, 0.965), uTone);
      gl_FragColor = vec4(mix(color, still, uCalm * 0.55), 1.0);
    }`,
};

/** The rail board's picture: one lamp per pixel, 1024 x 64, drawn once. */
export function boardTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 64;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, 1024, 64);

  // Row one: the announcement.
  const write = () => {
    pen.fillStyle = "#000";
    pen.fillRect(0, 0, 1024, 32);
    pen.font = '900 27px "Anek Latin", "Arial Narrow", Arial, sans-serif';
    pen.textBaseline = "middle";
    let x = 6;
    for (const [text, color] of [["NOW ARRIVING", "#ffb000"], ["CUSTOMERS", "#ff3b1f"], ["PLATFORM 1", "#ffb000"], ["MIND THE SCROLL", "#36d17c"]]) {
      pen.fillStyle = color;
      pen.fillText(text, x, 17, 236);
      x += 256;
    }
  };
  write();

  // Row two: an electric locomotive and its coaches, then open track.
  const box = (x, y, w, h, color) => {
    pen.fillStyle = color;
    pen.fillRect(x, 32 + y, w, h);
  };
  const wheels = (x, n, gap) => {
    for (let i = 0; i < n; i++) {
      pen.fillStyle = "#8b93a5";
      pen.beginPath();
      pen.arc(x + i * gap, 32 + 25, 3, 0, Math.PI * 2);
      pen.fill();
    }
  };
  box(0, 29, 1024, 1, "#6f7688");
  for (let x = 0; x < 1024; x += 8) box(x, 30, 4, 1, "#4a5063");
  box(0, 1, 1024, 1, "#39405a");
  // The engine faces left, the way it travels.
  pen.fillStyle = "#e0301e";
  pen.beginPath();
  pen.moveTo(70, 54); pen.lineTo(70, 47); pen.lineTo(80, 39); pen.lineTo(150, 39); pen.lineTo(150, 54);
  pen.fill();
  box(70, 17, 80, 3, "#ffd21f");
  box(83, 9, 9, 6, "#bfe6ff");
  for (let x = 98; x < 144; x += 11) box(x, 10, 7, 5, "#7b1a12");
  box(70, 14, 3, 2, "#ffffff");
  pen.strokeStyle = "#c9d0de";
  pen.lineWidth = 1.2;
  pen.beginPath(); pen.moveTo(108, 39); pen.lineTo(118, 34); pen.lineTo(128, 39); pen.stroke();
  wheels(80, 3, 8); wheels(124, 3, 8);
  for (let i = 0; i < 6; i++) {
    const x = 156 + i * 92;
    box(x, 8, 86, 14, i % 3 === 2 ? "#e07a1a" : "#2f6fe0");
    box(x, 17, 86, 2, "#f3ead2");
    for (let k = 0; k < 8; k++) box(x + 5 + k * 10, 10, 6, 4, "#ffdf7a");
    box(x - 6, 20, 6, 1, "#8b93a5");
    wheels(x + 10, 2, 8); wheels(x + 66, 2, 8);
  }
  for (const x of [770, 890, 990]) {
    // Signals along the empty stretch.
    box(x, 8, 2, 21, "#6f7688");
    box(x - 2, 4, 6, 10, "#20263a");
    box(x - 1, 5, 4, 3, "#36d17c");
    box(x - 1, 10, 4, 3, "#5a1c14");
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.wrapS = THREE.RepeatWrapping;
  // The lettering waits for its font, then is drawn again.
  document.fonts?.load('900 27px "Anek Latin"').then(() => {
    write();
    texture.needsUpdate = true;
  }, () => {});
  return texture;
}

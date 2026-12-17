/** Environments for the truck, sea, arcade and cinema designs. See backdrops.js. */
export const sceneFragments = {
  /* A lotus the size of a wall, the way it is painted on a tailgate. */
  truck: /* glsl */ `
    // One ring of petals: x = inside, y = outline.
    vec2 petals(float r, float a, float n, float from, float to, float w) {
      float k = abs(fract(a / (2.0 * PI) * n) - 0.5) * 2.0;
      float tip = from + (to - from) * (1.0 - pow(k, 2.4));
      float d = r - tip;
      return vec2(smoothstep(w, -w, d), stroke(d, 0.006));
    }
    void main() {
      vec2 p = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);
      vec2 q = p - uHalo * vec2(uAspect, 1.0);
      float r = length(q), a = atan(q.y, q.x) + PI, t = uTime * 0.05, w = fwidth(r);
      float show = mix(1.0, 0.0, smoothstep(0.1, 0.9, uCalm));
      vec3 ground = mix(vec3(0.036, 0.205, 0.145), vec3(1.0, 0.925, 0.755), uTone);
      vec3 deep = mix(vec3(0.026, 0.155, 0.115), vec3(1.0, 0.86, 0.56), uTone);
      vec3 color = mix(ground, deep, step(0.5, fract(a / (2.0 * PI) * 18.0 + t * 0.3)) * mix(0.75, 0.35, uCalm));
      vec3 edge = mix(vec3(0.02, 0.09, 0.07), vec3(0.42, 0.04, 0.1), uTone);
      vec3 inks[5];
      inks[0] = mix(vec3(0.0, 0.48, 0.44), vec3(0.0, 0.62, 0.58), uTone);
      inks[1] = vec3(1.0, 0.95, 0.85);
      inks[2] = vec3(1.0, 0.24, 0.5);
      inks[3] = vec3(1.0, 0.79, 0.08);
      inks[4] = vec3(0.83, 0.07, 0.18);
      float outer[5]; outer[0] = 1.62; outer[1] = 1.36; outer[2] = 1.18; outer[3] = 0.92; outer[4] = 0.7;
      float inner[5]; inner[0] = 1.2; inner[1] = 0.94; inner[2] = 0.84; inner[3] = 0.64; inner[4] = 0.46;
      float count[5]; count[0] = 20.0; count[1] = 16.0; count[2] = 16.0; count[3] = 12.0; count[4] = 12.0;
      for (int i = 0; i < 5; i++) {
        float grow = 0.35 + 0.65 * show;
        float way = mod(float(i), 2.0) * 2.0 - 1.0;
        vec2 ring = petals(r / grow, a + t * way + float(i) * 0.2, count[i], inner[i], outer[i], w);
        color = mix(color, inks[i], ring.x * show * mix(0.9, 0.95, uTone));
        color = mix(color, edge, ring.y * show * 0.8);
      }
      // Darker towards the copy and the floor.
      color *= 1.0 - smoothstep(0.5, 2.4, r) * mix(0.34, 0.0, uTone);
      gl_FragColor = vec4(color, 1.0);
    }`,

  /* Sunlight through water, a reef on the floor. */
  sea: /* glsl */ `
    float caustic(vec2 p, float t) {
      float v = 0.0;
      for (int i = 0; i < 3; i++) {
        p += vec2(sin(p.y * 1.7 + t), cos(p.x * 1.5 - t * 0.8)) * 0.55;
        v += 1.0 / (0.2 + abs(sin(p.x * 1.3) + cos(p.y * 1.3)) * 4.0);
        p = p * 1.4 + 1.7;
      }
      return v / 9.0;
    }
    void main() {
      vec2 p = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);
      vec2 halo = uHalo * vec2(uAspect, 1.0);
      float y = vUv.y, calm = mix(1.0, 0.36, uCalm);
      vec3 dark = mix(vec3(0.004, 0.055, 0.115), vec3(0.015, 0.2, 0.31), smoothstep(0.0, 1.1, y + 0.25 * (1.0 - length(p - halo)) * calm));
      vec3 light = mix(vec3(0.71, 0.925, 0.9), vec3(0.94, 1.0, 0.985), smoothstep(0.0, 1.0, y));
      vec3 color = mix(dark, light, uTone);
      // Shafts of light leaning with the swell.
      float lean = p.x + (1.0 - y) * 0.75 + uPointer.x * 0.06;
      float shaft = noise(vec2(lean * 2.4, uTime * 0.13)) * noise(vec2(lean * 5.7 + 4.0, uTime * 0.21));
      color += mix(vec3(0.16, 0.6, 0.62), vec3(0.5), uTone) * smoothstep(0.16, 0.7, shaft) * smoothstep(0.1, 1.15, y) * calm * mix(0.62, 0.4, uTone);
      float net = caustic(p * 1.6 + vec2(0.0, uTime * 0.04), uTime * 0.35);
      color += mix(vec3(0.2, 0.66, 0.62), vec3(0.35, 0.5, 0.5), uTone) * pow(net, 1.6) * smoothstep(0.35, 1.2, y) * calm * 0.75;
      // The reef: two ridges, weed and fan coral.
      vec3 nearInk = mix(vec3(0.003, 0.035, 0.075), vec3(0.17, 0.53, 0.56), uTone);
      vec3 farInk = mix(vec3(0.006, 0.085, 0.15), vec3(0.47, 0.78, 0.77), uTone);
      for (int i = 0; i < 2; i++) {
        float f = float(i);
        float x = p.x * (1.0 + f * 0.5) + f * 7.3;
        float ridge = mix(0.17, 0.085, f) + noise(vec2(x * 1.1, 3.0)) * 0.12 - uCalm * 0.12;
        float slot = floor(x * 6.0), u = fract(x * 6.0) - 0.5, id = hash(vec2(slot, 8.0 + f));
        float h = y - ridge, tall = 0.1 + id * 0.26;
        float bend = sin(uTime * 0.9 + slot + h * 12.0) * h * 1.2;
        float blade = smoothstep(0.02, 0.0, abs(u + bend) - 0.13 * (1.0 - h / tall) * (0.7 + 0.3 * sin(h * 70.0 + slot))) * step(h, tall) * step(0.42, id);
        // Weed stays low and faint where the copy sits.
        blade *= uAspect < 0.9 ? 0.25 : mix(0.16, 1.0, smoothstep(-0.25, 0.35, p.x / uAspect));
        float mass = max(smoothstep(0.004, -0.004, h), blade);
        color = mix(color, mix(farInk, nearInk, f), mass * mix(1.0, 0.75, uCalm));
      }
      gl_FragColor = vec4(color, 1.0);
    }`,

  /* A side-scroller drawn on a coarse grid. */
  arcade: /* glsl */ `
    void main() {
      float rows = 116.0;
      vec2 px = floor(vec2((vUv.x - 0.5) * uAspect, vUv.y) * rows);
      float calm = smoothstep(0.15, 0.85, uCalm), y = px.y / rows;
      float frame = floor(uTime * 12.0);
      vec3 night0 = vec3(0.141, 0.086, 0.137), night1 = vec3(0.33, 0.13, 0.36), night2 = vec3(0.93, 0.31, 0.37);
      vec3 day0 = vec3(0.75, 0.902, 1.0), day1 = vec3(0.62, 0.855, 1.0), day2 = vec3(0.93, 0.975, 1.0);
      // Sky in flat bands with a dithered seam.
      float band = y * 7.0 + mod(px.x + px.y, 2.0) * 0.32;
      float level = floor(band) / 7.0;
      vec3 night = mix(mix(night2, night1, smoothstep(0.1, 0.42, level)), night0, smoothstep(0.35, 0.8, level));
      vec3 day = mix(day2, day1, smoothstep(0.1, 0.8, level));
      vec3 color = mix(mix(night, night0, calm), mix(day, day0, calm), uTone);
      // Stars by night.
      float spark = step(0.9965, hash(px)) * step(0.35, fract(hash(px + 9.0) + floor(uTime * 2.0) * 0.23)) * step(0.4, y);
      color = mix(color, vec3(1.0, 0.95, 0.75), spark * (1.0 - uTone));
      // A huge striped sun, or the same disc pale by day.
      vec2 sun = (px / rows - vec2(uHalo.x * 0.5 * uAspect, 0.5 + uHalo.y * 0.5));
      float disc = step(length(sun), 0.33) * step(0.28, fract((sun.y + 0.5) * 11.0) + step(0.0, sun.y));
      color = mix(color, mix(mix(vec3(1.0, 0.3, 0.42), vec3(1.0, 0.85, 0.23), clamp(sun.y * 1.6 + 0.55, 0.0, 1.0)), vec3(1.0, 0.98, 0.9), uTone), disc * (1.0 - calm));
      // Clouds.
      for (int i = 0; i < 2; i++) {
        float f = float(i), x = px.x + frame * (0.35 + f * 0.3);
        float cell = floor(x / 62.0), u = mod(x, 62.0) - 31.0, id = hash(vec2(cell, f + 2.0));
        float cy = floor((0.6 + id * 0.3) * rows) , v = px.y - cy;
        float puff = max(step(abs(u), 13.0) * step(abs(v), 2.0), max(step(abs(u + 2.0), 7.0) * step(abs(v - 4.0), 2.0), step(abs(u - 4.0), 4.0) * step(abs(v - 7.0), 1.5)));
        color = mix(color, mix(vec3(0.5, 0.2, 0.46), vec3(1.0), uTone), puff * step(0.35, id) * (1.0 - calm) * mix(0.75, 1.0, uTone));
      }
      // Hills, then the ground the visitor runs on.
      float drop = calm * 46.0;
      for (int i = 0; i < 2; i++) {
        float f = float(i), x = px.x + frame * (0.5 + f * 0.9) + f * 40.0;
        float n = floor((sin(x * 0.045) * 0.5 + sin(x * 0.11 + 2.0) * 0.22 + 0.7) * mix(26.0, 13.0, f) / 2.0) * 2.0 + 17.0 - drop;
        vec3 hill = mix(mix(vec3(0.36, 0.14, 0.4), vec3(0.22, 0.1, 0.28), f), mix(vec3(0.55, 0.85, 0.6), vec3(0.28, 0.72, 0.42), f), uTone);
        float lip = step(n - 2.0, px.y);
        color = mix(color, hill + lip * 0.1, step(px.y, n));
      }
      float x = px.x + frame * 2.2, top = 13.0 - drop;
      vec2 brick = vec2(mod(x + mod(floor(px.y / 5.0), 2.0) * 5.0, 10.0), mod(px.y, 5.0));
      vec3 clay = mix(vec3(0.72, 0.28, 0.3), vec3(0.84, 0.5, 0.32), uTone);
      vec3 ground = mix(clay, clay * 0.55, max(step(brick.x, 0.5), step(brick.y, 0.5)));
      ground = mix(ground, mix(vec3(0.19, 0.79, 0.43), vec3(0.2, 0.7, 0.36), uTone), step(top - 3.0 + mod(floor(x / 2.0), 2.0), px.y));
      color = mix(color, ground, step(px.y, top));
      gl_FragColor = vec4(color, 1.0);
    }`,

  /* The screen at the end of the hall, with the curtains drawn aside. */
  cinema: /* glsl */ `
    void main() {
      vec2 p = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);
      vec2 halo = uHalo * vec2(uAspect, 1.0);
      float y = vUv.y, calm = smoothstep(0.1, 0.9, uCalm);
      vec3 hall = mix(vec3(0.085, 0.036, 0.044), vec3(0.985, 0.88, 0.825), uTone);
      vec3 warm = mix(vec3(0.43, 0.16, 0.1), vec3(1.0, 0.975, 0.92), uTone);
      vec2 q = p - halo;
      float r = length(q * vec2(1.0, 1.12));
      vec3 color = mix(hall, warm, smoothstep(1.35, 0.1, r) * 0.85 * (1.0 - calm));
      // Two follow-spots meet on the star of the show.
      for (int i = 0; i < 2; i++) {
        float s = float(i) * 2.0 - 1.0;
        vec2 lamp = vec2(s * uAspect * 0.98, 1.35);
        vec2 aim = halo + vec2(sin(uTime * 0.4 + s) * 0.07, 0.0) - lamp;
        vec2 v = p - lamp;
        float along = dot(v, normalize(aim)), off = abs(v.x * aim.y - v.y * aim.x) / length(aim);
        float cone = smoothstep(0.26, 0.0, off / max(0.15, along)) * step(0.0, along);
        float dust = 0.75 + 0.5 * noise(p * 7.0 + vec2(uTime * 0.3, uTime * 0.12));
        color += mix(vec3(0.62, 0.42, 0.2), vec3(0.16, 0.1, 0.02), uTone) * cone * dust * (1.0 - calm) * smoothstep(2.6, 0.2, along) * 0.75;
      }
      // Sunburst of the old posters, very faint.
      float rays = step(0.5, fract(atan(q.y, q.x) / (2.0 * PI) * 22.0 + uTime * 0.008));
      color += mix(vec3(0.05, 0.016, 0.016), vec3(-0.035, -0.07, -0.07), uTone) * rays * smoothstep(0.3, 0.8, r) * (1.0 - calm * 0.75);
      // Curtains.
      float edge = uAspect - abs(p.x);
      float pulled = mix(0.2, 0.0, calm) * uAspect * (0.75 + 0.5 * pow(abs(y - 0.35), 1.5));
      float fold = edge / max(0.001, pulled);
      float sway = sin(y * 3.0 + uTime * 0.7) * 0.05;
      float lit = 0.5 + 0.5 * cos((fold + sway) * 26.0);
      vec3 velvet = mix(vec3(0.17, 0.01, 0.035), vec3(0.78, 0.1, 0.17), pow(lit, 1.7));
      velvet = mix(velvet, velvet * 1.12 + 0.03, uTone);
      velvet *= 0.72 + 0.4 * y;
      color = mix(color, color * 0.4, smoothstep(1.45, 1.0, fold) * 0.6 * (1.0 - uTone * 0.5) * (1.0 - calm));
      color = mix(color, velvet, smoothstep(1.01, 0.99, fold) * (1.0 - calm));
      gl_FragColor = vec4(color, 1.0);
    }`,
};

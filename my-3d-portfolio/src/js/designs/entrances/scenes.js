/**
 * One entrance per design, painted on a full-screen canvas.
 *
 * Each maker gets the size once and returns draw(x, f). A frame `f` carries
 *   c     0..1  how far the scene has closed over the page
 *   o     0..1  how far it has opened again
 *   t     seconds since it began, for anything that keeps moving
 *   word  a short greeting, `font` the design's own typeface
 *   ground, accent, second  the design's colours
 * At c = 1, o = 0 every pixel must be covered; at o = 1 nothing may be left.
 */
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (v, a, b) => clamp((v - a) / (b - a));
const mix = (a, b, v) => a + (b - a) * v;
const out = (v) => 1 - (1 - v) ** 3;
const inn = (v) => v ** 3;
const io = (v) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
const back = (v) => 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2;
const seeds = (n, k = 4) => {
  let s = 91;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, () => Array.from({ length: k }, next));
};
const rgba = (hex, a) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",")},${a})`;

function words(x, text, font, size, px, py, color, { stroke, width = 0, max = Infinity, align = "center" } = {}) {
  x.textAlign = align;
  x.textBaseline = "middle";
  x.font = font(size);
  const wide = x.measureText(text).width;
  if (wide > max) x.font = font((size * max) / wide);
  if (stroke) {
    x.strokeStyle = stroke;
    x.lineWidth = width;
    x.lineJoin = "round";
    x.strokeText(text, px, py);
  }
  x.fillStyle = color;
  x.fillText(text, px, py);
}
/** Cut whatever `path` draws out of everything painted so far. */
function cut(x, path) {
  x.save();
  x.globalCompositeOperation = "destination-out";
  x.fillStyle = "#000";
  x.beginPath();
  path();
  x.fill();
  x.restore();
}
const circle = (x, cx, cy, r) => {
  x.beginPath();
  x.arc(cx, cy, Math.max(0, r), 0, TAU);
};
const star = (x, cx, cy, n, r1, r2, turn = 0) => {
  for (let i = 0; i < n * 2; i++) {
    const a = turn + (i / (n * 2)) * TAU;
    const r = i % 2 ? r2 : r1;
    x[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  x.closePath();
};

/* Light speed into a glass orb, which grows until you are inside it. */
const original = (w, h) => {
  const far = Math.hypot(w, h) / 2;
  const s = Math.min(w, h);
  const stars = seeds(210);
  return (x, { c, o, t, word, font }) => {
    const [cx, cy] = [w / 2, h / 2];
    circle(x, cx, cy, far * 1.05 * inn(clamp(c * 1.04)));
    x.save();
    x.clip();
    const sky = x.createRadialGradient(cx, cy, 0, cx, cy, far);
    sky.addColorStop(0, "#0b2d63");
    sky.addColorStop(0.5, "#0a0b2a");
    sky.addColorStop(1, "#050508");
    x.fillStyle = sky;
    x.fillRect(0, 0, w, h);
    x.lineCap = "round";
    const speed = 0.35 + c * 0.9 + o * 2;
    for (const [a, r, v, k] of stars) {
      const p = (r + t * speed * (0.4 + v * 0.6)) % 1;
      const d = p * p * far * 1.1;
      const l = (10 + p * 220) * (0.3 + c);
      x.strokeStyle = k < 0.5 ? "#e9f7ff" : k < 0.8 ? "#29d9ff" : "#f84f8f";
      x.globalAlpha = Math.min(1, p * 2.4);
      x.lineWidth = 0.6 + p * 3.4;
      x.beginPath();
      x.moveTo(cx + Math.cos(a * TAU) * (d + 12), cy + Math.sin(a * TAU) * (d + 12));
      x.lineTo(cx + Math.cos(a * TAU) * (d + l), cy + Math.sin(a * TAU) * (d + l));
      x.stroke();
    }
    x.globalAlpha = 1;
    x.restore();

    // The orb.
    const r = s * (0.05 + 0.16 * back(seg(c, 0.2, 1))) * (1 + inn(o) * 8);
    if (c > 0.2 && r < far * 1.3) {
      const glass = x.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.05, cx, cy, r);
      glass.addColorStop(0, "#7ee9ff");
      glass.addColorStop(0.25, "#123a7a");
      glass.addColorStop(0.75, "#090a1f");
      glass.addColorStop(0.95, "#7a2bd6");
      glass.addColorStop(1, "#f84f8f");
      x.fillStyle = glass;
      circle(x, cx, cy, r);
      x.fill();
      x.strokeStyle = "rgba(255,255,255,0.85)";
      x.lineWidth = r * 0.06;
      x.beginPath();
      x.arc(cx, cy, r * 0.76, -2.7, -2.0);
      x.stroke();
      if (o < 0.25) words(x, word, font, s * 0.05, cx, cy + r + s * 0.09, `rgba(255,255,255,${seg(c, 0.6, 1) * (1 - o * 4)})`, { max: w * 0.86 });
    }
    if (o > 0) {
      const hole = inn(o) * far * 1.25;
      cut(x, () => x.arc(cx, cy, hole, 0, TAU));
      [["#29d9ff", 1, 26], ["#ffffff", 1.03, 8], ["#f84f8f", 1.08, 18]].forEach(([color, k, l]) => {
        x.strokeStyle = color;
        x.lineWidth = l * (1 - o) + 1;
        x.globalAlpha = 1 - o;
        circle(x, cx, cy, hole * k);
        x.stroke();
      });
      x.globalAlpha = 1;
    }
  };
};

/* Two carved temple doors meet, the sun wheel turns, and they swing open. */
const garud = (w, h) => {
  const s = Math.min(w, h);
  const door = (x, side, { t, ground, accent, second }) => {
    const half = w / 2 + 1;
    const g = x.createLinearGradient(0, 0, half, 0);
    g.addColorStop(0, "#021a1d");
    g.addColorStop(0.5, "#0b4a4e");
    g.addColorStop(1, ground);
    x.fillStyle = g;
    x.fillRect(0, 0, half, h);
    x.strokeStyle = accent;
    const pad = s * 0.035;
    x.lineWidth = 3;
    x.strokeRect(pad, pad, half - pad * 2, h - pad * 2);
    x.lineWidth = 1;
    x.strokeRect(pad * 1.5, pad * 1.5, half - pad * 3, h - pad * 3);
    // Rows of studs, and an arched panel above and below the wheel.
    x.fillStyle = accent;
    for (let i = 0; i < 12; i++)
      for (const y of [pad * 2.6, h - pad * 2.6]) {
        circle(x, pad * 2.6 + ((half - pad * 5.2) * i) / 11, y, s * 0.008);
        x.fill();
      }
    const aw = half * 0.5;
    const ax = half * 0.16;
    for (const ay of [h * 0.13, h * 0.64]) {
      const ah = h * 0.23;
      const [mx, spring] = [ax + aw / 2, ay + ah * 0.5];
      const on = (a, k) => [mx + Math.cos(a) * (aw / 2) * k, spring + Math.sin(a) * ah * 0.5 * k];
      x.beginPath();
      x.moveTo(ax, ay + ah);
      x.lineTo(ax, spring);
      for (let i = 1; i <= 7; i++) x.quadraticCurveTo(...on(Math.PI + ((i - 0.5) / 7) * Math.PI, 1.22), ...on(Math.PI + (i / 7) * Math.PI, 1));
      x.lineTo(ax + aw, ay + ah);
      x.closePath();
      x.fillStyle = rgba(second, 0.75);
      x.fill();
      x.lineWidth = 2.5;
      x.stroke();
      // A lamp burning in the niche.
      x.fillStyle = accent;
      x.beginPath();
      x.ellipse(mx, ay + ah * 0.86, aw * 0.13, ah * 0.07, 0, 0, Math.PI);
      x.fill();
      x.fillStyle = "#ffe9a8";
      x.beginPath();
      x.moveTo(mx, ay + ah * 0.52);
      x.quadraticCurveTo(mx + aw * 0.09, ay + ah * 0.76, mx, ay + ah * 0.83);
      x.quadraticCurveTo(mx - aw * 0.09, ay + ah * 0.76, mx, ay + ah * 0.52);
      x.fill();
    }
    // Half of the wheel sits on each door.
    x.save();
    x.beginPath();
    x.rect(0, 0, half, h);
    x.clip();
    x.translate(half, h / 2);
    x.rotate(side * t * 0.8);
    for (const [n, r, l, color] of [[24, 0.3, 0.1, accent], [16, 0.2, 0.09, second], [12, 0.12, 0.07, accent]]) {
      x.fillStyle = color;
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate((i / n) * TAU);
        x.beginPath();
        x.ellipse(s * r, 0, s * l * 0.5, s * l * 0.24, 0, 0, TAU);
        x.fill();
        x.restore();
      }
      x.strokeStyle = accent;
      x.lineWidth = 2;
      circle(x, 0, 0, s * (r - l * 0.62));
      x.stroke();
    }
    x.fillStyle = "#fff1c9";
    circle(x, 0, 0, s * 0.045);
    x.fill();
    x.restore();
  };
  return (x, f) => {
    const shut = out(f.c);
    const swing = io(f.o);
    const thin = Math.cos((swing * Math.PI) / 2);
    if (f.o > 0) {
      const light = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.6);
      light.addColorStop(0, `rgba(255,236,178,${0.95 * (1 - f.o)})`);
      light.addColorStop(1, "rgba(233,169,63,0)");
      x.fillStyle = light;
      x.fillRect(0, 0, w, h);
    }
    if (f.o >= 1) return;
    for (const side of [1, -1]) {
      x.save();
      if (side < 0) {
        x.translate(w, 0);
        x.scale(-1, 1);
      }
      x.translate(-(1 - shut) * (w / 2 + 2), 0);
      // Hinged at the outer edge, leaning towards the viewer as it opens.
      x.transform(Math.max(0.001, thin), -0.16 * swing, 0, 1, 0, 0);
      door(x, side, f);
      x.fillStyle = `rgba(0,0,0,${swing * 0.5})`;
      x.fillRect(0, 0, w / 2 + 1, h);
      x.restore();
    }
  };
};

/* Toothed steel plates bite together and a gear turns the lock. */
const yantra = (w, h) => {
  const s = Math.min(w, h);
  const tooth = Math.max(60, w / 14);
  const depth = tooth * 0.55;
  const plate = (x, accent) => {
    const g = x.createLinearGradient(0, -h * 0.5, 0, depth);
    g.addColorStop(0, "#15191b");
    g.addColorStop(0.75, "#3c454a");
    g.addColorStop(1, "#7b878d");
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(-tooth, -h);
    x.lineTo(-tooth, 0);
    for (let i = -1; i <= w / tooth + 1; i++) {
      const at = i * tooth;
      x.lineTo(at + tooth * 0.08, -depth / 2);
      x.lineTo(at + tooth * 0.2, depth / 2);
      x.lineTo(at + tooth * 0.42, depth / 2);
      x.lineTo(at + tooth * 0.54, -depth / 2);
    }
    x.lineTo(w + tooth, -h);
    x.closePath();
    x.fill();
    x.strokeStyle = "#0b0d0e";
    x.lineWidth = 3;
    x.stroke();
    // Hazard stripe and bolts.
    x.save();
    x.beginPath();
    x.rect(0, -depth * 1.7, w, depth * 0.5);
    x.clip();
    x.fillStyle = "#0b0d0e";
    x.fillRect(0, -depth * 1.7, w, depth * 0.5);
    x.fillStyle = accent;
    for (let i = -1; i < w / 30 + 2; i++) {
      x.beginPath();
      x.moveTo(i * 46, -depth * 1.2);
      x.lineTo(i * 46 + 23, -depth * 1.2);
      x.lineTo(i * 46 + 43, -depth * 1.7);
      x.lineTo(i * 46 + 20, -depth * 1.7);
      x.fill();
    }
    x.restore();
    for (let i = 0; i < w / 150; i++) {
      x.fillStyle = "#0b0d0e";
      circle(x, 60 + i * 150, -depth * 2.6, 11);
      x.fill();
      x.fillStyle = "#9aa6ab";
      circle(x, 59 + i * 150, -depth * 2.6 - 1, 8);
      x.fill();
    }
  };
  return (x, { c, o, t, accent, word, font }) => {
    const shut = 1 - (1 - c) ** 2 + Math.sin(seg(c, 0.8, 1) * Math.PI) * 0.015;
    const part = io(seg(o, 0.28, 1));
    const gap = (1 - shut + part) * (h / 2 + depth);
    for (const side of [1, -1]) {
      x.save();
      x.translate(0, h / 2);
      if (side < 0) {
        x.translate(tooth * 0.46, 0);
        x.scale(1, -1);
      }
      x.translate(0, -gap);
      plate(x, accent);
      x.restore();
    }
    // Fill the hairline where the plates meet.
    if (gap < 1) {
      x.globalCompositeOperation = "destination-over";
      x.fillStyle = "#15191b";
      x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = "source-over";
    }
    const seen = back(seg(c, 0.55, 1)) * (1 - seg(o, 0.28, 0.6));
    if (seen <= 0.01) return;
    const r = s * 0.2 * seen;
    x.save();
    x.translate(w / 2, h / 2);
    x.save();
    x.rotate(t * 0.5 + io(seg(o, 0, 0.32)) * 3.4);
    x.beginPath();
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * TAU;
      const k = i % 4 < 2 ? r * 1.13 : r * 0.96;
      x[i ? "lineTo" : "moveTo"](Math.cos(a) * k, Math.sin(a) * k);
    }
    x.closePath();
    x.fillStyle = "#c3ced3";
    x.fill();
    x.strokeStyle = "#0b0d0e";
    x.lineWidth = 4;
    x.stroke();
    x.fillStyle = "#20262a";
    for (let i = 0; i < 6; i++) {
      circle(x, Math.cos((i / 6) * TAU) * r * 0.66, Math.sin((i / 6) * TAU) * r * 0.66, r * 0.15);
      x.fill();
    }
    x.restore();
    x.fillStyle = o > 0.02 ? accent : "#0b0d0e";
    circle(x, 0, 0, r * 0.42);
    x.fill();
    x.restore();
    words(x, word, font, s * 0.055, w / 2, h / 2 + s * 0.31, rgba("#ffffff", clamp(seen)), { stroke: rgba("#0b0d0e", clamp(seen)), width: 12, max: w * 0.86 });
  };
};

/* A train fills the platform and leaves; the page was standing behind it. */
const rail = (w, h) => {
  const nose = h * 0.55;
  const coach = Math.max(w * 0.62, h * 0.95);
  return (x, { c, o, t, word, font, accent }) => {
    const front = mix(w + 20, -nose - 20, out(c) ** 1.3);
    const tail = mix(w + 20, -60, inn(o) * 0.35 + o * 0.65);
    const run = -((t * w * 1.35) % coach);
    x.save();
    x.beginPath();
    // Nose on the left, flat end on the right.
    x.moveTo(front + nose, 0);
    x.quadraticCurveTo(front + nose * 0.1, h * 0.18, front, h * 0.72);
    x.lineTo(front + nose * 0.1, h);
    x.lineTo(tail, h);
    x.lineTo(tail, 0);
    x.closePath();
    x.clip();
    x.fillStyle = "#1f56c4";
    x.fillRect(0, 0, w, h);
    const sheen = x.createLinearGradient(0, 0, 0, h);
    sheen.addColorStop(0, "rgba(255,255,255,0.28)");
    sheen.addColorStop(0.2, "rgba(255,255,255,0)");
    sheen.addColorStop(1, "rgba(3,10,40,0.55)");
    for (let at = run - coach; at < w + coach; at += coach) {
      // Windows with the lamps on, a door, and the gap between coaches.
      for (let i = 0; i < 4; i++) {
        const wx = at + coach * (0.07 + i * 0.17);
        x.fillStyle = "#0a1c4a";
        x.fillRect(wx - 8, h * 0.2 - 8, coach * 0.13 + 16, h * 0.3 + 16);
        const lamp = x.createLinearGradient(0, h * 0.2, 0, h * 0.5);
        lamp.addColorStop(0, "#fff3c4");
        lamp.addColorStop(1, "#ffc94d");
        x.fillStyle = lamp;
        x.fillRect(wx, h * 0.2, coach * 0.13, h * 0.3);
        x.fillStyle = "rgba(20,30,70,0.8)";
        circle(x, wx + coach * (0.04 + (i % 3) * 0.02), h * 0.41, h * 0.045);
        x.fill();
        x.fillRect(wx + coach * (0.04 + (i % 3) * 0.02) - h * 0.07, h * 0.45, h * 0.14, h * 0.05);
      }
      x.fillStyle = "#e0301e";
      x.fillRect(at + coach * 0.79, h * 0.14, coach * 0.12, h * 0.74);
      x.fillStyle = "#ffe9a3";
      x.fillRect(at + coach * 0.81, h * 0.2, coach * 0.08, h * 0.26);
      x.fillStyle = "#050b22";
      x.fillRect(at + coach * 0.97, 0, coach * 0.03, h);
    }
    x.fillStyle = accent;
    x.fillRect(0, h * 0.585, w, h * 0.035);
    x.fillStyle = "#f3ead2";
    x.fillRect(0, h * 0.63, w, h * 0.012);
    x.fillStyle = sheen;
    x.fillRect(0, 0, w, h);
    // The engine's red nose and headlamp.
    const red = x.createLinearGradient(front, 0, front + nose, 0);
    red.addColorStop(0, "#ff5a3c");
    red.addColorStop(0.9, "#b51c0e");
    red.addColorStop(1, "rgba(181,28,14,0)");
    x.fillStyle = red;
    x.fillRect(front, 0, nose * 1.05, h);
    x.fillStyle = accent;
    x.fillRect(front, h * 0.585, nose, h * 0.035);
    x.restore();
    x.fillStyle = "#fffbe0";
    circle(x, front + nose * 0.17, h * 0.74, h * 0.03);
    x.fill();
    // Speed lines.
    x.strokeStyle = "rgba(255,255,255,0.35)";
    x.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const y = h * (0.06 + i * 0.11);
      const p = ((i * 0.37 + t * 2.2) % 1) * (w + 500) - 250;
      if (w - p > front && w - p < tail) {
        x.beginPath();
        x.moveTo(w - p, y);
        x.lineTo(w - p + 180, y);
        x.stroke();
      }
    }
    const show = seg(c, 0.8, 1) * (1 - seg(o, 0, 0.18));
    if (show > 0) {
      const size = Math.min(w, h) * 0.11;
      x.globalAlpha = show;
      x.font = font(size);
      const wide = Math.min(w * 0.9, x.measureText(word).width + size * 1.2);
      x.fillStyle = "#0a0f24";
      x.fillRect(w / 2 - wide / 2, h / 2 - size * 0.85, wide, size * 1.7);
      x.strokeStyle = accent;
      x.lineWidth = 5;
      x.strokeRect(w / 2 - wide / 2, h / 2 - size * 0.85, wide, size * 1.7);
      words(x, word, font, size, w / 2, h / 2 + size * 0.05, accent, { max: wide * 0.9 });
      x.globalAlpha = 1;
    }
  };
};

/* Current runs in from the edges, the chip wakes, and the board lifts off. */
const circuit = (w, h) => {
  const n = Math.max(8, Math.round(w / 76));
  const size = w / n;
  const rows = Math.ceil(h / size);
  const reach = Math.hypot(w, h) / 2;
  const jitter = seeds(n * rows, 1);
  const lines = seeds(26, 3).map(([a, b, k], i) => {
    const side = i % 4;
    const start = side < 2 ? [side ? w : 0, b * h] : [a * w, side === 2 ? 0 : h];
    const near = [w / 2 + (k - 0.5) * size * 2, h / 2 + (b - 0.5) * size * 2];
    const bend = side < 2 ? [mix(start[0], near[0], 0.3 + a * 0.5), start[1]] : [start[0], mix(start[1], near[1], 0.3 + b * 0.5)];
    const [dx, dy] = [near[0] - bend[0], near[1] - bend[1]];
    const d = Math.min(Math.abs(dx), Math.abs(dy));
    const turn = [bend[0] + Math.sign(dx) * d, bend[1] + Math.sign(dy) * d];
    const points = [start, bend, turn, near];
    const length = points.slice(1).reduce((sum, p, j) => sum + Math.hypot(p[0] - points[j][0], p[1] - points[j][1]), 0);
    return { points, length, gold: i % 3 === 0 };
  });
  return (x, { c, o, t, ground, accent, second, word, font }) => {
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < n; i++) {
        const d = Math.hypot((i + 0.5) * size - w / 2, (j + 0.5) * size - h / 2) / reach;
        const k = jitter[j * n + i][0] * 0.16;
        const on = out(seg(c, (1 - d) * 0.6 + k, (1 - d) * 0.6 + k + 0.24));
        const off = io(seg(o, d * 0.62 + k * 0.6, d * 0.62 + k * 0.6 + 0.28));
        const v = on * (1 - off);
        if (v <= 0) continue;
        const z = size * v + 1;
        const px = (i + 0.5) * size - z / 2;
        const py = (j + 0.5) * size - z / 2;
        x.fillStyle = off > 0 ? accent : ground;
        x.fillRect(px, py, z, z);
        if (off > 0) {
          x.fillStyle = ground;
          x.fillRect(px + 3, py + 3, z - 6, z - 6);
        }
      }
    const alive = 1 - seg(o, 0, 0.2);
    if (alive <= 0) return;
    x.globalAlpha = alive;
    for (const { points, length, gold } of lines) {
      const path = () => {
        x.beginPath();
        points.forEach(([px, py], i) => x[i ? "lineTo" : "moveTo"](px, py));
        x.stroke();
      };
      const drawn = length * io(seg(c, 0.05, 0.86));
      x.lineJoin = "round";
      x.setLineDash([drawn, length]);
      x.strokeStyle = rgba(gold ? second : accent, 0.25);
      x.lineWidth = 11;
      path();
      x.strokeStyle = gold ? second : accent;
      x.lineWidth = 3.5;
      path();
      if (c > 0.86) {
        x.setLineDash([26, length]);
        x.lineDashOffset = -((t * 900) % length);
        x.strokeStyle = "#ffffff";
        path();
        x.lineDashOffset = 0;
      }
      x.setLineDash([]);
    }
    const s = Math.min(w, h);
    const up = back(seg(c, 0.55, 0.95));
    if (up > 0.02) {
      const r = s * 0.15 * up;
      x.fillStyle = second;
      for (let i = 0; i < 7; i++)
        for (const side of [-1, 1]) {
          const p = -r * 0.82 + (i * r * 1.64) / 6;
          x.fillRect(w / 2 + side * r * 1.16 - r * 0.18, h / 2 + p - r * 0.06, r * 0.36, r * 0.12);
          x.fillRect(w / 2 + p - r * 0.06, h / 2 + side * r * 1.16 - r * 0.18, r * 0.12, r * 0.36);
        }
      x.fillStyle = "#120a1b";
      x.fillRect(w / 2 - r, h / 2 - r, r * 2, r * 2);
      x.strokeStyle = accent;
      x.lineWidth = 3;
      x.strokeRect(w / 2 - r * 0.86, h / 2 - r * 0.86, r * 1.72, r * 1.72);
      words(x, word, font, r * 0.34, w / 2, h / 2, accent, { max: r * 1.5 });
    }
    x.globalAlpha = 1;
  };
};

/* Cloud closes in; then you fly straight through it. */
const eagle = (w, h) => {
  const puff = document.createElement("canvas");
  puff.width = puff.height = 256;
  const p = puff.getContext("2d");
  // Bellies first, then the sunlit tops over them.
  for (const [dy, color, k] of [[16, "150,164,214", 1], [4, "255,214,196", 0.95], [-10, "255,255,255", 0.86]])
    for (const [ax, ay, ar] of [[128, 138, 78], [84, 138, 52], [172, 136, 54], [108, 104, 50], [148, 98, 46], [48, 154, 36], [208, 154, 36]]) {
      const g = p.createRadialGradient(ax, ay + dy, 0, ax, ay + dy, ar * k);
      g.addColorStop(0, `rgba(${color},0.95)`);
      g.addColorStop(0.62, `rgba(${color},0.72)`);
      g.addColorStop(1, `rgba(${color},0)`);
      p.fillStyle = g;
      p.fillRect(0, 0, 256, 256);
    }
  const far = Math.max(w, h);
  const clouds = seeds(34).sort((a, b) => a[1] - b[1]);
  return (x, { c, o, t, word, font }) => {
    const veil = seg(c, 0.3, 0.95) * (1 - seg(o, 0, 0.5));
    if (veil > 0) {
      const sky = x.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#5d86dc");
      sky.addColorStop(0.55, "#b9cdf3");
      sky.addColorStop(1, "#ffcfae");
      x.globalAlpha = veil;
      x.fillStyle = sky;
      x.fillRect(0, 0, w, h);
    }
    clouds.forEach(([a, b, k, d], i) => {
      const side = a < 0.5 ? -1 : 1;
      const home = [(a * 1.3 - 0.15) * w, (b * 1.3 - 0.15) * h];
      const late = k * 0.3;
      const came = out(seg(c, late, late + 0.7));
      const px = home[0] + side * (1 - came) * w * 0.9 + Math.sin(t * 0.6 + i) * 14;
      const go = seg(o, d * 0.22, 0.7 + d * 0.3) ** 2;
      const dx = px - w / 2;
      const dy = home[1] - h / 2;
      const pull = 1 + go * 3.4;
      const size = far * (0.24 + k * 0.26) * (1 + go * 3.2);
      x.globalAlpha = came * (1 - go) ** 1.4;
      if (x.globalAlpha > 0.01) x.drawImage(puff, w / 2 + dx * pull - size / 2, h / 2 + dy * pull - size / 2, size, size);
    });
    x.globalAlpha = 1;
    const show = seg(c, 0.75, 1) * (1 - seg(o, 0, 0.2));
    if (show > 0) words(x, word, font, Math.min(w, h) * 0.14 * (1 + o * 2), w / 2, h / 2, rgba("#ffffff", show), { stroke: rgba("#1b2450", show), width: Math.min(w, h) * 0.03, max: w * 0.88 });
  };
};

/* Fire climbs the screen, then burns a hole in itself. */
const phoenix = (w, h) => {
  const sparks = seeds(90);
  const wave = (v, t, k) => Math.sin(v * 5.1 + t * 5 + k) * 0.5 + Math.sin(v * 11.7 - t * 7.4 + k * 2) * 0.3 + Math.sin(v * 23 + t * 11 + k * 3) * 0.2;
  const far = Math.hypot(w, h) / 2;
  return (x, { c, o, t, word, font }) => {
    const rise = io(c);
    [["#ffe27a", 0.3, 0.16, 0], ["#ffab2e", 0.2, 0.14, 2], ["#ff5a0f", 0.09, 0.12, 4], ["#8c1208", -0.03, 0.1, 6], ["#260509", -0.16, 0.08, 8]].forEach(([color, lead, amp, k]) => {
      const level = h * (1.18 - (rise + lead * (1 - rise * 0.2)) * 1.4);
      x.fillStyle = color;
      x.beginPath();
      x.moveTo(0, h);
      for (let i = 0; i <= 60; i++) {
        const v = i / 60;
        const lick = wave(v, t, k);
        x.lineTo(v * w, level - Math.abs(lick) ** 1.4 * h * amp * 2.1);
      }
      x.lineTo(w, h);
      x.fill();
    });
    if (c >= 1) {
      const g = x.createRadialGradient(w / 2, h * 1.05, 0, w / 2, h, far * 1.2);
      g.addColorStop(0, "#ff7a1c");
      g.addColorStop(0.35, "#b3200c");
      g.addColorStop(1, "#1b0307");
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
    }
    for (const [a, b, k, d] of sparks) {
      const p = (b + t * (0.3 + k * 0.5)) % 1;
      x.globalAlpha = (1 - p) * Math.min(1, c * 2) * (1 - o);
      x.fillStyle = d < 0.5 ? "#ffe27a" : "#ff8a2b";
      circle(x, a * w + Math.sin(t * 2 + d * 9) * 24, h * (1.05 - p * 1.1), 1.5 + k * 4);
      x.fill();
    }
    x.globalAlpha = 1;
    const show = seg(c, 0.8, 1) * (1 - seg(o, 0, 0.14));
    if (show > 0) words(x, word, font, Math.min(w, h) * 0.1, w / 2, h / 2, rgba("#fff0cf", show), { max: w * 0.86 });
    if (o > 0) {
      const edge = (grow) => {
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * TAU;
          const n = Math.sin(a * 3 + 1) * 0.1 + Math.sin(a * 7 + t * 2) * 0.06 + Math.sin(a * 17 - t * 4) * 0.035;
          const r = Math.max(0, (inn(o) * 0.5 + o * 0.75) * far * 1.25 * (1 + n) + grow);
          x[i ? "lineTo" : "moveTo"](w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
        }
        x.closePath();
      };
      // Charred, then glowing, then gone.
      for (const [color, grow] of [["#0b0103", 46], ["#ff5a0f", 24], ["#ffe27a", 10]]) {
        x.fillStyle = color;
        x.beginPath();
        edge(grow * (0.4 + o));
        x.fill();
      }
      cut(x, () => edge(0));
    }
  };
};

/* A sheet folds itself up out of triangles and unfolds the same way. */
const origami = (w, h) => {
  const n = w > h ? 9 : 5;
  const size = w / n;
  const rows = Math.ceil(h / size);
  const tones = ["#2c4196", "#35499f", "#24367f", "#3f55b0", "#2a3d8d"];
  const facets = [];
  let k = 0;
  const rnd = seeds(n * rows * 2, 2);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].map(([u, v]) => [u * size, v * size]);
      const flip = (i + j) % 2;
      for (const tri of flip ? [[a, b, c], [d, c, b]] : [[b, a, d], [c, d, a]]) {
        const [r1, r2] = rnd[k++];
        facets.push({ tri, color: r1 > 0.93 ? "#f2401f" : r1 > 0.86 ? "#fffaf2" : tones[k % 5], at: (i + j) / (n + rows) + r2 * 0.12 });
      }
    }
  return (x, { c, o, word, font }) => {
    for (const { tri, color, at } of facets) {
      const open = back(seg(c, at * 0.62, at * 0.62 + 0.34));
      const gone = io(seg(o, at * 0.62, at * 0.62 + 0.34));
      const v = open * (1 - gone);
      if (v <= 0.002) continue;
      // Swing about the long edge: the other corner travels across it.
      const [p, q, r] = gone > 0 ? [tri[0], tri[2], tri[1]] : [tri[1], tri[2], tri[0]];
      const hx = q[0] - p[0];
      const hy = q[1] - p[1];
      const u = ((r[0] - p[0]) * hx + (r[1] - p[1]) * hy) / (hx * hx + hy * hy);
      const foot = [p[0] + hx * u, p[1] + hy * u];
      const tip = [mix(foot[0], r[0], v), mix(foot[1], r[1], v)];
      x.beginPath();
      x.moveTo(...p);
      x.lineTo(...q);
      x.lineTo(...tip);
      x.closePath();
      x.fillStyle = color;
      x.strokeStyle = color;
      x.lineWidth = 1.5;
      x.stroke();
      x.fill();
      if (v < 0.98) {
        x.fillStyle = `rgba(6,12,50,${0.5 * (1 - v)})`;
        x.fill();
      }
    }
    const show = seg(c, 0.8, 1) * (1 - seg(o, 0, 0.2));
    if (show > 0) {
      const s = Math.min(w, h) * 0.1;
      words(x, word, font, s, w / 2, h / 2, rgba("#fffaf2", show), { stroke: rgba("#16235c", show), width: s * 0.3, max: w * 0.84 });
    }
  };
};

/* Halftone swells into solid ink, then a comic burst rips it open. */
const pop = (w, h) => {
  const gap = Math.max(34, w / 30);
  const far = Math.hypot(w, h) / 2;
  return (x, { c, o, t, accent, word, font }) => {
    const dots = out(c);
    x.fillStyle = accent;
    if (c < 1) {
      x.beginPath();
      for (let j = -1; j <= h / (gap * 0.86) + 1; j++)
        for (let i = -1; i <= w / gap + 1; i++) {
          const px = (i + (j & 1) / 2) * gap;
          const py = j * gap * 0.86;
          const r = gap * 0.64 * seg(dots * 1.7 - (px / w + py / h) * 0.35, 0, 1);
          if (r > 0.4) {
            x.moveTo(px + r, py);
            x.arc(px, py, r, 0, TAU);
          }
        }
      x.fill();
    } else x.fillRect(0, 0, w, h);
    const s = Math.min(w, h);
    const show = back(seg(c, 0.45, 1));
    if (c > 0.45 && o < 0.3) {
      x.save();
      x.translate(w / 2, h / 2);
      x.rotate(-0.12 + Math.sin(t * 5) * 0.02);
      x.scale(show, show);
      for (const [color, k] of [["#0b0a0b", 1.09], ["#ffd21f", 1]]) {
        x.fillStyle = color;
        x.beginPath();
        star(x, 0, 0, 14, s * 0.44 * k, s * 0.3 * k, t * 0.2);
        x.fill();
      }
      words(x, word, font, s * 0.13, 0, 0, "#fff6e6", { stroke: "#0b0a0b", width: s * 0.03, max: s * 0.72 });
      x.restore();
    }
    if (o > 0) {
      const r = (inn(o) * 0.6 + o * 0.9) * far * 1.6;
      for (const [color, k] of [["#0b0a0b", 60], ["#ffd21f", 44], ["#0b0a0b", 14]]) {
        x.fillStyle = color;
        x.beginPath();
        star(x, w / 2, h / 2, 14, r * 1.02 + k * 1.5, r * 0.74 + k, o * 1.2);
        x.fill();
      }
      cut(x, () => star(x, w / 2, h / 2, 14, r, r * 0.74, o * 1.2));
      if (o > 0.8) {
        x.globalCompositeOperation = "destination-out";
        x.globalAlpha = seg(o, 0.8, 1);
        x.fillRect(0, 0, w, h);
        x.globalAlpha = 1;
        x.globalCompositeOperation = "source-over";
      }
    }
  };
};

/* A painted truck backs right up to you, honks, and drives off. */
const truck = (w, h) => {
  const dust = seeds(40);
  const flower = (x, cx, cy, r, colors, turn) => {
    colors.forEach(([color, n, k]) => {
      x.fillStyle = color;
      for (let i = 0; i < n; i++) {
        const a = turn + (i / n) * TAU;
        x.beginPath();
        x.ellipse(cx + Math.cos(a) * r * k * 0.55, cy + Math.sin(a) * r * k * 0.55, r * k * 0.5, (r * k * 2) / n, a, 0, TAU);
        x.fill();
      }
    });
    x.fillStyle = "#ffe14a";
    circle(x, cx, cy, r * 0.2);
    x.fill();
  };
  // The tail, drawn in a 1000 x 760 box around (0, 0).
  const tail = (x, t, word, font) => {
    x.fillStyle = "#101820";
    x.fillRect(-470, 300, 180, 110);
    x.fillRect(290, 300, 180, 110);
    x.fillStyle = "#c8102e";
    x.fillRect(-520, -390, 1040, 720);
    x.fillStyle = "#ffd21f";
    x.fillRect(-520, -390, 1040, 34);
    x.fillRect(-520, 296, 1040, 34);
    // Scalloped trim.
    for (let i = 0; i < 26; i++) {
      x.fillStyle = i % 2 ? "#00a6a0" : "#ff7a1a";
      circle(x, -500 + i * 40, -352, 20);
      x.fill();
    }
    for (const side of [-1, 1]) {
      x.fillStyle = "#00857f";
      x.fillRect(side > 0 ? 14 : -486, -300, 472, 380);
      x.strokeStyle = "#ffd21f";
      x.lineWidth = 8;
      x.strokeRect(side > 0 ? 30 : -470, -284, 440, 348);
      flower(x, side * 250, -110, 158, [["#ffffff", 14, 1], ["#ff3d7f", 14, 0.84], ["#ffd21f", 10, 0.56], ["#c8102e", 8, 0.34]], side * t * 0.7);
      for (const [dx, dy] of [[-178, -138], [178, -138], [-178, 138], [178, 138]]) flower(x, side * 250 + dx, -110 + dy, 38, [["#ffd21f", 8, 1], ["#ff7a1a", 6, 0.6]], t);
      // Lamp and a black tassel against the evil eye.
      x.fillStyle = Math.sin(t * 16) > -0.2 ? "#ff3b2f" : "#7a0f14";
      circle(x, side * 440, 200, 34);
      x.fill();
      x.strokeStyle = "#ffffff";
      x.lineWidth = 6;
      x.stroke();
      x.fillStyle = "#101820";
      x.fillRect(side * 340 - 5, 330, 10, 40);
      circle(x, side * 340, 388, 22);
      x.fill();
    }
    x.fillStyle = "#ffd21f";
    x.fillRect(-380, 110, 760, 168);
    x.strokeStyle = "#101820";
    x.lineWidth = 6;
    x.strokeRect(-368, 122, 736, 144);
    words(x, word, font, 112, 0, 200, "#c8102e", { stroke: "#ffffff", width: 12, max: 680 });
  };
  return (x, { c, o, t, word, font, ground }) => {
    const full = Math.max(w / 1000, h / 660) * 1.06;
    const near = c < 1 ? full * (0.06 + 0.94 * inn(c) + Math.sin(seg(c, 0.8, 1) * Math.PI) * 0.06) : full * (1 - out(o)) ** 1.5;
    const k = Math.max(0.0001, near);
    if (c >= 1 || k >= full) {
      if (o === 0) {
        x.fillStyle = "#c8102e";
        x.fillRect(0, 0, w, h);
      }
    }
    x.globalAlpha = inn(c) * (1 - seg(o, 0, 0.5));
    if (x.globalAlpha > 0) {
      x.fillStyle = ground;
      x.fillRect(0, 0, w, h);
    }
    x.globalAlpha = 1;
    x.save();
    x.translate(w / 2 + Math.sin(t * 3) * 3, mix(h * 0.5, h * 0.56, o) + Math.sin(t * 22) * 2.4 + 30 * k * (1 - o));
    x.rotate(Math.sin(t * 9) * 0.006);
    x.scale(k, k);
    if (k / full > 0.004) tail(x, t, word, font);
    x.restore();
    // Dust kicked up as it leaves.
    if (o > 0 && o < 1)
      for (const [a, b, v, d] of dust) {
        const p = seg(o, d * 0.3, d * 0.3 + 0.6);
        if (p <= 0 || p >= 1) continue;
        x.globalAlpha = (1 - p) * 0.55;
        x.fillStyle = b < 0.5 ? "#e9c79a" : "#f4dfbd";
        circle(x, w / 2 + (a - 0.5) * w * (0.5 + p), h * (0.86 - p * 0.18 * v), Math.min(w, h) * (0.03 + p * 0.14 * (0.4 + v)));
        x.fill();
      }
    x.globalAlpha = 1;
  };
};

/* The water rises over you, you sink through it, and come out below. */
const sea = (w, h) => {
  const bubbles = seeds(90);
  const line = (x, y, amp, t, k, close) => {
    x.beginPath();
    x.moveTo(0, close);
    for (let i = 0; i <= 48; i++) {
      const v = i / 48;
      x.lineTo(v * w, y + (Math.sin(v * 7 + t * 3 + k) * 0.6 + Math.sin(v * 15 - t * 4.2 + k) * 0.4) * amp);
    }
    x.lineTo(w, close);
    x.closePath();
  };
  return (x, { c, o, t, word, font, accent }) => {
    const top = mix(h * 1.12, -h * 0.16, io(c));
    const bottom = mix(h * 1.2, -h * 0.2, io(o));
    x.save();
    // Below this line you have already come out of the water.
    if (o > 0) {
      line(x, bottom, h * 0.035, t, 1, -h);
      x.clip();
    }
    [["#9ff3e6", 0, 0.05], ["#2fc4c9", 0.03, 0.045], ["#0b7c96", 0.07, 0.04]].forEach(([color, lag, amp], i) => {
      x.fillStyle = color;
      line(x, top + h * lag, h * amp, t, i * 2, h * 1.3);
      x.fill();
    });
    const deep = x.createLinearGradient(0, Math.max(0, top), 0, h);
    deep.addColorStop(0, "#0a6f8a");
    deep.addColorStop(0.5, "#043a56");
    deep.addColorStop(1, "#021a2e");
    x.fillStyle = deep;
    line(x, top + h * 0.12, h * 0.035, t, 6, h * 1.3);
    x.fill();
    if (c >= 1) x.fillRect(0, 0, w, h);
    // Light from the surface.
    const ray = seg(c, 0.5, 1);
    if (ray > 0)
      for (let i = 0; i < 7; i++) {
        const a = w * (0.06 + i * 0.15) + Math.sin(t * 0.7 + i) * 40;
        const g = x.createLinearGradient(0, 0, 0, h * 0.9);
        g.addColorStop(0, `rgba(159,243,230,${0.2 * ray})`);
        g.addColorStop(1, "rgba(159,243,230,0)");
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(a, 0);
        x.lineTo(a + w * 0.05, 0);
        x.lineTo(a + w * 0.16, h * 0.9);
        x.lineTo(a - w * 0.04, h * 0.9);
        x.fill();
      }
    const show = seg(c, 0.8, 1) * (1 - seg(o, 0.1, 0.4));
    if (show > 0) words(x, word, font, Math.min(w, h) * 0.12, w / 2, h * 0.5 - o * h * 0.3, rgba(accent, show), { max: w * 0.86 });
    x.restore();
    for (const [a, b, k, d] of bubbles) {
      const p = (b + t * (0.28 + k * 0.6)) % 1;
      const y = h * (1.1 - p * 1.25);
      if (y < top || y > bottom + h * 0.16) continue;
      const r = 3 + k * k * 26;
      const px = a * w + Math.sin(t * 2.4 + d * 12) * 16;
      x.strokeStyle = "rgba(220,255,250,0.85)";
      x.lineWidth = 1 + k * 1.6;
      x.fillStyle = "rgba(190,250,244,0.16)";
      circle(x, px, y, r);
      x.fill();
      x.stroke();
      x.fillStyle = "rgba(255,255,255,0.8)";
      circle(x, px - r * 0.36, y - r * 0.36, r * 0.18);
      x.fill();
    }
  };
};

/* Blocks rain down and stack up; a pixel iris opens on the next level. */
const arcade = (w, h) => {
  const n = w > h ? 24 : 11;
  const b = w / n;
  const rows = Math.ceil(h / b);
  const colors = ["#ff4d5e", "#ffd93b", "#31c96e", "#2aa7ff", "#ff8a2b", "#8f6bff"];
  const pick = seeds(n * rows, 2);
  const far = Math.hypot(n, rows) / 2;
  const block = (x, px, py, size, color) => {
    x.fillStyle = color;
    x.fillRect(px, py, size, size);
    const e = Math.max(2, size * 0.12);
    x.fillStyle = "rgba(255,255,255,0.38)";
    x.fillRect(px, py, size, e);
    x.fillRect(px, py, e, size);
    x.fillStyle = "rgba(0,0,0,0.3)";
    x.fillRect(px, py + size - e, size, e);
    x.fillRect(px + size - e, py, e, size);
  };
  return (x, { c, o, t, word, font, ground, second }) => {
    const hole = Math.floor(inn(o) * 0.4 * (far + 2) + o * 0.6 * (far + 2));
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < n; i++) {
        const [r1, r2] = pick[j * n + i];
        const late = ((rows - 1 - j) / rows) * 0.62 + r2 * 0.16;
        const fall = seg(c, late, late + 0.2);
        if (fall <= 0) continue;
        const d = Math.hypot(i + 0.5 - n / 2, j + 0.5 - rows / 2);
        if (o > 0 && d + r1 * 1.4 < hole * 1.08) continue;
        const py = Math.round(mix(-b * 2, j * b, fall ** 1.6));
        block(x, Math.floor(i * b), py, Math.ceil(b) + 0.5, o > 0 && d + r1 * 1.4 < hole * 1.08 + 1.6 ? "#ffffff" : colors[Math.floor(r1 * 6)]);
      }
    const s = Math.min(w, h);
    const show = c > 0.82 && o < 0.12;
    if (show) {
      const bw = Math.min(w * 0.88, s * 1.06);
      const bh = s * 0.36;
      x.fillStyle = ground;
      x.fillRect(w / 2 - bw / 2 - 12, h / 2 - bh / 2, bw + 24, bh);
      x.fillRect(w / 2 - bw / 2, h / 2 - bh / 2 - 12, bw, bh + 24);
      x.fillStyle = "#ffffff";
      for (const y of [-bh / 2, bh / 2 - 6]) x.fillRect(w / 2 - bw / 2 + 6, h / 2 + y, bw - 12, 6);
      words(x, word, font, s * 0.1, w / 2, h / 2 - s * 0.045, second, { max: bw * 0.88 });
      // Loading hearts.
      const full = Math.floor(seg(c, 0.82, 1) * 2 + Math.min(3, (t % 0.9) * 4));
      for (let i = 0; i < 5; i++) {
        x.fillStyle = i < full ? "#ff4d5e" : "#3a4658";
        const u = s * 0.011;
        const hx = w / 2 + (i - 2) * s * 0.085 - u * 2.5;
        ["01010", "11111", "11111", "01110", "00100"].forEach((row, y) => [...row].forEach((on, k) => on === "1" && x.fillRect(hx + k * u, h / 2 + s * 0.075 + y * u, u + 0.5, u + 0.5)));
      }
    }
  };
};

/* Velvet closes, the leader counts down, the house lights go and it parts. */
const cinema = (w, h) => {
  const folds = Math.max(7, Math.round(w / 130));
  const half = (x, width) => {
    const f = width / folds;
    for (let i = 0; i < folds; i++) {
      const g = x.createLinearGradient(i * f, 0, (i + 1) * f, 0);
      g.addColorStop(0, "#3d0410");
      g.addColorStop(0.3, "#a30f24");
      g.addColorStop(0.48, "#d8273c");
      g.addColorStop(0.7, "#8a0b1d");
      g.addColorStop(1, "#2c020b");
      x.fillStyle = g;
      x.fillRect(i * f, 0, f + 1, h);
    }
  };
  return (x, { c, o, t, word, font, accent }) => {
    const shut = out(c);
    const part = io(seg(o, 0.06, 1));
    const width = (w / 2 + 2) * (1 - part * 0.82);
    for (const side of [1, -1]) {
      x.save();
      if (side < 0) {
        x.translate(w, 0);
        x.scale(-1, 1);
      }
      x.translate(-(1 - shut) * (w / 2 + 2) - part * width, 0);
      // Tied back: the hem swings behind the top as it is pulled away.
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(width, 0);
      x.quadraticCurveTo(width * (1 - part * 0.1) + Math.sin(t * 5) * 8 * part, h * 0.5, width * (1 - part * 0.65), h);
      x.lineTo(0, h);
      x.closePath();
      x.clip();
      half(x, width);
      x.fillStyle = accent;
      x.fillRect(0, h - h * 0.05, width, h * 0.012);
      for (let i = 0; i < width / 12; i++) x.fillRect(i * 12, h - h * 0.036, 5, h * 0.036);
      x.restore();
    }
    // Pelmet along the top.
    const drop = h * 0.13 * shut * (1 - seg(o, 0.5, 1));
    if (drop > 1) {
      const n = Math.max(5, Math.round(w / 190));
      for (let i = 0; i < n; i++) {
        const u = w / n;
        const g = x.createLinearGradient(0, 0, 0, drop * 1.3);
        g.addColorStop(0, "#6a0716");
        g.addColorStop(1, "#c71f35");
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(i * u, 0);
        x.lineTo(i * u, drop * 0.5);
        x.quadraticCurveTo(i * u + u / 2, drop * 1.6, (i + 1) * u, drop * 0.5);
        x.lineTo((i + 1) * u, 0);
        x.fill();
        x.strokeStyle = accent;
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(i * u, drop * 0.5);
        x.quadraticCurveTo(i * u + u / 2, drop * 1.6, (i + 1) * u, drop * 0.5);
        x.stroke();
      }
    }
    // The spotlight with the film leader in it.
    const show = out(seg(c, 0.45, 0.8)) * (1 - seg(o, 0, 0.16));
    if (show <= 0) return;
    const s = Math.min(w, h);
    const r = s * 0.25 * (0.6 + 0.4 * show);
    const [cx, cy] = [w / 2, h * 0.5];
    x.globalAlpha = show;
    x.fillStyle = "#f6ecd2";
    circle(x, cx, cy, r);
    x.fill();
    x.fillStyle = "rgba(40,28,20,0.2)";
    x.beginPath();
    x.moveTo(cx, cy);
    x.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + ((Math.max(0, t - 0.4) * 1.9) % 1) * TAU);
    x.fill();
    x.strokeStyle = "#2a1c14";
    x.lineWidth = 3;
    for (const k of [0.78, 0.88]) {
      circle(x, cx, cy, r * k);
      x.stroke();
    }
    x.beginPath();
    x.moveTo(cx - r, cy);
    x.lineTo(cx + r, cy);
    x.moveTo(cx, cy - r);
    x.lineTo(cx, cy + r);
    x.stroke();
    words(x, String(Math.max(1, 3 - Math.floor(Math.max(0, t - 0.4) * 1.9))), font, r * 1.1, cx, cy + r * 0.04, "#2a1c14");
    words(x, word, font, s * 0.07, cx, cy + r + s * 0.085, accent, { stroke: "#2c020b", width: 10, max: w * 0.86 });
    x.globalAlpha = 1;
  };
};

export const scenes = { original, garud, yantra, rail, circuit, eagle, phoenix, origami, pop, truck, sea, arcade, cinema };

/** What each one says while the page gets ready, and how long it likes to take. */
export const greetings = {
  original: { word: "ENTERING ORBIT", close: 1.0, open: 1.25 },
  garud: { word: "", close: 0.95, open: 1.5 },
  yantra: { word: "UNLOCKED", close: 0.7, open: 1.35 },
  rail: { word: "NOW ARRIVING", close: 0.9, open: 1.0 },
  circuit: { word: "POWER ON", close: 1.05, open: 1.1 },
  eagle: { word: "TAKE OFF", close: 0.95, open: 1.35 },
  phoenix: { word: "Rise again", close: 0.95, open: 1.25 },
  origami: { word: "Unfolding", close: 1.0, open: 1.1 },
  pop: { word: "DHAMAAL!", close: 0.8, open: 0.95 },
  truck: { word: "HORN OK PLEASE", close: 1.0, open: 1.25 },
  sea: { word: "Dive in", close: 1.05, open: 1.3 },
  arcade: { word: "READY?", close: 0.95, open: 0.95 },
  cinema: { word: "Now showing", close: 1.0, open: 1.5, hold: 1.1 },
};

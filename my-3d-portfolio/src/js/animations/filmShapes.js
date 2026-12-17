/**
 * Windows for the Home film. Every design opens through its own shape.
 *
 * A shape is a closed outline around (0,0), y down, where 1 is half its height.
 * It must be star-shaped: every point visible from the middle.
 */
const ring = (n, at) => Array.from({ length: n }, (_, i) => at((i / n) * Math.PI * 2, i));
const polar = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];

const rounded = (w, h, r) =>
  ring(64, (a) => [
    Math.sign(Math.cos(a)) * (w - r) + Math.cos(a) * r,
    Math.sign(Math.sin(a)) * (h - r) + Math.sin(a) * r,
  ]);

/** A cusped jharokha arch standing on a sill. */
const arch = () => {
  const top = ring(61, (_, i) => Math.PI + (i / 60) * Math.PI).map((a) => {
    const rise = Math.max(0, -Math.sin(a));
    const r = 0.74 + 0.045 * Math.abs(Math.sin(a * 5)) + 0.24 * rise ** 16;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  return [...top, [0.74, 0.86], [0.88, 0.86], [0.88, 1], [-0.88, 1], [-0.88, 0.86], [-0.74, 0.86]];
};

const flame = () =>
  ring(80, (a) => {
    const up = Math.max(0, -Math.sin(a));
    return [Math.cos(a) * (0.76 - 0.3 * up) + 0.1 * up * up, 0.22 + Math.sin(a) * (0.76 + 0.44 * up ** 5)];
  });

/** A chip: a body with six pins on either side. */
const chip = () => {
  const pins = [];
  for (let i = 0; i < 6; i++) {
    const y = -0.72 + i * 0.26;
    pins.push([1.02, y], [1.2, y], [1.2, y + 0.13], [1.02, y + 0.13]);
  }
  const mirror = pins.map(([x, y]) => [-x, y]).reverse();
  return [[-1.02, -0.9], [-0.14, -0.9], [-0.1, -0.79], [0.1, -0.79], [0.14, -0.9], [1.02, -0.9], ...pins, [1.02, 0.9], [-1.02, 0.9], ...mirror];
};

/** A fish looking right, tail and all. */
const fish = () => {
  const neck = Math.PI - 0.594;
  const body = Array.from({ length: 41 }, (_, i) => -neck + (i / 40) * neck * 2).map((a) => [Math.cos(a) * 1.15, Math.sin(a) * 0.78]);
  return [...body, [-1.6, 0.6], [-1.38, 0], [-1.6, -0.6]];
};

/** A circle as a games machine would draw it. */
const steps = () => {
  const quarter = [[1.3, 0.35], [1.1, 0.35], [1.1, 0.6], [0.85, 0.6], [0.85, 0.82], [0.5, 0.82], [0.5, 1]];
  const left = quarter.map(([x, y]) => [-x, y]).reverse();
  const below = [...quarter, ...left];
  return [...below, ...below.map(([x, y]) => [x, -y]).reverse()];
};

/** A cinema ticket, bitten on both sides. */
const ticket = () => {
  const bite = Array.from({ length: 13 }, (_, i) => -Math.PI / 2 + (i / 12) * Math.PI).map((a) => [1.35 - Math.cos(a) * 0.26, Math.sin(a) * 0.26]);
  return [[1.35, -0.8], ...bite, [1.35, 0.8], [-1.35, 0.8], ...bite.map(([x, y]) => [-x, -y]), [-1.35, -0.8]];
};

export const shapes = {
  original: ring(72, (a) => polar(1, a)),
  garud: arch(),
  eagle: [[-1.5, 0.8], [-0.95, 0.12], [-0.72, 0.26], [-0.12, -0.95], [0.16, -0.5], [0.34, -0.62], [0.82, 0.14], [0.98, 0], [1.5, 0.8]],
  phoenix: flame(),
  origami: [[0, -1], [0.95, -0.32], [1.35, 0.42], [0.5, 0.34], [0, 1], [-0.5, 0.34], [-1.35, 0.42], [-0.95, -0.32]],
  pop: ring(28, (a, i) => [Math.cos(a) * (i % 2 ? 0.74 : 1) * 1.3, Math.sin(a) * (i % 2 ? 0.74 : 1)]),
  yantra: ring(96, (a, i) => polar(i % 8 < 4 ? 1 : 0.86, a - Math.PI / 16)),
  rail: rounded(1.45, 0.82, 0.3),
  circuit: chip(),
  truck: ring(120, (a) => polar(0.84 + 0.16 * Math.abs(Math.cos(a * 5)) ** 0.7, a)),
  sea: fish(),
  arcade: steps(),
  cinema: ticket(),
};

/** Distance from the middle to the outline along the ray (x, y). */
function reach(points, x, y) {
  let best = 0;
  for (let i = 0; i < points.length; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[(i + 1) % points.length];
    const ex = bx - ax;
    const ey = by - ay;
    const det = ex * y - ey * x;
    if (Math.abs(det) < 1e-9) continue;
    const t = (ex * ay - ey * ax) / det;
    const u = (x * ay - y * ax) / det;
    if (t > best && u >= -1e-6 && u <= 1 + 1e-6) best = t;
  }
  return best;
}

/**
 * Rays from the middle of the screen: [x, y, distance to the shape, distance to
 * the edge of the screen]. Moving along them turns the shape into the screen.
 */
export function outline(points, width, height) {
  const corner = Math.atan2(height, width);
  const angles = [corner, Math.PI - corner, Math.PI + corner, -corner];
  // Rays just beside the shape's own corners keep its edges crisp.
  for (const [x, y] of points) angles.push(Math.atan2(y, x) - 0.002, Math.atan2(y, x) + 0.002);
  for (let i = 0; i < 96; i++) angles.push((i / 96) * Math.PI * 2);
  const turn = Math.PI * 2;
  const unique = [...new Set(angles.map((a) => Math.round(((a + turn * 2) % turn) * 1e4) / 1e4))].sort((a, b) => a - b);
  return unique.map((a) => {
    const x = Math.cos(a);
    const y = Math.sin(a);
    const edge = Math.min(width / 2 / Math.max(1e-6, Math.abs(x)), height / 2 / Math.max(1e-6, Math.abs(y)));
    return [x, y, reach(points, x, y), edge];
  });
}

/** The same shape as CSS, so frames, menus and cards can wear it too. */
export function cssShape(id) {
  const points = shapes[id] ?? shapes.original;
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  const [width, height] = [Math.max(...xs) - left, Math.max(...ys) - top];
  const percent = (value) => `${(value * 100).toFixed(2)}%`;
  return {
    clip: `polygon(${points.map(([x, y]) => `${percent((x - left) / width)} ${percent((y - top) / height)}`).join(",")})`,
    ratio: (width / height).toFixed(3),
  };
}

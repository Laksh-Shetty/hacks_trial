/* Procedural art for the home hero: an antlered thing, pine silhouettes.
   Everything is generated from a seed so it is identical on every load. */

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;

/* One antler branch: a tapered, slightly wandering stroke, returned as a list of
   centre-line points [x, y, width, heading]. Heading 0 = straight up, + = right. */
function walk(rand, x, y, theta, len, w0, bend) {
  const steps = Math.max(8, Math.round(len / 12));
  const step = len / steps;
  const pts = [];
  let th = theta;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push([x, y, w0 * (1 - t) ** 0.9 + 2.2, th]);
    th += (bend * step) / len + (rand() - 0.5) * 0.07;
    x += Math.sin(th) * step;
    y -= Math.cos(th) * step;
  }
  return pts;
}

/* Grow the whole rack for the RIGHT antler. The left one is a mirror of it. */
export function antler(seed, ox, oy) {
  const rand = mulberry(seed);
  const branches = [];
  const grow = (pts, depth, len, side) => {
    branches.push(pts);
    if (depth <= 0) return;
    const marks = depth === 2 ? [0.14, 0.27, 0.4, 0.53, 0.66, 0.79] : [0.4];
    marks.forEach((m, k) => {
      const p = pts[Math.min(pts.length - 1, Math.round(m * (pts.length - 1)))];
      const lean = depth === 2 ? 0.45 + rand() * 0.5 : 0.5 + rand() * 0.4;
      const dir = depth === 2 ? -1 : k % 2 ? 1 : -1;
      let th = p[3] + dir * lean * side;
      // main tines stand almost upright so they never cross the beam or each other
      if (depth === 2) th = Math.max(-0.1, Math.min(p[3] - 0.45, 0.4)) + (rand() - 0.5) * 0.18;
      const l = len * (depth === 2 ? 0.5 - m * 0.26 + rand() * 0.12 : 0.45 + rand() * 0.2);
      const child = walk(rand, p[0], p[1], th, l, Math.max(8, p[2] * 0.85), -dir * 0.3 * side);
      grow(child, depth - 1, l, side);
    });
  };
  const beam = walk(rand, ox, oy, 1.5, 470, 46, -1.4);
  grow(beam, 2, 470, 1);
  // a forked crown at the top of the beam
  const tip = beam[beam.length - 1];
  grow(walk(rand, tip[0], tip[1], tip[3] + 0.5, 120, 7, -0.2), 0, 120, 1);
  grow(walk(rand, tip[0], tip[1], tip[3] - 0.45, 140, 7, 0.2), 0, 140, 1);
  return branches;
}

/* Turn centre-lines into one filled outline path + one thin highlight path on a single edge. */
export function antlerPaths(branches) {
  let body = "";
  let rim = "";
  for (const pts of branches) {
    const L = [], R = [], H = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      const nx = -dy, ny = dx, w = p[2] / 2;
      L.push(`${f(p[0] + nx * w)} ${f(p[1] + ny * w)}`);
      R.push(`${f(p[0] - nx * w)} ${f(p[1] - ny * w)}`);
      if (i > 2) H.push(`${f(p[0] + nx * w * 0.9)} ${f(p[1] + ny * w * 0.9)}`);
    });
    body += `M${L.join("L")}L${R.reverse().join("L")}Z`;
    if (H.length > 2) rim += `M${H.join("L")}`;
  }
  return { body, rim };
}

/* Ragged fur edge along an outline given as [x, y] points (outward = +normal side). */
export function fur(seed, pts, depth = 16, pitch = 11) {
  const rand = mulberry(seed);
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / pitch));
    const nx = (y2 - y1) / len, ny = -(x2 - x1) / len;
    for (let k = 0; k < n; k++) {
      const t = k / n, bx = x1 + (x2 - x1) * t, by = y1 + (y2 - y1) * t;
      const d = depth * (0.3 + rand() * 0.9);
      out.push([bx + nx * d * 0.2, by + ny * d * 0.2]);
      out.push([bx + (x2 - x1) / n / 2 + nx * d, by + (y2 - y1) / n / 2 + ny * d]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/* A row of pines. Each tree is a stack of ragged triangles. */
export function pines(seed, { n, x0, x1, base, hMin, hMax, wRatio = 0.3 }) {
  const rand = mulberry(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const cx = x0 + ((x1 - x0) * (i + rand() * 0.8)) / n;
    const h = hMin + rand() * (hMax - hMin), w = h * wRatio;
    const tiers = 8 + Math.floor(rand() * 4);
    let L = `${f(cx)} ${f(base - h)}`, R = "";
    for (let t = 1; t <= tiers; t++) {
      const y = base - h + (h * t) / tiers, half = (w * t) / tiers;
      const j = (rand() - 0.5) * half * 0.15;
      L += `L${f(cx - half * 0.55 + j)} ${f(y - h / tiers * 0.35)}L${f(cx - half)} ${f(y)}L${f(cx - half * 0.35)} ${f(y - h / tiers * 0.12)}`;
      R = `L${f(cx + half * 0.35)} ${f(y - h / tiers * 0.12)}L${f(cx + half)} ${f(y)}L${f(cx + half * 0.55 - j)} ${f(y - h / tiers * 0.35)}` + R;
    }
    d += `M${L}L${f(cx - 4)} ${f(base + 20)}L${f(cx + 4)} ${f(base + 20)}${R}Z`;
  }
  return d;
}

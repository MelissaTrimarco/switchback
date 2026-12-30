const r1 = (n) => Math.round(n * 10) / 10;

/** A smooth path through points (Catmull-Rom, drawn as cubic curves). */
export function smooth(pts) {
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

export const line = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${r1(p[0])} ${r1(p[1])}`).join(' ');

/** The same curve as `smooth`, as a list of close points we can measure along. */
export function sample(pts, steps = 16) {
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t
        + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t
        + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t)));
    }
  }
  return out;
}

/** The part of a sampled line between two fractions of its length. */
export function slice(pts, from, to) {
  const lengths = [0];
  for (let i = 1; i < pts.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const total = lengths.at(-1);
  const at = (f) => {
    const target = Math.min(1, Math.max(0, f)) * total;
    const i = Math.max(1, lengths.findIndex((l) => l >= target - 1e-6));
    const t = (target - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
    return [0, 1].map((a) => pts[i - 1][a] + (pts[i][a] - pts[i - 1][a]) * t);
  };
  const inside = pts.filter((_, i) => lengths[i] > from * total && lengths[i] < to * total);
  return [at(from), ...inside, at(to)];
}

/** Small repeatable random numbers, so the trees never move between visits. */
export function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

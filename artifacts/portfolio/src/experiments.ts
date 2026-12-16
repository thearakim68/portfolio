// Reproducible inputs. Ground truth is only used to train or score, never as a detector input.
export function generator(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export function contrast(angle: number, orientation = 0) {
  return Math.cos(((angle - orientation) * Math.PI) / 180) ** 2;
}
export type Sample = { score: number; defect: boolean };
export function evaluate(rows: Sample[], threshold: number) {
  let tp = 0,
    fp = 0,
    fn = 0,
    tn = 0;
  for (const r of rows) {
    if (r.score >= threshold) r.defect ? tp++ : fp++;
    else r.defect ? fn++ : tn++;
  }
  return { tp, fp, fn, tn };
}
export const side = 40;
// Build two exposures of the same surface. Reuse machining marks, vary read noise.
function expose(seed: number, defect: boolean, angle: number) {
  const random = generator(seed),
    noise = generator(seed + (angle + 1) * 4331);
  const slope = Math.floor(random() * 3) - 1,
    intercept = 12 + Math.floor(random() * 16);
  const orient = slope * 37,
    strength = (36 + random() * 56) * contrast(angle, orient);
  const img = new Uint8ClampedArray(side * side);
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const v =
        124 +
        16 * Math.sin(y * 0.62 + x / 12) +
        (random() - 0.5) * 42 +
        16 * (noise() - 0.5);
      const d = y - intercept - (x - 20) * slope;
      img[y * side + x] =
        v - (defect && x > 7 && x < 32 && d === 0 ? strength : 0);
    }
  return img;
}
export function detect(img: Uint8ClampedArray) {
  let peak = 0;
  for (const slope of [-1, 0, 1])
    for (let y = 1; y < side - 1; y++)
      for (let x = 0; x <= side - 12; x++) {
        if (y + 11 * slope < 1 || y + 11 * slope >= side - 1) continue;
        let response = 0;
        for (let j = 0; j < 12; j++) {
          const k = (y + j * slope) * side + x + j;
          response += (img[k - side] + img[k + side]) / 2 - img[k];
        }
        peak = Math.max(peak, response / 12);
      }
  return peak;
}
export function inspect(angle: number, dual: boolean) {
  return Array.from({ length: 80 }, (_, i) => {
    const defect = i % 2 === 0,
      seed = (i + 1) * 9973;
    const img = expose(seed, defect, angle);
    const first = detect(img);
    if (dual) {
      const second = expose(seed, defect, angle + 90),
        score = detect(second);
      if (score > first) return { img: second, defect, score };
    }
    return { img, defect, score: first };
  });
}

type Track = { id: number; x: number; v: number; t: number };
export const frames = 160;
// Start and finish each replay with an empty belt.
export function track(gap: number, memory: number) {
  let live: Track[] = [],
    ids = 0,
    switches = 0;
  const last = new Map<number, number>();
  return Array.from({ length: frames + 1 }, (_, t) => {
    const objects = Array.from({ length: 5 }, (_, i) => ({
      key: i,
      x: (t - 21 * i) * 1.5 - 7,
    })).filter((o) => o.x >= 0 && o.x <= 100);
    const visible = objects.filter((o) => Math.abs(o.x - 50) >= gap / 2);
    const available = new Set(live.filter((a) => t - a.t <= memory + 1));
    const next: Track[] = [];
    const boxes = visible.map((o) => {
      const x = o.x + 0.34 * Math.sin(t * 1.7 + o.key);
      let best: Track | undefined,
        dist = 3;
      for (const a of available) {
        const error = Math.abs(a.x + a.v * (t - a.t) - x);
        if (error < dist) {
          best = a;
          dist = error;
        }
      }
      if (best) available.delete(best);
      const id = best?.id ?? ++ids;
      const v =
        best?.t !== undefined
          ? 0.72 * best.v + (0.28 * (x - best.x)) / (t - best.t)
          : 1.5;
      next.push({ id, v, x, t });
      if (last.has(o.key) && last.get(o.key) !== id) switches++;
      last.set(o.key, id);
      return { ...o, id };
    });
    live = [...next, ...available];
    return { objects, boxes, ids, switches, actual: last.size };
  });
}

function features(seed: number, count: number, positives: number) {
  const random = generator(seed);
  function normal() {
    return (
      Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
    );
  }
  const rows = Array.from({ length: count }, (_, i) => {
    const defect = i < positives;
    return {
      defect,
      x: normal() + (defect ? 2.5 : 0),
      y: normal() + (defect ? 1.9 : 0),
    };
  });
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [rows[i], rows[j]] = [rows[j], rows[i]];
  }
  return rows;
}
export function fit() {
  const train = features(27, 600, 300);
  const w = [0, 0, 0];
  const score = (x: number, y: number) =>
    1 / (1 + Math.exp(-w[0] - w[1] * x - w[2] * y));
  for (let step = 0; step < 240; step++) {
    const grad = [0, 0, 0];
    for (const { x, y, defect } of train) {
      const error = score(x, y) - Number(defect);
      grad[0] += error;
      grad[1] += error * x;
      grad[2] += error * y;
    }
    for (let j = 0; j < 3; j++) w[j] -= (0.4 * grad[j]) / train.length;
  }
  function batch(seed: number) {
    return features(seed, 1000, 10).map((r) => ({
      ...r,
      score: 100 * score(r.x, r.y),
    }));
  }
  return { w, validation: batch(105), test: batch(6721) };
}
export function cost(r: ReturnType<typeof evaluate>, penalty: number) {
  return r.fn * penalty + r.tp + r.fp;
}
export function recommend(set: Sample[], penalty: number) {
  let best = 0;
  for (let i = 1; i <= 100; i++)
    if (cost(evaluate(set, i), penalty) < cost(evaluate(set, best), penalty))
      best = i;
  return best;
}

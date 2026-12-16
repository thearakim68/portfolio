export function processImage(
  ctx: CanvasRenderingContext2D,
  id: number,
  value: number,
) {
  const n = 384,
    N = n * n,
    im = ctx.getImageData(0, 0, n, n),
    d = im.data;
  const gray = Float32Array.from(
    { length: N },
    (_, i) => (d[4 * i] + 2 * d[4 * i + 1] + d[4 * i + 2]) / 4,
  );
  if (id === 0) {
    const mask = Uint8Array.from({ length: N }, (_, i) =>
      Number(
        i % n > 46 &&
          i % n < 338 &&
          d[i * 4] - d[i * 4 + 2] > value &&
          d[i * 4] > d[i * 4 + 1] * 1.25,
      ),
    );
    let count = 0;
    ctx.strokeStyle = "#86ffef";
    ctx.lineWidth = 2;
    for (let i = 0; i < N; i++)
      if (mask[i]) {
        let x1 = n,
          y1 = n,
          x2 = 0,
          y2 = 0;
        const q = [i];
        mask[i] = 0;
        for (const p of q) {
          const x = p % n,
            y = Math.floor(p / n);
          x1 = Math.min(x, x1);
          x2 = Math.max(x, x2);
          y1 = Math.min(y, y1);
          y2 = Math.max(y, y2);
          for (const a of [p - 1, p + 1, p - n, p + n])
            if (mask[a] && Math.abs((a % n) - x) < 2) {
              mask[a] = 0;
              q.push(a);
            }
        }
        if (q.length > 350) {
          ctx.strokeRect(x1 - 3, y1 - 3, x2 - x1 + 6, y2 - y1 + 6);
          count++;
        }
      }
    return count + " regions detected";
  }
  if (id === 3) {
    let centers = Array.from({ length: value }, (_, j) =>
      [1, 1, 1].map((a) => (a * 255 * (j + 0.5)) / value),
    );
    function nearest(p: number) {
      let best = Infinity,
        k = 0;
      centers.forEach(([r, g, b], j) => {
        const dist =
          (d[p] - r) ** 2 + (d[p + 1] - g) ** 2 + (d[p + 2] - b) ** 2;
        if (dist < best) {
          best = dist;
          k = j;
        }
      });
      return k;
    }
    for (let round = 0; round < 10; round++) {
      const sums = centers.map(() => [0, 0, 0, 0]);
      for (let p = 0; p < 4 * N; p += 68) {
        const s = sums[nearest(p)];
        for (let j = 0; j < 3; j++) s[j] += d[p + j];
        s[3]++;
      }
      centers = sums.map((s, j) =>
        s[3] ? s.slice(0, 3).map((a) => a / s[3]) : centers[j],
      );
    }
    let totalError = 0;
    for (let i = 0; i < N; i++) {
      const col = centers[nearest(i * 4)];
      totalError += Math.hypot(
        d[i * 4] - col[0],
        d[i * 4 + 1] - col[1],
        d[i * 4 + 2] - col[2],
      );
      d.set(col, i * 4);
    }
    ctx.putImageData(im, 0, 0);
    return (
      value + " centres · " + (totalError / N).toFixed(1) + " mean RGB error"
    );
  }
  let total = 0;
  for (let p = n + 2; p < N - n - 2; p++) {
    if (p % n < 2 || p % n >= n - 2) continue;
    if (id === 1)
      total += Math.abs(
        4 * gray[p] - gray[p - 1] - gray[p + 1] - gray[p - n] - gray[p + n],
      );
    else if (Math.min(gray[p - 2], gray[p + 2]) - gray[p] > value) {
      d.set([0, 255, 228], 4 * p);
      total++;
    }
  }
  ctx.putImageData(im, 0, 0);
  return id === 1
    ? "Focus score " + (total / ((n - 2) * (n - 4))).toFixed(2)
    : total + " candidate pixels";
}

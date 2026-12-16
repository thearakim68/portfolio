import { processImage } from "./analysis";

export function runPhoto(
  img: HTMLImageElement,
  ctx: CanvasRenderingContext2D,
  id: number,
  v: number,
  raw = false,
) {
  const k = (id + 1) % 4,
    w = img.width / 2;
  ctx.clearRect(0, 0, 384, 384);
  if (img.src.startsWith("blob:")) {
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    ctx.drawImage(
      img,
      (img.naturalWidth - side) / 2,
      (img.naturalHeight - side) / 2,
      side,
      side,
      0,
      0,
      384,
      384,
    );
  } else
    ctx.drawImage(
      img,
      (k % 2) * w + 3,
      Math.floor(k / 2) * w + 3,
      w - 6,
      w - 6,
      0,
      0,
      384,
      384,
    );
  if (raw) return "";
  if (id === 1 && v > 0) {
    // A separable Gaussian with clamped borders keeps the focus sweep portable.
    const pixels = ctx.getImageData(0, 0, 384, 384),
      p = pixels.data,
      buffer = new Float32Array(p.length);
    const r = 3 * v,
      weights = Array.from({ length: r * 2 + 1 }, (_, i) =>
        Math.exp(-((i - r) ** 2) / (2 * v * v)),
      );
    const sum = weights.reduce((a, b) => a + b);
    for (const horiz of [true, false]) {
      const src = horiz ? p : buffer,
        dest = horiz ? buffer : p;
      for (let y = 0; y < 384; y++)
        for (let x = 0; x < 384; x++) {
          const base = 4 * (y * 384 + x);
          let red = 0,
            green = 0,
            blue = 0;
          for (let t = -r; t <= r; t++) {
            const a = Math.min(383, Math.max(0, (horiz ? x : y) + t)),
              i = 4 * (horiz ? y * 384 + a : a * 384 + x),
              weight = weights[t + r];
            red += src[i] * weight;
            green += src[i + 1] * weight;
            blue += src[i + 2] * weight;
          }
          dest[base] = red / sum;
          dest[base + 1] = green / sum;
          dest[base + 2] = blue / sum;
        }
    }
    ctx.putImageData(pixels, 0, 0);
  }
  return processImage(ctx, id, v);
}

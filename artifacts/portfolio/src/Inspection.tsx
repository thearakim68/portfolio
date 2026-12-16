import { useEffect, useRef } from "react";
import { contrast } from "./experiments";
import { rotor } from "./rotor";

// Sample the same surface as the full light study. Each dot is a single
// brightness reading. Reuse the two buffers throughout a light sweep.
function makePrinter(canvas: HTMLCanvasElement) {
  const paper = canvas.getContext("2d")!;
  const source = document.createElement("canvas");
  source.width = 720;
  source.height = 540;
  const sensor = source.getContext("2d", { willReadFrequently: true })!;
  paper.scale(2, 2);
  const stamp = document.createElement("canvas");
  stamp.width = 256;
  stamp.height = 8;
  const ink = stamp.getContext("2d")!;
  ink.fillStyle = "#faf9ee";
  for (let i = 0; i < 32; i++) {
    ink.beginPath();
    ink.arc(i * 8 + 4, 4, 0.45 + 3.5 * Math.pow(i / 31, 0.85), 0, 2 * Math.PI);
    ink.fill();
  }
  return (angle: number) => {
    rotor(sensor, angle, false);
    const pixels = sensor.getImageData(0, 0, 720, 540).data;
    paper.clearRect(0, 0, 720, 540);
    for (let y = 2; y < 540; y += 3) {
      for (let x = (y % 2) * 2 + 2; x < 720; x += 4) {
        const p = (y * 720 + x) * 4;
        if (pixels[p + 3] < 170) continue;
        const luminance = (pixels[p] + pixels[p + 1] * 2 + pixels[p + 2]) / 4;
        const level = Math.min(
          31,
          Math.max(0, Math.round((luminance - 18) / 7.8)),
        );
        paper.drawImage(stamp, level * 8, 0, 8, 8, x - 2, y - 2, 4, 4);
      }
    }
    paper.save();
    paper.globalAlpha = contrast(angle);
    paper.beginPath();
    paper.moveTo(385, 281);
    paper.lineTo(376, 313);
    paper.lineTo(354, 345);
    paper.lineWidth = 5;
    paper.strokeStyle = "#181816";
    paper.stroke();
    paper.lineWidth = 2;
    paper.strokeStyle = "#ff6225";
    paper.stroke();
    paper.restore();
  };
}
export function Inspection({
  angle,
  change,
}: {
  angle: number;
  change: (value: number) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const print = useRef<ReturnType<typeof makePrinter> | null>(null);
  const previous = useRef(90);
  const drag = useRef<{ x: number; angle: number } | null>(null);
  useEffect(() => {
    const render = (print.current ??= makePrinter(canvas.current!));
    const start = performance.now(),
      initial = previous.current;
    let frame = 0;
    if (
      Math.abs(initial - angle) < 10 ||
      matchMedia("(pointer: coarse)").matches ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      render(angle);
      previous.current = angle;
      return;
    }
    function sweep(t: number) {
      const remaining = Math.max(0, 1 - (t - start) / 480);
      previous.current = angle + (initial - angle) * remaining ** 3;
      render(previous.current);
      if (remaining > 0) frame = requestAnimationFrame(sweep);
    }
    frame = requestAnimationFrame(sweep);
    return () => cancelAnimationFrame(frame);
  }, [angle]);
  const status =
    angle > 68
      ? "Hidden by glare"
      : angle > 35
        ? "Faint scratch"
        : "Scratch visible";
  return (
    <div className="inspection">
      <div
        className="scope"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, angle };
        }}
        onPointerMove={(e) => {
          if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId))
            return;
          const dx = e.clientX - drag.current.x;
          if (e.pointerType === "touch" && Math.abs(dx) < 9) return;
          const delta = dx / e.currentTarget.clientWidth;
          change(
            Math.max(
              0,
              Math.min(90, Math.round(drag.current.angle + delta * 240)),
            ),
          );
        }}
        onPointerUp={(e) => {
          if (
            drag.current &&
            e.isPrimary &&
            Math.abs(e.clientX - drag.current.x) < 3
          )
            change(angle < 45 ? 90 : 0);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <canvas
          width="1440"
          height="1080"
          ref={canvas}
          role="img"
          aria-label="A metal disc with a scratch just below its center."
        />
        <svg viewBox="0 0 720 540" aria-hidden="true">
          <g fill="none" stroke="#ff6429" strokeWidth="2">
            <path d="M337 283v-12h12m42 0h12v12m0 59v12h-12m-42 0h-12v-12" />
            <path strokeWidth="1.25" d="M403 354l75 52h65" />
          </g>
          <circle cx="543" cy="406" r="4" fill="#ff6429" />
        </svg>
        <span role="status">{status}</span>
      </div>
      <div className="instrument">
        <label htmlFor="illumination">Light angle</label>
        <input
          id="illumination"
          type="range"
          min="0"
          max="90"
          value={angle}
          aria-valuetext={angle + " degrees"}
          onChange={(e) => change(e.target.valueAsNumber)}
        />
        <output htmlFor="illumination">
          {String(angle).padStart(2, "0")}°
        </output>
      </div>
    </div>
  );
}

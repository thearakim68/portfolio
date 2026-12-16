import { Key } from "./Motion";
import { useEffect, useRef, useState, useMemo } from "react";
import { Pause, Play, RotateCcw, Sun, Eye, EyeOff } from "lucide-react";
import { track, frames, contrast, fit } from "./experiments";
import { rotor } from "./rotor";

export function Lighting({
  angle,
  change,
}: {
  angle: number;
  change: (angle: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const c = ref.current?.getContext("2d");
      if (c) rotor(c, angle);
    });
    return () => cancelAnimationFrame(id);
  }, [angle]);
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget;
    if (!c.hasPointerCapture(e.pointerId)) return;
    const r = c.getBoundingClientRect();
    change(
      Math.round(
        Math.max(
          0,
          Math.min(90, 120 * ((e.clientX - r.left) / r.width - 0.125)),
        ),
      ),
    );
  };
  const status =
    contrast(angle) > 0.45
      ? "Scratch visible"
      : contrast(angle) > 0.12
        ? "Faint scratch"
        : "Scratch hidden";
  return (
    <div className="lighting">
      <canvas
        width="1440"
        height="1080"
        ref={ref}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
        role="img"
        aria-label={"Simulated machined part. " + status}
      />
      <label className="lightControl">
        <Sun size={18} />
        Move the light
        <input
          type="range"
          min="0"
          max="90"
          aria-label="Light angle"
          aria-valuetext={angle + " degrees"}
          value={angle}
          onChange={(e) => change(+e.target.value)}
        />
        <span>{angle}°</span>
      </label>
      <div className="reading" aria-live="polite">
        {status}
      </div>
    </div>
  );
}
export function LightHero() {
  const [a, set] = useState(18);
  const moved = useRef(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0,
      start = 0;
    const tick = (t: number) => {
      if (moved.current) return;
      if (!start) start = t;
      const u = Math.min(1, (t - start) / 2700);
      set(Math.round(18 + 71 * Math.sin(Math.PI * u) ** 2));
      if (u < 1) id = requestAnimationFrame(tick);
    };
    const timer = setTimeout(() => (id = requestAnimationFrame(tick)), 800);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(id);
    };
  }, []);
  return (
    <Lighting
      angle={a}
      change={(v) => {
        moved.current = true;
        set(v);
      }}
    />
  );
}

export function Conveyor({ gap, memory }: { gap: number; memory: number }) {
  const run = useMemo(() => track(gap, memory), [gap, memory]);
  const [frame, seek] = useState(61),
    [playing, set] = useState(false);
  const { objects, boxes, ids, actual } = run[frame];
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => seek((n) => Math.min(frames, n + 1)), 60);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => {
    if (frame === frames) set(false);
  }, [frame]);
  function toggle() {
    if (frame === frames) seek(0);
    set(!playing);
  }
  return (
    <div className="conveyor">
      <svg
        viewBox="0 0 720 520"
        aria-label="Parcel tracking simulation. A striped zone hides parcels from the tracker."
        role="img"
      >
        <defs>
          <linearGradient id="belt" x2="0" y2="1">
            <stop stopColor="#292926" />
            <stop offset="0.4" stopColor="#666561" />
            <stop offset="1" stopColor="#242321" />
          </linearGradient>
          <linearGradient id="rail" x2="0" y2="1">
            <stop stopColor="white" />
            <stop offset=".2" stopColor="#c8c7c0" />
            <stop offset=".6" stopColor="#86847f" />
            <stop offset="1" stopColor="#b9b8b0" />
          </linearGradient>
          <pattern
            id="stripe"
            width="10"
            height="10"
            patternTransform="rotate(30)"
            patternUnits="userSpaceOnUse"
          >
            <rect width="3" height="10" fill="#fffbef" opacity=".72" />
          </pattern>
          <pattern
            id="rollers"
            width="18"
            height="200"
            patternUnits="userSpaceOnUse"
          >
            <rect width="17" height="200" fill="url(#rail)" />
          </pattern>
        </defs>
        <g transform="translate(360 290) rotate(-17) translate(-360 -290)">
          <g transform="matrix(1 0 .47 .67 -135 96)">
            <rect x="58" y="212" width="604" height="210" rx="18" fill="#111" />
            <rect
              x="58"
              y="185"
              width="604"
              height="210"
              rx="18"
              fill="url(#belt)"
            />
            <rect
              x="61"
              y="196"
              width="598"
              height="185"
              fill="url(#rollers)"
              opacity=".68"
            />
            <rect
              x="58"
              y="185"
              width="604"
              height="13"
              rx="4"
              fill="url(#rail)"
            />
            <rect
              x="58"
              y="379"
              width="604"
              height="22"
              rx="4"
              fill="url(#rail)"
            />
            {Array.from({ length: 18 }, (_, i) => (
              <circle key={i} cx={74 + i * 33} cy="389" r="3" fill="#333" />
            ))}
          </g>
          {objects.map((obj) => {
            const id = boxes.find((b) => b.key === obj.key)?.id;
            return (
              <g
                transform={"translate(" + (100 + obj.x * 5.2) + " 294)"}
                key={obj.key}
              >
                <ellipse
                  cx="15"
                  cy="8"
                  rx="72"
                  ry="29"
                  fill="#24201d"
                  opacity=".32"
                />
                <path fill="#bd380f" d="M-64 -27l36 57v-84l-36 -57Z" />
                <path fill="#ec531d" d="M-28 30h95v-84h-95Z" />
                <path fill="#ff9056" d="M-28 -54h95l-36 -57h-95Z" />
                <path
                  fill="#922607"
                  d="M-29 -54h96v6h-96zM-54 -92l20 32v20l-20 -32Z"
                />
                <path
                  fill="#f3ecd8"
                  d="M-25 -111h18l36 57H11Z M11 -54h18v23H11Z M29 -17h30v31h-30Z"
                />
                {Array.from({ length: 9 }, (_, i) => (
                  <rect
                    key={i}
                    x={32 + 2.8 * i}
                    y="-11"
                    width={1 + (i % 2)}
                    height="16"
                    fill="#251915"
                  />
                ))}
                <rect
                  x="-64"
                  y="-112"
                  width="132"
                  height="142"
                  fill={id ? "none" : "url(#stripe)"}
                  stroke={id ? "#191713" : "#b33713"}
                  strokeDasharray="8 5"
                  strokeWidth="2"
                />
                <rect
                  x="-65"
                  y="-153"
                  width="96"
                  height="35"
                  rx="8"
                  fill={id ? "#111" : "#b13d13"}
                />
                <text
                  x="-17"
                  y="-129"
                  fontSize="21"
                  textAnchor="middle"
                  fill="white"
                >
                  {id ? "ID " + id : "Hidden"}
                </text>
              </g>
            );
          })}
          <path
            d={`M${360 - gap * 2.6} 369v17h${gap * 5.2}v-17`}
            stroke="#b74218"
            strokeWidth="3"
            fill="none"
          />
          {gap > 0 && (
            <text
              x="360"
              y="418"
              fontSize="21"
              textAnchor="middle"
              fill="#85330d"
            >
              Blind spot
            </text>
          )}
        </g>
      </svg>
      <div className="tape">
        <Key
          onClick={toggle}
          aria-label={
            playing
              ? "Pause replay"
              : frame === frames
                ? "Replay"
                : "Play replay"
          }
        >
          {playing ? <Pause /> : frame === frames ? <RotateCcw /> : <Play />}
        </Key>
        <input
          type="range"
          min="0"
          max={frames}
          aria-label="Replay frame"
          value={frame}
          onChange={(e) => {
            set(false);
            seek(+e.target.value);
          }}
        />
        <span>
          {frame} / {frames}
        </span>
      </div>
      <div className="reading">
        {actual} parcels · {ids} IDs assigned
      </div>
    </div>
  );
}
export function AuditHero() {
  const [reveal, set] = useState(false);
  const first = useRef(true);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!,
      rows = fit().test;
    const start = performance.now(),
      reduce =
        first.current || matchMedia("(prefers-reduced-motion: reduce)").matches;
    first.current = false;
    let id = 0;
    function paint(t: number) {
      const pct = reduce ? 1 : Math.min(1, Math.max(0, (t - start) / 280));
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.clearRect(0, 0, 720, 520);
      rows.forEach(({ defect }, i) => {
        const x = i % 40,
          y = Math.floor(i / 40);
        const u = (x - 19.5) * 13.1 + (y - 12) * 5.5,
          v = (y - 12) * 10 - (x - 19.5) * 3;
        const h = 36 * Math.cos(x / 6 + y / 7) + 26 * Math.sin(y / 5);
        const show = defect ? (reveal ? pct : 1 - pct) : 0;
        c.save();
        c.translate(360 + u, 265 + v + h);
        if (show) {
          c.fillStyle = "#a9401944";
          c.fillRect(-1, -68 * show, 2, 68 * show);
          c.translate(0, -68 * show);
        }
        const r = 5.85 + 4 * show,
          g = c.createRadialGradient(
            -0.4 * r,
            -0.45 * r,
            0.2,
            0.1 * r,
            0,
            1.2 * r,
          );
        g.addColorStop(0, show ? "#ffd1aa" : "#faf9f7");
        g.addColorStop(0.37, show ? "#ff6c35" : "#afaead");
        g.addColorStop(1, show ? "#ac300c" : "#343331");
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.fill();
        c.restore();
      });
      if (pct < 1) id = requestAnimationFrame(paint);
    }
    paint(start);
    return () => cancelAnimationFrame(id);
  }, [reveal]);
  return (
    <div className="audit">
      <canvas
        width="1440"
        height="1040"
        ref={ref}
        role="img"
        aria-label="One thousand parts, ten with defects"
      />
      <Key aria-pressed={reveal} onClick={() => set(!reveal)}>
        {reveal ? <EyeOff size={19} /> : <Eye size={19} />}
        {reveal ? "Hide defects" : "Reveal missed defects"}
      </Key>
      <div className="reading" aria-live="polite">
        {reveal
          ? "10 defects missed · 0 caught"
          : "1,000 parts · All marked good"}
      </div>
    </div>
  );
}

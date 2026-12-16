import { Key, Link } from "./Motion";
import { useEffect, useRef, useState, useMemo } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Download,
  RotateCcw,
} from "lucide-react";
import { scenarios } from "./scenarios";
import { studyLink, backLink } from "./paths";
import {
  inspect,
  track,
  fit,
  evaluate,
  recommend,
  cost,
  side,
} from "./experiments";
import { Lighting, Conveyor } from "./Instruments";

function Slider({
  label,
  v,
  min = 0,
  max = 100,
  update,
}: {
  label: string;
  v: number;
  min?: number;
  max?: number;
  update: (n: number) => void;
}) {
  return (
    <label>
      {label} <b>{v}</b>
      <input
        type="range"
        min={min}
        max={max}
        value={v}
        onChange={(e) => update(+e.target.value)}
      />
    </label>
  );
}
function Stats({ values }: { values: Record<string, number | string> }) {
  return (
    <dl className="metrics" aria-live="polite">
      {Object.entries(values).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
function Save({ lines, file }: { lines: (string | number)[][]; file: string }) {
  return (
    <Key
      className="under csv"
      onClick={() => {
        const blob = new Blob(
          [lines.map((line) => line.join(",")).join("\r\n")],
          { type: "text/csv;charset=utf-8" },
        );
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = file + ".csv";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      }}
    >
      Download results <Download size={16} />
    </Key>
  );
}
function Surface() {
  const [angle, change] = useState(75),
    [dual, set] = useState(false),
    [cut, adjust] = useState(22);
  const rows = useMemo(() => inspect(angle, dual), [angle, dual]);
  const stats = evaluate(rows, cut);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    rows.forEach(({ img, defect, score }, i) => {
      const pixels = c.createImageData(side, side);
      img.forEach((p, k) => {
        pixels.data.set([p, p, p, 255], 4 * k);
      });
      const x = (i % 10) * 46,
        y = Math.floor(i / 10) * 46;
      c.putImageData(pixels, x + 3, y + 3);
      c.fillStyle = score >= cut !== defect ? "#af3508" : "#e7e1d8";
      c.fillRect(x + 3, y + 43, 40, 3);
    });
  }, [rows, cut]);
  return (
    <>
      <div className="console">
        <Lighting angle={angle} change={change} />
        <div className="dials">
          <div className="compare">
            {["One light", "Two lights"].map((name, i) => (
              <Key
                key={name}
                aria-pressed={dual === !!i}
                onClick={() => set(!!i)}
              >
                {name}
              </Key>
            ))}
          </div>
          <Slider label="Detection cutoff" v={cut} max={65} update={adjust} />
          <Stats
            values={{
              Caught: stats.tp,
              Missed: stats.fn,
              "False alarms": stats.fp,
            }}
          />
          <p>
            {dual
              ? "The second light is 90° away from the first. Each patch shows the stronger response."
              : "Move the light on the illustration to change the angle for all 80 test patches."}
          </p>
        </div>
      </div>
      <div className="evidence">
        <canvas
          ref={ref}
          width={460}
          height={368}
          aria-label="80 test images with errors underlined"
        />
        <div>
          <h3>Inside the batch</h3>
          <p>
            Every other column contains a scratch, starting on the left. A rust
            line marks a wrong call. At these settings the detector makes{" "}
            {stats.fn + stats.fp} mistakes in 80 images.
          </p>
          <Save
            file="surfaces"
            lines={[
              [
                "patch",
                "angle",
                "lights",
                "cutoff",
                "scratch",
                "score",
                "flagged",
              ],
              ...rows.map((r, i) => [
                i + 1,
                angle,
                dual ? 2 : 1,
                cut,
                +r.defect,
                r.score.toFixed(5),
                +(r.score >= cut),
              ]),
            ]}
          />
        </div>
      </div>
    </>
  );
}
function Replay() {
  const [gap, set] = useState(15),
    [memory, keep] = useState(0);
  const frames = useMemo(() => track(gap, memory), [gap, memory]),
    end = frames[frames.length - 1];
  return (
    <div className="console">
      <Conveyor gap={gap} memory={memory} />
      <div className="dials">
        <Slider label="Blind spot width" v={gap} max={30} update={set} />
        <Slider label="Memory in frames" v={memory} max={24} update={keep} />
        <h3>Full replay</h3>
        <Stats
          values={{
            Parcels: end.actual,
            "Unique IDs": end.ids,
            "ID changes": end.switches,
          }}
        />
        <p>
          At this speed, a parcel crosses the gap in about{" "}
          {Math.round(gap / 1.5)} frames.{" "}
          {end.switches
            ? "A parcel gets a new ID after it disappears."
            : "All five keep their IDs."}
        </p>
        <Save
          file="tracks"
          lines={[
            ["frame", "gap", "memory", "parcel", "x", "track_id"],
            ...frames.flatMap((f, i) =>
              f.objects.map((o) => [
                i,
                gap,
                memory,
                o.key + 1,
                o.x,
                f.boxes.find((b) => b.key === o.key)?.id ?? "hidden",
              ]),
            ),
          ]}
        />
      </div>
    </div>
  );
}

function Quality() {
  const model = useMemo(fit, []);
  const [cut, set] = useState(100),
    [penalty, price] = useState(25);
  const suggested = useMemo(
    () => recommend(model.validation, penalty),
    [model, penalty],
  );
  const r = evaluate(model.test, cut);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    c.clearRect(0, 0, 800, 540);
    const [bias, wx, wy] = model.w;
    const boundary = (x: number) =>
      540 - (3.5 + (Math.log(cut / (100 - cut)) - bias - x * wx) / wy) * 54;
    const y = (x: number) => Math.max(0, Math.min(540, boundary(x)));
    c.fillStyle = "#e8dbcd";
    for (let i = 0; i < 800; i++) c.fillRect(i, 0, 1, y(i / 80 - 3.5));
    for (const p of [...model.test].sort((a, b) => +a.defect - +b.defect)) {
      c.fillStyle = p.defect ? "#b83610" : "#777069";
      c.beginPath();
      c.arc((p.x + 3.5) * 80, 540 - (p.y + 3.5) * 54, p.defect ? 7 : 3.6, 0, 7);
      c.fill();
    }
    if (cut > 0 && cut < 100) {
      c.strokeStyle = "#171614";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, boundary(-3.5));
      c.lineTo(800, boundary(6.5));
      c.stroke();
    }
  }, [model, cut]);
  return (
    <div className="console quality">
      <div>
        <canvas
          ref={ref}
          width="800"
          height="540"
          role="img"
          aria-label="Edge strength against surface variation, with defects in orange and the review region shaded"
        />
        <div className="ticks">
          <span>↑ Surface variation</span>
          <span>Edge strength →</span>
        </div>
        <p>Orange dots are defects. The shaded area goes to review.</p>
      </div>
      <div className="dials">
        <Slider
          label="Cost of one miss in reviews"
          v={penalty}
          min={1}
          update={price}
        />
        <Slider label="Review cutoff" v={cut} update={set} />
        <Key className="action" onClick={() => set(suggested)}>
          Use suggested cutoff of {suggested}
        </Key>
        <Stats
          values={{
            Missed: r.fn,
            Reviews: r.tp + r.fp,
            Cost: cost(r, penalty),
          }}
        />
        <p>
          Test accuracy is {((r.tp + r.tn) / 10).toFixed(1)}%. You caught {r.tp}{" "}
          of 10 defects and flagged {r.fp} good parts. Cost equals reviews plus
          the penalty for each miss.
        </p>
        <Save
          file="classifier"
          lines={[
            [
              "set",
              "edge",
              "variation",
              "defect",
              "score",
              "cutoff",
              "review",
              "miss_penalty",
            ],
            ...(["validation", "test"] as const).flatMap((k) =>
              model[k].map((p) => [
                k,
                p.x,
                p.y,
                +p.defect,
                p.score,
                cut,
                +(p.score >= cut),
                penalty,
              ]),
            ),
          ]}
        />
      </div>
    </div>
  );
}
export function Simulation({ id }: { id: number }) {
  const s = scenarios[id],
    next = scenarios[(id + 1) % 3];
  const [reset, start] = useState(0);
  return (
    <main className="wrap study sim">
      <header>
        <Link href={backLink()}>
          <ArrowLeft />
          All projects
        </Link>
        <Link href={studyLink(next.slug)}>
          Next study <ArrowRight />
        </Link>
      </header>
      <div className="lead">
        <small>Independent simulation / {s.topic}</small>
        <h1>{s.title}</h1>
        <p>{s.intro}</p>
      </div>
      <section className="labSpace">
        <div className="simTop">
          <h2>Try it yourself</h2>
          <Key onClick={() => start(reset + 1)}>
            <RotateCcw size={16} /> Reset
          </Key>
        </div>
        <div key={reset}>
          {id === 0 ? <Surface /> : id === 1 ? <Replay /> : <Quality />}
        </div>
      </section>
      <article className="analysis">
        <aside>
          <h2>{s.question}</h2>
          <p>{s.thought}</p>
          <p className="note">
            This is an independent experiment with synthetic data. It uses no
            employer footage, models or results.
          </p>
        </aside>
        <div>
          <h3>What to try</h3>
          <p>{s.try}</p>
          <h3>How it works</h3>
          <ol>
            {s.method.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
          <h3>Where it breaks</h3>
          <p>{s.limit}</p>
          <h3>Further reading</h3>
          <Link className="under" href={s.source[1]}>
            {s.source[0]} <ArrowUpRight size={18} />
          </Link>
        </div>
      </article>
      <Link className="next" href={studyLink(next.slug)}>
        <small>Next project</small>
        {next.title} <ArrowRight />
      </Link>
    </main>
  );
}

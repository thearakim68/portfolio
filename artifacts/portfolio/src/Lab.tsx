import { scenarios } from "./scenarios";
import { studyLink } from "./paths";
import { films, order } from "./Opening";
import { useEffect, useState, useRef } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { studies } from "./studies";
import { processImage } from "./analysis";

const work = [
  ...order.map((i) => ({
    ...scenarios[i],
    type: scenarios[i].topic,
    film: films[i],
  })),
  ...studies.map((s) => ({ ...s, film: null })),
];
const labels = [
  "Can a camera count each box just once?",
  "Find scratches that disappear in glare.",
  "Choose which parts need a second look.",
  "Count separate parts on a belt.",
  "See when a photo gets too blurry to use.",
  "Find fine marks on a metal surface.",
  "Find the main colours in a photo.",
];
function Cover({ index }: { index: number }) {
  const film = work[index].film;
  return film ? (
    <img width={960} height={960} loading="lazy" src={film.cover} alt="" />
  ) : (
    <div className="thumb">
      <img
        width={1254}
        height={1254}
        loading="lazy"
        src="/gallery.webp"
        alt=""
        className={"crop" + (index - 3)}
      />
    </div>
  );
}

function ProjectCard({ index }: { index: number }) {
  const project = work[index];
  const movie = useRef<HTMLVideoElement>(null);
  function play() {
    if (
      !movie.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    movie.current.play().catch(() => {});
  }
  function stop() {
    const v = movie.current;
    if (v) {
      v.pause();
      if (v.readyState) v.currentTime = 0;
    }
  }
  return (
    <a
      className={"project " + (project.film ? "feature" : "photo")}
      href={studyLink(project.slug)}
      onPointerEnter={play}
      onPointerLeave={stop}
      onFocus={play}
      onBlur={stop}
    >
      <div className="showreel">
        {project.film ? (
          <video
            muted
            loop
            ref={movie}
            poster={project.film.cover}
            preload="none"
            playsInline
            src={project.film.clip}
            aria-hidden="true"
          />
        ) : (
          <Cover index={index} />
        )}
        <span>
          <ArrowUpRight size={20} />
        </span>
      </div>
      <div className="projectName">
        {project.film && <small>{project.type}</small>}
        <h3>{project.title}</h3>
        <p>{labels[index]}</p>
      </div>
      {!project.film && <ArrowUpRight size={17} />}
    </a>
  );
}
export function Lab() {
  return (
    <section id="projects" className="portfolio">
      <div className="wrap">
        <div className="workHead" data-reveal>
          <span className="eyebrow">Selected projects</span>
          <h2>What can a camera miss?</h2>
          <p>
            I built these three examples with sample data. Pick one and change a
            setting to see what happens.
          </p>
        </div>
        <div className="grid simulations" data-reveal>
          {order.map((id, i) => (
            <ProjectCard key={id} index={i} />
          ))}
        </div>
        <section className="tools" data-reveal>
          <div>
            <h3>Photo tools</h3>
            <p>
              Use a sample or upload a photo. Your image stays on your device.
            </p>
          </div>
          <div className="grid toolGrid">
            {studies.map((item, i) => (
              <ProjectCard index={i + 3} key={item.slug} />
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
function run(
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

export function Study({ id, back }: { id: number; back: string }) {
  const s = studies[id],
    next = studies[(id + 1) % studies.length];
  const canvas = useRef<HTMLCanvasElement>(null);
  const [value, set] = useState(s.initial),
    [raw, show] = useState(false),
    [output, report] = useState(""),
    [tests, record] = useState<number[]>([]),
    [image, ready] = useState<HTMLImageElement>(),
    [error, failed] = useState(false);
  const [file, choose] = useState<File>(),
    [feedback, explain] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const img = new Image();
    const address = file ? URL.createObjectURL(file) : "/studies.png";
    canvas.current
      ?.getContext("2d", { willReadFrequently: true })
      ?.clearRect(0, 0, 384, 384);
    failed(false);
    ready(undefined);
    record([]);
    report("");
    img.onload = () => ready(img);
    img.onerror = () => failed(true);
    img.src = address;
    return () => {
      img.onload = null;
      img.onerror = null;
      if (file) URL.revokeObjectURL(address);
    };
  }, [file]);
  useEffect(() => {
    if (!image) return;
    const ctx = document.createElement("canvas");
    ctx.width = ctx.height = 384;
    const scratch = ctx.getContext("2d", { willReadFrequently: true })!;
    let timer = 0;
    const results: number[] = [];
    function measure() {
      const sample = run(image!, scratch, id, s.tests[results.length]);
      const metric = sample.match(/[\d.]+/g)!;
      results.push(Number(metric[id === 3 ? 1 : 0]));
      if (results.length === s.tests.length) record(results);
      else timer = window.setTimeout(measure, 50);
    }
    timer = window.setTimeout(measure, 180);
    return () => clearTimeout(timer);
  }, [image, id, s]);
  useEffect(() => {
    if (!image) return;
    const frame = requestAnimationFrame(() => {
      const ctx = canvas.current!.getContext("2d", {
        willReadFrequently: true,
      })!;
      report(run(image, ctx, id, value, raw));
    });
    return () => cancelAnimationFrame(frame);
  }, [value, id, image, raw]);
  const change = (v: number) => {
    set(v);
    show(false);
  };
  return (
    <main className="wrap study" id="main">
      <header>
        <a href={back}>
          <ArrowLeft />
          All projects
        </a>
        <a href={studyLink(next.slug)}>
          Next study <ArrowRight />
        </a>
      </header>
      <div className="lead">
        <small>Independent study / {s.type}</small>
        <h1>{s.title}</h1>
        <p>{s.intro}</p>
      </div>
      <div className="studyBody">
        <div className="bench">
          <div className="compare">
            {["Original", "Analysis"].map((name, i) => (
              <button
                key={name}
                aria-pressed={raw === (i === 0)}
                onClick={() => show(!i)}
              >
                {name}
              </button>
            ))}
            <button className="reset" onClick={() => change(s.initial)}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
          {error ? (
            <p>
              Can’t read this image. Choose a JPEG, PNG or WebP, or return to
              the sample.
            </p>
          ) : (
            <canvas
              ref={canvas}
              width="384"
              height="384"
              aria-label={file ? "Your test image" : s.alt}
            />
          )}
          <output aria-live="polite">
            {error
              ? "No result"
              : raw
                ? "Original sample"
                : output || "Processing…"}
          </output>
          <label>
            {s.label}
            <strong>{value}</strong>
            <input
              type="range"
              name="parameter"
              min={s.min}
              max={s.max}
              value={value}
              onChange={(e) => change(+e.target.value)}
            />
          </label>
          <p>
            {file
              ? "Using the centre square of your image. Processing stays in this browser."
              : s.tip}
          </p>
          <div className="upload">
            <input
              hidden
              type="file"
              name="sample"
              aria-label="Choose a local image"
              accept="image/png,image/jpeg,image/webp"
              ref={picker}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                if (
                  !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
                  f.size > 12000000
                ) {
                  explain("Choose a JPEG, PNG or WebP under 12 MB.");
                  return;
                }
                explain("");
                report("");
                record([]);
                ready(undefined);
                choose(f);
                change(s.initial);
              }}
            />
            <button onClick={() => picker.current?.click()}>
              {file ? "Choose another" : "Try your own image"}
            </button>
            {file && (
              <button
                onClick={() => {
                  report("");
                  record([]);
                  ready(undefined);
                  choose(undefined);
                  explain("");
                  change(s.initial);
                }}
              >
                Use sample
              </button>
            )}
          </div>
          {feedback && <p role="alert">{feedback}</p>}
        </div>
        <article>
          <h2>{s.question}</h2>
          <p>{s.constraint}</p>
          <h3>How I built the test</h3>
          <ol>
            {s.approach.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
          <h3>What changed</h3>
          <p>{s.finding}</p>
          {file && <h3>Your image results</h3>}
          <div className="chart">
            <div>
              <span>{s.label}</span>
              <span>{s.measure}</span>
            </div>
            {s.tests.map((n, i) => (
              <button
                key={n}
                aria-pressed={n === value && !raw}
                onClick={() => {
                  change(n);
                  if (window.innerWidth <= 820)
                    canvas.current
                      ?.closest(".bench")
                      ?.scrollIntoView({ block: "center" });
                }}
              >
                <span>{n}</span>
                <i
                  style={{
                    width:
                      (100 * (tests[i] || 0)) / Math.max(1, ...tests) + "%",
                  }}
                />
                <b>{tests[i] ?? "…"}</b>
              </button>
            ))}
          </div>
          <p className="note">
            Select a row to reproduce that test.{" "}
            {file
              ? "The measurements above use your own image. The written findings describe the original sample."
              : "These measurements use a single 384 × 384 image generated for this study."}
          </p>
          <h3>What this leaves open</h3>
          <p>{s.limit}</p>
          <p>{s.next}</p>
        </article>
      </div>
      <a className="next" href={studyLink(next.slug)}>
        <small>Next project</small>
        {next.title} <ArrowRight />
      </a>
    </main>
  );
}

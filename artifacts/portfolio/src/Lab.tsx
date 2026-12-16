import { Key, Link, Roll } from "./Motion";
import { studyLink } from "./paths";

import { useEffect, useState, useRef } from "react";
import {
  Plus,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { studies } from "./studies";
import { runPhoto as run } from "./photoEngine";

export function Lab() {
  return (
    <details className="photoBook">
      <summary>
        <Roll>Try four photo tests</Roll> <Plus size={19} />
      </summary>
      <p>
        Can a camera count washers or spot a scratch? You can also check how
        sharp a photo is and see which colours stand out. Start with a sample,
        then try your own photo. It stays on your device.
      </p>
      <div>
        {studies.map((item, i) => (
          <Link key={item.slug} href={studyLink(item.slug)}>
            <span className="thumb">
              <img
                width={1254}
                height={1254}
                loading="lazy"
                src="/gallery.webp"
                alt=""
                className={"crop" + i}
              />
            </span>
            {item.title} ↗
          </Link>
        ))}
      </div>
    </details>
  );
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
        <Link href={back}>
          <ArrowLeft />
          All studies
        </Link>
        <Link href={studyLink(next.slug)}>
          Next study <ArrowRight />
        </Link>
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
              <Key
                key={name}
                aria-pressed={raw === (i === 0)}
                onClick={() => show(!i)}
              >
                {name}
              </Key>
            ))}
            <Key className="reset" onClick={() => change(s.initial)}>
              <RotateCcw size={15} />
              Reset
            </Key>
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
            <Key onClick={() => picker.current?.click()}>
              {file ? "Choose another" : "Try your own image"}
            </Key>
            {file && (
              <Key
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
              </Key>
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
              <Key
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
              </Key>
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
      <Link className="next" href={studyLink(next.slug)}>
        <small>Next study</small>
        {next.title} <ArrowRight />
      </Link>
    </main>
  );
}

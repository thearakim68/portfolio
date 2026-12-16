import { useState, useRef, useEffect, Fragment } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Check,
  Download,
  FileCode2,
  FolderOpen,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Terminal,
  X,
} from "lucide-react";
import { Key, Link, useVisible } from "./Motion";
import { studyLink } from "./paths";
import {
  original,
  simulate,
  programs,
  folders,
  csv,
  type Report,
} from "./programs";
import modelCode from "./experiments.ts?raw";
import imageCode from "./analysis.ts?raw";

const defaults = programs.map(original);
const filename = (i: number) =>
  programs[i].name.toLowerCase().replaceAll(" ", "_") + ".sim";
function implementation(name: string) {
  const source = name === "processImage" ? imageCode : modelCode;
  const start = source.indexOf("function " + name + "(");
  return source.slice(start, source.indexOf("\n}", start) + 2);
}
function highlight(source: string) {
  return source
    .split(
      /(#[^\n]*|\/\/[^\n]*|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_]\w*(?=\()|\b(?:return|const|let|function|if|for|of|else|new|type|number|boolean)\b)/g,
    )
    .map((part, i) =>
      i % 2 ? (
        <span
          key={i}
          className={
            /^#|^\/\//.test(part)
              ? "remark"
              : /^\d/.test(part)
                ? "literal"
                : "call"
          }
        >
          {part}
        </span>
      ) : (
        <Fragment key={i}>{part}</Fragment>
      ),
    );
}
function Editor({
  text,
  setText,
  run,
  locked,
  label,
}: {
  text: string;
  setText: (s: string) => void;
  run: () => void;
  locked: boolean;
  label: string;
}) {
  const layer = useRef<HTMLPreElement>(null),
    lines = useRef<HTMLDivElement>(null);
  return (
    <div
      className="sourceBox"
      style={
        {
          "--rows": Math.max(7, Math.min(20, text.split("\n").length)),
        } as React.CSSProperties
      }
    >
      <div className="lineCount" ref={lines} aria-hidden="true">
        {text.split("\n").map((_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <pre aria-hidden="true" ref={layer}>
        {highlight(text)}
        {"\n"}
      </pre>
      <textarea
        readOnly={locked}
        aria-label={label + (locked ? " implementation" : " simulation code")}
        value={text}
        wrap="off"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        maxLength={2600}
        onScroll={(e) => {
          layer.current!.scrollTop = e.currentTarget.scrollTop;
          layer.current!.scrollLeft = e.currentTarget.scrollLeft;
          lines.current!.scrollTop = e.currentTarget.scrollTop;
        }}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (!locked && e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            run();
          }
        }}
      />
    </div>
  );
}

function ReportView({ report, id }: { report: Report; id: number }) {
  const { rows, current, axis, primary } = report;
  const [probe, point] = useState<number>();
  const selected = rows.find((r) => r.x === probe) ?? current;
  const max = Math.max(1, ...rows.map((r) => r.metrics[primary]));
  const [table, toggle] = useState(false);
  const label = (s: string) => s.replaceAll("_", " ");
  return (
    <>
      <div className="reportTitle">
        <span>Run report</span>
        <Key onClick={() => toggle(!table)}>
          {table ? "Summary" : "Data table"}
        </Key>
      </div>
      {table ? (
        <div className="tableScroll" tabIndex={0}>
          <table>
            <thead>
              <tr>
                {[axis, ...Object.keys(current.metrics)].map((key) => (
                  <th key={key}>{label(key)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.x} className={row === current ? "chosen" : ""}>
                  <td>{row.x}</td>
                  {Object.entries(row.metrics).map(([key, n]) => (
                    <td key={key}>{n}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="reportNumber">
            <strong>{current.metrics[primary]}</strong> {programs[id].result}
          </div>
          <div className="chartRead">
            <span>
              {label(axis)} {selected.x}
            </span>
            <span>
              {label(primary)} {selected.metrics[primary]}
            </span>
          </div>
          <div
            className="labGraph"
            onMouseLeave={() => point(undefined)}
            onBlur={() => point(undefined)}
          >
            {rows.map((row, i) => (
              <button
                key={row.x}
                aria-label={
                  label(axis) +
                  " " +
                  row.x +
                  ", " +
                  row.metrics[primary] +
                  " " +
                  label(primary)
                }
                className={row === selected ? "chosen" : ""}
                onMouseEnter={() => point(row.x)}
                onFocus={() => point(row.x)}
                onClick={() => point(row.x)}
              >
                <i
                  style={{
                    height:
                      Math.max(2, (100 * row.metrics[primary]) / max) + "%",
                    animationDelay: i * 45 + "ms",
                  }}
                />
                <span>{row.x}</span>
              </button>
            ))}
          </div>
          <dl>
            {Object.entries(current.metrics)
              .slice(1)
              .map(([key, num]) => (
                <div key={key}>
                  <dt>{label(key)}</dt>
                  <dd>{num}</dd>
                </div>
              ))}
          </dl>
          <ul className="checks">
            {current.checks.map((item, i) => (
              <li key={i}>
                {item.passed ? <Check size={15} /> : <X size={15} />}{" "}
                {item.label}
                <span>{item.passed ? "Pass" : "Fail"}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="exports">
        <Link
          href={
            "data:text/csv;charset=utf-8," + encodeURIComponent(csv(report))
          }
          download={filename(id).replace(".sim", ".csv")}
        >
          <Download size={15} />
          Export CSV
        </Link>
        <Link href={studyLink(programs[id].slug)}>
          Full study <ArrowUpRight size={15} />
        </Link>
      </div>
    </>
  );
}
function fresh(i: number) {
  return {
    source: defaults[i],
    last: defaults[i],
    error: "",
    report: null as Report | null,
    runs: 0,
  };
}
export function Studio({
  choice,
  pick,
}: {
  choice: number;
  pick: (i: number) => void;
}) {
  const [docs, save] = useState(() => programs.map((_, i) => fresh(i)));
  const [id, open] = useState(choice * 2);
  const [source, view] = useState(false);
  const [busy, start] = useState(false);
  const [expanded, expand] = useState(false);
  const [canExpand, allow] = useState(false);
  const [station, visible] = useVisible<HTMLDivElement>(0.04);
  const [panel, reportVisible] = useVisible<HTMLDivElement>(0.26);
  // Older WebViews use one transform write per frame. Modern browsers
  // drive both phases from the unscaled wrapper's view timeline.
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (
      expanded ||
      matchMedia("(max-width:1000px), (pointer:coarse)").matches ||
      (CSS.supports("view-timeline-name: --lab") &&
        CSS.supports("animation-range: entry 0% entry 84%"))
    )
      return;
    const wrapper = frame.current!,
      element = station.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let request = 0,
      lastScale = -1;
    function zoom() {
      request = 0;
      const rect = wrapper.getBoundingClientRect();
      const viewport = document.documentElement.clientHeight;
      const part = Math.max(
        0,
        Math.min(
          1,
          (viewport - rect.top) / (viewport * 0.82),
          (rect.bottom / viewport - 0.14) / 0.72,
        ),
      );
      const ease = part * part * (3 - 2 * part);
      const inset = reduced.matches ? 0 : 1 - ease;
      const scale = 1 - inset * (innerWidth < 781 ? 0.085 : 0.14);
      if (scale === lastScale) return;
      lastScale = scale;
      element.style.transform = scale === 1 ? "" : `scale(${scale})`;
    }
    function schedule() {
      if (!request) request = requestAnimationFrame(zoom);
    }
    zoom();
    const observer = new ResizeObserver(schedule);
    observer.observe(wrapper);
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting)
          window.addEventListener("scroll", schedule, { passive: true });
        else window.removeEventListener("scroll", schedule);
        schedule();
      },
      { rootMargin: "200px" },
    );
    nearby.observe(wrapper);
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      observer.disconnect();
      nearby.disconnect();
      element.style.removeProperty("transform");
      cancelAnimationFrame(request);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, [expanded]);
  const job = useRef<AbortController | null>(null);
  const [history, log] = useState<string[]>([]);
  const file = programs[id],
    doc = docs[id];
  function edit(changes: Partial<typeof doc>) {
    save((all) => all.map((d, i) => (i === id ? { ...d, ...changes } : d)));
  }
  function select(index: number) {
    if (index === id) {
      view(false);
      return;
    }
    job.current?.abort();
    start(false);
    view(false);
    open(index);
    const family = programs[index].family;
    if (family < 3 && family !== choice) pick(family);
  }
  useEffect(() => {
    if (file.family !== choice) select(choice * 2);
  }, [choice]);
  useEffect(() => () => job.current?.abort(), []);
  useEffect(() => {
    allow(document.fullscreenEnabled);
    const sync = () => expand(document.fullscreenElement === station.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  async function run(automatic = false) {
    job.current?.abort();
    const controller = (job.current = new AbortController());
    start(true);
    edit({ error: "" });
    try {
      const report = await simulate(file, doc.source, controller.signal);
      if (controller.signal.aborted) return;
      edit({ last: doc.source, report, runs: doc.runs + 1 });
      const passed = report.current.checks.filter((c) => c.passed).length;
      const line =
        filename(id) +
        "  /  " +
        report.current.metrics[report.primary] +
        " " +
        file.result +
        "  /  " +
        passed +
        " of " +
        report.current.checks.length +
        " checks passed";
      log((lines) => [line, ...lines].slice(0, 3));
    } catch (e) {
      if (!controller.signal.aborted) edit({ error: (e as Error).message });
    } finally {
      if (!controller.signal.aborted) {
        start(false);
        if (!automatic && innerWidth <= 780)
          requestAnimationFrame(() =>
            panel.current?.scrollIntoView({ block: "nearest" }),
          );
      }
    }
  }
  useEffect(() => {
    if (visible && !doc.report && !doc.error && doc.source === defaults[id])
      void run(true);
  }, [visible, id, doc.report, doc.error, doc.source]);
  function reset() {
    job.current?.abort();
    start(false);
    view(false);
    edit({ ...fresh(id), runs: doc.runs });
  }
  const engine = implementation(file.engine);
  return (
    <section id="code">
      <div className="labIntro pageWidth bookChapter">
        <div className="label">02 / Code lab</div>
        <h2>What would you change?</h2>
        <p>
          Try ten small experiments in computer vision. Edit a number, run the
          test and see what the camera missed. Each report lets you compare
          settings on the same sample.
        </p>
        <Link className="labJump" href="#workbench">
          Open the lab <ChevronDown size={16} />
        </Link>
      </div>
      <div id="workbench" className="workFrame" ref={frame}>
        <div ref={station} className="workstation">
          <div className="windowBar">
            <span>
              <Terminal size={18} /> Theara / Vision lab
            </span>
            {canExpand && (
              <Key
                onClick={() =>
                  expanded
                    ? document.exitFullscreen()
                    : station.current?.requestFullscreen()
                }
              >
                {expanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                {expanded ? "Exit full screen" : "Full screen"}
              </Key>
            )}
          </div>
          <div className="workbench">
            <aside className="fileRail">
              <div className="filesTitle">
                Explorer <span>10 files</span>
              </div>
              {folders.map((folder, family) => (
                <details open key={folder}>
                  <summary>
                    <ChevronDown size={14} />
                    <FolderOpen size={16} />
                    {folder}
                  </summary>
                  {programs.map((p, i) =>
                    p.family === family ? (
                      <Key
                        key={p.name}
                        aria-pressed={id === i}
                        onClick={() => select(i)}
                      >
                        <FileCode2 size={15} />
                        {p.name}
                        {docs[i].source !== defaults[i] && <i />}
                      </Key>
                    ) : null,
                  )}
                </details>
              ))}
            </aside>
            <div className="fileSelect">
              <label htmlFor="program">Experiment</label>
              <select
                id="program"
                value={id}
                onChange={(e) => select(+e.target.value)}
              >
                {folders.map((folder, family) => (
                  <optgroup label={folder} key={folder}>
                    {programs.map((p, i) =>
                      p.family === family ? (
                        <option value={i} key={i}>
                          {p.name}
                        </option>
                      ) : null,
                    )}
                  </optgroup>
                ))}
              </select>
            </div>
            <div className="sourcePane">
              <div className="fileBar">
                <Key aria-pressed={!source} onClick={() => view(false)}>
                  {filename(id)}
                </Key>
                <Key aria-pressed={source} onClick={() => view(true)}>
                  Source
                </Key>
              </div>
              <div className="sourcePath">
                {source
                  ? "Read only / " + file.engine + "()"
                  : "Edit values / " + folders[file.family]}
              </div>
              <Editor
                key={id + "-" + source}
                locked={source}
                text={source ? engine : doc.source}
                label={file.name}
                run={() => void run()}
                setText={(text) => edit({ source: text, error: "" })}
              />
              <div className="runRow">
                {source ? (
                  <Key onClick={() => view(false)}>Back to editor</Key>
                ) : (
                  <>
                    <Key onClick={() => void run()} disabled={busy}>
                      <Play size={14} fill="currentColor" />
                      {busy ? "Running" : "Run test"}
                    </Key>
                    <span>Ctrl / ⌘ + Enter</span>
                    <Key className="resetLab" onClick={reset}>
                      <RotateCcw size={14} />
                      Reset
                    </Key>
                  </>
                )}
              </div>
            </div>
            <div
              className={reportVisible ? "printout inView" : "printout"}
              ref={panel}
              aria-busy={busy}
            >
              <div className="reportState" role="status">
                {busy
                  ? "Running comparison…"
                  : doc.error
                    ? "Check the file"
                    : doc.source !== doc.last
                      ? "Edited · previous results"
                      : doc.report
                        ? "Run " +
                          String(doc.runs).padStart(2, "0") +
                          " complete"
                        : "Preparing sample…"}
              </div>
              {doc.error ? (
                <p role="alert">{doc.error}</p>
              ) : (
                doc.report && (
                  <ReportView
                    key={id + "-" + doc.runs}
                    report={doc.report}
                    id={id}
                  />
                )
              )}
            </div>
          </div>
          <div className="labTerminal">
            <div>
              <Terminal size={15} /> Run history
            </div>
            {history.map((line, i) => (
              <div key={i} className="logLine">
                <span>{i ? "·" : "›"}</span>
                {line}
              </div>
            ))}
          </div>
          <div className="labStatus">
            <span>KT / 02</span>
            <span className="labSession">Runs on this device</span>
            <span>{source ? "TypeScript" : "Simulation script"}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

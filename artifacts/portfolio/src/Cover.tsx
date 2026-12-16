import { useState, useEffect, useRef } from "react";
import { ArrowDown, ArrowDownRight } from "lucide-react";
import { Inspection } from "./Inspection";
import { Link, Switch, useReduced, useVisible } from "./Motion";

const scenes = [
  [
    "Hidden scratches",
    "A scratch can hide",
    "in plain sight.",
    "In a factory, a damaged part can look perfect under the wrong light. I work with teams in South Korea to help cameras spot these tiny faults before parts ship.",
  ],
  [
    "Box counts",
    "Five boxes go by.",
    "Why count ten?",
    "A box slips behind a post. When it comes back into view, the camera counts it again. A shop could promise a customer stock it doesn’t have.",
  ],
  [
    "Missed defects",
    "99% accurate.",
    "Every fault missed.",
    "If only ten parts in a thousand are faulty, a camera can pass them all and still score 99%. That leaves ten people who could open a box and find a broken part.",
  ],
];
function Conveyor() {
  const [gap, set] = useState(15);
  return (
    <div className="inspection">
      <div className="sceneArt">
        <svg
          viewBox="0 0 640 500"
          aria-label="Five parcels passing a blind spot on a conveyor"
          role="img"
        >
          <defs>
            <pattern
              id="dots"
              width="4"
              height="4"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.35" fill="#fffbed" />
            </pattern>
            <pattern
              id="slant"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <path stroke="#ff672e" strokeWidth="2" d="M0 0V8" />
            </pattern>
            <g id="parcel" stroke="#f4f1ea" strokeWidth="1.3">
              <path fill="#222" d="M-49 0v-71l50-27 49 27V0L0 26Z" />
              <path fill="url(#dots)" d="M-49 0v-71L0-45v71Z" />
              <path fill="#eceade" d="M-49-71l50-27 49 27L0-45Z" />
              <path
                fill="#1b1b1b"
                stroke="none"
                d="M-31-81l12-6 49 27v25l-11 6v-25Z"
              />
            </g>
          </defs>
          <g transform="rotate(-14 320 250)">
            <path fill="url(#dots)" d="M-60 260H700v85H-60Z" opacity=".42" />
            <path d="M-60 260H700M-60 345H700M-60 362H700" stroke="#dcd9d0" />
            {[0, 1, 2, 3, 4].map((n) => (
              <g key={n} transform={"translate(" + (56 + n * 132) + " 290)"}>
                <g className="parcel">
                  <use href="#parcel" />
                  <text y="-118" textAnchor="middle">
                    0{n + 1}
                  </text>
                </g>
              </g>
            ))}
            <rect
              x={320 - gap * 3}
              y="146"
              width={gap * 6}
              height="221"
              fill="#1f1e1b"
            />
            <rect
              x={320 - gap * 3}
              y="146"
              width={gap * 6}
              height="221"
              fill="url(#slant)"
              stroke="#ff672e"
            />
          </g>
          <text x="320" y="90" textAnchor="middle" className="hot">
            {gap ? "BLIND SPOT" : "FULL VIEW"}
          </text>
        </svg>
      </div>
      <div className="instrument">
        <label htmlFor="occlusion">Blind spot</label>
        <input
          id="occlusion"
          type="range"
          max="30"
          value={gap}
          onChange={(e) => set(+e.target.value)}
        />
        <output>{gap}%</output>
      </div>
    </div>
  );
}
function Defects() {
  const [visible, set] = useState(0);
  return (
    <div className="inspection">
      <div className="sceneArt">
        <svg
          viewBox="0 0 640 500"
          role="img"
          aria-label="A thousand parts with ten defective ones highlighted"
        >
          <defs>
            <pattern
              id="batches"
              width="14"
              height="14"
              x="40"
              y="70"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="7" cy="7" r="4" fill="#dfded5" />
            </pattern>
          </defs>
          <rect x="40" y="70" width="560" height="350" fill="url(#batches)" />
          {[66, 174, 292, 327, 411, 555, 628, 737, 830, 939].map((i, n) => (
            <g
              key={i}
              transform={
                "translate(" +
                (47 + (i % 40) * 14) +
                " " +
                (77 + Math.floor(i / 40) * 14) +
                ")"
              }
            >
              <circle r="6.5" fill="#ff672e" />
              {n < visible && (
                <rect
                  className="turnPage"
                  x="-11"
                  y="-11"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="#ff672e"
                  strokeWidth="2"
                />
              )}
            </g>
          ))}
          <text x="40" y="458">
            1,000 PARTS
          </text>
          <text x="600" y="458" textAnchor="end" className="hot">
            {10 - visible} FAULTS MISSED
          </text>
        </svg>
      </div>
      <div className="instrument">
        <label htmlFor="found">Faults caught</label>
        <input
          id="found"
          type="range"
          max="10"
          value={visible}
          onChange={(e) => set(+e.target.value)}
        />
        <output>{visible}/10</output>
      </div>
    </div>
  );
}
function usePassage() {
  const ref = useRef<HTMLDivElement>(null);
  const [reading, read] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const cover = el.querySelector<HTMLElement>(".coverStory")!;
    const iris = document.querySelector<HTMLElement>(".iris")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 1150px), (pointer: coarse)");
    const native =
      CSS.supports("animation-timeline: scroll(root block)") &&
      CSS.supports("animation-range: 0px 100px");
    const clamp = (n: number) => Math.max(0, Math.min(1, n));
    let height = 0,
      extra = 0,
      frame = 0,
      lastProgress = -1;
    let passing = false;

    function draw() {
      frame = 0;
      const progress = !height ? 0 : clamp((scrollY - extra) / height);
      if (lastProgress === progress) return;
      lastProgress = progress;
      // Pause the interactive scene as soon as the reader moves past it.
      const leaving = progress > 0.055;
      if (passing !== leaving) {
        passing = leaving;
        read(leaving);
        el.classList.toggle("passing", leaving);
      }
      if (reduce.matches) return;
      if (compact.matches) {
        // On supported engines the compositor runs both the zoom and the fade.
        if (!native)
          el.style.setProperty("--open", String(clamp(progress / 0.46)));
        return;
      }
      el.style.setProperty("--open", String(clamp(progress * 2.1)));
      el.style.setProperty("--zoom", String(clamp(progress * 1.45)));
      iris.style.clipPath =
        progress >= 1
          ? "none"
          : progress < 0.32
            ? "circle(0px at 50% 50%)"
            : `circle(${Math.pow((progress - 0.32) / 0.68, 1.4) * Math.hypot(innerWidth, innerHeight) * 0.68}px at 50% ${innerHeight * 1.5 - (1 - progress) * height}px)`;
      iris.style.pointerEvents = progress < 0.38 ? "none" : "auto";
    }
    function scroll() {
      if (!height || frame || (lastProgress === 1 && scrollY >= height + extra))
        return;
      if (
        compact.matches &&
        native &&
        passing === scrollY > extra + 0.055 * height
      )
        return;
      frame = requestAnimationFrame(draw);
    }
    function resize() {
      cancelAnimationFrame(frame);
      lastProgress = -1;
      // Measure the stable small viewport spacer, not the expanding browser chrome.
      const hero = cover.offsetHeight;
      height = el.offsetHeight - hero;
      extra = Math.max(
        0,
        hero - (compact.matches && height ? height : innerHeight),
      );
      const panel = cover.querySelector<HTMLElement>(".exhibit")!;
      const scale =
        innerWidth <= 800
          ? Math.max(1.35, (height + 10) / panel.offsetHeight)
          : 2.02;
      el.style.setProperty("--fill", String(scale));
      el.style.setProperty("--offset", -extra + "px");
      el.style.setProperty("--start", extra + "px");
      el.style.setProperty("--finish", extra + 0.46 * height + "px");
      el.style.setProperty("--fade", extra + 0.21 * height + "px");
      el.style.removeProperty("--open");
      el.style.removeProperty("--zoom");
      iris.style.removeProperty("clip-path");
      iris.style.removeProperty("pointer-events");
      draw();
    }
    const point = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduce.matches || passing) return;
      el.style.setProperty("--mx", (e.clientX / innerWidth - 0.5) * 32 + "px");
      el.style.setProperty("--my", (e.clientY / innerHeight - 0.5) * 25 + "px");
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cover);
    ro.observe(el);
    window.addEventListener("pointermove", point, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    compact.addEventListener("change", resize);
    reduce.addEventListener("change", resize);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", point);
      window.removeEventListener("scroll", scroll);
      compact.removeEventListener("change", resize);
      reduce.removeEventListener("change", resize);
    };
  }, []);
  return { ref, reading };
}
export function Cover({
  choice,
  pick,
}: {
  choice: number;
  pick: (i: number) => void;
}) {
  const [angle, change] = useState(0);
  const [paused, set] = useState(false);
  const reduced = useReduced();
  const [visibleRef, inView] = useVisible<HTMLElement>(0.32);
  const { ref: passage, reading } = usePassage();

  const [label, line, second, body] = scenes[choice];
  return (
    <div ref={passage} className="passage">
      <section className="coverStory" id="about" ref={visibleRef}>
        <div className="openingText">
          <div className="openingCopy">
            <div className="label">Computer vision &amp; machine learning</div>
            <div className="storyLines" key={choice}>
              <h1>
                <span>{line} </span>
                <span>{second}</span>
              </h1>
              <p>{body}</p>
            </div>
            <div className="coverActions">
              <Link href="#experience">
                My journey <ArrowDownRight size={17} />
              </Link>
            </div>
          </div>
          <Link href="#projects" className="dive">
            <ArrowDown size={16} />
            Scroll to try the tests
          </Link>
        </div>
        <div
          className="exhibit"
          onPointerDown={() => set(true)}
          onKeyDown={() => set(true)}
        >
          <div className="frameArt" key={choice}>
            {choice === 0 ? (
              <Inspection angle={angle} change={change} />
            ) : choice === 1 ? (
              <Conveyor />
            ) : (
              <Defects />
            )}
          </div>
          <div
            className="sceneStrip"
            onPointerDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <span>
              0{choice + 1} / {label}
            </span>
            <div>
              {scenes.map(([name], i) => (
                <button
                  key={name}
                  aria-label={"Show " + name}
                  aria-pressed={i === choice}
                  onClick={() => pick(i)}
                >
                  <i
                    key={choice}
                    onAnimationEnd={() => {
                      if (i === choice && !paused && !reduced)
                        pick((i + 1) % 3);
                    }}
                    style={{
                      animationPlayState:
                        inView && !paused && !reading && !reduced
                          ? "running"
                          : "paused",
                    }}
                  />
                </button>
              ))}
            </div>
            {!reduced && (
              <Switch
                paused={paused}
                toggle={() => set(!paused)}
                label="stories"
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

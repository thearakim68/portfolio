import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  ScanLine,
  Check,
  X,
} from "lucide-react";
import { scenarios } from "./scenarios";
import { studyLink } from "./paths";
import { buildTrials } from "./previewData";
declare const __PREVIEW_DATA__: ReturnType<typeof buildTrials>;
const examples =
  typeof __PREVIEW_DATA__ === "undefined" ? buildTrials() : __PREVIEW_DATA__;

export const films = [
  {
    cover: "/surface.webp",
    clip: "/surface.mp4",
    label: "Glare",
    title: ["One scratch.", "Hidden by glare."],
    copy: "Light reflects off a metal part and hides a scratch. The camera gives it the all-clear. The customer sees the scratch right away.",
    tags: ["Scratch found", "Glare", "Glare hides scratch"],
    fix: "Move the light.",
    why: "I take two photos with the light in different places. If glare hides a scratch in one photo, it can show up in the other.",
    setting: ["One light", "Two lights"],
    caption: "scratches found",
  },
  {
    cover: "/parcel.webp",
    clip: "/parcel.mp4",
    label: "Double counting",
    title: ["One box.", "Counted twice."],
    copy: "A box slips out of view. When it comes back, the camera thinks it’s new. Now a shop can sell a box it doesn’t have.",
    tags: ["Box 01", "Lost track", "Box 02"],
    fix: "Remember the box.",
    why: "I give each box a number. I use the speed of the belt to work out where the box will reappear. If it’s there, I keep the same number.",
    setting: ["Forget the box", "Remember it"],
    caption: "boxes counted",
  },
  {
    cover: "/batch.webp",
    clip: "/batch.mp4",
    label: "Faulty parts",
    title: ["99% right.", "One bad part."],
    copy: "Only one of these 100 parts is faulty. The camera says they’re all fine. It gets 99 right and lets the broken one through.",
    tags: ["100 parts", "1 faulty part", "All approved"],
    fix: "Look at what got through.",
    why: "I count the faulty parts the camera missed. Then I try sending the ones it’s unsure about to a person for a second look.",
    setting: ["Approve all", "Check risky parts"],
    caption: "defects caught",
  },
];
export const order = [1, 0, 2];

const duration = 10000;
type Props = { choice: number; pick: (n: number, automatic?: boolean) => void };
const objects = ["/rotor.webp", "/delivery.webp", "/tiles.webp"];
const stops = [-1, 0, 1, 2, 3, 4];
const prior = (id: number, step: number) =>
  order[(order.indexOf(id) + step + 3) % 3];
// Keep the item in the inspection area for most of the story. Velocity
// and position match at the wrap so the next product enters continuously.
function flow(u: number) {
  const v = Math.max(0, (u - 0.74) / 0.26);
  return +0.08 + 0.185 * u + 0.815 * v * v * (3 - 2 * v);
}
function place(n: number) {
  // Project a 8.94-unit move along the roller axis into the Blender camera.
  return "translate3d(" + -37.05 * n + "%," + 59.4 * n + "%,0)";
}
// Keep the outgoing copy mounted during its fade. Repeated input cancels stale swaps.
function useStory(choice: number) {
  const [shown, setShown] = useState(choice);
  useLayoutEffect(() => {
    if (shown === choice) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(choice);
      return;
    }
    const timer = window.setTimeout(() => setShown(choice), 180);
    return () => clearTimeout(timer);
  }, [shown, choice]);
  return shown;
}
export function Opening({ choice, pick }: Props) {
  const [paused, pause] = useState(false);
  const [visible, see] = useState(false);
  const [phase, mark] = useState(0);
  const [origin, setOrigin] = useState(choice);
  const originIndex = order.indexOf(origin);
  const active = order.indexOf(choice);
  const offset = (active - originIndex + 3) % 3;
  const film = films[choice];
  const shown = useStory(choice),
    copy = films[shown];
  const ref = useRef<HTMLElement>(null),
    line = useRef<HTMLDivElement>(null),
    marker = useRef<HTMLDivElement>(null),
    meter = useRef<HTMLSpanElement>(null),
    scrubber = useRef<HTMLInputElement>(null);
  const timer = useRef(0),
    lastPhase = useRef(0),
    current = useRef(choice);
  const [ready, setReady] = useState(false);
  const play = visible && !paused && ready;
  useEffect(() => {
    // Keep the first frame still until the browser can paint the artwork.
    let active = true,
      frame = 0;
    // Only the belt and the first product need to be decoded for the reveal.
    const images = ref.current!.querySelectorAll<HTMLImageElement>(
      '.scene img[fetchpriority="high"]',
    );
    Promise.allSettled(Array.from(images, (image) => image.decode())).then(
      () => {
        if (!active) return;
        frame = requestAnimationFrame(() => {
          document
            .getElementById("arrival")
            ?.dispatchEvent(new Event("paintable"));
          setReady(true);
        });
      },
    );
    return () => {
      active = false;
      cancelAnimationFrame(frame);
    };
  }, []);
  function draw(t: number, index: number) {
    timer.current = t;
    if (line.current)
      line.current.style.transform = place(index + flow(t / duration));
    if (marker.current) {
      marker.current.style.transform = place(flow(t / duration));
      marker.current.style.opacity = String(
        Math.min(1, Math.max(0, (0.83 - t / duration) * 18)),
      );
    }
    if (meter.current)
      meter.current.style.transform = "scaleX(" + t / duration + ")";
    if (scrubber.current) scrubber.current.value = String(Math.round(t));
    const step = t < 3550 ? 0 : t < 5150 ? 1 : 2;
    if (lastPhase.current !== step) {
      mark(step);
      lastPhase.current = step;
    }
  }
  function jump(id: number) {
    if (choice === id) return;
    if (
      line.current &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const direction = prior(choice, 1) === id ? 1 : -1;
      const start = flow(timer.current / duration) - direction;
      marker.current
        ?.getAnimations()
        .forEach((animation) => animation.cancel());
      marker.current?.animate(
        [{ opacity: 0 }, { opacity: 0, offset: 0.52 }, { opacity: 1 }],
        { duration: 720 },
      );
      line.current.getAnimations().forEach((animation) => animation.cancel());
      line.current.animate(
        [{ transform: place(start) }, { transform: place(flow(0)) }],
        { duration: 680, easing: "cubic-bezier(.28,.66,.2,1)" },
      );
    }
    setOrigin(id);
    current.current = id;
    draw(0, 0);
    pick(id);
  }
  useLayoutEffect(() => {
    if (current.current !== choice) {
      current.current = choice;
      setOrigin(choice);
      draw(0, 0);
    } else draw(timer.current, offset);
  }, [choice, origin]);
  useEffect(() => {
    const el = ref.current!,
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => pause(motion.matches);
    preference();
    const check = () => {
      const r = el.getBoundingClientRect();
      see(
        !document.hidden &&
          r.top < innerHeight * 0.5 &&
          r.top > -r.height * 0.18 &&
          r.bottom > 0,
      );
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    document.addEventListener("visibilitychange", check);
    motion.addEventListener("change", preference);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      motion.removeEventListener("change", preference);
    };
  }, []);
  useEffect(() => {
    if (!play) return;
    let frame = 0,
      last = performance.now();
    function tick(now: number) {
      const t = timer.current + Math.min(100, Math.max(0, now - last));
      last = now;
      if (t >= duration) {
        const next = prior(choice, 1);
        current.current = next;
        draw(t - duration, (offset + 1) % 3);
        pick(next, true);
        return;
      }
      draw(t, offset);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [play, choice, origin]);
  return (
    <section
      ref={ref}
      aria-label="Computer vision stories"
      aria-roledescription="carousel"
      className={"showcase view" + choice + " step" + phase}
    >
      <div className="stageFrame">
        <div className="art" aria-hidden="true">
          <div className="scene">
            <img
              className="softRollers"
              alt=""
              src="/line.webp"
              width={1600}
              height={1600}
            />
            <img
              fetchPriority="high"
              className="rollers"
              src="/line.webp"
              alt=""
              width={1600}
              height={1600}
            />
            <div
              ref={line}
              className="cargo"
              style={{ transform: place(flow(0)) }}
            >
              {stops.map((n) => {
                const i = order[(originIndex + n + 3) % 3];
                return (
                  <div
                    className={"unit unit" + i}
                    style={{ transform: place(-n) }}
                    key={n}
                  >
                    <img
                      src={objects[i]}
                      width={1600}
                      height={1600}
                      alt=""
                      fetchPriority={i === choice ? "high" : "low"}
                    />
                  </div>
                );
              })}
            </div>
            <div className="scanner" />
            <div
              ref={marker}
              className={"tracker unit" + choice}
              style={{ transform: place(flow(0)) }}
            >
              <div className="capture">
                <i />
                <i />
                <i />
                <i />
                <div className="trace" />
                <b key={phase}>
                  <ScanLine size={16} />
                  {film.tags[phase]}
                </b>
              </div>
            </div>
          </div>
        </div>
        <div className="wrap narrative">
          <div className="pitchText">
            <span className="heroKicker">
              <i /> Computer vision &amp; machine learning
            </span>
            <h1>
              <span>Smart cameras </span>
              <span>
                still make <em>mistakes.</em>
              </span>
            </h1>
          </div>
          <div
            className={
              "pitchText fadeCopy" + (choice === shown ? "" : " leaving")
            }
            aria-live={paused ? "polite" : "off"}
          >
            <div className="caseLine">
              <b>Mistake {order.indexOf(shown) + 1} of 3</b>
              <span>{copy.title.join(" ")}</span>
            </div>
            <div className="copyStack">
              {films.map((s, i) => (
                <p key={i} aria-hidden={i !== shown}>
                  {s.copy}
                </p>
              ))}
            </div>
          </div>
          <div className="introLinks">
            <a href="#approach" className="cta" onClick={() => pause(true)}>
              See how I fix it <ArrowDown size={19} />
            </a>
          </div>
        </div>
      </div>
      <div className="deck wrap">
        <div className="playback">
          <button
            className="play"
            onClick={() => pause(!paused)}
            aria-label={paused ? "Play stories" : "Pause stories"}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <span aria-live="off">
            0{active + 1} <i>/ 03</i>
          </span>
          <div className="track">
            <span ref={meter} />
            <input
              type="range"
              min="0"
              max={duration}
              step="100"
              defaultValue={0}
              ref={scrubber}
              onChange={(e) => {
                pause(true);
                draw(+e.currentTarget.value, offset);
              }}
              aria-label="Story position"
              aria-valuetext={film.tags[phase]}
            />
          </div>
        </div>
        <div className="choices">
          {order.map((i, k) => (
            <button key={i} aria-pressed={choice === i} onClick={() => jump(i)}>
              {films[i].label}
            </button>
          ))}
        </div>
        <div className="arrows">
          <button
            aria-label="Previous problem"
            onClick={() => jump(prior(choice, -1))}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Next problem"
            onClick={() => jump(prior(choice, 1))}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
const controls = [
  {
    label: "How clear must a scratch be?",
    max: 50,
    initial: 22,
    unit: "",
    help: "Choose two lights. Then move the slider left to find fainter scratches. How many good parts now look damaged?",
  },
  {
    label: "Hidden part of the belt",
    max: 30,
    initial: 15,
    unit: "% of belt",
    help: "Choose “Remember it” to see the count change. Move the slider right to hide each box for longer.",
  },
  {
    label: "When to ask for a check",
    max: 100,
    initial: examples.limit,
    unit: "%",
    help: "Move the slider left to send more parts for a check. How many faulty ones still get through?",
  },
];

function Trial({ id }: { id: number }) {
  const control = controls[id],
    film = films[id];
  const [fixed, set] = useState(false);
  const [value, change] = useState(control.initial);
  const setting = Number(fixed);
  const result =
    id === 1
      ? examples.belt[setting][value]
      : id === 0
        ? examples.light[setting][value]
        : examples.risk[fixed ? value : 100];
  const [count, extra] = result;
  const lost = count - 5;
  const message =
    id === 1
      ? lost === 0
        ? "Five boxes, five numbers. Each box was counted once."
        : `The camera counted ${lost === 5 ? "every box" : lost === 1 ? "one box" : lost + " boxes"} twice. There are only five boxes.`
      : id === 0
        ? `${40 - count} missed. ${extra} of 40 clean parts flagged by mistake.`
        : `${10 - count} missed. ${count + extra} of 1,000 parts sent for review.`;
  return (
    <div className="resultPanel">
      <div className="toggle" role="group" aria-label="Compare methods">
        {film.setting.map((text, i) => (
          <button
            key={text}
            onClick={() => set(!!i)}
            aria-pressed={fixed === !!i}
          >
            {text}
          </button>
        ))}
      </div>
      {id === 1 ? (
        <div className="playScene playBelt" aria-hidden="true">
          <div className="beltTrack">
            {Array.from({ length: 5 }, (_, i) => {
              const before = result[1 + 2 * i],
                after = result[2 + 2 * i];
              return (
                <div
                  className="rider"
                  key={i}
                  style={{ animationDelay: -1.6 * (4 - i) + "s" }}
                >
                  <img width="72" height="72" src="/delivery.webp" alt="" />
                  <b className="idBefore">No. {before}</b>
                  <b className={"idAfter " + (before === after ? "ok" : "bad")}>
                    No. {after}
                  </b>
                </div>
              );
            })}
            <div className="cover" style={{ width: 14 + value * 1.5 + "%" }}>
              <span>Camera can’t see here</span>
            </div>
          </div>
          <div className="beltNote">
            <span>Box goes in with a number</span>
            <span>
              Comes out {lost === 0 ? "with the same one" : "with a new one"}
            </span>
          </div>
        </div>
      ) : id === 0 ? (
        <div className="playScene playLight" aria-hidden="true">
          <div className="shot">
            <div className="plate">
              <i className="lamp" />
              <i className="scratch" />
              <i className="glare" />
            </div>
            <span>Photo 1 · glare hides the scratch</span>
          </div>
          <div className={"shot second" + (fixed ? "" : " off")}>
            <div className="plate">
              <i className="lamp" />
              <i className="scratch" />
              <i className="glare" />
              <i className="found" />
            </div>
            <span>
              {fixed
                ? "Photo 2 · light moved, scratch shows"
                : "Photo 2 · not taken"}
            </span>
          </div>
        </div>
      ) : (
        <div className="playScene playTray" aria-hidden="true">
          <div className="faulty">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} className={i < count ? "caught" : "missed"}>
                {i < count ? <Check size={15} /> : <X size={15} />}
              </i>
            ))}
          </div>
          <div className="trayKey">
            <span className="caught">Faulty part caught</span>
            <span className="missed">Faulty part missed</span>
          </div>
          <div className="load">
            <span
              style={{ width: Math.max(1.5, (count + extra) / 10) + "%" }}
            />
          </div>
          <small>
            A person checks {count + extra} of 1,000 parts by hand
          </small>
        </div>
      )}
      <div className="meter" aria-live="polite">
        <strong key={count}>{count}</strong>
        <span>
          {film.caption}
          <small>
            {
              [
                "40 scratched parts",
                "5 boxes on the belt",
                "10 defects in the batch",
              ][id]
            }
          </small>
        </span>
      </div>
      <p aria-live="polite">{message}</p>
      <div className="trialControl">
        <label htmlFor="test-value">{control.label}</label>
        <output htmlFor="test-value">
          {id === 2 && !fixed ? 100 : value}
          {control.unit}
        </output>
        <input
          id="test-value"
          type="range"
          min={0}
          max={control.max}
          value={id === 2 && !fixed ? 100 : value}
          onChange={(event) => {
            if (id === 2) set(true);
            change(+event.target.value);
          }}
        />
        <button
          onClick={() => {
            change(control.initial);
            set(false);
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export function Process({ choice, pick }: Props) {
  const id = useStory(choice);
  const motion = "fadeCopy" + (choice === id ? "" : " leaving");
  return (
    <section id="approach" className="resolve">
      <div className="wrap fixHead">
        <div>
          <span className="eyebrow">How I fix it</span>
          <p className="fixLead">
            You just saw three mistakes. Pick one and try my fix.
          </p>
        </div>
        <div className="fixTabs" role="group" aria-label="Pick a mistake">
          {order.map((i, k) => (
            <button
              key={i}
              data-id={i}
              aria-pressed={choice === i}
              onClick={() => pick(i)}
            >
              <b>0{k + 1}</b>
              {films[i].label}
            </button>
          ))}
        </div>
      </div>
      <div className="wrap compareStory">
        <div className="approachText">
          <div className={"approachStack " + motion} aria-live="polite">
            {films.map((film, i) => (
              <div key={i} aria-hidden={i !== id} inert={i !== id}>
                <ol className="fixSteps">
                  <li>
                    <small>The mistake</small>
                    <p className="was">{film.title.join(" ")}</p>
                  </li>
                  <li>
                    <small>My fix</small>
                    <h2>{film.fix}</h2>
                    <p>{film.why}</p>
                  </li>
                  <li>
                    <small>Your turn</small>
                    <p>{controls[i].help}</p>
                    <a className="under" href={studyLink(scenarios[i].slug)}>
                      Try the full test <ArrowUpRight size={16} />
                    </a>
                  </li>
                </ol>
              </div>
            ))}
          </div>
        </div>
        <div className={"testFrame " + motion}>
          <div className="trialStage">
            <Trial key={id} id={id} />
          </div>
        </div>
      </div>
    </section>
  );
}

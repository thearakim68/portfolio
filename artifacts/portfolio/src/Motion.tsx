import {
  Children,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Pause, Play } from "lucide-react";

function words(content: ReactNode) {
  return Children.map(content, (part) =>
    typeof part === "string" && part.trim() ? (
      <span className="rollGroup">
        {part.split(/(\s+)/).map((word, i) =>
          i % 2 ? (
            word
          ) : (
            <span key={i} className="rollMask">
              <span style={{ transitionDelay: Math.min(i * 13, 90) + "ms" }}>
                {word}
              </span>
            </span>
          ),
        )}
      </span>
    ) : (
      part
    ),
  );
}
export function Link({ children, ...props }: ComponentProps<"a">) {
  return <a {...props}>{words(children)}</a>;
}
export function Key({ children, ...props }: ComponentProps<"button">) {
  return <button {...props}>{words(children)}</button>;
}
export function Roll({ children }: { children: ReactNode }) {
  return <span className="rollGroup">{words(children)}</span>;
}
export function useReduced() {
  const [reduce, set] = useState(true);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => set(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return reduce;
}
export function useVisible<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [visible, set] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    let inside = false;
    const refresh = () => set(inside && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inside = entry.isIntersecting && entry.intersectionRatio >= threshold;
        refresh();
      },
      { threshold: [0, threshold] },
    );
    observer.observe(el);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [threshold]);
  return [ref, visible] as const;
}

export function Counter({ value }: { value: number }) {
  const [ref, visible] = useVisible<HTMLSpanElement>();
  const started = useRef(false);
  const [number, set] = useState(value);
  const reduced = useReduced();
  useEffect(() => {
    if (!visible || reduced) return;
    if (started.current) {
      set(value);
      return;
    }
    started.current = true;
    const t0 = performance.now();
    let frame = 0;
    function draw(now: number) {
      const p = Math.min(1, Math.max(0, (now - t0) / 1900));
      set(Math.round(value * p * (2 - p)));
      if (p < 1) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [visible, reduced, value]);
  return (
    <span ref={ref} aria-label={String(value)} className="counter">
      {started.current && visible && !reduced ? number : value}
    </span>
  );
}
export function Switch({
  paused,
  toggle,
  label,
}: {
  paused: boolean;
  toggle: () => void;
  label: string;
}) {
  return (
    <button
      className="motionToggle"
      aria-label={(paused ? "Play " : "Pause ") + label}
      onClick={toggle}
    >
      {paused ? <Play size={13} /> : <Pause size={13} />}
    </button>
  );
}

const greeting =
  "Hi, I'm Theara! An engineer, a curious mind, and a lifelong learner. I work with Computer Vision, Machine Learning, and AI to turn ideas into real-world solutions. I enjoy building, exploring new possibilities, and sharing what I learn along the way 🙆     ";
export function Ticker() {
  const [paused, set] = useState(false);
  return (
    <div className={"greeting" + (paused ? " still" : "")}>
      <div>
        <span>{greeting}</span>
        <span aria-hidden="true">{greeting}</span>
      </div>
      <Switch label="greeting" paused={paused} toggle={() => set(!paused)} />
    </div>
  );
}
export function ReaderMap({ items }: { items: string[][] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const blocks = items.map(([id]) => document.getElementById(id)!);
    const indicator = el.querySelector("b")!;
    let ratio = 0;
    const size = () => {
      const h = document.documentElement.scrollHeight;
      ratio = el.clientHeight / h;
      blocks.forEach((b, i) => {
        const top = i === 0 ? 0 : b.getBoundingClientRect().top + scrollY;
        const next = blocks[i + 1]?.getBoundingClientRect().top + scrollY;
        (el.children[i] as HTMLElement).style.flexGrow = String(
          ((next || h) - top) / h,
        );
      });
      el.style.setProperty("--window", (100 * innerHeight) / h + "%");
    };
    const scan = () => {
      if (!ratio) return;
      indicator.style.transform =
        "translateY(" + Math.max(0, scrollY * ratio) + "px)";
    };
    const update = () => {
      size();
      scan();
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    window.addEventListener("scroll", scan, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", scan);
      window.removeEventListener("resize", update);
    };
  }, [items]);
  return (
    <div className="readerMap" aria-label="Page position" role="group">
      <div ref={ref}>
        {items.map(([id, label]) => (
          <a
            href={"#" + id}
            key={id}
            title={label}
            aria-label={"Jump to " + label}
          >
            <i />
            <i />
          </a>
        ))}
        <b />
      </div>
    </div>
  );
}

export function useEntrances(page: string) {
  useEffect(() => {
    const selector =
      ".chapterHead,.testPaper,.photoBook,.places,.routeMap,.lessons details,.students,.noteLink,#recommendations,.workstation,.bookChapter h2,.bookChapter h3,.bookChapter p,.study .lead,.study .labSpace,.study .bench,.study article h2,.study article h3,.study article p,.study .next";
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          target.classList.add("arrived");
          observer.unobserve(target);
        });
      },
      { rootMargin: "0px 0px -5% 0px" },
    );
    const targets = document.querySelectorAll<HTMLElement>(selector);
    targets.forEach((el) => {
      el.classList.add("awaiting");
      observer.observe(el);
    });
    return () => {
      observer.disconnect();
      targets.forEach((el) => el.classList.remove("awaiting", "arrived"));
    };
  }, [page]);
}
// Ease long chapter jumps and discrete mouse-wheel steps. Touch, trackpad,
// keyboard and nested scrollers keep the platform's own momentum.
export function usePageScroll() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = matchMedia("(any-pointer: fine)");
    let frame = 0,
      goal = 0,
      wheelActive = false;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      wheelActive = false;
    };
    function glide(to: number, wheel = false) {
      stop();
      const from = window.scrollY;
      goal = Math.min(
        Math.max(0, to),
        Math.max(0, document.documentElement.scrollHeight - innerHeight),
      );
      const distance = goal - from;
      if (!distance) return;
      wheelActive = wheel;
      const duration = wheel
        ? 255
        : Math.min(1280, 490 + Math.sqrt(Math.abs(distance)) * 8);
      const start = performance.now();
      function step(now: number) {
        const t = Math.max(0, Math.min(1, (now - start) / duration));
        const ease = wheel
          ? 1 - (1 - t) ** 3
          : t * t * t * (10 + t * (-15 + 6 * t));
        window.scrollTo({ top: from + distance * ease, behavior: "instant" });
        if (t < 1) frame = requestAnimationFrame(step);
        else stop();
      }
      frame = requestAnimationFrame(step);
    }
    function follow(event: MouseEvent) {
      if (
        reduced.matches ||
        event.defaultPrevented ||
        event.button ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      const link = (event.target as Element)?.closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (
        !link ||
        link.target ||
        link.hasAttribute("download") ||
        link.classList.contains("skip")
      )
        return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      if (!target.hasAttribute("tabindex")) {
        target.tabIndex = -1;
        target.addEventListener(
          "blur",
          () => target.removeAttribute("tabindex"),
          { once: true },
        );
      }
      target.focus({ preventScroll: true });
      glide(
        scrollY +
          target.getBoundingClientRect().top -
          (parseFloat(getComputedStyle(target).scrollMarginTop) || 0),
      );
    }
    function wheel(e: WheelEvent) {
      const step = Math.abs(e.deltaY);
      if (
        !e.cancelable ||
        e.defaultPrevented ||
        !mouse.matches ||
        reduced.matches ||
        e.ctrlKey ||
        e.shiftKey ||
        e.metaKey ||
        e.altKey ||
        e.deltaX ||
        !(
          e.deltaMode === 1 ||
          (e.deltaMode === 0 && [100, 120, 200, 240].includes(step))
        ) ||
        (e.target as Element)?.closest(
          "textarea,select,input,dialog,.tableScroll,:fullscreen,[contenteditable]",
        )
      ) {
        stop();
        return;
      }
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode === 1 ? 32 : 1);
      const start =
        wheelActive && (goal - scrollY) * delta > 0 ? goal : scrollY;
      glide(start + delta, true);
    }
    document.addEventListener("click", follow);
    window.addEventListener("wheel", wheel, { passive: false });
    const interrupts = [
      "pointerdown",
      "touchstart",
      "keydown",
      "popstate",
      "hashchange",
    ];
    interrupts.forEach((name) =>
      window.addEventListener(name, stop, { passive: true }),
    );
    reduced.addEventListener("change", stop);
    return () => {
      stop();
      document.removeEventListener("click", follow);
      window.removeEventListener("wheel", wheel);
      interrupts.forEach((name) => window.removeEventListener(name, stop));
      reduced.removeEventListener("change", stop);
    };
  }, []);
}

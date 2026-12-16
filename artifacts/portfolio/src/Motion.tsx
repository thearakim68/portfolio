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
  "Hi there, I’m Theara. If you love learning, we already have something in common. In the chaos of the AI era, all the hype can make you feel behind. You don’t have to keep up with every new tool. Follow your curiosity, share what you learn and give yourself time to grow. You can start small and still dream big.     ";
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

import { useState, useEffect, useLayoutEffect } from "react";
import {
  ChevronRight,
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  Menu,
  X,
  Plus,
  Copy,
  Check,
  ArrowDownRight,
} from "lucide-react";
import { Cover } from "./Cover";
import { Letter } from "./Letter";
import { Studio } from "./Studio";
import {
  Counter,
  Key,
  Link,
  ReaderMap,
  Roll,
  Switch,
  Ticker,
  useEntrances,
  useReduced,
  useVisible,
} from "./Motion";
import { landPath } from "./land";
import { Trial } from "./Opening";
import { Simulation } from "./Simulation";
import { scenarios } from "./scenarios";
import { backLink, studyLink } from "./paths";
import { Lab, Study } from "./Lab";
import { studies } from "./studies";
const email = "thearakim68@gmail.com";
const jobs = [
  {
    country: "South Korea",
    role: "Machine learning & AI research",
    company: "INTELLIZ Corp.",
    time: "Current role",
    text: "At INTELLIZ, I develop machine learning models and research new uses for AI. I also build physical AI applications that help machines sense and respond to the world around them. One example is a camera system that spots tiny defects on a factory line. Occasionally, I help the team with UX and UI design too.",
    links: [],
  },
  {
    country: "Cambodia",
    role: "Business banking design",
    company: "ABA Bank",
    time: "Previous role",
    text: "At ABA Bank, I designed online banking, mobile banking and websites for businesses. One task was to make payment approvals easier. Before someone taps “Approve”, they need to see two things clearly. Who gets the money? How much will they receive?",
    links: [["ABA Business", "https://www.ababank.com/aba-business/"]],
  },
  {
    country: "Japan",
    role: "Brand design, UX/UI & web development",
    company: "Kirirom Digital",
    time: "Two years in Japan",
    text: "At Kirirom Digital, I worked on a range of projects, from creating brand identities to designing and building websites. I also helped run daily operations. One project was the English website for Mirai Kikai. The challenge was to show first-time visitors what the company’s robots could do.",
    links: [
      ["Mirai Kikai", "https://miraikikai.jp/en/"],
      [
        "My time in Japan",
        "https://medium.com/@thearakim68/two-years-working-in-japan-my-life-journey-86e7da06beb8",
      ],
    ],
  },
];

const linkedIn =
  "https://www.linkedin.com/in/kimtheara-productdesign-ai-expert/";

const praise = [
  [
    "I had the pleasure of working with Theara and was impressed by his creativity, professionalism, and dedication to delivering high-quality work.",
    "Chomnit Chouy",
    "Senior Product Owner at ABA Bank",
    "Worked with me on the same team",
  ],
  [
    "Theara is also highly committed to learning and self-development. During his time with us, he was constantly seeking new and innovative ways to improve his skills.",
    "Kieran Glover",
    "Corporate & commercial consultant",
    "Managed me directly at Mäd",
  ],
  [
    "I know Mr. Theara is a hardworking, intelligent, thorough and insightful and open minded team member in our firm. He was an asset for our company.",
    "Him Serey",
    "Senior Group Head of HR, Admin & Compliance",
    "Senior colleague",
  ],
];

const community = [
  [
    "Teaching",
    "At Future.bit Academy, I taught students how to design apps people can use without instructions.",
    "At IT Academy STEP Cambodia, I showed students how to try out design ideas with AI.",
    "Read my typography guide",
    "https://medium.com/design-bootcamp/typography-guide-in-user-interface-design-cd70d2590e85",
  ],
  [
    "Community",
    "At PSE, I shared how I went from designing websites to building them.",
    "At JCI Cambodia, I helped organise events for young professionals.",
    "Connect on LinkedIn",
    "https://www.linkedin.com/in/kimtheara-productdesign-ai-expert/",
  ],
  [
    "Research",
    "At Kagawa University, I studied how people in Japan and Cambodia use AI tools.",
    "I wanted to understand why people can read a translation and still feel unsure what to do next.",
    "Read my writing",
    "https://medium.com/@thearakim68",
  ],
  [
    "Public projects",
    "I helped design the SEA Observatory, a guide to AI policy in Southeast Asia.",
    "I worked on its AI assistant and tools for exploring how different rules might work.",
    "Visit the project",
    "https://www.seaobservatory.org",
  ],
];

const contents = [
  ["projects", "Studies"],
  ["code", "Code lab"],
  ["experience", "Journey"],
  ["community", "Teaching"],
  ["writing", "Writing"],
  ["contact", "Contact"],
];
const sections = [["about", "Introduction"], ...contents];
function Header() {
  const [open, set] = useState(false);
  const [here, mark] = useState("");
  const [atLastLink, setAtLastLink] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const [scrolled, dock] = useState(false);
  useEffect(() => {
    const rail = document.getElementById("contents");
    if (!rail || !matchMedia("(max-width:900px)").matches) return;
    const active =
      rail.querySelector<HTMLElement>("[aria-current]") ??
      (rail.firstElementChild as HTMLElement);
    if (!active) return;
    const bounds = active.getBoundingClientRect(),
      box = rail.getBoundingClientRect();
    if (bounds.left < box.left - 1 || bounds.right > box.right + 1) {
      rail.scrollTo({
        left: bounds.left < box.left ? 0 : rail.scrollWidth,
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  }, [here, scrolled, open]);
  useEffect(() => {
    const stops = contents.map(([id]) => document.getElementById(id)!);
    let frame = 0;
    let isDocked = false;
    let section = "";
    let dark = false;
    const nav = document.querySelector<HTMLElement>(".folioHead .navigator")!;
    const darkPanels = [
      ".frameArt",
      ".workstation",
      "#experience",
      "#contact",
    ].map((s) => document.querySelector<HTMLElement>(s)!);
    const projects = document.getElementById("projects")!;
    function contrast() {
      // Test the panel bounds, independent of transformed text and controls.
      const box = nav.getBoundingClientRect();
      const x = box.left + box.width * 0.42,
        y = box.top + box.height / 2;
      const edge = dark ? -8 : 8;
      const next = darkPanels.some((panel, index) => {
        const r = panel.getBoundingClientRect();
        if (
          r.top > y - edge ||
          r.bottom < y + edge ||
          r.left > x ||
          r.right < x
        )
          return false;
        return index !== 0 || projects.getBoundingClientRect().top > y + edge;
      });
      if (next !== dark) {
        dark = next;
        setOnDark(next);
      }
    }
    function locate() {
      frame = 0;
      const y = window.scrollY;
      const nextDocked = y > (isDocked ? 4 : 18);
      if (nextDocked !== isDocked) {
        isDocked = nextDocked;
        dock(nextDocked);
        if (nextDocked) set(false);
      }
      contrast();
      let next = "";
      if (y + innerHeight >= document.documentElement.scrollHeight - 3)
        next = "contact";
      else
        for (const el of stops) {
          if (el.getBoundingClientRect().top > innerHeight * 0.32) break;
          next = el.id;
        }
      if (next !== section) {
        section = next;
        mark(next);
      }
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(locate);
    };
    locate();
    const observer = new ResizeObserver(queue);
    observer.observe(nav);
    observer.observe(document.body);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", locate);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", locate);
    };
  }, []);
  return (
    <header
      className={
        "folioHead" +
        (onDark ? " onDark" : "") +
        (scrolled ? " docked" : "") +
        (open ? " menuOpen" : "")
      }
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          set(false);
          document.querySelector<HTMLButtonElement>(".bookMenu")?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
    >
      <Link className="byline" href="#top" onClick={() => set(false)}>
        <svg
          width="37"
          height="28"
          viewBox="0 0 37 28"
          aria-hidden="true"
          fill="currentColor"
        >
          <path d="M0 2h6v10L14 2h7L11 14l10 12h-7L6 16v10H0zM23 2h14v6h-5v18h-6V8h-8z" />
          <rect x="17" y="11" width="6" height="6" fill="#f55b20" />
        </svg>
        Kim Theara
      </Link>
      <div className="navigator">
        <Key
          className="bookMenu"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="contents"
          onClick={() => set(!open)}
        >
          Menu {open ? <X size={17} /> : <Menu size={17} />}
        </Key>
        <nav
          onScroll={(event) => {
            const rail = event.currentTarget;
            setAtLastLink(
              rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2,
            );
          }}
          onDragStart={(e) => e.preventDefault()}
          id="contents"
          aria-label="Main"
          className={open ? "expanded" : ""}
        >
          {contents.map(([id, label]) => (
            <Link
              draggable={false}
              href={"#" + id}
              aria-current={here === id ? "location" : undefined}
              key={id}
              onClick={() => set(false)}
            >
              {label}
              {id === "contact" && <ArrowUpRight size={14} />}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="moreSections"
          aria-controls="contents"
          aria-label={atLastLink ? "Earlier sections" : "More sections"}
          onClick={() => {
            const rail = document.getElementById("contents")!;
            rail.scrollTo({
              left: atLastLink ? 0 : rail.scrollWidth,
              behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
                ? "instant"
                : "smooth",
            });
          }}
        >
          <ChevronRight
            size={17}
            style={{ transform: atLastLink ? "rotate(180deg)" : undefined }}
          />
        </button>
        <Ticker />
      </div>
      <ReaderMap items={sections} />
    </header>
  );
}
const cases = [
  [
    "Hidden scratches",
    "Would a second light catch more scratches?",
    "A scratch can disappear in the glare. Light the part from a different angle and the scratch may cast a tiny shadow.",
    "Try a second light on the same 40 scratched parts. How many more scratches can the camera see? How many good parts would someone have to check again?",
  ],
  [
    "Box counts",
    "Five boxes. Why does the screen say ten?",
    "When a box passes behind a post, the camera loses sight of it. If the camera counts it again when it reappears, the shop may sell stock it doesn’t have.",
    "Choose “Track each box” to keep its number during a short gap. Make the gap wider to see when that stops working.",
  ],
  [
    "Missed defects",
    "How can a camera be 99% right and miss every fault?",
    "Imagine 1,000 parts. Only ten are faulty. A system that approves everything scores 99% and still misses all ten.",
    "Send the parts the camera is unsure about to a person for a second look. How many extra checks does it take to catch all ten faults?",
  ],
];
function Experiments({
  choice,
  pick,
}: {
  choice: number;
  pick: (i: number) => void;
}) {
  const [, title, story, hint] = cases[choice];
  return (
    <section id="projects" className="paperBand">
      <div className="pageWidth bookChapter" id="approach">
        <div className="chapterHead">
          <div className="label">01 / Interactive case studies</div>
          <div
            className="casePicker"
            onClick={(e) => {
              const tab = (e.target as HTMLElement).closest("button");
              const rail = e.currentTarget;
              if (tab && rail.scrollWidth > rail.clientWidth) {
                const delta =
                  tab.getBoundingClientRect().left -
                  rail.getBoundingClientRect().left -
                  (rail.clientWidth - tab.offsetWidth) / 2;
                rail.scrollBy({
                  left: delta,
                  behavior: matchMedia("(prefers-reduced-motion:reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                });
              }
            }}
            role="group"
            aria-label="Choose a simulation"
          >
            {cases.map(([label], i) => (
              <Key
                key={label}
                aria-pressed={i === choice}
                onClick={() => pick(i)}
              >
                {label}
              </Key>
            ))}
          </div>
        </div>
        <div className="twoPages turnPage" key={choice}>
          <div>
            <h3>{title}</h3>
            <p>{story}</p>
            <p>{hint}</p>
            <Link className="inkLink" href={studyLink(scenarios[choice].slug)}>
              Explore the case study <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="testPaper">
            <small>Simulation with sample data</small>
            <Trial id={choice} />
          </div>
        </div>
        <Lab />
      </div>
    </section>
  );
}
const positions = [
  [452, 186],
  [180, 497],
  [564, 195],
];
function Journey() {
  const [active, setActive] = useState(0);
  const job = jobs[active];
  function visit(id: number, fromMap = false) {
    setActive(id);
    if (id < 0) return;
    // Keep the selected entry and ticket clear of the fixed navigation.
    requestAnimationFrame(() => {
      const entry = document.getElementById("post-" + id)?.parentElement;
      const ticket = document.querySelector<HTMLElement>("#experience .ticket");
      if (!entry || !ticket) return;
      if (fromMap) {
        ticket.closest(".routeMap")?.scrollIntoView({ block: "nearest" });
        return;
      }
      const row = entry.getBoundingClientRect();
      const top = Math.min(row.top, ticket.getBoundingClientRect().top);
      const bottom = Math.max(
        row.bottom,
        ticket.getBoundingClientRect().bottom,
      );
      const margin = innerWidth <= 900 ? 104 : 122;
      const start = entry.closest(".places")!.getBoundingClientRect().top;
      const chapter = entry.closest("#experience")!.getBoundingClientRect().top;
      if (innerWidth > 800 && bottom - chapter < innerHeight - 8) {
        if (Math.abs(chapter) > 2) window.scrollBy({ top: chapter });
      } else if (bottom - start + margin < innerHeight - 6) {
        window.scrollBy({ top: start - margin });
      } else if (top < margin || bottom > innerHeight - 20) {
        window.scrollBy({ top: top - margin });
      }
    });
  }
  return (
    <section id="experience">
      <div className="pageWidth twoPages bookChapter">
        <div>
          <div className="label">03 / My journey</div>
          <h2 className="journeyTitle">
            <span>
              <span>From design</span>
            </span>{" "}
            <span>
              <span>to physical AI</span>
            </span>
          </h2>
          <p>
            In Japan, I helped businesses tell their stories through branding
            and websites. In Cambodia, I designed banking tools that help people
            check a payment before sending money. Today in South Korea, I work
            on AI that helps machines understand what’s in front of them.
          </p>
          <div className="places">
            {[2, 1, 0].map((id) => (
              <div key={id}>
                <Key
                  aria-pressed={active === id}
                  aria-expanded={active === id}
                  aria-controls={"post-" + id}
                  onClick={() => visit(active === id ? -1 : id)}
                >
                  <Roll>{jobs[id].country}</Roll>
                  <span>{jobs[id].company}</span>
                  <Plus size={18} />
                </Key>
                <div
                  id={"post-" + id}
                  hidden={active !== id}
                  className="jobNote"
                >
                  <div className="label">{jobs[id].role}</div>
                  <p>{jobs[id].text}</p>
                  {jobs[id].links.map(([label, url]) => (
                    <Link className="inkLink" key={url} href={url}>
                      {label} ↗
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="routeMap">
          <div className="atlas">
            <svg viewBox="0 0 720 600" aria-hidden="true">
              <defs>
                <pattern
                  id="screen"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="3" cy="3" r="1.7" fill="#a9a89f" />
                </pattern>
              </defs>
              <path d={landPath} fill="url(#screen)" />
              <path
                d="M564 195 Q530 494 180 497 Q192 179 452 186"
                fill="none"
                stroke="#eeeae0"
                strokeWidth="1.5"
                strokeDasharray="5 6"
                opacity=".55"
              />
              {job && (
                <g key={active} className="itinerary">
                  <path
                    className="tripLine"
                    pathLength="1"
                    d={
                      [
                        "M180 497 Q192 179 452 186",
                        "M564 195 Q530 494 180 497",
                        "M564 195 Q530 494 180 497 Q192 179 452 186",
                      ][active]
                    }
                    fill="none"
                    stroke="#ff8b52"
                    strokeWidth="2.7"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </svg>
            {positions.map(([x, y], id) => (
              <Key
                key={id}
                aria-pressed={active === id}
                onClick={() => visit(id, true)}
                style={{ left: x / 7.2 + "%", top: y / 6 + "%" }}
              >
                {jobs[id].country}
                {active === id && <i className="sonar" aria-hidden="true" />}
              </Key>
            ))}
          </div>
          {job && (
            <div className="ticket" key={active} role="status">
              <div className="ticketMain">
                <div className="issue">
                  <span>Journey / 0{3 - active}</span>
                  <span>{job.time}</span>
                </div>
                <strong>{job.country}</strong>
                <span>{job.company}</span>
              </div>
              <div className="stub">
                <b>{["KR", "KH", "JP"][active]}</b>
                <i />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
const lessonPreviews = [
  "How can you tell when someone needs help using an app?",
  "What helped me move from design to web development?",
  "When does an AI tool need more than a translation?",
  "How can people explore the AI rules in their country?",
];
function Learning() {
  return (
    <section id="community">
      <div className="pageWidth bookChapter twoPages">
        <div>
          <div className="label">04 / Teaching &amp; community</div>
          <h2>Teaching students to design apps</h2>
          <p>
            I ask students to picture someone opening their app for the first
            time. The person pauses. Where should they tap? That’s where we
            start. We look for a clearer word, a better button or a step we can
            leave out.
          </p>
          <div className="studentCount">
            <div className="students">
              <Counter value={600} />
              <span>+</span>
            </div>
            <div className="label">Students I’ve taught in Cambodia</div>
          </div>
        </div>
        <div className="lessons">
          {community.map(([title, a, b, label, url], i) => (
            <details name="lessons" key={title} open={i === 0}>
              <summary>
                <Roll>{title}</Roll>
                <span className="notePreview" role="tooltip">
                  <b>
                    {title} / 0{i + 1}
                  </b>
                  {lessonPreviews[i]}
                </span>
                <Plus size={18} />
              </summary>
              <ul>
                <li>{a}</li>
                <li>{b}</li>
              </ul>
              <Link href={url} className="inkLink">
                {label} ↗
              </Link>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
const previews = [
  "What I learned from living and working in Japan.",
  "Choosing type that makes a screen easier to read.",
  "Exploring proportion and spacing in interface design.",
  "More essays on design, technology and life abroad.",
];
function Notes() {
  const [i, set] = useState(0);
  const [paused, pause] = useState(false);
  const [ref, visible] = useVisible<HTMLElement>(0.22);
  const reduced = useReduced();
  useEffect(() => {
    if (!visible || paused || reduced) return;
    const timer = window.setTimeout(
      () => set((n) => (n + 1) % praise.length),
      11000,
    );
    return () => clearTimeout(timer);
  }, [visible, paused, reduced, i]);
  return (
    <section id="writing" className="bookChapter pageWidth twoPages">
      <div>
        <div className="label">05 / Writing</div>
        <h2>Notes along the way</h2>
        {[
          ["Two years in Japan", jobs[2].links[1][1]],
          ["A guide to typography", community[0][4]],
          [
            "The golden ratio in UI design",
            "https://medium.com/design-bootcamp/golden-ratio-in-user-interface-d70f4d652872",
          ],
          ["More on Medium", community[2][4]],
        ].map(([label, url], n) => (
          <Link className="noteLink" key={url} href={url}>
            {label}
            <span className="notePreview">
              <b>Note / 0{n + 1}</b>
              {previews[n]}
            </span>
            <ArrowUpRight size={19} />
          </Link>
        ))}
      </div>
      <aside
        ref={ref}
        id="recommendations"
        className={(visible ? "reading " : "") + (paused ? "still" : "")}
      >
        <Link className="inkLink" href={linkedIn + "details/recommendations/"}>
          From my colleagues ↗
        </Link>
        <blockquote key={i} className="turnPage">
          <span className="quoteWords">
            {Array.from("“" + praise[i][0] + "”").map((ch, j) => (
              <span key={j} style={{ animationDelay: j * 25 + "ms" }}>
                {ch}
              </span>
            ))}
          </span>
          <cite>
            {praise[i][1]} · {praise[i][2]}
          </cite>
        </blockquote>
        <div className="quotePick">
          {praise.map(([, name], n) => (
            <Key
              key={name}
              aria-label={"Read " + name + "’s note"}
              aria-pressed={i === n}
              onClick={() => {
                set(n);
                pause(true);
              }}
            >
              {n + 1}
            </Key>
          ))}
          {!reduced && (
            <Switch
              paused={paused}
              toggle={() => pause(!paused)}
              label="testimonials"
            />
          )}
        </div>
      </aside>
    </section>
  );
}
// A woven field of words from the projects, kept out of the reading order.
function WordTexture() {
  const thread =
    "CAMERA   LIGHT   SEE   ASK   KAGAWA   MODEL   LEARN   SHARE   KHMER   TEACH   FOCUS   COUNT   PIXEL   TEST   LISTEN   DESIGN   BUILD   REPEAT   ";
  return (
    <svg
      className="wordTexture"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern
          id="field-type"
          patternUnits="userSpaceOnUse"
          width="720"
          height="168"
        >
          {Array.from({ length: 12 }, (_, i) => {
            const j = (i * 23) % thread.length;
            return (
              <text
                key={i}
                x="0"
                y={11 + i * 14}
                textLength="720"
                lengthAdjust="spacingAndGlyphs"
                xmlSpace="preserve"
                opacity={0.65 + ((i * 7) % 5) * 0.08}
              >
                {thread.slice(j) + thread.slice(0, j)}
              </text>
            );
          })}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#field-type)" />
    </svg>
  );
}
// Use the same New Year boundary for everyone, including visitors overseas.
const newYear = Date.parse("2027-01-01T00:00:00+09:00");
function Copyright() {
  const [left, setLeft] = useState<number | null>(null);
  const [ref, visible] = useVisible<HTMLSpanElement>(0);
  useEffect(() => {
    let timer: number;
    const tick = () => {
      const ms = newYear - Date.now();
      setLeft(Math.max(0, Math.ceil(ms / 1000)));
      if (ms > 0 && visible) timer = window.setTimeout(tick, (ms % 1000) + 10);
    };
    tick();
    return () => clearTimeout(timer);
  }, [visible]);
  const two = (n: number) => String(Math.floor(n)).padStart(2, "0");
  return (
    <span ref={ref} className="copyright">
      © {left === 0 ? "2027 " : ""}Kim Theara
      {left !== null && left > 0 && (
        <small title="Midnight on January 1 in Seoul" role="timer">
          2027 in {Math.floor(left / 86400)}d {two((left / 3600) % 24)}h{" "}
          {two((left / 60) % 60)}m {two(left % 60)}s
        </small>
      )}
    </span>
  );
}
function End() {
  const [status, set] = useState("");
  return (
    <footer id="contact" className="lastPage">
      <WordTexture />
      <div className="pageWidth">
        <h2>What caught your eye?</h2>
        <p>
          If you’ve seen something like this at work or in class, I’d love to
          hear your story.
        </p>
        <div className="mailRow">
          <Link href={"mailto:" + email}>{email}</Link>
          <Key
            aria-label="Copy email"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(email);
                set("Copied");
              } catch {
                set("Select the address to copy it.");
              }
            }}
          >
            {status === "Copied" ? <Check size={17} /> : <Copy size={17} />}
            <span role="status">{status}</span>
          </Key>
        </div>
        <div className="colophon">
          <Copyright />
          <Link href={linkedIn}>
            LinkedIn <ArrowUpRight size={15} />
          </Link>
          <Link href="https://github.com/thearakim68">
            GitHub <ArrowUpRight size={15} />
          </Link>
          <Link href="#top">
            Back to top <ArrowUp size={16} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
function Home({ choice, pick }: { choice: number; pick: (i: number) => void }) {
  function choose(i: number) {
    const u = new URL(location.href);
    u.searchParams.set("hero", scenarios[i].slug);
    if (location.protocol !== "file:") history.replaceState(null, "", u.href);
    pick(i);
  }
  return (
    <div id="top" className="fieldNotes">
      <Link className="skip" href="#main">
        Skip to content
      </Link>
      <Header />
      <main id="main">
        <Cover choice={choice} pick={pick} />
        <div className="iris">
          <Experiments choice={choice} pick={choose} />
        </div>
        <Studio choice={choice} pick={choose} />
        <Journey />
        <Learning />
        <Notes />
      </main>
      <End />
    </div>
  );
}
export default function App({
  slug = "",
  variant = 0,
}: {
  slug?: string;
  variant?: number;
}) {
  const [choice, pick] = useState(variant);
  const [current, set] = useState(() =>
    typeof location !== "undefined" && location.hash.startsWith("#study/")
      ? location.hash.slice(7)
      : slug,
  );
  useEntrances(current);
  const simple = studies.findIndex((s) => s.slug === current);
  const featured = scenarios.findIndex((s) => s.slug === current);
  useEffect(() => {
    function sync() {
      const key = location.hash.slice(1);
      const match = key.startsWith("study/") ? key.substring(6) : slug;
      set(match);
    }
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [slug]);
  useLayoutEffect(() => {
    const title = scenarios[featured]?.title ?? studies[simple]?.title;
    document.title = title
      ? title + " | Kim Theara"
      : "Kim Theara | Computer Vision & Machine Learning";
    if (title) {
      window.scrollTo({ top: 0, behavior: "instant" });
      if (location.hash.startsWith("#study/"))
        document
          .querySelector<HTMLElement>(".study header a")
          ?.focus({ preventScroll: true });
    } else if (location.hash) {
      const name = location.hash.slice(1);
      const aliases: Record<string, string> = {
        work: "projects",
        research: "community",

        connect: "contact",
        testimonials: "recommendations",
      };
      const anchor = document.getElementById(aliases[name] ?? name);
      if (anchor) anchor.scrollIntoView({ behavior: "instant" });
    }
  }, [current]);
  if (featured >= 0) return <Simulation key={current} id={featured} />;
  if (simple >= 0) return <Study key={current} id={simple} back={backLink()} />;
  return (
    <>
      <Home choice={choice} pick={pick} />
      <Letter />
    </>
  );
}

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowUp,
  Menu,
  X,
  Copy,
  Check,
  Plus,
  BrainCircuit,
  Camera,
  MousePointerClick,
} from "lucide-react";
import { Opening, Process } from "./Opening";
import { Simulation } from "./Simulation";
import { scenarios } from "./scenarios";
import { backLink } from "./paths";
import { Lab, Study } from "./Lab";
import { landPath } from "./land";
import { studies } from "./studies";

const email = "thearakim68@gmail.com";
const nav = [
  ["approach", "How I work"],
  ["about", "About me"],
  ["projects", "Projects"],
  ["experience", "My journey"],
  ["community", "Community"],
];
const kst = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Seoul",
});
function LocalTime() {
  const [now, set] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => set(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="clock">
      <i /> South Korea{" "}
      <time suppressHydrationWarning>{kst.format(now)} KST</time>
    </div>
  );
}
function Navigation() {
  const [open, set] = useState(false);
  const [current, active] = useState("top");
  const [scrolled, lift] = useState(false);
  useEffect(() => {
    const spy = () => {
      lift(window.scrollY > 24);
      const at = [
        "approach",
        "about",
        "projects",
        "experience",
        "recommendations",
        "community",
        "contact",
      ].filter(
        (id) =>
          (document.getElementById(id)?.getBoundingClientRect().top ??
            Infinity) <
          window.innerHeight * 0.32,
      );
      active(at.at(-1) || "top");
    };
    spy();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") set(false);
    };
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", spy);
      window.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <header className={"mast wrap" + (scrolled ? " scrolled" : "")}>
      <a className="signature" href="#top">
        Kim Theara<span>.</span>
      </a>
      <button
        className="menu"
        aria-expanded={open}
        aria-controls="links"
        onClick={() => set(!open)}
      >
        {open ? <X /> : <Menu />}Menu
      </button>
      <nav id="links" className={open ? "opened" : ""}>
        {nav.map(([id, name]) => (
          <a
            key={id}
            aria-current={current === id ? "location" : undefined}
            href={"#" + id}
            onClick={() => set(false)}
          >
            {name}
          </a>
        ))}
      </nav>
      <div className="mastContact">
        <a className="talk" href="#contact" onClick={() => set(false)}>
          Let’s talk <ArrowUpRight size={18} />
        </a>
      </div>
    </header>
  );
}

const jobs = [
  {
    country: "South Korea",
    role: "Computer vision & machine learning",
    company: "INTELLIZ Corp.",
    time: "Current role",
    text: "I help factories find damaged parts before they ship. I work on both the software and the camera setup.",
    links: [],
  },
  {
    country: "Cambodia",
    role: "Product design",
    company: "ABA Bank",
    time: "Previous role",
    text: "I designed banking tools for businesses, including screens where people check and approve payments.",
    links: [["ABA Business", "https://www.ababank.com/aba-business/"]],
  },
  {
    country: "Japan",
    role: "Design & web development",
    company: "Kirirom Digital",
    time: "Two years in Japan",
    text: "I built websites for Japanese companies, including the English site for Mirai Kikai, a robotics company.",
    links: [
      ["Mirai Kikai", "https://miraikikai.jp/en/"],
      [
        "My time in Japan",
        "https://medium.com/@thearakim68/two-years-working-in-japan-my-life-journey-86e7da06beb8",
      ],
    ],
  },
];
const stops = [
  [452, 186],
  [180, 497],
  [564, 195],
];
const linkedIn =
  "https://www.linkedin.com/in/kimtheara-productdesign-ai-expert/";
const facts: [number, string, string][] = [
  [3, "", "countries I’ve worked in: Japan, Cambodia and South Korea"],
  [600, "+", "students I’ve taught design and AI"],
  [2, "", "fields I work across: product design and computer vision"],
];
// Counts up once when it scrolls into view. The server render shows the final number.
function Count({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [value, set] = useState(to);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    set(0);
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const done = Math.min(1, (now - start) / 1300);
        set(Math.round(to * (1 - (1 - done) ** 3)));
        if (done < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    watch.observe(ref.current!);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);
  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
}
const hats = [
  {
    Icon: BrainCircuit,
    name: "Software",
    title: "I train the software.",
    text: "Sometimes the camera needs more examples. I collect them and train the software until it knows what to look for.",
  },
  {
    Icon: Camera,
    name: "Hardware",
    title: "I fix the photo.",
    text: "Other times the photo is the problem. I work with the hardware team to move a light or adjust a camera.",
  },
  {
    Icon: MousePointerClick,
    name: "Design",
    title: "I think about people.",
    text: "I used to design banking apps. If a camera says a part is faulty, I want the person at the screen to see exactly where and why.",
  },
];
const words = [
  "Computer vision",
  "Machine learning",
  "Product design",
  "Teaching",
  "Japan",
  "Cambodia",
  "South Korea",
];
function About() {
  const [index, pick] = useState(0);
  const [auto, run] = useState(true);
  useEffect(() => {
    if (!auto || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const id = setInterval(() => pick((n) => (n + 1) % hats.length), 4600);
    return () => clearInterval(id);
  }, [auto]);
  const hat = hats[index];
  return (
    <section className="meet2" id="about" aria-labelledby="bio-title">
      <div className="wrap">
        <div className="meetTop" data-reveal>
          <div>
            <span className="eyebrow">About me</span>
            <h2 id="bio-title">
              Hi, I’m Theara<span>.</span>
            </h2>
          </div>
          <p>
            I work at <strong>INTELLIZ in South Korea</strong>. I teach
            computers to spot things in photos and video. That’s called computer
            vision.
          </p>
        </div>
        <div
          className={"hats" + (auto ? " auto" : "")}
          data-reveal
          onPointerEnter={() => run(false)}
          onFocus={() => run(false)}
        >
          <div className="hatTabs" role="group" aria-label="What I do">
            {hats.map(({ Icon, name, title }, i) => (
              <button
                key={name}
                aria-pressed={index === i}
                onClick={() => {
                  run(false);
                  pick(i);
                }}
              >
                <Icon size={22} />
                <span>
                  <small>{name}</small>
                  <strong>{title}</strong>
                </span>
                <ArrowUpRight size={18} />
                <i key={index} />
              </button>
            ))}
          </div>
          <div className="hatPanel" aria-live="polite">
            <div className="hatScene" key={index}>
              <div className={"hatArt art" + index}>
                <hat.Icon size={64} strokeWidth={1.4} />
                <i />
                <i />
                <i />
              </div>
              <h3>{hat.title}</h3>
              <p>{hat.text}</p>
            </div>
          </div>
        </div>
        <dl className="bioFacts" data-reveal>
          {facts.map(([value, suffix, label]) => (
            <div key={label}>
              <dt>
                <Count to={value} suffix={suffix} />
              </dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="ticker" aria-hidden="true">
        <div>
          {[...words, ...words, ...words, ...words].map((word, i) => (
            <span key={i}>{word}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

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
function Recommendations() {
  return (
    <section
      className="praise"
      id="recommendations"
      aria-labelledby="praise-title"
    >
      <div className="wrap">
        <div className="praiseIntro" data-reveal>
          <div>
            <span className="eyebrow">Recommendations</span>
            <h2 id="praise-title">People I’ve worked with.</h2>
          </div>
          <a className="quietLink" href={linkedIn + "details/recommendations/"}>
            Read all three on LinkedIn <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="citations three">
          {praise.map(([quote, name, title, link]) => (
            <figure key={name} data-reveal>
              <span className="quoteMark" aria-hidden="true">
                “
              </span>
              <blockquote>{quote}</blockquote>
              <figcaption>
                <i aria-hidden="true">
                  {name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </i>
                <strong>{name}</strong>
                <span>{title}</span>
                <span>{link}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Journey() {
  const [index, pick] = useState(0);
  const job = jobs[index];
  return (
    <section id="experience" className="atlas">
      <div className="wrap">
        <div className="atlasBody" data-reveal>
          <div className="career">
            <span className="eyebrow">My journey</span>
            <h2>
              From design to
              <br />
              computer vision.
            </h2>
            <p>
              I built websites in Japan, designed banking tools in Cambodia and
              now work with AI in South Korea. Pick a country to see more.
            </p>
            <div className="timeline" role="group" aria-label="Work history">
              {jobs.map((j, i) => (
                <div className="chapter" key={j.company}>
                  <button
                    aria-expanded={i === index}
                    aria-pressed={i === index}
                    aria-controls={"role" + i}
                    onClick={() => pick(i)}
                  >
                    <span>{j.country}</span>
                    <strong>{j.company}</strong>
                    <ArrowUpRight size={17} />
                  </button>
                  <div
                    className="unfold"
                    id={"role" + i}
                    aria-hidden={index !== i}
                    inert={index !== i}
                  >
                    <div className="roleText">
                      <small>{j.role}</small>
                      <p>{j.text}</p>
                      {j.links.map(([label, url]) => (
                        <a className="quietLink" href={url} key={url}>
                          {label}
                          <ArrowUpRight size={14} />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="field">
            <div
              className="map"
              role="group"
              aria-label="Explore my work by country"
            >
              <svg viewBox="0 0 720 600" aria-hidden="true">
                <defs>
                  <pattern
                    id="dots"
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="3" cy="3" r="1.65" fill="#aaa69e" />
                  </pattern>
                  <pattern
                    id="lines"
                    width="90"
                    height="75"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M90 0H0V75"
                      stroke="#c8c1b7"
                      strokeWidth=".85"
                      fill="none"
                    />
                  </pattern>
                </defs>
                <rect width="720" height="600" fill="url(#lines)" />
                <path d={landPath} fill="url(#dots)" />
                <g fill="none" stroke="#ad4020" strokeWidth="2.4">
                  <path
                    strokeDasharray="6 6"
                    d="M564 195Q530 494 180 497Q192 179 452 186"
                  />
                  <path
                    key={index}
                    className="flight"
                    pathLength="1"
                    d={
                      index === 0
                        ? "M180 497Q192 179 452 186"
                        : index === 1
                          ? "M564 195Q530 494 180 497"
                          : "M180 497Q530 494 564 195"
                    }
                  />
                </g>
              </svg>
              {jobs.map((j, i) => (
                <button
                  key={i}
                  style={{
                    left: stops[i][0] / 7.2 + "%",
                    top: stops[i][1] / 6 + "%",
                  }}
                  className={"pin at" + i}
                  aria-pressed={i === index}
                  onClick={() => pick(i)}
                >
                  <span>{j.country}</span>
                </button>
              ))}
              <small>Map data · Natural Earth</small>
            </div>

            <div className="pass">
              <div className="passMain" key={index} aria-live="polite">
                <small>
                  Stop {3 - index} of 3 · {job.time}
                </small>
                <strong>{job.country}</strong>
                <span>
                  {job.role} · {job.company}
                </span>
              </div>
              <div className="passStamps">
                {[2, 1, 0].map((i) => (
                  <button
                    key={i}
                    className="stamp"
                    aria-pressed={i === index}
                    aria-label={"Show " + jobs[i].country}
                    onClick={() => pick(i)}
                  >
                    <b>{["KR", "KH", "JP"][i]}</b>
                    <span>0{3 - i}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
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
    "I spoke to students at PSE about moving from design into web development.",
    "At JCI Cambodia, I helped organise events for young professionals.",
    "Connect on LinkedIn",
    "https://www.linkedin.com/in/kimtheara-productdesign-ai-expert/",
  ],
  [
    "Research",
    "At Kagawa University, I studied how people in Japan and Cambodia use AI tools.",
    "I wanted to know when a translation alone leaves people unsure of what to do next.",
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
const tileArt = [
  <div className="tileArt artDots">
    {Array.from({ length: 36 }, (_, i) => (
      <i key={i} style={{ animationDelay: (i % 12) * 0.11 + "s" }} />
    ))}
  </div>,
  <div className="tileArt artTalk">
    <i>Design</i>
    <i>Web</i>
    <i>Careers</i>
  </div>,
  <div className="tileArt artLink">
    <b>Japan</b>
    <i />
    <b>Cambodia</b>
  </div>,
  <div className="tileArt artSite">
    <div>
      <i />
      <i />
      <i />
      <span>seaobservatory.org</span>
    </div>
    <p>
      <i />
      <i />
      <i />
    </p>
  </div>,
];
function Community() {
  return (
    <section id="community" className="campus">
      <div className="wrap">
        <div className="campusHead" data-reveal>
          <div>
            <span className="eyebrow">Teaching &amp; community</span>
            <h2>What I do outside work.</h2>
          </div>
          <p>
            I teach, give talks, do research and write about what I learn along
            the way.
          </p>
        </div>
        <div className="bento">
          {community.map(([topic, a, b, cta, url], i) => (
            <article
              className={"tile tile" + i}
              key={topic}
              data-reveal
              style={{ "--i": i } as React.CSSProperties}
            >
              <div aria-hidden="true">{tileArt[i]}</div>
              {i === 0 && (
                <div className="tileNum">
                  <Count to={600} suffix="+" />
                  <span>students taught</span>
                </div>
              )}
              <h3>{topic}</h3>
              <p>{a}</p>
              <p>{b}</p>
              <a className="under" href={url}>
                {cta} <ArrowUpRight size={15} />
              </a>
            </article>
          ))}
          <article
            className="tile tile4"
            data-reveal
            style={{ "--i": 4 } as React.CSSProperties}
          >
            <div className="shelf" aria-label="Selected articles">
              <a aria-label="Read my typography guide" href={community[0][4]}>
                <b>Aa</b>
                <span>Typography in UI</span>
              </a>
              <a
                aria-label="Read about the golden ratio"
                href="https://medium.com/design-bootcamp/golden-ratio-in-user-interface-d70f4d652872"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 140 100"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                >
                  <path d="M5 10h130v80H5zM85 10v80m0-50h50m-30 0V10m0 20H85m12 0v10" />
                  <path
                    strokeWidth="3"
                    d="M5 10a80 80 0 0 0 80 80 50 50 0 0 0 50-50 30 30 0 0 0-30-30 20 20 0 0 0-20 20 10 10 0 0 0 10 10"
                  />
                </svg>
                <span>The golden ratio</span>
              </a>
              <a
                aria-label="Read about working in Japan"
                href={jobs[2].links[1][1]}
              >
                <b aria-hidden="true"></b>
                <span>Two years in Japan</span>
              </a>
            </div>
            <h3>Things I wrote</h3>
            <a className="under" href="https://medium.com/@thearakim68">
              All writing <ArrowUpRight size={15} />
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
function Contact() {
  const [status, set] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      set("Copied");
    } catch {
      set("Select the email address to copy it");
    }
  }
  return (
    <>
      <section className="reach2" id="contact" aria-labelledby="invitation-title">
        <div className="wrap reachGrid" data-reveal>
          <div className="reachText">
            <span className="reachNote">
              <i /> Open to projects and roles
            </span>
            <h2 id="invitation-title">Let’s talk about your project.</h2>
            <p>
              Tell me what you’re working on. A project, a role on your team or
              just a question. I’d love to hear about it.
            </p>
          </div>
          <div className="reachCard">
            <small>Email me</small>
            <a className="reachMail" href={"mailto:" + email}>
              <span>{email}</span>
              <ArrowUpRight size={22} />
            </a>
            <div className="reachRow">
              <button
                aria-label="Copy email address"
                title="Copy email address"
                onClick={copy}
              >
                {status === "Copied" ? <Check size={16} /> : <Copy size={16} />}
                {status === "Copied" ? "Copied" : "Copy email"}
              </button>
              <a href={linkedIn}>
                LinkedIn <ArrowUpRight size={15} />
              </a>
            </div>
            <span className="reachStatus" role="status">
              {status === "Copied" ? "" : status}
            </span>
          </div>
        </div>
      </section>
      <footer className="finale">
        <div className="wrap finaleTop" data-reveal>
          <div className="finaleIntro">
            <p>
              Computer vision and machine learning, with a designer’s eye.
            </p>
            <LocalTime />
          </div>
          <div className="finaleLinks">
            <div>
              <small>Explore</small>
              <a href="#approach">How I work</a>
              <a href="#about">About me</a>
              <a href="#projects">Projects</a>
              <a href="#experience">My journey</a>
            </div>
            <div>
              <small>More</small>
              <a href="#recommendations">Recommendations</a>
              <a href="#community">Teaching</a>
              <a href="#contact">Contact</a>
            </div>
            <div>
              <small>Elsewhere</small>
              <a href={linkedIn}>LinkedIn ↗</a>
              <a href="https://github.com/thearakim68">GitHub ↗</a>
              <a href="https://medium.com/@thearakim68">Medium ↗</a>
            </div>
          </div>
          <a href="#top" className="toTop" aria-label="Back to top">
            <ArrowUp size={19} />
          </a>
        </div>
        <a className="finaleMark" href="#top" aria-label="Kim Theara, back to top">
          Kim Theara<span>.</span>
        </a>
        <div className="wrap finaleBase">
          <span>© {new Date().getFullYear()} Kim Theara</span>
          <span>Japan → Cambodia → South Korea</span>
        </div>
      </footer>
    </>
  );
}
function Home({ choice, pick }: { choice: number; pick: (i: number) => void }) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const item of entries)
          if (item.isIntersecting) {
            item.target.classList.add("inFrame");
            observer.unobserve(item.target);
          }
      },
      { rootMargin: "0px 0px -5% 0px" },
    );
    document
      .querySelectorAll(".resolve,.portfolio,.atlas")
      .forEach((el) => observer.observe(el));
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const item of entries)
          if (item.isIntersecting) {
            item.target.classList.add("seen");
            reveal.unobserve(item.target);
          }
      },
      { rootMargin: "0px 0px -7% 0px" },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((el) => reveal.observe(el));
    return () => {
      observer.disconnect();
      reveal.disconnect();
    };
  }, []);
  function select(i: number, automatic = false) {
    if (automatic) return pick(i);
    const u = new URL(location.href);
    u.searchParams.set("hero", scenarios[i]?.slug ?? "tracking");
    if (u.hash === "#top") u.hash = "";
    try {
      history.replaceState(null, "", u.href);
    } catch {
      /* Local files may disallow URL changes. */
    }
    pick(i);
  }
  return (
    <div id="top" className="filmSite">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main">
        <Opening choice={choice} pick={select} />
        <Process choice={choice} pick={select} />
        <About />
        <Lab />
        <Journey />
        <Recommendations />
        <Community />
      </main>
      <Contact />
    </div>
  );
}

export default function App({
  slug = "",
  variant = 1,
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
        writing: "community",
        connect: "contact",
        testimonials: "recommendations",
      };
      const anchor = document.getElementById(aliases[name] ?? name);
      if (anchor) anchor.scrollIntoView({ behavior: "instant" });
    }
  }, [current]);
  if (featured >= 0) return <Simulation key={current} id={featured} />;
  if (simple >= 0) return <Study key={current} id={simple} back={backLink()} />;
  return <Home choice={choice} pick={pick} />;
}

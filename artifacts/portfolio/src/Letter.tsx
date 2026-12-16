import { useRef, useState } from "react";
import { Check, X, Heart } from "lucide-react";
import "./Letter.css";

const paragraphs = [
  "If you're reading this, I guess you're someone who is curious, loves learning, and wants to grow.",
  "Living in this fast-changing AI era can be overwhelming. Sometimes, you might feel like you're falling behind because AI can already do so many things.",
  "But you know what? It's okay to feel that way.",
  "It simply shows that you care about your future, your skills, and the person you want to become.",
  "Don't let the noise around you make you doubt yourself. Instead, turn that uncertainty into curiosity, that fear into motivation, and that challenge into an opportunity.",
  "Keep learning. Keep sharing. Keep exploring. And most importantly, keep thinking for yourself.",
  "Learn to use AI, but never stop developing your critical thinking, common sense, creativity, and judgment.",
  "No matter where you come from or what your background is, there is always room for you to grow.",
  "Especially to my fellow Gen Z, we are living in a challenging but exciting time. We don't need to have everything figured out today.",
  "Just keep showing up, do your best, and become a little better every day.",
  "Believe in yourself, enjoy the journey, and don't give up on your dreams.",
  "One day, you'll look back and be proud of how far you've come.",
];

export function Letter() {
  const modal = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [read, setRead] = useState(false);
  const flights = useRef<Animation[]>([]);
  const trigger = useRef<HTMLButtonElement>(null);
  function fly(el: HTMLDialogElement) {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches || !el.animate)
      return;
    const slip = trigger.current!.querySelector<SVGGElement>(".noteSlip")!;
    const rect = trigger.current!.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const x = rect.left + rect.width / 2 - box.left - box.width / 2;
    const y =
      rect.top + rect.height / 2 - box.top - box.height / 2 - rect.width * 0.15;
    const lift = rect.width * 0.54;
    const origin = `translate(${x}px,${y - lift}px) rotate(-6deg) scale(${(rect.width * 0.74) / box.width},${(rect.width * 0.47) / box.height})`;
    const timing = { duration: 790, fill: "both" as const };
    // Hand off from the actual SVG insert to the dark back of the sheet.
    flights.current = [
      slip.animate(
        [
          {
            transform: getComputedStyle(slip).transform,
            opacity: 1,
            easing: "ease-out",
          },
          { offset: 0.24, transform: "translateY(-37px)", opacity: 1 },
          { offset: 0.26, transform: "translateY(-37px)", opacity: 0 },
          { transform: "translateY(-37px)", opacity: 0 },
        ],
        timing,
      ),
      el.animate(
        [
          { transform: origin, opacity: 0 },
          { offset: 0.23, transform: origin, opacity: 0 },
          {
            offset: 0.25,
            transform: origin,
            opacity: 1,
            easing: "cubic-bezier(.45,0,.6,1)",
          },
          {
            offset: 0.5,
            transform: `translate(${x * 0.55}px,${y * 0.42}px) rotate(-12deg) rotateX(72deg) scale(.35)`,
            opacity: 1,
            easing: "cubic-bezier(.18,.8,.22,1)",
          },
          { transform: "none", opacity: 1 },
        ],
        timing,
      ),
      el
        .querySelector(".letterBack")!
        .animate(
          [
            { opacity: 1 },
            { offset: 0.48, opacity: 1 },
            { offset: 0.59, opacity: 0 },
            { opacity: 0 },
          ],
          timing,
        ),
    ];
  }
  function updateProgress() {
    const el = sheet.current!;
    progress.current!.style.transform =
      "scaleX(" +
      Math.min(1, (el.scrollTop + el.clientHeight) / el.scrollHeight) +
      ")";
  }
  function open() {
    const el = modal.current!;
    if (el.open) return;
    el.showModal();
    fly(el);
    sheet.current!.scrollTop = 0;
    updateProgress();
    setRead(true);
    if (
      matchMedia("(pointer:coarse) and (prefers-reduced-motion:no-preference)")
        .matches
    )
      navigator.vibrate?.(18);
  }
  async function close() {
    const el = modal.current!;
    if (!el.open || el.classList.contains("folding")) return;
    el.classList.add("folding");
    for (const animation of flights.current) {
      animation.playbackRate = -1.22;
      animation.play();
    }
    await Promise.allSettled(flights.current.map((a) => a.finished));
    flights.current.forEach((a) => a.cancel());
    flights.current = [];
    el.close();
    el.classList.remove("folding");
  }
  return (
    <>
      <button
        type="button"
        className={"postmarkButton" + (read ? " opened" : "")}
        ref={trigger}
        onClick={open}
        aria-label="Read a note from Theara"
        aria-haspopup="dialog"
        aria-controls="thearaLetter"
      >
        <span className="letterHint">A note for you</span>
        <svg viewBox="0 0 68 60" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="ivoryFold" x2="0" y2="1">
              <stop stopColor="#fffdf3" />
              <stop offset="1" stopColor="#d2c7ae" />
            </linearGradient>
            <radialGradient id="wax">
              <stop stopColor="#ff8345" />
              <stop offset=".78" stopColor="#d94914" />
              <stop offset="1" stopColor="#9e310c" />
            </radialGradient>
          </defs>
          <rect
            x="3"
            y="14"
            width="62"
            height="43"
            rx="5"
            fill="url(#ivoryFold)"
            stroke="#6d6455"
          />
          <path d="M4 16L34 40L64 16" fill="#a99c85" />
          <g className="noteSlip">
            <rect
              x="9"
              y="4"
              width="50"
              height="32"
              rx="3"
              fill="#272724"
              stroke="#877e6f"
            />
            <path d="M14 11h19m-19 4h12" stroke="#eae3d3" />
            <path
              d="M47 9h8v9h-8z"
              fill="#ff7438"
              stroke="#ffc8a1"
              strokeDasharray="1 1"
            />
          </g>
          <path
            d="M4 17L34 38L64 17V52Q64 56 60 56H8Q4 56 4 52Z"
            fill="url(#ivoryFold)"
          />
          <path
            d="M5 54L31 33Q34 31 37 33L63 54Q62 56 60 56H8Q6 56 5 54Z"
            fill="#fcf5e5"
            stroke="#c7baa4"
            strokeWidth=".8"
          />
          <circle cx="34" cy="37" r="11.6" fill="#60321a" opacity=".24" />
          <circle cx="34" cy="35" r="11" fill="url(#wax)" stroke="#ff9560" />
          <circle cx="34" cy="35" r="8.7" stroke="#ffb57c" strokeWidth=".7" />
          <text
            x="34"
            y="38.4"
            textAnchor="middle"
            fill="#fff7df"
            fontFamily="Space,Arial"
            fontWeight="700"
            fontSize="10"
          >
            KT
          </text>
        </svg>
      </button>
      <dialog
        className="personalLetter"
        id="thearaLetter"
        ref={modal}
        aria-labelledby="letterTitle"
        onCancel={(e) => {
          e.preventDefault();
          void close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) void close();
        }}
      >
        <div aria-hidden="true" className="letterBack">
          <span>KT</span>
        </div>
        <div className="letterBar">
          <Heart size={16} fill="#b23c13" strokeWidth={0} />
          <span>From Theara, to you</span>
          <button type="button" aria-label="Close letter" onClick={close}>
            <X size={19} />
          </button>
          <div ref={progress} className="letterProgress" />
        </div>
        <div
          className="letterPage"
          tabIndex={0}
          ref={sheet}
          onScroll={updateProgress}
          role="region"
          aria-label="Letter"
        >
          <div className="letterPaper">
            <div className="letterStamp" aria-hidden="true">
              <b>KT</b>
              <svg
                width="54"
                height="27"
                viewBox="0 0 54 27"
                fill="none"
                stroke="currentColor"
              >
                {[5, 11, 17, 23].map((y) => (
                  <path key={y} d={`M0 ${y}q7 -5 14 0t14 0t14 0t12 0`} />
                ))}
              </svg>
            </div>
            <h2 id="letterTitle">
              Hi there!
              <br />
              I'm Theara. 👋
            </h2>
            {paragraphs.map((line, i) => (
              <p
                key={line}
                className={i === 2 || i === 5 ? "letterEmphasis" : undefined}
              >
                {line}
              </p>
            ))}
            <p>
              <strong>
                There's still so much ahead of you. Keep going! 🌱
              </strong>
            </p>
            <div className="signedBy">— Theara</div>
            <button type="button" className="finishLetter" onClick={close}>
              <Check size={16} /> Close letter
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

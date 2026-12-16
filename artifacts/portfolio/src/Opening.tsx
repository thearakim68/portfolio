import { Key, Counter } from "./Motion";
import { useState } from "react";
import { buildTrials } from "./previewData";
declare const __PREVIEW_DATA__: ReturnType<typeof buildTrials>;
const examples =
  typeof __PREVIEW_DATA__ === "undefined" ? buildTrials() : __PREVIEW_DATA__;

const films = [
  { setting: ["One light", "Two lights"], caption: "scratches found" },
  {
    setting: ["Count each sighting", "Track each box"],
    caption: "boxes counted",
  },
  { setting: ["Approve all", "Send for review"], caption: "defects caught" },
];
const controls = [
  {
    label: "How clear must a scratch be?",
    max: 50,
    initial: 22,
    unit: "",
  },
  {
    label: "Belt out of view",
    max: 30,
    initial: 15,
    unit: "%",
  },
  {
    label: "Review threshold",
    max: 100,
    initial: examples.limit,
    unit: "%",
  },
];

export function Trial({ id }: { id: number }) {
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
  const total = [40, 5, 10][id];
  const lost = count - 5;
  const message =
    id === 1
      ? lost === 0
        ? "Each of the five boxes was counted once."
        : `The camera counted ${lost === 5 ? "every box" : lost === 1 ? "one box" : lost + " boxes"} twice. There are only five boxes.`
      : id === 0
        ? `${40 - count} missed. ${extra} of 40 clean parts flagged by mistake.`
        : `${10 - count} missed. ${count + extra} of 1,000 parts sent for review.`;
  return (
    <div className="resultPanel">
      <div className="toggle" role="group" aria-label="Compare methods">
        {film.setting.map((text, i) => (
          <Key key={text} onClick={() => set(!!i)} aria-pressed={fixed === !!i}>
            {text}
          </Key>
        ))}
      </div>
      <div className="meter" aria-live="polite">
        <strong>
          <Counter value={count} />
        </strong>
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
      {id === 1 ? (
        <div className="boxRun" aria-label="First and last tracking numbers">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i}>
              <div>
                <img width="72" height="72" src="/delivery.webp" alt="" />
              </div>
              <span>
                {result[1 + 2 * i]} →{" "}
                <b
                  className={
                    result[1 + 2 * i] === result[2 + 2 * i] ? "same" : ""
                  }
                >
                  {result[2 + 2 * i]}
                </b>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className={"cells group" + id} aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i < count ? "hit" : ""} />
          ))}
        </div>
      )}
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
        <Key
          onClick={() => {
            change(control.initial);
            set(false);
          }}
        >
          Reset
        </Key>
      </div>
    </div>
  );
}

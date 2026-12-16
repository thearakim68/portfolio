import { evaluate, fit, inspect, track, cost, recommend } from "./experiments";
import { runPhoto } from "./photoEngine";
import { studies } from "./studies";
import { scenarios } from "./scenarios";

type Setting = [string, number, number, number]; // key, minimum, maximum, initial
type Check = [string, ">=" | "<=" | "==", number];
type Program = {
  name: string;
  family: number;
  fn: string;
  caption: string;
  tip: string;
  settings: Setting[];
  axis: string;
  points: number[];
  checks: Check[];
  result: string;
  slug: string;
  engine: string;
};
export const folders = ["Inspection", "Tracking", "Decisions", "Image tools"];
const light: Setting[] = [
  ["lights", 1, 2, 1],
  ["angle", 0, 90, 75],
  ["threshold", 0, 50, 22],
];
const belt: Setting[] = [
  ["gap", 0, 30, 15],
  ["memory", 0, 30, 0],
];
const risk: Setting[] = [
  ["cutoff", 0, 100, 100],
  ["miss_cost", 1, 100, 25],
];
const batch: Check[] = [
  ["found", ">=", 38],
  ["false_alarms", "<=", 2],
];
const counts: Check[] = [
  ["count", "==", 5],
  ["id_changes", "==", 0],
];
const photos: [string, string, string, string, Check][] = [
  [
    "washers",
    "red_gap",
    "Count orange washers on a belt.",
    "Try 240. Which washers disappear?",
    ["regions", "==", 7],
  ],
  [
    "focus",
    "blur",
    "Measure how sharp an image is.",
    "Try a blur of 4. Check the score.",
    ["sharpness", ">=", 10],
  ],
  [
    "trace",
    "contrast",
    "Mark pixels along a dark scratch.",
    "Try 45 to skip faint edges.",
    ["candidates", "<=", 1500],
  ],
  [
    "palette",
    "colours",
    "Use fewer colours in a photo.",
    "Compare 2 colours with 10.",
    ["mean_error", "<=", 25],
  ],
];
export const programs: Program[] = [
  {
    name: "Hidden scratches",
    family: 0,
    fn: "inspect",
    caption: "Find scratches on 80 metal parts.",
    tip: "Change lights to 2 and run again.",
    settings: light,
    axis: "threshold",
    points: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50],
    checks: batch,
    result: "scratches found",
    slug: scenarios[0].slug,
    engine: "detect",
  },
  {
    name: "Light angle",
    family: 0,
    fn: "inspect",
    caption: "Which angle reveals more marks?",
    tip: "Try 0 degrees on the same parts.",
    settings: [light[0], ["angle", 0, 90, 45], light[2]],
    axis: "angle",
    points: [0, 15, 30, 45, 60, 75, 90],
    checks: batch,
    result: "scratches found",
    slug: scenarios[0].slug,
    engine: "expose",
  },
  {
    name: "Box counts",
    family: 1,
    fn: "track",
    caption: "Follow five boxes behind a post.",
    tip: "Raise memory to 12 frames.",
    settings: belt,
    axis: "memory",
    points: [0, 3, 6, 9, 12, 15, 18, 21],
    checks: counts,
    result: "boxes counted",
    slug: scenarios[1].slug,
    engine: "track",
  },
  {
    name: "Blind spots",
    family: 1,
    fn: "track",
    caption: "How wide can the blind spot get?",
    tip: "Try a gap of 24% of the belt.",
    settings: [belt[0], ["memory", 0, 30, 12]],
    axis: "gap",
    points: [0, 5, 10, 15, 20, 25, 30],
    checks: counts,
    result: "boxes counted",
    slug: scenarios[1].slug,
    engine: "track",
  },
  {
    name: "Missed defects",
    family: 2,
    fn: "review",
    caption: "Check 1,000 parts with ten faults.",
    tip: "Lower the review cutoff to 60.",
    settings: risk,
    axis: "cutoff",
    points: [0, 20, 40, 60, 70, 80, 90, 95, 100],
    checks: [
      ["caught", "==", 10],
      ["reviews", "<=", 100],
    ],
    result: "defects caught",
    slug: scenarios[2].slug,
    engine: "fit",
  },
  {
    name: "Review cost",
    family: 2,
    fn: "optimise",
    caption: "Pick a cutoff on validation data.",
    tip: "Price one miss at 80 reviews.",
    settings: [risk[1]],
    axis: "miss_cost",
    points: [1, 5, 10, 20, 30, 50, 75, 100],
    checks: [
      ["missed", "<=", 1],
      ["reviews", "<=", 100],
    ],
    result: "reviews needed",
    slug: scenarios[2].slug,
    engine: "recommend",
  },
  ...photos.map(([fn, key, caption, tip, check], id): Program => {
    const s = studies[id];
    return {
      name: s.title,
      family: 3,
      fn,
      caption,
      tip,
      settings: [[key, s.min, s.max, s.initial]],
      axis: key,
      points: s.tests,
      checks: [check],
      result: [
        "regions detected",
        "focus score",
        "candidate pixels",
        "mean RGB error",
      ][id],
      slug: s.slug,
      engine: "processImage",
    };
  }),
];
export function original(p: Program) {
  return [
    "# " + p.caption,
    "# " + p.tip,
    "",
    p.fn + "(",
    p.settings
      .map(
        ([key, min, max, v]) =>
          "    " + key + " = " + v + ",  # " + min + " to " + max,
      )
      .join("\n"),
    ")",
    "",
    "# Compare the same sample.",
    "sweep(",
    "    " + p.axis + " = [",
    "      " +
      p.points.slice(0, 5).join(", ") +
      (p.points.length > 5 ? ",\n      " + p.points.slice(5).join(", ") : ""),
    "    ])",
    "",
    "# Test your own targets.",
    ...p.checks.map(
      ([key, op, n]) => "check(" + key + " " + op + " " + n + ")",
    ),
  ].join("\n");
}

// This is a deliberately small data language. Parse only the declared calls,
// integer settings and comparisons. No source is evaluated by the browser.
type Values = Record<string, number>;
function parse(p: Program, source: string) {
  const cleaned = source.replace(/#[^\n]*/g, "").trim();
  const calls = Array.from(cleaned.matchAll(/([a-z_]+)\s*\(([^()]*)\)\s*/g));
  if (
    calls.map((x) => x[0]).join("") !== cleaned ||
    calls[0]?.[1] !== p.fn ||
    calls[1]?.[1] !== "sweep" ||
    calls.length < 3 ||
    calls.length > 8
  )
    throw Error(
      "Keep " +
        p.fn +
        "(…), sweep(…) and one to six check(…) lines in that order.",
    );
  const range = (name: string, value: number) => {
    const field = p.settings.find(([key]) => key === name);
    if (!field)
      throw Error(
        "Choose a setting from " + p.settings.map((f) => f[0]).join(", ") + ".",
      );
    if (value < field[1] || value > field[2])
      throw Error(
        "Set " + name + " between " + field[1] + " and " + field[2] + ".",
      );
    return value;
  };
  const settings: Values = {};
  for (const row of calls[0][2].trim().replace(/,$/, "").split(",")) {
    const m = /^\s*([a-z_]+)\s*=\s*(\d+)\s*$/.exec(row);
    if (!m || Object.hasOwn(settings, m[1]))
      throw Error(
        "Use one whole number per setting. Separate settings with a comma.",
      );
    settings[m[1]] = range(m[1], Number(m[2]));
  }
  for (const [key] of p.settings)
    if (!Object.hasOwn(settings, key))
      throw Error("Add a value for " + key + ".");
  const sweep = /^\s*([a-z_]+)\s*=\s*\[\s*(\d+(?:\s*,\s*\d+)*)\s*\]\s*$/.exec(
    calls[1][2],
  );
  if (!sweep)
    throw Error("Put the numbers to compare in brackets, separated by commas.");
  const axis = sweep[1],
    points = [
      ...new Set(sweep[2].split(",").map((n) => range(axis, Number(n)))),
    ];
  if (points.length < 2 || points.length > 12)
    throw Error("Choose 2 to 12 different values for the comparison.");
  const checks = calls.slice(2).map(([, fn, body]): Check => {
    const m = /^\s*([a-z_]+)\s*(<=|>=|==)\s*(\d{1,7}(?:\.\d{1,3})?)\s*$/.exec(
      body,
    );
    if (fn !== "check" || !m)
      throw Error("Use check(metric >= number), <= or ==.");
    return [m[1], m[2] as Check[1], Number(m[3])];
  });
  return { settings, axis, points, checks };
}
function validate(metrics: Values, checks: Check[]) {
  return checks.map(([key, op, goal]) => {
    if (!Object.hasOwn(metrics, key))
      throw Error(
        "Check any of these results — " + Object.keys(metrics).join(", ") + ".",
      );
    const v = metrics[key];
    return {
      label: key + " " + op + " " + goal,
      passed: op === "==" ? v === goal : op === "<=" ? v <= goal : v >= goal,
    };
  });
}
async function measure(p: Program): Promise<(values: Values) => Values> {
  if (p.family === 0) {
    const cache = new Map<number, ReturnType<typeof inspect>>();
    return ({ lights, angle, threshold }) => {
      const key = lights * 100 + angle;
      if (!cache.has(key)) cache.set(key, inspect(angle, lights === 2));
      const { tp, fn, fp } = evaluate(cache.get(key)!, threshold);
      return { found: tp, missed: fn, false_alarms: fp };
    };
  }
  if (p.family === 1)
    return ({ gap, memory }) => {
      const frames = track(gap, memory);
      const last = frames[frames.length - 1];
      return {
        count: last.ids,
        id_changes: last.switches,
        actual: last.actual,
      };
    };
  if (p.family === 2) {
    const model = fit();
    return ({ cutoff, miss_cost }): Values => {
      const optimised = p.fn === "optimise";
      const limit = optimised ? recommend(model.validation, miss_cost) : cutoff;
      const scores = evaluate(model.test, limit);
      const common = {
        reviews: scores.tp + scores.fp,
        missed: scores.fn,
        cost: cost(scores, miss_cost),
      };
      return optimised
        ? { ...common, cutoff: limit }
        : { caught: scores.tp, ...common };
    };
  }
  const img = new Image();
  img.src = "/studies.png";
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 384;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw Error("This browser could not open the sample photo.");
  const index = studies.findIndex((s) => s.slug === p.slug);
  return (values) => {
    const text = runPhoto(img, ctx, index, values[p.axis]);
    const numbers = text.match(/[\d.]+/g)!;
    return { [p.checks[0][0]]: Number(numbers[index === 3 ? 1 : 0]) };
  };
}
export async function simulate(
  p: Program,
  source: string,
  signal: AbortSignal,
) {
  const { settings, axis, points, checks } = parse(p, source);
  const evaluateRow = await measure(p);
  const rows = [];
  for (const x of [...new Set([...points, settings[axis]])].sort(
    (a, b) => a - b,
  )) {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    if (signal.aborted) throw new DOMException("Run cancelled", "AbortError");
    const inputs = { ...settings, [axis]: x };
    const metrics = evaluateRow(inputs);
    rows.push({ x, inputs, metrics, checks: validate(metrics, checks) });
  }
  const current = rows.find((row) => row.x === settings[axis])!;
  return { axis, rows, current, primary: Object.keys(current.metrics)[0] };
}
export type Report = Awaited<ReturnType<typeof simulate>>;
export function csv(report: Report) {
  const { rows, current } = report;
  const data = [
    [
      ...Object.keys(current.inputs),
      ...Object.keys(current.metrics),
      ...current.checks.map((c) => c.label),
      "selected",
    ],
    ...rows.map((row) => [
      ...Object.values(row.inputs),
      ...Object.values(row.metrics),
      ...row.checks.map((test) => (test.passed ? "pass" : "fail")),
      row === current ? "yes" : "no",
    ]),
  ];
  return data.map((row) => row.join(",")).join("\r\n");
}

import { evaluate, fit, recommend, track, inspect } from "./experiments";

// Compute the small previews with the same inputs and scoring rules as the full studies.
// Changing a slider only needs a table lookup. The images and training rows stay out of the bundle.
export function buildTrials() {
  const model = fit(),
    limit = recommend(model.validation, 25);
  const surfaces = [inspect(75, false), inspect(75, true)];
  const steps = (n: number, get: (i: number) => number[]) =>
    Array.from({ length: n }, (_, i) => get(i));
  const scores = (s: ReturnType<typeof evaluate>) => [s.tp, s.fp];
  return {
    limit,
    light: surfaces.map((rows) => steps(51, (i) => scores(evaluate(rows, i)))),
    risk: steps(101, (i) => scores(evaluate(model.test, i))),
    belt: [0, 12].map((memory) =>
      steps(31, (gap) => {
        const frames = track(gap, memory);
        const seen = Array.from({ length: 5 }, (_, i) =>
          frames.flatMap((f) => f.boxes).filter((b) => b.key === i),
        );
        return [
          frames.at(-1)!.ids,
          ...seen.flatMap((row) => [row[0].id, row.at(-1)!.id]),
        ];
      }),
    ),
  };
}

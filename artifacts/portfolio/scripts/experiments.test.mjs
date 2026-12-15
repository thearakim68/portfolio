// Run with node --test scripts/experiments.test.mjs on Node 24.
import test from "node:test";
import assert from "node:assert/strict";
import {
  cost,
  evaluate,
  fit,
  inspect,
  recommend,
  track,
} from "../src/experiments.ts";

test("the paired test uses the same surfaces and keeps each stronger response", () => {
  const first = inspect(75, false),
    second = inspect(165, false),
    paired = inspect(75, true);
  assert.equal(first.length, 80);
  paired.forEach(({ score, defect }, i) => {
    assert.equal(score, Math.max(first[i].score, second[i].score));
    assert.equal(defect, first[i].defect);
  });
  assert.equal(evaluate(first, 22).fn, 27);
  assert.deepEqual(evaluate(paired, 22), { tp: 40, fp: 0, fn: 0, tn: 40 });
});
test("a longer blind spot exhausts the track memory", () => {
  for (const [gap, memory, total] of [
    [0, 0, 5],
    [15, 0, 10],
    [15, 12, 5],
    [30, 12, 10],
    [30, 20, 5],
  ]) {
    const frames = track(gap, memory);
    for (const frame of frames)
      assert.equal(
        new Set(frame.boxes.map((box) => box.id)).size,
        frame.boxes.length,
      );
    assert.equal(frames.at(-1).ids, total);
    assert.equal(frames.at(-1).actual, 5);
  }
});
test("threshold selection uses validation cost and reports on a separate batch", () => {
  const model = fit();
  assert.notDeepEqual(model.validation, model.test);
  assert.deepEqual(evaluate(model.test, 100), {
    tp: 0,
    fp: 0,
    fn: 10,
    tn: 990,
  });
  for (const penalty of [1, 25, 50, 100]) {
    const t = recommend(model.validation, penalty);
    const minimum = Math.min(
      ...Array.from({ length: 101 }, (_, i) =>
        cost(evaluate(model.validation, i), penalty),
      ),
    );
    assert.equal(cost(evaluate(model.validation, t), penalty), minimum);
  }
  assert.equal(
    cost(evaluate(model.test, recommend(model.validation, 25)), 25),
    14,
  );
});

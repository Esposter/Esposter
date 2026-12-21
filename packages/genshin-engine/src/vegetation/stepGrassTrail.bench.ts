import { createGrassTrail } from "#src/vegetation/createGrassTrail";
import { stepGrassTrail } from "#src/vegetation/stepGrassTrail";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { Vector2 } from "three";
import { describe, test } from "vitest";

// Frames are stepped in turn over one trail, so each is timed against a trail already in use
const DELTA = 1 / 60;
const RUN_SPEED = 6;

describe(stepGrassTrail, () => {
  test("a frame", async ({ bench }) => {
    const still = createGrassTrail();
    const moving = createGrassTrail();
    const velocity = new Vector2(RUN_SPEED, 0);
    const position = new Vector2();

    await bench.compare(
      bench("standing still", () => {
        stepGrassTrail(still, new Vector2(), new Vector2(), DELTA);
      }),
      bench("running", () => {
        position.x += RUN_SPEED * DELTA;
        stepGrassTrail(moving, position, velocity, DELTA);
      }),
      { ...BENCHMARK_RUN_OPTIONS, iterations: 500 },
    );
  });
});

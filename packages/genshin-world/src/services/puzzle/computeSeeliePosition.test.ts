import { SeelieState } from "#src/models/puzzle/SeelieState";
import { computeSeeliePosition } from "#src/services/puzzle/computeSeeliePosition";
import { createSeelie } from "#src/services/puzzle/createSeelie.test";
import { describe, expect, test } from "vitest";

describe(computeSeeliePosition, () => {
  test("a Seelie led halfway stands halfway along its route", () => {
    expect.hasAssertions();

    const seelie = createSeelie({ court: { x: 10, z: 4 }, progress: 0.5, state: SeelieState.Led });

    expect(computeSeeliePosition(seelie)).toStrictEqual({ x: 5, z: 2 });
  });
});

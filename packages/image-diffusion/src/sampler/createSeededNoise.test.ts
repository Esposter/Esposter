import { createSeededNoise } from "#src/sampler/createSeededNoise";
import { describe, expect, test } from "vitest";

describe(createSeededNoise, () => {
  const LENGTH = 4;

  test("reproduces its noise from the same seed and differs from another seed", () => {
    expect.hasAssertions();

    const noise = createSeededNoise(0, LENGTH);

    expect(createSeededNoise(0, LENGTH)).toStrictEqual(noise);
    expect(createSeededNoise(1, LENGTH)).not.toStrictEqual(noise);
  });
});

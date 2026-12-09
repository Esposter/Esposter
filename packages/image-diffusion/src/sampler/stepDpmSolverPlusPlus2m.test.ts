import { getLinearQuadraticSigmas } from "#src/sampler/getLinearQuadraticSigmas";
import { stepDpmSolverPlusPlus2m } from "#src/sampler/stepDpmSolverPlusPlus2m";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe(stepDpmSolverPlusPlus2m, () => {
  const LATENT = Float32Array.of(0.5, -1, 2);
  const SIGMAS = getLinearQuadraticSigmas(8);

  test("a zero velocity holds the latent where it is at every noise level", () => {
    expect.hasAssertions();

    let latent: Float32Array = LATENT;
    let previous;
    for (let step = 0; step < SIGMAS.length - 1; step++)
      ({ latent, previous } = stepDpmSolverPlusPlus2m(
        latent,
        new Float32Array(LATENT.length),
        takeOne(SIGMAS, step),
        takeOne(SIGMAS, step + 1),
        previous,
      ));

    expect(Array.from(latent, (value) => Number(value.toFixed(5)))).toStrictEqual([0.5, -1, 2]);
  });

  test("the last step lands on the image the latent predicts", () => {
    expect.hasAssertions();

    const velocity = Float32Array.of(0.25, 0.5, -0.5);
    const { latent } = stepDpmSolverPlusPlus2m(LATENT, velocity, 0.4, 0, undefined);

    expect(Array.from(latent, (value) => Number(value.toFixed(5)))).toStrictEqual([
      Number((takeOne(LATENT, 0) - 0.4 * 0.25).toFixed(5)),
      Number((takeOne(LATENT, 1) - 0.4 * 0.5).toFixed(5)),
      Number((takeOne(LATENT, 2) + 0.4 * 0.5).toFixed(5)),
    ]);
  });
});

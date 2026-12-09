import { getLinearQuadraticSigmas } from "#src/sampler/getLinearQuadraticSigmas";
import { jsonDateParse } from "@esposter/shared";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

describe(getLinearQuadraticSigmas, () => {
  const STEPS = 8;

  test("spaces an eight-step schedule the way ComfyUI's linear_quadratic does", () => {
    expect.hasAssertions();

    expect(getLinearQuadraticSigmas(STEPS).map((sigma) => Number(sigma.toFixed(6)))).toStrictEqual([
      1, 0.99375, 0.9875, 0.98125, 0.975, 0.909375, 0.725, 0.421875, 0,
    ]);
  });

  // The converter reads its schedule from the committed contract, which a build writes from this function.
  // A changed schedule fails here until that build has rewritten the contract.
  // A schedule of n steps has n + 1 sigmas.
  test("the contract the converter reads carries this schedule", () => {
    expect.hasAssertions();

    const contract: { linearQuadraticSigmas: number[] } = jsonDateParse(
      readFileSync(resolve(import.meta.dirname, "../generated/contract/contract.json"), "utf8"),
    );

    expect(getLinearQuadraticSigmas(contract.linearQuadraticSigmas.length - 1)).toStrictEqual(
      contract.linearQuadraticSigmas,
    );
  });
});

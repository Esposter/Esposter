import type { ParityReference } from "#src/models/genshinParity/shared/ParityReference";

import { FRAME_GATE_PIXELS } from "#src/services/genshinParity/passes/constants";
import { getPoseBar } from "#src/services/genshinParity/witness/getPoseBar";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinParity/shared/ParityReferenceMap"), () => ({
  ParityReferenceMap: {
    b: { screen: "a", wikiTitle: "a" },
    a: { poseBar: 7.5, screen: "a", wikiTitle: "a" },
  } satisfies Record<string, ParityReference>,
}));

describe(getPoseBar, () => {
  test("holds a reference to its own bar where it sets one", () => {
    expect.hasAssertions();

    expect(getPoseBar("a")).toBe(7.5);
  });

  test("holds a reference without one to the camera pass's gate", () => {
    expect.hasAssertions();

    expect(getPoseBar("b")).toBe(FRAME_GATE_PIXELS);
  });

  test("holds a reference the map does not name to the camera pass's gate", () => {
    expect.hasAssertions();

    expect(getPoseBar("c")).toBe(FRAME_GATE_PIXELS);
  });
});

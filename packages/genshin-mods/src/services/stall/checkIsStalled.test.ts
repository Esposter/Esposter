import { describe, expect, test } from "vitest";

import { STALL_MILLISECONDS } from "../constants";
import { checkIsStalled } from "./checkIsStalled";

describe(checkIsStalled, () => {
  const LAST_OUTPUT_AT = Temporal.Duration.from({ hours: 2 }).total("milliseconds");

  test("is not stalled while its last output is inside the threshold", () => {
    expect.hasAssertions();

    expect(checkIsStalled({ isTold: false }, LAST_OUTPUT_AT, LAST_OUTPUT_AT + STALL_MILLISECONDS - 1)).toBe(false);
  });

  test("is stalled once the threshold has passed with no output", () => {
    expect.hasAssertions();

    expect(checkIsStalled({ isTold: false }, LAST_OUTPUT_AT, LAST_OUTPUT_AT + STALL_MILLISECONDS)).toBe(true);
  });

  test("is not stalled again once the session has been told", () => {
    expect.hasAssertions();

    expect(checkIsStalled({ isTold: true }, LAST_OUTPUT_AT, LAST_OUTPUT_AT + STALL_MILLISECONDS)).toBe(false);
  });
});

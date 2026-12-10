import { parseClaimMessage } from "#src/services/fleet/parseClaimMessage";
import { describe, expect, test } from "vitest";

describe(parseClaimMessage, () => {
  const CLAIM = {
    claimedAt: Temporal.Instant.fromEpochMilliseconds(0).toString(),
    entry: "a",
    load: "a",
    machine: "a",
    renewedAt: Temporal.Instant.fromEpochMilliseconds(0).add({ minutes: 10 }).toString(),
    worker: "b",
  };

  test("reads a claim commit's message back", () => {
    expect.hasAssertions();

    expect(parseClaimMessage(JSON.stringify(CLAIM))).toStrictEqual(CLAIM);
  });

  test('reads a claim written before workers as held by the worker ""', () => {
    expect.hasAssertions();

    expect(parseClaimMessage(JSON.stringify({ ...CLAIM, worker: undefined }))).toStrictEqual({ ...CLAIM, worker: "" });
  });

  test("reads a missed claim's text with it", () => {
    expect.hasAssertions();

    expect(parseClaimMessage(JSON.stringify({ ...CLAIM, miss: "a" }))).toStrictEqual({ ...CLAIM, miss: "a" });
  });

  test("reads a message that is not JSON, or lacks a readable instant, as no claim", () => {
    expect.hasAssertions();

    expect(parseClaimMessage("not json")).toBeUndefined();
    expect(parseClaimMessage(JSON.stringify({ ...CLAIM, renewedAt: undefined }))).toBeUndefined();
    expect(parseClaimMessage(JSON.stringify({ ...CLAIM, renewedAt: "yesterday" }))).toBeUndefined();
  });
});

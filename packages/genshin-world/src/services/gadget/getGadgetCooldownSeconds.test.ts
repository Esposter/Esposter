import { READY_AT_MAP } from "#src/services/gadget/constants.test";
import { createGadgetRow } from "#src/services/gadget/createGadgetRow.test";
import { getGadgetCooldownSeconds } from "#src/services/gadget/getGadgetCooldownSeconds";
import { describe, expect, test } from "vitest";

describe(getGadgetCooldownSeconds, () => {
  const epoch = Temporal.Instant.fromEpochMilliseconds(0);
  const gadget = createGadgetRow();

  test("a gadget that was never used has no seconds left", () => {
    expect.hasAssertions();

    expect(getGadgetCooldownSeconds(new Map(), gadget, epoch)).toBe(0);
  });

  test("a gadget shows the seconds left of its group's cooldown, and none once it is ready", () => {
    expect.hasAssertions();

    expect(getGadgetCooldownSeconds(READY_AT_MAP, gadget, epoch.add({ seconds: 12 }))).toBe(18);
    expect(getGadgetCooldownSeconds(READY_AT_MAP, gadget, epoch.add({ seconds: 30 }))).toBe(0);
    expect(getGadgetCooldownSeconds(READY_AT_MAP, gadget, epoch.add({ seconds: 45 }))).toBe(0);
  });
});

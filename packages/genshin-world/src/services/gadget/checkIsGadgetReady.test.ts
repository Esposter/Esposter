import type { CooldownGroupReadyAtMap } from "#src/models/gadget/CooldownGroupReadyAtMap";
import type { GadgetRow } from "#src/models/gadget/GadgetRow";

import { checkIsGadgetReady } from "#src/services/gadget/checkIsGadgetReady";
import { READY_AT_MAP } from "#src/services/gadget/constants.test";
import { createGadgetRow } from "#src/services/gadget/createGadgetRow.test";
import { describe, expect, test } from "vitest";

describe(checkIsGadgetReady, () => {
  const epoch = Temporal.Instant.fromEpochMilliseconds(0);
  const gadget = createGadgetRow();
  const groupMate: GadgetRow = { ...gadget, id: 220009 };

  test("a gadget whose group was never used is ready", () => {
    expect.hasAssertions();

    expect(checkIsGadgetReady(new Map(), gadget, epoch)).toBe(true);
  });

  test("a gadget is not ready until its group's moment, and a group-mate waits on the same one", () => {
    expect.hasAssertions();

    expect(checkIsGadgetReady(READY_AT_MAP, gadget, epoch.add({ seconds: 29 }))).toBe(false);
    expect(checkIsGadgetReady(READY_AT_MAP, groupMate, epoch.add({ seconds: 29 }))).toBe(false);
    expect(checkIsGadgetReady(READY_AT_MAP, gadget, epoch.add({ seconds: 30 }))).toBe(true);
  });

  test("a gadget with no group shares its cooldown with no other gadget", () => {
    expect.hasAssertions();

    const ungrouped: GadgetRow = { ...gadget, cooldownGroup: 0, id: 220004 };
    const otherUngrouped: GadgetRow = { ...ungrouped, id: 220021 };
    const usedMap: CooldownGroupReadyAtMap = new Map([[ungrouped.id, epoch.add({ seconds: 30 })]]);

    expect(checkIsGadgetReady(usedMap, ungrouped, epoch)).toBe(false);
    expect(checkIsGadgetReady(usedMap, otherUngrouped, epoch)).toBe(true);
  });
});

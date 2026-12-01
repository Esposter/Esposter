import { NIWABI_ENSHOU_ID } from "#src/services/gcg/cards/constants";
import { createDuel } from "#src/services/gcg/cards/createDuel.test";
import { createSideState } from "#src/services/gcg/cards/createSideState.test";
import { niwabiFireDance } from "#src/services/gcg/cards/niwabiFireDance";
import { createGcgCharacterState } from "#src/services/gcg/createGcgCharacterState.test";
import { describe, expect, test } from "vitest";

describe("niwabiFireDance", () => {
  test("should refresh a held Niwabi Enshou rather than add a second copy", () => {
    expect.hasAssertions();

    const side = createSideState([createGcgCharacterState()]);
    const context = { duel: createDuel([side, createSideState([])]), sideIndex: 0 };
    niwabiFireDance.afterDamage?.(context);
    niwabiFireDance.afterDamage?.(context);

    expect(side.characters[0]?.statuses).toStrictEqual([
      { cardId: NIWABI_ENSHOU_ID, counter: 0, rounds: 0, usages: 3 },
    ]);
  });
});

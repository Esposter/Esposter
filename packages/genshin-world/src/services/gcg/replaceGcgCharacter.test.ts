import { GcgActionResult } from "#src/models/gcg/GcgActionResult";
import { createDuel } from "#src/services/gcg/cards/createDuel.test";
import { createSideState } from "#src/services/gcg/cards/createSideState.test";
import { createGcgCharacterState } from "#src/services/gcg/createGcgCharacterState.test";
import { replaceGcgCharacter } from "#src/services/gcg/replaceGcgCharacter";
import { describe, expect, test } from "vitest";

describe(replaceGcgCharacter, () => {
  test("should leave the replacement unflagged, since a defeat's replacement is no switch", () => {
    expect.hasAssertions();

    const side = createSideState([createGcgCharacterState(), createGcgCharacterState()]);
    side.isReplacementPending = true;
    const duel = createDuel([side, createSideState([createGcgCharacterState()])]);

    expect(replaceGcgCharacter(duel, 0, 1)).toBe(GcgActionResult.Done);
    expect({
      activeIndex: side.activeIndex,
      flags: side.characters.map(({ isSwitchedIn }) => isSwitchedIn),
    }).toStrictEqual({ activeIndex: 1, flags: [undefined, undefined] });
  });
});

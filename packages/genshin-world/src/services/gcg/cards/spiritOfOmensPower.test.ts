import type { GcgSkill } from "#src/models/gcg/GcgSkill";

import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { createDuel } from "#src/services/gcg/cards/createDuel.test";
import { createSideState } from "#src/services/gcg/cards/createSideState.test";
import { spiritOfOmensPower } from "#src/services/gcg/cards/spiritOfOmensPower";
import { createGcgCharacterState } from "#src/services/gcg/createGcgCharacterState.test";
import { describe, expect, test } from "vitest";

describe("spiritOfOmensPower", () => {
  const PASSIVE: GcgSkill = { costs: [], effect: "", energyGain: 0, id: 1, kind: GcgSkillKind.Passive };

  test.each([
    { energy: 1, hp: 7 },
    { energy: 0, hp: 8 },
  ])("should gain $energy Energy after taking DMG at $hp HP", ({ energy, hp }) => {
    expect.hasAssertions();

    const side = createSideState([createGcgCharacterState({ hp })]);
    spiritOfOmensPower.afterDamageTaken?.({
      characterIndex: 0,
      duel: createDuel([side, createSideState([])]),
      sideIndex: 0,
      skill: PASSIVE,
    });

    expect(side.characters.map(({ energy: characterEnergy }) => characterEnergy)).toStrictEqual([energy]);
  });

  test("should gain 1 Energy once a Round, however many times it takes DMG at 7 HP", () => {
    expect.hasAssertions();

    const side = createSideState([createGcgCharacterState({ hp: 7 })]);
    const context = { characterIndex: 0, duel: createDuel([side, createSideState([])]), sideIndex: 0, skill: PASSIVE };
    spiritOfOmensPower.afterDamageTaken?.(context);
    spiritOfOmensPower.afterDamageTaken?.(context);

    expect({ energy: side.characters.map(({ energy }) => energy), usedCardIds: side.usedCardIds }).toStrictEqual({
      energy: [1],
      usedCardIds: [PASSIVE.id],
    });
  });
});

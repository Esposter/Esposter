import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";

import { Element } from "#src/models/shared/Element";
import { FRIED_EGG_ID, LOTUS_FLOWER_CRISP_ID } from "#src/services/gcg/cards/constants";
import { createDuel } from "#src/services/gcg/cards/createDuel.test";
import { createSideState } from "#src/services/gcg/cards/createSideState.test";
import { friedEgg } from "#src/services/gcg/cards/friedEgg";
import { lotusFlowerCrisp } from "#src/services/gcg/cards/lotusFlowerCrisp";
import { createGcgCharacterState } from "#src/services/gcg/createGcgCharacterState.test";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe("lotusFlowerCrisp", () => {
  test("the target takes 3 less DMG the next time, and eats no other food that round", () => {
    expect.hasAssertions();

    const duel = createDuel([
      createSideState([
        createGcgCharacterState({ character: { id: 1 } }),
        createGcgCharacterState({ character: { id: 2 } }),
      ]),
      createSideState([]),
    ]);
    const context: GcgEffectContext = { duel, sideIndex: 0 };

    expect(lotusFlowerCrisp.checkIsPlayable?.(context, 1)).toBe(true);

    lotusFlowerCrisp.play?.(context, 1);
    const statuses = takeOne(takeOne(duel.sides, 0).characters, 1).statuses;

    expect(statuses.map(({ cardId }) => cardId)).toStrictEqual([LOTUS_FLOWER_CRISP_ID]);
    expect(lotusFlowerCrisp.checkIsPlayable?.(context, 1)).toBe(false);
    expect(lotusFlowerCrisp.modifyDamageReceived?.(context, 5, takeOne(statuses, 0), Element.Pyro)).toBe(2);
    expect(takeOne(statuses, 0).usages).toBe(0);
  });
});

describe("friedEgg", () => {
  test("a defeated character is revived to 1 HP and healed 1 HP, and holds the food for the round", () => {
    expect.hasAssertions();

    const duel = createDuel([
      createSideState([
        createGcgCharacterState({ character: { id: 1 } }),
        createGcgCharacterState({ character: { id: 2 }, hp: 0 }),
      ]),
      createSideState([]),
    ]);
    const context: GcgEffectContext = { duel, sideIndex: 0 };

    expect(friedEgg.checkIsPlayable?.(context, 1)).toBe(true);

    friedEgg.play?.(context, 1);
    const side = takeOne(duel.sides, 0);

    expect({
      hp: takeOne(side.characters, 1).hp,
      statuses: takeOne(side.characters, 1).statuses.map(({ cardId }) => cardId),
      usedCardIds: side.usedCardIds,
    }).toStrictEqual({ hp: 2, statuses: [FRIED_EGG_ID], usedCardIds: [FRIED_EGG_ID] });
  });

  test("only one character is revived a round, and a standing character cannot be the target", () => {
    expect.hasAssertions();

    const duel = createDuel([
      createSideState([
        createGcgCharacterState({ character: { id: 1 } }),
        createGcgCharacterState({ character: { id: 2 }, hp: 0 }),
        createGcgCharacterState({ character: { id: 3 }, hp: 0 }),
      ]),
      createSideState([]),
    ]);
    const context: GcgEffectContext = { duel, sideIndex: 0 };
    friedEgg.play?.(context, 1);

    expect([friedEgg.checkIsPlayable?.(context, 2), friedEgg.checkIsPlayable?.(context, 0)]).toStrictEqual([
      false,
      false,
    ]);
  });
});

import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";
import type { GcgSideState } from "#src/models/gcg/GcgSideState";

import {
  LOTUS_FLOWER_CRISP_ID,
  MUSHROOM_PIZZA_ID,
  MUSHROOM_PIZZA_IN_EFFECT_ID,
} from "#src/services/gcg/cards/constants";
import { createDuel } from "#src/services/gcg/cards/createDuel.test";
import { createSideState } from "#src/services/gcg/cards/createSideState.test";
import { mushroomPizza } from "#src/services/gcg/cards/mushroomPizza";
import { createGcgCharacterState } from "#src/services/gcg/createGcgCharacterState.test";
import { runGcgEndPhase } from "#src/services/gcg/runGcgEndPhase";
import { describe, expect, test } from "vitest";

describe("mushroomPizza", () => {
  const MAX_HP = 10;
  const WOUNDED_HP = 5;
  const TARGET_INDEX = 1;

  const createSide = (): GcgSideState =>
    createSideState(
      [0, 1].map((id) => createGcgCharacterState({ character: { id }, hp: id === TARGET_INDEX ? WOUNDED_HP : MAX_HP })),
    );

  test("should heal the target character for one HP on play", () => {
    expect.hasAssertions();

    const side = createSide();
    const context: GcgEffectContext = { duel: createDuel([side, createSide()]), sideIndex: 0 };
    mushroomPizza.play?.(context, TARGET_INDEX);

    expect(side.characters.map(({ hp }) => hp)).toStrictEqual([MAX_HP, WOUNDED_HP + 1]);
  });

  test("should hold the food for the Round and give the target its In Effect status with two usages on play", () => {
    expect.hasAssertions();

    const side = createSide();
    const context: GcgEffectContext = { duel: createDuel([side, createSide()]), sideIndex: 0 };
    mushroomPizza.play?.(context, TARGET_INDEX);

    expect(side.characters[TARGET_INDEX]?.statuses).toStrictEqual([
      { cardId: MUSHROOM_PIZZA_ID, counter: 0, rounds: 1, usages: 0 },
      { cardId: MUSHROOM_PIZZA_IN_EFFECT_ID, counter: 0, rounds: 0, usages: 2 },
    ]);
  });

  test("should heal the character holding its In Effect status at each End Phase, and spend the status after two", () => {
    expect.hasAssertions();

    const side = createSide();
    const duel = createDuel([side, createSide()]);
    mushroomPizza.play?.({ duel, sideIndex: 0 }, TARGET_INDEX);
    runGcgEndPhase(duel);

    expect({
      hp: side.characters.map(({ hp }) => hp),
      statuses: side.characters[TARGET_INDEX]?.statuses,
    }).toStrictEqual({
      hp: [MAX_HP, WOUNDED_HP + 2],
      statuses: [{ cardId: MUSHROOM_PIZZA_IN_EFFECT_ID, counter: 0, rounds: 0, usages: 1 }],
    });

    runGcgEndPhase(duel);

    expect({
      hp: side.characters.map(({ hp }) => hp),
      statuses: side.characters[TARGET_INDEX]?.statuses,
    }).toStrictEqual({ hp: [MAX_HP, WOUNDED_HP + 3], statuses: [] });
  });

  test("should not be played on a character that already holds food this Round", () => {
    expect.hasAssertions();

    const side = createSide();
    side.characters[TARGET_INDEX]?.statuses.push({ cardId: LOTUS_FLOWER_CRISP_ID, counter: 0, rounds: 1, usages: 1 });

    expect(
      mushroomPizza.checkIsPlayable?.({ duel: createDuel([side, createSide()]), sideIndex: 0 }, TARGET_INDEX),
    ).toBe(false);
  });

  test("should be played on a character that holds no food this Round", () => {
    expect.hasAssertions();

    const side = createSide();

    expect(
      mushroomPizza.checkIsPlayable?.({ duel: createDuel([side, createSide()]), sideIndex: 0 }, TARGET_INDEX),
    ).toBe(true);
  });
});

import { Element } from "#src/models/shared/Element";
import { createDuel } from "#src/services/gcg/cards/createDuel.test";
import { createSideState } from "#src/services/gcg/cards/createSideState.test";
import { GCG_BURNING_FLAME_ID } from "#src/services/gcg/constants";
import { createGcgCharacterState } from "#src/services/gcg/createGcgCharacterState.test";
import { runGcgEndPhase } from "#src/services/gcg/runGcgEndPhase";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

// A side of one Pyro character at 1 HP holding a Burning Flame with a usage left
const createFlameSide = () => {
  const side = createSideState([createGcgCharacterState({ character: { element: Element.Pyro }, hp: 1 })]);
  side.summons.push({ cardId: GCG_BURNING_FLAME_ID, counter: 0, rounds: 0, usages: 1 });
  return side;
};

describe(runGcgEndPhase, () => {
  const FULL_HP = 10;

  test("should deal Burning Flame's one Pyro at the end phase, then take the summon off once its usage is spent", () => {
    expect.hasAssertions();

    const attacker = createSideState([createGcgCharacterState({ character: { element: Element.Pyro } })]);
    attacker.summons.push({ cardId: GCG_BURNING_FLAME_ID, counter: 0, rounds: 0, usages: 1 });
    const duel = createDuel([
      attacker,
      createSideState([createGcgCharacterState({ character: { element: Element.Hydro } })]),
    ]);
    runGcgEndPhase(duel);

    expect({ hp: takeOne(takeOne(duel.sides, 1).characters, 0)?.hp, summons: attacker.summons }).toStrictEqual({
      hp: FULL_HP - 1,
      summons: [],
    });
  });

  test("should run the round's first side's hooks first, and none once one of them ends the duel", () => {
    expect.hasAssertions();

    const duel = { ...createDuel([createFlameSide(), createFlameSide()]), firstSideIndex: 1 };
    runGcgEndPhase(duel);

    expect({
      survivorHp: takeOne(takeOne(duel.sides, 1).characters, 0).hp,
      winnerSideIndex: duel.winnerSideIndex,
    }).toStrictEqual({ survivorHp: 1, winnerSideIndex: 1 });
  });
});

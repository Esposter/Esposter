import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { GcgAura } from "#src/models/gcg/GcgAura";
import { GcgDamageKind } from "#src/models/gcg/GcgDamageKind";
import { GcgOutcome } from "#src/models/gcg/GcgOutcome";
import { GcgPhase } from "#src/models/gcg/GcgPhase";
import { GcgReactionKind } from "#src/models/gcg/GcgReactionKind";
import { Element } from "#src/models/shared/Element";
import { applyGcgDamage } from "#src/services/gcg/applyGcgDamage";
import { createDuel } from "#src/services/gcg/cards/createDuel.test";
import { createSideState } from "#src/services/gcg/cards/createSideState.test";
import { GCG_BURNING_FLAME_ID, GCG_CATALYZING_FIELD_ID, GCG_DENDRO_CORE_ID } from "#src/services/gcg/constants";
import { createGcgCharacterState } from "#src/services/gcg/createGcgCharacterState.test";
import { readGcgStandardRule } from "#src/services/gcg/readGcgStandardRule";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const TEST_RULE = await readGcgStandardRule(GAME_DATA_LOCAL_BASE_URL);

describe(applyGcgDamage, () => {
  const FULL_HP = 10;
  const PYRO_VALUE = 1;
  const ELEMENT_VALUE = 1;
  const SHIELD_POINTS = 2;

  test("should consume a Cryo aura under a Pyro hit and add the Melt damage in its place", () => {
    expect.hasAssertions();

    const duel = createDuel([
      createSideState([createGcgCharacterState({ character: { element: Element.Pyro } })]),
      createSideState([createGcgCharacterState({ aura: Element.Cryo, character: { element: Element.Cryo } })]),
    ]);
    applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE);

    expect({
      aura: takeOne(takeOne(duel.sides, 1).characters, 0)?.aura,
      hp: takeOne(takeOne(duel.sides, 1).characters, 0)?.hp,
    }).toStrictEqual({ aura: GcgAura.None, hp: FULL_HP - PYRO_VALUE - 2 });
  });

  test("should apply a Pyro aura on a hit that reacts with nothing, and leave none for an Anemo hit", () => {
    expect.hasAssertions();

    const duel = createDuel([
      createSideState([createGcgCharacterState({ character: { element: Element.Pyro } })]),
      createSideState([createGcgCharacterState({ character: { element: Element.Hydro } })]),
    ]);
    applyGcgDamage(duel, 0, { damageType: Element.Anemo, value: ELEMENT_VALUE }, TEST_RULE);
    const auraAfterAnemo = takeOne(takeOne(duel.sides, 1).characters, 0)?.aura;
    applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE);

    expect({ auraAfterAnemo, auraAfterPyro: takeOne(takeOne(duel.sides, 1).characters, 0)?.aura }).toStrictEqual({
      auraAfterAnemo: GcgAura.None,
      auraAfterPyro: Element.Pyro,
    });
  });

  test("should freeze a target hit by Cryo on Hydro, and break the freeze with a Pyro hit for two more", () => {
    expect.hasAssertions();

    const duel = createDuel([
      createSideState([createGcgCharacterState({ character: { element: Element.Cryo } })]),
      createSideState([createGcgCharacterState({ aura: Element.Hydro, character: { element: Element.Hydro } })]),
    ]);
    applyGcgDamage(duel, 0, { damageType: Element.Cryo, value: ELEMENT_VALUE }, TEST_RULE);
    const frozenHp = takeOne(takeOne(duel.sides, 1).characters, 0)?.hp;
    const isFrozenAfterFreeze = takeOne(takeOne(duel.sides, 1).characters, 0)?.isFrozen;
    applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE);

    expect({
      frozenHp,
      hpAfterPyro: takeOne(takeOne(duel.sides, 1).characters, 0)?.hp,
      isFrozenAfterFreeze,
      isFrozenAfterPyro: takeOne(takeOne(duel.sides, 1).characters, 0)?.isFrozen,
    }).toStrictEqual({
      frozenHp: FULL_HP - ELEMENT_VALUE - 1,
      hpAfterPyro: FULL_HP - ELEMENT_VALUE - 1 - PYRO_VALUE - 2,
      isFrozenAfterFreeze: true,
      isFrozenAfterPyro: false,
    });
  });

  test("should let a shield absorb a hit before HP, and leave piercing damage to pass it", () => {
    expect.hasAssertions();

    const target = createGcgCharacterState({ character: { element: Element.Hydro } });
    target.shield = SHIELD_POINTS;
    const duel = createDuel([
      createSideState([createGcgCharacterState({ character: { element: Element.Pyro } })]),
      createSideState([target]),
    ]);
    applyGcgDamage(duel, 0, { damageType: GcgDamageKind.Piercing, value: PYRO_VALUE }, TEST_RULE);
    const shieldAfterPiercing = target.shield;
    applyGcgDamage(duel, 0, { damageType: GcgDamageKind.Physical, value: SHIELD_POINTS + 1 }, TEST_RULE);

    expect({ hp: target.hp, shieldAfterPhysical: target.shield, shieldAfterPiercing }).toStrictEqual({
      hp: FULL_HP - PYRO_VALUE - 1,
      shieldAfterPhysical: 0,
      shieldAfterPiercing: SHIELD_POINTS,
    });
  });

  test("should switch an Overloaded active character forward to the next standing one, flagged as switched in", () => {
    expect.hasAssertions();

    const duel = createDuel([
      createSideState([createGcgCharacterState({ character: { element: Element.Pyro } })]),
      createSideState([
        createGcgCharacterState({ aura: Element.Electro, character: { element: Element.Electro } }),
        createGcgCharacterState({ character: { element: Element.Hydro } }),
      ]),
    ]);
    applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE);

    expect({
      activeIndex: takeOne(duel.sides, 1).activeIndex,
      hp: takeOne(takeOne(duel.sides, 1).characters, 0)?.hp,
      switchedIn: takeOne(takeOne(duel.sides, 1).characters, 1).isSwitchedIn,
    }).toStrictEqual({ activeIndex: 1, hp: FULL_HP - PYRO_VALUE - 2, switchedIn: true });
  });

  test("should pierce the other opposing characters for one under Superconduct", () => {
    expect.hasAssertions();

    const duel = createDuel([
      createSideState([createGcgCharacterState({ character: { element: Element.Electro } })]),
      createSideState([
        createGcgCharacterState({ aura: Element.Cryo, character: { element: Element.Cryo } }),
        createGcgCharacterState({ character: { element: Element.Hydro } }),
      ]),
    ]);
    applyGcgDamage(duel, 0, { damageType: Element.Electro, value: ELEMENT_VALUE }, TEST_RULE);

    expect(takeOne(duel.sides, 1).characters.map(({ hp }) => hp)).toStrictEqual([
      FULL_HP - ELEMENT_VALUE - 1,
      FULL_HP - 1,
    ]);
  });

  test("should grant the attacker's active character a shield point under Crystallize, at most the limit", () => {
    expect.hasAssertions();

    const attacker = createGcgCharacterState({ character: { element: Element.Geo } });
    const target = createGcgCharacterState({ character: { element: Element.Pyro } });
    const duel = createDuel([createSideState([attacker]), createSideState([target])]);
    for (let hit = 0; hit < 3; hit++) {
      target.aura = Element.Pyro;
      applyGcgDamage(duel, 0, { damageType: Element.Geo, value: ELEMENT_VALUE }, TEST_RULE);
    }

    expect(attacker.shield).toBe(SHIELD_POINTS);
  });

  test("should owe a replacement for a defeated active character while one stands, and end the duel once none does", () => {
    expect.hasAssertions();

    const defeated = createGcgCharacterState({ character: { element: Element.Hydro } });
    defeated.hp = ELEMENT_VALUE;
    const standing = createGcgCharacterState({ character: { element: Element.Cryo } });
    const duel = createDuel([
      createSideState([createGcgCharacterState({ character: { element: Element.Pyro } })]),
      createSideState([defeated, standing]),
    ]);
    applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE);
    const isReplacementPending = takeOne(duel.sides, 1).isReplacementPending;
    const phaseWithStanding = duel.phase;
    standing.hp = 0;
    applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE);

    expect({
      isReplacementPending,
      outcome: duel.outcome,
      phase: duel.phase,
      phaseWithStanding,
      winnerSideIndex: duel.winnerSideIndex,
    }).toStrictEqual({
      isReplacementPending: true,
      outcome: GcgOutcome.Victory,
      phase: GcgPhase.Ended,
      phaseWithStanding: GcgPhase.Action,
      winnerSideIndex: 0,
    });
  });

  test("should leave Burning Flame as a summon on the attacker's side, stacking to two usages", () => {
    expect.hasAssertions();

    const attacker = createSideState([createGcgCharacterState({ character: { element: Element.Pyro } })]);
    const duel = createDuel([
      attacker,
      createSideState([createGcgCharacterState({ aura: Element.Dendro, character: { element: Element.Hydro } })]),
    ]);
    applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE);
    const usagesAfterOne = attacker.summons.map(({ usages }) => usages);
    takeOne(takeOne(duel.sides, 1).characters, 0).aura = Element.Dendro;
    applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE);
    takeOne(takeOne(duel.sides, 1).characters, 0).aura = Element.Dendro;
    applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE);

    expect({
      cardIds: attacker.summons.map(({ cardId }) => cardId),
      usagesAfterOne,
      usagesAfterStacks: attacker.summons.map(({ usages }) => usages),
    }).toStrictEqual({ cardIds: [GCG_BURNING_FLAME_ID], usagesAfterOne: [1], usagesAfterStacks: [2] });
  });

  test("should leave Dendro Core onstage on the attacker's side when a Bloom reaction triggers", () => {
    expect.hasAssertions();

    const attacker = createSideState([createGcgCharacterState({ character: { element: Element.Hydro } })]);
    const duel = createDuel([
      attacker,
      createSideState([createGcgCharacterState({ character: { element: Element.Dendro } })]),
    ]);
    applyGcgDamage(duel, 0, { damageType: Element.Hydro, value: ELEMENT_VALUE }, TEST_RULE);

    expect(attacker.onstages.map(({ cardId }) => cardId)).toStrictEqual([]);
    takeOne(takeOne(duel.sides, 1).characters, 0).aura = Element.Dendro;
    applyGcgDamage(duel, 0, { damageType: Element.Hydro, value: ELEMENT_VALUE }, TEST_RULE);

    expect(attacker.onstages).toStrictEqual([{ cardId: GCG_DENDRO_CORE_ID, counter: 0, rounds: 0, usages: 1 }]);
  });

  test("should report a Physical hit it deals, with no reaction", () => {
    expect.hasAssertions();

    const duel = createDuel([
      createSideState([createGcgCharacterState({ character: { element: Element.Pyro } })]),
      createSideState([createGcgCharacterState({ character: { element: Element.Cryo } })]),
    ]);

    expect(applyGcgDamage(duel, 0, { damageType: GcgDamageKind.Physical, value: PYRO_VALUE }, TEST_RULE)).toStrictEqual(
      [{ damageType: GcgDamageKind.Physical }],
    );
  });

  test("should report an elemental hit with the element it deals and the reaction it triggers", () => {
    expect.hasAssertions();

    const duel = createDuel([
      createSideState([createGcgCharacterState({ character: { element: Element.Pyro } })]),
      createSideState([createGcgCharacterState({ aura: Element.Cryo, character: { element: Element.Cryo } })]),
    ]);

    expect(applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE)).toStrictEqual([
      { damageType: Element.Pyro, reaction: GcgReactionKind.Melt },
    ]);
  });

  test("should report the piercing a Superconduct reaction deals to each other standing character", () => {
    expect.hasAssertions();

    const duel = createDuel([
      createSideState([createGcgCharacterState({ character: { element: Element.Electro } })]),
      createSideState([
        createGcgCharacterState({ aura: Element.Cryo, character: { element: Element.Cryo } }),
        createGcgCharacterState({ character: { element: Element.Hydro } }),
      ]),
    ]);

    expect(applyGcgDamage(duel, 0, { damageType: Element.Electro, value: ELEMENT_VALUE }, TEST_RULE)).toStrictEqual([
      { damageType: Element.Electro, reaction: GcgReactionKind.Superconduct },
      { damageType: GcgDamageKind.Piercing },
    ]);
  });

  test("should add Dendro Core's two to the next Pyro skill damage and spend its usage", () => {
    expect.hasAssertions();

    const attacker = createSideState([createGcgCharacterState({ character: { element: Element.Pyro } })]);
    attacker.onstages.push({ cardId: GCG_DENDRO_CORE_ID, counter: 0, rounds: 0, usages: 1 });
    const duel = createDuel([
      attacker,
      createSideState([createGcgCharacterState({ character: { element: Element.Hydro } })]),
    ]);
    applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE);

    expect({
      hpAfterFirst: takeOne(takeOne(duel.sides, 1).characters, 0)?.hp,
      usagesAfterFirst: attacker.onstages.map(({ usages }) => usages),
    }).toStrictEqual({ hpAfterFirst: FULL_HP - PYRO_VALUE - 2, usagesAfterFirst: [] });
  });

  test("should add Catalyzing Field's one to Dendro damage, and leave Pyro damage alone", () => {
    expect.hasAssertions();

    const attacker = createSideState([createGcgCharacterState({ character: { element: Element.Dendro } })]);
    attacker.onstages.push({ cardId: GCG_CATALYZING_FIELD_ID, counter: 0, rounds: 0, usages: 2 });
    const duel = createDuel([
      attacker,
      createSideState([createGcgCharacterState({ character: { element: Element.Hydro } })]),
    ]);
    applyGcgDamage(duel, 0, { damageType: Element.Pyro, value: PYRO_VALUE }, TEST_RULE);
    const usagesAfterPyro = attacker.onstages.map(({ usages }) => usages);
    takeOne(takeOne(duel.sides, 1).characters, 0).aura = GcgAura.None;
    applyGcgDamage(duel, 0, { damageType: Element.Dendro, value: PYRO_VALUE }, TEST_RULE);

    expect({
      hpAfterDendro: takeOne(takeOne(duel.sides, 1).characters, 0)?.hp,
      usagesAfterDendro: attacker.onstages.map(({ usages }) => usages),
      usagesAfterPyro,
    }).toStrictEqual({
      hpAfterDendro: FULL_HP - PYRO_VALUE - 1 - PYRO_VALUE,
      usagesAfterDendro: [1],
      usagesAfterPyro: [2],
    });
  });
});

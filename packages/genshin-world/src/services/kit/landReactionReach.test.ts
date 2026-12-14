import type { TransformativeReaction } from "#src/models/combat/TransformativeReaction";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { Combatant } from "#src/models/kit/Combatant";
import type { Kit } from "#src/models/kit/Kit";
import type { KitEvent } from "#src/models/kit/KitEvent";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AuraType } from "#src/models/combat/AuraType";
import { ReactionType } from "#src/models/combat/ReactionType";
import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { applyElement } from "#src/services/combat/aura/applyElement";
import { AURA_TAX, BURNING_PYRO_GAUGE } from "#src/services/combat/aura/constants";
import {
  SUPERCONDUCT_PHYSICAL_RESISTANCE_REDUCTION,
  SUPERCONDUCT_SECONDS,
  SUPERCONDUCT_STATUS_ID,
} from "#src/services/combat/damage/constants";
import { getAmplifyingMultiplier } from "#src/services/combat/damage/getAmplifyingMultiplier";
import { getResistanceMultiplier } from "#src/services/combat/damage/getResistanceMultiplier";
import { getTransformativeDamage } from "#src/services/combat/damage/getTransformativeDamage";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { getEnemyKind } from "#src/services/enemy/getEnemyKind";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { landReactionReach } from "#src/services/kit/landReactionReach";
import { levelCoefficientTables } from "#src/services/kit/levelCoefficientTables.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { NATLAN_REGION_ID } from "#src/services/natlan/constants";
import { createDeployedCombatant } from "#src/services/party/createDeployedCombatant.test";
import { createParty } from "#src/services/party/createParty";
import { describe, expect, test, vi } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(landReactionReach, () => {
  const LEVEL = 90;
  const STURDY_HEALTH = 1e9;
  const SPREAD_GAUGE = 2;
  const kind = getEnemyKind(enemyTables.enemyKindMap, ENEMY_CAMP_MEMBER.enemyKindId);
  const combatant: Combatant = {
    ascension: 0,
    attributes: computeCharacterAttributes([{ attribute: Attribute.Attack, value: 100 }]),
    characterId: 1,
    constellationCount: 0,
    element: Element.Anemo,
    elementalResonances: [],
    kit: TRAVELER_KIT,
    level: LEVEL,
  };

  const createSturdyEnemy = (x: number): Enemy => ({
    ...createEnemy(enemyTables, [], { ...ENEMY_CAMP_MEMBER, position: { x, z: 0 } }, ""),
    health: STURDY_HEALTH,
    maxHealth: STURDY_HEALTH,
  });

  const context = createKitTestContext(combatant, { enemyTables });
  const getReactionDamage = (reactionType: TransformativeReactionType, element: Element): number =>
    getTransformativeDamage(
      reactionType,
      LEVEL,
      0,
      kind.elementResistances[element],
      levelCoefficientTables.characterLevelMultiplierMap,
    );

  test("reads each deployed member's party reaction bonus with the reaction a combatant makes and the world it lands in", () => {
    expect.hasAssertions();

    const origin = createSturdyEnemy(0);
    const near = createSturdyEnemy(3);
    const getPartyReactionBonus = vi.fn<NonNullable<Kit["getPartyReactionBonus"]>>(() => ({}));
    const blooming: Combatant = { ...combatant, kit: { ...TRAVELER_KIT, getPartyReactionBonus } };
    const bloomContext = createKitTestContext(blooming, { enemyTables });
    const bloom: TransformativeReaction = { element: Element.Dendro, reactionType: TransformativeReactionType.Bloom };

    landReactionReach(bloomContext, origin, [origin, near], bloom, blooming);

    expect(getPartyReactionBonus).toHaveBeenCalledExactlyOnceWith(
      createDeployedCombatant(blooming, { isOnField: true }),
      { combatant: blooming, element: Element.Dendro, enemy: near, reactionType: TransformativeReactionType.Bloom },
      bloomContext,
    );
  });

  test("a party reaction bonus's flat base adds to a transformative reaction's own damage before its enemy's RES, as a strike's additive base does", () => {
    expect.hasAssertions();

    const origin = createSturdyEnemy(0);
    const near = createSturdyEnemy(3);
    const resistance = kind.elementResistances[Element.Dendro];
    const blooming: Combatant = {
      ...combatant,
      kit: { ...TRAVELER_KIT, getPartyReactionBonus: () => ({ additiveBaseDamageBonus: 100 }) },
    };
    const bloomContext = createKitTestContext(blooming, { enemyTables });
    const bloom: TransformativeReaction = { element: Element.Dendro, reactionType: TransformativeReactionType.Bloom };

    landReactionReach(bloomContext, origin, [origin, near], bloom, blooming);

    expect(near.maxHealth - near.health).toBeCloseTo(
      getTransformativeDamage(
        TransformativeReactionType.Bloom,
        LEVEL,
        0,
        resistance,
        levelCoefficientTables.characterLevelMultiplierMap,
      ) +
        100 * getResistanceMultiplier(resistance),
    );
  });

  test("deals an Overloaded's damage to each other standing enemy within 3 metres of its edge, and none past them", () => {
    expect.hasAssertions();

    const origin = createSturdyEnemy(0);
    const near = createSturdyEnemy(3.3);
    const far = createSturdyEnemy(3.5);
    const overloaded: TransformativeReaction = {
      element: Element.Pyro,
      reactionType: TransformativeReactionType.Overloaded,
    };

    const enemyStrikeResultMap = landReactionReach(context, origin, [origin, near, far], overloaded, combatant);

    expect([...enemyStrikeResultMap.keys()]).toStrictEqual([near]);
    expect(near.maxHealth - near.health).toBeCloseTo(
      getReactionDamage(TransformativeReactionType.Overloaded, Element.Pyro),
    );
    expect([origin.health, far.health]).toStrictEqual([STURDY_HEALTH, STURDY_HEALTH]);
  });

  test("deals a Bloom's damage with the DMG bonus its creator's party reaction bonus gives", () => {
    expect.hasAssertions();

    const origin = createSturdyEnemy(0);
    const near = createSturdyEnemy(3);
    const blooming: Combatant = {
      ...combatant,
      kit: { ...TRAVELER_KIT, getPartyReactionBonus: () => ({ damageBonus: 0.6 }) },
    };
    const bloomContext = createKitTestContext(blooming, { enemyTables });
    const bloom: TransformativeReaction = { element: Element.Dendro, reactionType: TransformativeReactionType.Bloom };

    landReactionReach(bloomContext, origin, [origin, near], bloom, blooming);

    expect(near.maxHealth - near.health).toBeCloseTo(
      getTransformativeDamage(
        TransformativeReactionType.Bloom,
        LEVEL,
        0,
        kind.elementResistances[Element.Dendro],
        levelCoefficientTables.characterLevelMultiplierMap,
        0.6,
      ),
    );
  });

  test("strikes each enemy an Overloaded reaches with the explosion's poise as a blunt hit, which shatters a Freeze", () => {
    expect.hasAssertions();

    const origin = createSturdyEnemy(0);
    const near = createSturdyEnemy(1);
    const frozen = createSturdyEnemy(2);
    frozen.elementalState.auraTypeAuraMap.set(AuraType.Freeze, { decayRate: 0, gauge: 1, isImmutable: false });
    const overloaded: TransformativeReaction = {
      element: Element.Pyro,
      reactionType: TransformativeReactionType.Overloaded,
    };

    const enemyStrikeResultMap = landReactionReach(context, origin, [origin, near, frozen], overloaded, combatant);

    expect([near.state, near.poise]).toStrictEqual([EnemyState.Stagger, 0]);
    expect(frozen.elementalState.auraTypeAuraMap.has(AuraType.Freeze)).toBe(false);
    expect(enemyStrikeResultMap.get(frozen)?.reactions).toStrictEqual([{ reactionType: ReactionType.Shattered }]);
  });

  test("applies a Burning tick's Pyro to an enemy it reaches under that enemy's own Burning internal cooldown", () => {
    expect.hasAssertions();

    const origin = createSturdyEnemy(0);
    const near = createSturdyEnemy(1);
    const burningTick: TransformativeReaction = {
      element: Element.Pyro,
      reactionType: TransformativeReactionType.Burning,
      spreadGauge: 0,
    };

    landReactionReach(context, origin, [origin, near], burningTick, combatant);
    const pyroGauge = near.elementalState.auraTypeAuraMap.get(AuraType.Pyro)?.gauge;
    landReactionReach(context, origin, [origin, near], burningTick, combatant);

    expect(pyroGauge).toBeCloseTo(BURNING_PYRO_GAUGE * AURA_TAX);
    expect(near.elementalState.auraTypeAuraMap.get(AuraType.Pyro)?.gauge).toBe(pyroGauge);
    expect(near.maxHealth - near.health).toBeCloseTo(
      2 * getReactionDamage(TransformativeReactionType.Burning, Element.Pyro),
    );
  });

  test("takes a Superconduct's 40% off the Physical RES of each enemy it reaches", () => {
    expect.hasAssertions();

    const origin = createSturdyEnemy(0);
    const near = createSturdyEnemy(1);
    const superconduct: TransformativeReaction = {
      element: Element.Cryo,
      reactionType: TransformativeReactionType.Superconduct,
    };

    landReactionReach(context, origin, [origin, near], superconduct, combatant);

    expect(near.statuses).toStrictEqual([
      {
        damageTakenBonus: 0,
        id: SUPERCONDUCT_STATUS_ID,
        physicalResistanceReduction: SUPERCONDUCT_PHYSICAL_RESISTANCE_REDUCTION,
        secondsRemaining: SUPERCONDUCT_SECONDS,
      },
    ]);
  });

  test.each([
    [Element.Pyro, AuraType.Pyro, true],
    [Element.Hydro, AuraType.Hydro, false],
  ])("spreads a %s Swirl's %s aura at its gauge, dealing its damage: %s", (element, auraType, isDealt) => {
    expect.hasAssertions();

    const origin = createSturdyEnemy(0);
    const near = createSturdyEnemy(4);
    const swirl: TransformativeReaction = {
      element,
      reactionType: TransformativeReactionType.Swirl,
      spreadGauge: SPREAD_GAUGE,
    };

    landReactionReach(context, origin, [origin, near], swirl, combatant);

    expect(near.elementalState.auraTypeAuraMap.get(auraType)?.gauge).toBeCloseTo(0.8 * SPREAD_GAUGE);
    expect(near.maxHealth - near.health).toBeCloseTo(
      isDealt ? getReactionDamage(TransformativeReactionType.Swirl, element) : 0,
    );
  });

  test("arcs an Electro-Charged to the nearest Wet enemy within 5 metres alone, dealing its damage and applying nothing", () => {
    expect.hasAssertions();

    const origin = createSturdyEnemy(0);
    const dry = createSturdyEnemy(1);
    const wet = createSturdyEnemy(2);
    const fartherWet = createSturdyEnemy(-3);
    for (const enemy of [wet, fartherWet])
      applyElement(enemy.elementalState, Element.Hydro, 1, { auraDecayRateScale: 1 });
    const electroCharged: TransformativeReaction = {
      element: Element.Electro,
      reactionType: TransformativeReactionType.ElectroCharged,
    };

    const enemyStrikeResultMap = landReactionReach(
      context,
      origin,
      [origin, dry, wet, fartherWet],
      electroCharged,
      combatant,
    );

    expect([...enemyStrikeResultMap.keys()]).toStrictEqual([wet]);
    expect(wet.maxHealth - wet.health).toBeCloseTo(
      getReactionDamage(TransformativeReactionType.ElectroCharged, Element.Electro),
    );
    expect([...wet.elementalState.auraTypeAuraMap.keys()]).toStrictEqual([AuraType.Hydro]);
  });

  test("amplifies a Pyro Swirl's damage by the Vaporize its Pyro triggers, and returns an Overloaded it triggers to reach on", () => {
    expect.hasAssertions();

    const origin = createSturdyEnemy(0);
    const wet = createSturdyEnemy(2);
    const charged = createSturdyEnemy(-2);
    applyElement(wet.elementalState, Element.Hydro, 4, { auraDecayRateScale: 1 });
    applyElement(charged.elementalState, Element.Electro, 1, { auraDecayRateScale: 1 });
    const swirl: TransformativeReaction = {
      element: Element.Pyro,
      reactionType: TransformativeReactionType.Swirl,
      spreadGauge: SPREAD_GAUGE,
    };

    const enemyStrikeResultMap = landReactionReach(context, origin, [origin, wet, charged], swirl, combatant);

    expect(wet.maxHealth - wet.health).toBeCloseTo(
      getReactionDamage(TransformativeReactionType.Swirl, Element.Pyro) *
        getAmplifyingMultiplier(ReactionType.Vaporize, Element.Pyro, 0),
    );
    expect(enemyStrikeResultMap.get(charged)?.reachingReactions).toStrictEqual([
      { element: Element.Pyro, reactionType: TransformativeReactionType.Overloaded },
    ]);
  });

  test("a Swirl's elemental damage alone sets off the team's Nightsoul burst, with no elemental hit of its own", () => {
    expect.hasAssertions();

    const bursts: KitEvent[] = [];
    const natlanCombatant: Combatant = {
      ...combatant,
      kit: {
        ...TRAVELER_KIT,
        onKitEvent: (event: KitEvent) => {
          if (event.kind === KitEventKind.NightsoulBurst) bursts.push(event);
        },
      },
      regionId: NATLAN_REGION_ID,
    };
    const natlanContext = createKitTestContext(natlanCombatant, {
      characterIdCombatantMap: new Map([[natlanCombatant.characterId, natlanCombatant]]),
      enemyTables,
      party: createParty([natlanCombatant.characterId]),
    });
    const origin = createSturdyEnemy(0);
    const wet = createSturdyEnemy(2);
    const swirl: TransformativeReaction = {
      element: Element.Pyro,
      reactionType: TransformativeReactionType.Swirl,
      spreadGauge: SPREAD_GAUGE,
    };

    landReactionReach(natlanContext, origin, [origin, wet], swirl, natlanCombatant);

    expect(wet.maxHealth - wet.health).toBeCloseTo(getReactionDamage(TransformativeReactionType.Swirl, Element.Pyro));
    expect(bursts).toStrictEqual([{ enemy: wet, kind: KitEventKind.NightsoulBurst, striker: natlanCombatant }]);
  });
});

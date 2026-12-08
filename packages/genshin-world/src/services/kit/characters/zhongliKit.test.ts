import type { Combatant } from "#src/models/kit/Combatant";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { createZhongliKitBehaviour, ZHONGLI_CHARACTER_ID } from "#src/services/kit/characters/zhongliKit";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { absorbKitShield } from "#src/services/kit/effects/absorbKitShield";
import { checkIsKitShieldLive } from "#src/services/kit/effects/checkIsKitShieldLive";
import { stepKitEffects } from "#src/services/kit/effects/stepKitEffects";
import { stepKitTestEffects } from "#src/services/kit/effects/stepKitTestEffects.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const ZHONGLI_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, ZHONGLI_CHARACTER_ID);
const createZhongliCombatant = (ascension: number, constellationCount: number): Combatant => ({
  ascension,
  attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
  characterId: ZHONGLI_CHARACTER_ID,
  constellationCount,
  elementalResonances: [],
  kit: ZHONGLI_KIT,
  level: 90,
});

// The summons an action's start casts, as the kit's effects hold them
const castSummons = (action: KitAction, combatant: Combatant): KitSummon[] => {
  const kitEffectState: KitEffectState = { effects: [] };
  action.onStart?.(createKitTestContext(combatant, { kitEffectState }));
  return kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Summon);
};

describe(createZhongliKitBehaviour, () => {
  const holdAction = takeOne(ZHONGLI_KIT.elementalSkillHolds ?? []).action;

  test("reads each talent multiplier from its proud skill groups, to the wiki's two decimal places", () => {
    expect.hasAssertions();

    const combatant = createZhongliCombatant(0, 0);
    const multipliers = [
      ...ZHONGLI_KIT.normalAttacks.flatMap(({ hits }) => hits.map(({ talentMultiplier }) => talentMultiplier)),
      takeOne(ZHONGLI_KIT.chargedAttack.hits).talentMultiplier,
      ZHONGLI_KIT.plungeCollision.talentMultiplier,
      takeOne(ZHONGLI_KIT.lowPlunge.hits).talentMultiplier,
      takeOne(ZHONGLI_KIT.highPlunge.hits).talentMultiplier,
      ...takeOne(castSummons(ZHONGLI_KIT.elementalSkill, combatant))
        .hits.slice(0, 2)
        .map(({ talentMultiplier }) => talentMultiplier),
      takeOne(holdAction.hits).talentMultiplier,
      takeOne(takeOne(castSummons(ZHONGLI_KIT.elementalBurst, combatant)).hits).talentMultiplier,
    ];
    const expectedMultipliers = [
      0.3077, 0.3115, 0.3858, 0.4294, 0.1075, 0.1075, 0.1075, 0.1075, 0.545, 1.1103, 0.6393, 1.2784, 1.5968, 0.16, 0.32,
      0.8, 4.0108,
    ];

    expect(multipliers).toHaveLength(expectedMultipliers.length);

    for (const [index, expectedMultiplier] of expectedMultipliers.entries())
      expect(multipliers[index]).toBeCloseTo(expectedMultiplier, 2);
  });

  test.each([
    [0, [0, 0, 0]],
    [4, [139, 190, 3300]],
  ])(
    "at ascension %i, Dominance of Earth adds %j of 10000 Max HP to a strike, a stele and Planet Befall",
    (ascension, bonuses) => {
      expect.hasAssertions();

      const combatant = createZhongliCombatant(ascension, 0);
      const hits = [
        takeOne(takeOne(ZHONGLI_KIT.normalAttacks).hits),
        takeOne(takeOne(castSummons(ZHONGLI_KIT.elementalSkill, combatant)).hits),
        takeOne(takeOne(castSummons(ZHONGLI_KIT.elementalBurst, combatant)).hits),
      ];

      expect(hits.map((hit) => Math.round(hit.additiveBaseDamageBonus?.(combatant) ?? Number.NaN))).toStrictEqual(
        bonuses,
      );
    },
  );

  test.each([
    [0, [1]],
    [1, [3, 1]],
  ])(
    "at %i constellations, three presses a second apart leave the steles cast %j seconds ago, the newest replaced",
    (constellationCount, elapsedSeconds) => {
      expect.hasAssertions();

      const kitEffectState: KitEffectState = { effects: [] };
      const context = createKitTestContext(createZhongliCombatant(0, constellationCount), { kitEffectState });
      for (let press = 0; press < 3; press++) {
        ZHONGLI_KIT.elementalSkill.onStart?.(context);
        stepKitEffects(1, context);
      }

      expect(
        kitEffectState.effects.flatMap((effect) =>
          effect.kind === KitEffectKind.Summon ? [effect.elapsedSeconds] : [],
        ),
      ).toStrictEqual(elapsedSeconds);
    },
  );

  test("a hold with a stele standing casts none, and its Jade Shield cuts every RES until its health is spent", () => {
    expect.hasAssertions();

    const combatant = createZhongliCombatant(0, 0);
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(combatant, { kitEffectState });
    ZHONGLI_KIT.elementalSkill.onStart?.(context);
    stepKitEffects(1, context);
    holdAction.onStart?.(context);
    const cutStrikes = stepKitTestEffects(0.8, context).filter(({ hit }) => hit.enemyStatus);
    const shieldHealth = kitEffectState.effects.find((effect) => effect.kind === KitEffectKind.Shield)?.health;
    const summonCount = kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Summon).length;
    absorbKitShield(
      kitEffectState.effects.filter((effect) => checkIsKitShieldLive(effect)),
      combatant,
      Number.POSITIVE_INFINITY,
      undefined,
    );

    expect(summonCount).toBe(2);
    expect(shieldHealth).toBeCloseTo(1232.4108 + 0.128 * 10_000);
    expect(cutStrikes.map(({ hit }) => hit.enemyStatus?.(combatant, combatant.attributes.maxHealth))).toStrictEqual(
      Array.from({ length: 3 }, () => ({
        damageTakenBonus: 0,
        id: "zhongli-jade-shield",
        physicalResistanceReduction: 0.2,
        resistanceReduction: { Electric: 0.2, Fire: 0.2, Grass: 0.2, Ice: 0.2, Rock: 0.2, Water: 0.2, Wind: 0.2 },
        secondsRemaining: 1,
      })),
    );
    expect(stepKitTestEffects(0.5, context)).toStrictEqual([]);
  });

  test.each([
    [0, 7.5, 0],
    [2, 7.5, 1],
    [4, 9, 1],
  ])(
    "at %i constellations, Planet Befall's meteor lands 5 metres ahead at a radius of %d, casting %i Jade Shields",
    (constellationCount, radius, shieldCount) => {
      expect.hasAssertions();

      const kitEffectState: KitEffectState = { effects: [] };
      ZHONGLI_KIT.elementalBurst.onStart?.(
        createKitTestContext(createZhongliCombatant(0, constellationCount), { kitEffectState }),
      );
      const meteor = takeOne(kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Summon));

      expect(meteor.body.position).toStrictEqual({ x: 0, z: -5 });
      expect(takeOne(meteor.hits).hitArea.radius).toBe(radius);
      expect(kitEffectState.effects.filter((effect) => effect.kind === KitEffectKind.Shield)).toHaveLength(shieldCount);
    },
  );

  test("Constellation 6 converts 40% of the Jade Shield's damage to the active member's HP, and below it nothing", () => {
    expect.hasAssertions();

    const healthShareAfterShieldAbsorbs = (constellationCount: number): number => {
      const combatant = createZhongliCombatant(0, constellationCount);
      const party = createParty([ZHONGLI_CHARACTER_ID]);
      getPartyMember(party, ZHONGLI_CHARACTER_ID).healthShare = 0.5;
      ZHONGLI_KIT.onKitEvent?.(
        {
          amount: 1000,
          characterId: ZHONGLI_CHARACTER_ID,
          health: 0,
          kind: KitEventKind.ShieldAbsorbed,
          struckCharacterId: ZHONGLI_CHARACTER_ID,
        },
        createKitTestContext(combatant, { party }),
        combatant,
      );
      return getPartyMember(party, ZHONGLI_CHARACTER_ID).healthShare;
    };

    expect(healthShareAfterShieldAbsorbs(6)).toBeCloseTo(0.5 + (1000 * 0.4) / 10_000);
    expect(healthShareAfterShieldAbsorbs(5)).toBe(0.5);
  });
});

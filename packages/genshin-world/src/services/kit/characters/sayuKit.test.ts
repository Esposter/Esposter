import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createSayuKitBehaviour, SAYU_CHARACTER_ID } from "#src/services/kit/characters/sayuKit";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { stepKitEffects } from "#src/services/kit/effects/stepKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const SAYU_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, SAYU_CHARACTER_ID);
const createSayuCombatant = (ascension: number, constellationCount = 0): Combatant => ({
  ascension,
  attributes: computeCharacterAttributes([
    { attribute: Attribute.BaseHealth, value: 10_000 },
    { attribute: Attribute.ElementalMastery, value: 100 },
  ]),
  characterId: SAYU_CHARACTER_ID,
  constellationCount,
  elementalResonances: [],
  kit: SAYU_KIT,
  level: 90,
  weaponType: WeaponType.Catalyst,
});

// A Swirl that Sayu triggers while she is on the field, as the kit hears it
const triggerSwirl = (combatant: Combatant, context: KitContext): void =>
  SAYU_KIT.onKitEvent?.(
    {
      enemy: createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
      kind: KitEventKind.ReactionTriggered,
      reactions: [{ reactionType: ReactionType.Swirl }],
      striker: combatant,
    },
    context,
    combatant,
  );

// The reach of each Muji-Muji Daruma tick as Sayu casts the burst at the given ascension
const getDarumaRadii = (ascension: number): number[] => {
  const context = createKitTestContext(createSayuCombatant(ascension));
  SAYU_KIT.elementalBurst.onStart?.(context);
  const summon = context.kitEffectState.effects.find(
    (effect): effect is KitSummon => effect.kind === KitEffectKind.Summon,
  );
  return summon?.hits.map((hit) => hit.hitArea.radius) ?? [];
};

// The Energy Sayu holds after the same Swirl of hers lands the given number of times, with her on the field or not
const readEnergyAfterSwirls = (constellationCount: number, isOnField: boolean, times: number): number => {
  const combatant = createSayuCombatant(0, constellationCount);
  const other: Combatant = { ...combatant, characterId: 10_000_066 };
  const party = createParty([SAYU_CHARACTER_ID]);
  const context = createKitTestContext(combatant, { activeCombatant: isOnField ? combatant : other, party });
  const event = {
    enemy: createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
    kind: KitEventKind.ReactionTriggered,
    reactions: [{ element: Element.Anemo, reactionType: ReactionType.Swirl, spreadGauge: 1 }],
    striker: combatant,
  };
  for (let index = 0; index < times; index++) SAYU_KIT.onKitEvent?.(event, context, combatant);

  return party.characterIdMemberMap.get(SAYU_CHARACTER_ID)?.energy ?? 0;
};

describe(createSayuKitBehaviour, () => {
  test("a roll held for its maximum ends in a kick a little under twelve seconds past its start, on a cooldown of eleven", () => {
    expect.hasAssertions();

    const maximumRoll = SAYU_KIT.elementalSkillHolds?.at(-1);
    if (!maximumRoll) throw new Error("Sayu has no roll");

    expect(maximumRoll.action.hits.map(({ hitmarkSeconds }) => hitmarkSeconds)).toStrictEqual([
      0.3,
      0.8,
      1.3,
      1.8,
      2.3,
      2.8,
      3.3,
      3.8,
      4.3,
      4.8,
      5.3,
      5.8,
      6.3,
      6.8,
      7.3,
      7.8,
      8.3,
      8.8,
      9.3,
      9.8,
      10.3,
      (67 + 600) / 60,
    ]);
    expect(maximumRoll.cooldownSeconds).toBeCloseTo(11);
  });

  test("a Muji-Muji Daruma tick strikes as Elemental Burst DMG, the kind gcsim tags it", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createSayuCombatant(0));
    SAYU_KIT.elementalBurst.onStart?.(context);
    const strikeAttackTags: (AttackTag | undefined)[] = [];
    for (let seconds = 0; seconds < 15; seconds += FIXED_STEP_SECONDS) {
      stepKitEffects(FIXED_STEP_SECONDS, context);
      strikeAttackTags.push(...context.strikes.map(({ attackTag }) => attackTag));
    }

    expect(strikeAttackTags).toStrictEqual(Array.from({ length: 6 }, () => AttackTag.ElementalBurst));
  });

  test("a passive takes effect at its ascension phase", () => {
    expect.hasAssertions();

    // Ascension 1: a Swirl Sayu triggers while on the field heals the active character by 300 and 1.2 Elemental
    // Mastery, once every 2 seconds, and Ascension 4's Daruma ticks strike within 3.5 metres
    const combatant = createSayuCombatant(1);
    const context = createKitTestContext(combatant);
    getPartyMember(context.party, SAYU_CHARACTER_ID).healthShare = 0.5;
    triggerSwirl(combatant, context);
    triggerSwirl(combatant, context);

    expect(getPartyMember(context.party, SAYU_CHARACTER_ID).healthShare).toBeCloseTo(0.5 + (300 + 1.2 * 100) / 10_000);

    const radii = getDarumaRadii(4);

    expect(radii).toStrictEqual(Array.from({ length: 6 }, () => 3.5));
  });

  test("a passive does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    // Below Ascension 1 a Swirl heals nothing, and below Ascension 4 the Daruma's ticks keep the reach they had
    const combatant = createSayuCombatant(0);
    const context = createKitTestContext(combatant);
    getPartyMember(context.party, SAYU_CHARACTER_ID).healthShare = 0.5;
    triggerSwirl(combatant, context);

    expect(getPartyMember(context.party, SAYU_CHARACTER_ID).healthShare).toBe(0.5);
    expect(getDarumaRadii(3)).toStrictEqual(getDarumaRadii(0));
  });

  test("a Swirl's Ascension 1 heal reads her Elemental Mastery with the buffs on her as they stand at that Swirl", () => {
    expect.hasAssertions();

    const combatant = createSayuCombatant(1);
    const context = createKitTestContext(combatant);
    getPartyMember(context.party, SAYU_CHARACTER_ID).healthShare = 0.5;
    // The share of her health a Swirl raises her by
    const healFromSwirl = (): number => {
      const healthShare = getPartyMember(context.party, SAYU_CHARACTER_ID).healthShare;
      triggerSwirl(combatant, context);
      return getPartyMember(context.party, SAYU_CHARACTER_ID).healthShare - healthShare;
    };
    const firstHeal = healFromSwirl();
    buffKitMember(context.kitEffectState, SAYU_CHARACTER_ID, {
      amount: 100,
      attribute: Attribute.ElementalMastery,
      secondsRemaining: 100,
      source: "test",
    });
    // Ascension 1's heal waits out its two-second cooldown
    stepKitSeconds(context, 3);
    const secondHeal = healFromSwirl();

    expect(firstHeal).toBeCloseTo(0.042, 10);
    expect(secondHeal).toBeCloseTo(0.054, 10);
  });

  test("a Constellation 4 Swirl of hers on the field restores 1.2 Energy to her, once every 2 seconds", () => {
    expect.hasAssertions();

    expect(readEnergyAfterSwirls(4, true, 3)).toBe(1.2);
  });

  test("a Constellation 3 switch, or a Swirl with Sayu off the field, restores no Energy", () => {
    expect.hasAssertions();

    expect([readEnergyAfterSwirls(3, true, 1), readEnergyAfterSwirls(4, false, 1)]).toStrictEqual([0, 0]);
  });
});

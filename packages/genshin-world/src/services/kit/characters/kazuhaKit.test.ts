import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { applyElement } from "#src/services/combat/aura/applyElement";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKazuhaKitBehaviour, KAZUHA_CHARACTER_ID } from "#src/services/kit/characters/kazuhaKit";
import { createKitBody } from "#src/services/kit/createKitBody";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readBuffTuples } from "#src/services/kit/readBuffTuples.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { LocomotionState } from "genshin-engine/pure";
import { describe, expect, test } from "vitest";

const KAZUHA_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, KAZUHA_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const createKazuhaCombatant = (constellationCount = 0): Combatant => ({
  ascension: 0,
  attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
  characterId: KAZUHA_CHARACTER_ID,
  constellationCount,
  elementalResonances: [],
  kit: KAZUHA_KIT,
  level: 90,
  weaponType: WeaponType.Sword,
});

const getSkillCooldownSeconds = (constellationCount: number): number =>
  KAZUHA_KIT.skillCooldownSeconds *
  (KAZUHA_KIT.getSkillCooldownMultiplier?.(createKitTestContext(createKazuhaCombatant(constellationCount))) ?? 1);

// Kazuha at Constellation 4 with the given Energy, as a press, a hold or a glide is read against it
const createEnergyContext = (energy: number) => {
  const party = createParty([KAZUHA_CHARACTER_ID]);
  const member = party.characterIdMemberMap.get(KAZUHA_CHARACTER_ID);
  if (member) party.characterIdMemberMap.set(KAZUHA_CHARACTER_ID, { ...member, energy });
  return createKitTestContext(createKazuhaCombatant(4), { party });
};
const readEnergyAfter = (energy: number, act: (context: ReturnType<typeof createEnergyContext>) => void): number => {
  const context = createEnergyContext(energy);
  act(context);
  return getPartyMember(context.party, KAZUHA_CHARACTER_ID).energy;
};

describe(createKazuhaKitBehaviour, () => {
  test("constellation 1 takes a tenth off Chihayaburu's cooldown", () => {
    expect.hasAssertions();

    expect(getSkillCooldownSeconds(0)).toBeCloseTo(6);
    expect(getSkillCooldownSeconds(1)).toBeCloseTo(5.4);
  });

  test("constellation 4 restores 3 Energy to a press, 4 to a hold and 2 a second of gliding, while his Energy is under 45", () => {
    expect.hasAssertions();

    expect([
      readEnergyAfter(0, (context) => KAZUHA_KIT.elementalSkill.onStart?.(context)),
      readEnergyAfter(45, (context) => KAZUHA_KIT.elementalSkill.onStart?.(context)),
      readEnergyAfter(0, (context) => takeOne(KAZUHA_KIT.elementalSkillHolds ?? []).action.onStart?.(context)),
      readEnergyAfter(0, (context) => {
        context.locomotionState = LocomotionState.Glide;
        KAZUHA_KIT.onStep?.(context, context.activeCombatant, 1);
      }),
    ]).toStrictEqual([3, 45, 4, 2]);
  });

  test("constellation 6 gives Anemo to Kazuha's attacks as Chihayaburu is cast", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };

    KAZUHA_KIT.elementalSkill.onStart?.(createKitTestContext(createKazuhaCombatant(6), { kitEffectState }));

    expect(kitEffectState.effects).toStrictEqual([
      { characterId: KAZUHA_CHARACTER_ID, element: Element.Anemo, kind: KitEffectKind.Infusion, secondsRemaining: 5 },
    ]);
  });

  test("an active constellation's switch changes its character's kit", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createKazuhaCombatant(2));
    KAZUHA_KIT.elementalBurst.onStart?.(context);
    const constellationField = context.kitEffectState.effects[2];
    if (constellationField?.kind !== KitEffectKind.Field) throw new Error("The burst casts no constellation 2 field");
    constellationField.onTick(context, 0);

    expect(readBuffTuples(context.kitEffectState.effects)).toStrictEqual([[Attribute.ElementalMastery, 200, 1]]);
  });

  test("the constellation 2 check gives nothing to a member outside the Autumn Whirlwind's circle", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createKazuhaCombatant(2));
    KAZUHA_KIT.elementalBurst.onStart?.(context);
    const constellationField = context.kitEffectState.effects[2];
    if (constellationField?.kind !== KitEffectKind.Field) throw new Error("The burst casts no constellation 2 field");
    context.body = createKitBody({ x: 10, z: 0 });
    constellationField.onTick(context, 0);

    expect(readBuffTuples(context.kitEffectState.effects)).toStrictEqual([]);
  });

  test("an inactive constellation changes nothing", () => {
    expect.hasAssertions();

    const context = createKitTestContext(createKazuhaCombatant(1));
    KAZUHA_KIT.elementalBurst.onStart?.(context);

    expect(context.kitEffectState.effects.map(({ kind }) => kind)).toStrictEqual(["summon", "field"]);
  });

  test("the Autumn Whirlwind lands the absorbed element's tick ahead of each tick still to come, absorbing once", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const context = createKitTestContext(createKazuhaCombatant(), { enemyMap: new Map([[enemy.id, enemy]]) });
    KAZUHA_KIT.elementalBurst.onStart?.(context);
    const [whirlwind, absorbField] = context.kitEffectState.effects;
    if (whirlwind?.kind !== KitEffectKind.Summon || absorbField?.kind !== KitEffectKind.Field)
      throw new Error("The burst casts no whirlwind");
    // The first tick has landed, so only the four still to come take the absorbed element's tick
    whirlwind.elapsedSeconds = takeOne(whirlwind.hits).hitmarkSeconds;
    const absorb = (element: Element) => {
      enemy.elementalState.auraTypeAuraMap.clear();
      applyElement(enemy.elementalState, element, 1, { auraDecayRateScale: 1 });
      absorbField.onTick(context, 0);
    };
    absorb(Element.Cryo);
    absorb(Element.Pyro);

    expect(whirlwind.hits.map(({ element, talentMultiplier }) => `${element} ${talentMultiplier}`)).toStrictEqual([
      `${Element.Anemo} 1.2`,
      ...Array.from({ length: 4 }, () => [`${Element.Cryo} 0.36`, `${Element.Anemo} 1.2`]).flat(),
    ]);
  });
});

// The Pyro Damage Bonus a Swirl's Poetics buff gives a member, for its eight seconds
const createPoeticsBuff = (characterId: number, amount: number) => ({
  amount,
  attribute: Attribute.PyroDamageBonus,
  characterId,
  kind: KitEffectKind.Buff,
  secondsRemaining: 8,
  source: "kazuha-poetics-of-fuubutsu",
});

describe("poetics of Fuubutsu", () => {
  const TEAMMATE_CHARACTER_ID = 1;

  // The buffs a Pyro Swirl Kazuha triggers gives the team, with her at the given ascension and Elemental Mastery, and
  // The effects her kit state starts with
  const readSwirlBuffs = (
    ascension: number,
    elementalMastery: number,
    kitEffectState: KitEffectState = { effects: [] },
  ): KitEffectState["effects"] => {
    const combatant = {
      ...createKazuhaCombatant(),
      ascension,
      attributes: computeCharacterAttributes([
        { attribute: Attribute.BaseHealth, value: 10_000 },
        { attribute: Attribute.ElementalMastery, value: elementalMastery },
      ]),
    };
    const context = createKitTestContext(combatant, {
      kitEffectState,
      party: createParty([KAZUHA_CHARACTER_ID, TEAMMATE_CHARACTER_ID]),
    });
    KAZUHA_KIT.onKitEvent?.(
      {
        enemy: createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
        kind: KitEventKind.ReactionTriggered,
        reactions: [{ element: Element.Pyro, reactionType: ReactionType.Swirl }],
        striker: combatant,
      },
      context,
      combatant,
    );
    return context.kitEffectState.effects;
  };

  test("a passive takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(readSwirlBuffs(4, 1000)).toStrictEqual(
      [KAZUHA_CHARACTER_ID, TEAMMATE_CHARACTER_ID].map((characterId) => createPoeticsBuff(characterId, 0.0004 * 1000)),
    );
  });

  test("a passive does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(readSwirlBuffs(3, 1000)).toStrictEqual([]);
  });

  test("an Elemental Mastery buff on her raises the passive's share, as her Elemental Mastery is read buffed", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    buffKitMember(kitEffectState, KAZUHA_CHARACTER_ID, {
      amount: 100,
      attribute: Attribute.ElementalMastery,
      secondsRemaining: 8,
    });

    expect(readSwirlBuffs(4, 0, kitEffectState)).toStrictEqual([
      {
        amount: 100,
        attribute: Attribute.ElementalMastery,
        characterId: KAZUHA_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 8,
      },
      ...[KAZUHA_CHARACTER_ID, TEAMMATE_CHARACTER_ID].map((characterId) =>
        createPoeticsBuff(characterId, 0.0004 * 100),
      ),
    ]);
  });
});

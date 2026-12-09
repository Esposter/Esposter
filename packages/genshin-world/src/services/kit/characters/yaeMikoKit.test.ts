import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createYaeMikoKitBehaviour, YAE_MIKO_CHARACTER_ID } from "#src/services/kit/characters/yaeMikoKit";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const YAE_MIKO_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, YAE_MIKO_CHARACTER_ID);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const getTotemLevels = (effects: KitEffect[]): number[] =>
  effects
    .filter((effect): effect is KitSummon => effect.kind === KitEffectKind.Summon && effect.id === "yae-sesshou-sakura")
    .map((totem) => takeOne(totem.hits).talentMultiplier);

const createYaeMikoCombatant = (): Combatant =>
  createKitCombatant(YAE_MIKO_CHARACTER_ID, YAE_MIKO_KIT, {
    attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: 10_000 }]),
    level: 90,
    weaponType: WeaponType.Catalyst,
  });

// Yae Miko at the ascension with the Elemental Mastery given
const createAscendedYaeMikoCombatant = (ascension: number, elementalMastery = 0): Combatant => ({
  ...createYaeMikoCombatant(),
  ascension,
  attributes: computeCharacterAttributes([{ attribute: Attribute.ElementalMastery, value: elementalMastery }]),
});
// The seconds left on Sesshou Sakura's cooldown once the burst destroys two totems, as Yae Miko at the ascension stood
// With three charges of it to come back
const castBurstSkillCooldown = (ascension: number): number => {
  const combatant = createAscendedYaeMikoCombatant(ascension);
  const party = createParty([YAE_MIKO_CHARACTER_ID]);
  const kitEffectState: KitEffectState = { effects: [] };
  const context = createKitTestContext(combatant, { kitEffectState, party });
  YAE_MIKO_KIT.elementalSkill.onStart?.(context);
  YAE_MIKO_KIT.elementalSkill.onStart?.(context);
  getPartyMember(party, YAE_MIKO_CHARACTER_ID).skillCooldownSeconds = 3 * YAE_MIKO_KIT.skillCooldownSeconds;
  YAE_MIKO_KIT.elementalBurst.onStart?.(context);
  return getPartyMember(party, YAE_MIKO_CHARACTER_ID).skillCooldownSeconds;
};
// The totem an Elemental Skill casts for a combatant, and the state it is cast into
const castTotem = (combatant: Combatant): { kitEffectState: KitEffectState; totem: KitSummon } => {
  const kitEffectState: KitEffectState = { effects: [] };
  YAE_MIKO_KIT.elementalSkill.onStart?.(createKitTestContext(combatant, { kitEffectState }));
  const totem = takeOne(
    kitEffectState.effects.filter((effect): effect is KitSummon => effect.kind === KitEffectKind.Summon),
  );
  return { kitEffectState, totem };
};
// The DMG Bonus a strike of a totem cast by Yae Miko at the ascension with 100 Elemental Mastery takes
const getTotemStrikeDamageBonus = (ascension: number): number | undefined => {
  const combatant = createAscendedYaeMikoCombatant(ascension, 100);
  const { totem } = castTotem(combatant);
  return YAE_MIKO_KIT.getStrikeDamageBonus?.(
    { attackTag: totem.attackTag, body: totem.body, combatant, hit: takeOne(totem.hits) },
    createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
    createParty([YAE_MIKO_CHARACTER_ID]),
    [],
  );
};

describe(createYaeMikoKitBehaviour, () => {
  const combatant = createYaeMikoCombatant();
  // Casts the skill, or the burst, into the effects the team holds, as the kit's start adds them
  const castSkill = (effects: KitEffect[]): KitEffect[] => {
    const kitEffectState: KitEffectState = { effects };
    YAE_MIKO_KIT.elementalSkill.onStart?.(createKitTestContext(combatant, { kitEffectState }));
    return kitEffectState.effects;
  };
  const castBurst = (effects: KitEffect[]): KitEffect[] => {
    const kitEffectState: KitEffectState = { effects };
    YAE_MIKO_KIT.elementalBurst.onStart?.(createKitTestContext(combatant, { kitEffectState }));
    return kitEffectState.effects;
  };

  test("reads the attack, skill and burst multipliers from the proud skill groups", () => {
    expect.hasAssertions();
    expect([
      takeOne(takeOne(YAE_MIKO_KIT.normalAttacks).hits).talentMultiplier,
      takeOne(YAE_MIKO_KIT.chargedAttack.hits).talentMultiplier,
      YAE_MIKO_KIT.chargedAttackStamina,
      YAE_MIKO_KIT.skillCooldownSeconds,
      YAE_MIKO_KIT.burstCooldownSeconds,
      YAE_MIKO_KIT.burstEnergyCost,
    ]).toStrictEqual([0.396584, 1.428948, 50, 4, 22, 90]);
  });

  test("raises a totem's level with each one standing and pops the oldest past three", () => {
    expect.hasAssertions();

    let effects: KitEffect[] = [];
    for (let cast = 0; cast < 4; cast++) effects = castSkill(effects);
    const live = effects.filter((effect) => effect.kind === KitEffectKind.Summon && effect.secondsRemaining > 0);

    expect(live).toHaveLength(3);
    expect(getTotemLevels(live)).toStrictEqual([0.7584, 0.948, 0.948]);
  });

  test("destroys every standing totem for one Tenko Thunderbolt each", () => {
    expect.hasAssertions();

    const effects = castBurst(castSkill(castSkill([])));
    const thunderbolts = effects.find(
      (effect): effect is KitSummon => effect.kind === KitEffectKind.Summon && effect.id === undefined,
    );

    expect(thunderbolts?.hits).toHaveLength(2);
    expect(
      effects.filter((effect) => effect.kind === KitEffectKind.Summon && effect.secondsRemaining > 0),
    ).toHaveLength(1);
  });
});

describe("the Shrine's Sacred Shade", () => {
  test("a passive takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(castBurstSkillCooldown(1)).toBe(YAE_MIKO_KIT.skillCooldownSeconds);
  });

  test("a passive does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(castBurstSkillCooldown(0)).toBe(3 * YAE_MIKO_KIT.skillCooldownSeconds);
  });
});

describe("enlightened Blessing", () => {
  test("a passive takes effect at its ascension phase", () => {
    expect.hasAssertions();

    expect(getTotemStrikeDamageBonus(4)).toBeCloseTo(0.15);
  });

  test("a passive does not take effect below its ascension phase", () => {
    expect.hasAssertions();

    expect(getTotemStrikeDamageBonus(3)).toBe(0);
  });
});

describe("constellation 6", () => {
  test("the totems' strikes ignore 60% of an enemy's DEF from the sixth constellation, and none before it", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const party = createParty([YAE_MIKO_CHARACTER_ID]);
    const combatant = { ...createYaeMikoCombatant(), constellationCount: 6 };
    const { kitEffectState, totem } = castTotem(combatant);
    const strike = { attackTag: totem.attackTag, body: totem.body, combatant, hit: takeOne(totem.hits) };

    expect(YAE_MIKO_KIT.getStrikeDefenceIgnored?.(strike, enemy, party, kitEffectState.effects)).toBe(0.6);
    expect(
      YAE_MIKO_KIT.getStrikeDefenceIgnored?.(
        { ...strike, combatant: { ...combatant, constellationCount: 5 } },
        enemy,
        party,
        kitEffectState.effects,
      ),
    ).toBe(0);
  });

  test("a Tenko Thunderbolt ignores none, as the burst's strikes are not Elemental Skill DMG", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const party = createParty([YAE_MIKO_CHARACTER_ID]);
    const combatant = { ...createYaeMikoCombatant(), constellationCount: 6 };
    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(combatant, { kitEffectState, party });
    YAE_MIKO_KIT.elementalSkill.onStart?.(context);
    YAE_MIKO_KIT.elementalBurst.onStart?.(context);
    const thunderbolt = takeOne(
      kitEffectState.effects.filter(
        (effect): effect is KitSummon => effect.kind === KitEffectKind.Summon && effect.id === undefined,
      ),
    );
    const strike = {
      attackTag: thunderbolt.attackTag,
      body: thunderbolt.body,
      combatant,
      hit: takeOne(thunderbolt.hits),
    };

    expect(thunderbolt.attackTag).not.toBe(AttackTag.ElementalSkill);
    expect(YAE_MIKO_KIT.getStrikeDefenceIgnored?.(strike, enemy, party, kitEffectState.effects)).toBe(0);
  });
});

import type { Combatant } from "#src/models/kit/Combatant";
import type { KitStance } from "#src/models/kit/KitStance";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { castKitAction } from "#src/services/kit/castKitAction.test";
import { createWandererKitBehaviour, WANDERER_CHARACTER_ID } from "#src/services/kit/characters/wandererKit";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const WANDERER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, WANDERER_CHARACTER_ID);

describe(createWandererKitBehaviour, () => {
  const createWandererCombatant = (): Combatant =>
    createKitCombatant(WANDERER_CHARACTER_ID, WANDERER_KIT, {
      attributes: computeCharacterAttributes([{ attribute: Attribute.BaseHealth, value: MAX_HEALTH }]),
      level: 90,
      weaponType: WeaponType.Sword,
    });

  const MAX_HEALTH = 10_000;

  test("reads the strikes', charged attack's, plunges' and skill's multipliers from his proud skill groups", () => {
    expect.hasAssertions();

    const multipliers = [
      ...WANDERER_KIT.normalAttacks.flatMap(({ hits }) => hits.map(({ talentMultiplier }) => talentMultiplier)),
      WANDERER_KIT.chargedAttack.hits[0]?.talentMultiplier,
      WANDERER_KIT.plungeCollision.talentMultiplier,
      WANDERER_KIT.lowPlunge.hits[0]?.talentMultiplier,
      WANDERER_KIT.highPlunge.hits[0]?.talentMultiplier,
      WANDERER_KIT.elementalSkill.hits[0]?.talentMultiplier,
    ];

    expect(multipliers).toStrictEqual([
      0.68714, 0.65016, 0.47644, 0.47644, 1.3208, 0.568288, 1.136335, 1.419344, 0.952,
    ]);
  });

  test("the charged attack costs 50 stamina, his burst costs 60 energy and cools for 15 seconds, and his skill cools for 6 seconds", () => {
    expect.hasAssertions();
    expect({
      burstCooldownSeconds: WANDERER_KIT.burstCooldownSeconds,
      burstEnergyCost: WANDERER_KIT.burstEnergyCost,
      chargedAttackStamina: WANDERER_KIT.chargedAttackStamina,
      skillCooldownSeconds: WANDERER_KIT.skillCooldownSeconds,
    }).toStrictEqual({
      burstCooldownSeconds: 15,
      burstEnergyCost: 60,
      chargedAttackStamina: 50,
      skillCooldownSeconds: 6,
    });
  });

  test("hanega: Song of the Wind sets Windfavored for ten seconds, whose strikes take the skill's bonus", () => {
    expect.hasAssertions();

    const stance = castKitAction(WANDERER_KIT.elementalSkill, createWandererCombatant()).effects.find(
      (effect): effect is KitStance => effect.kind === KitEffectKind.Stance,
    );

    expect({
      firstStrikeMultiplier: stance?.combatant.kit.normalAttacks[0]?.hits[0]?.talentMultiplier,
      secondsRemaining: stance?.secondsRemaining,
    }).toStrictEqual({ firstStrikeMultiplier: 1.329825 * 0.68714, secondsRemaining: 10 });
  });

  test("his constellations 1 and 6 speed Kuugo: Fushoudan and add its instance only while Windfavored", () => {
    expect.hasAssertions();

    const combatant = { ...createWandererCombatant(), constellationCount: 6 };
    const hit = takeOne(takeOne(WANDERER_KIT.normalAttacks).hits);
    const { effects } = castKitAction(WANDERER_KIT.elementalSkill, combatant);
    const windfavoredContext = createKitTestContext(combatant, { kitEffectState: { effects } });
    const outsideContext = createKitTestContext(combatant);

    expect({
      extraInstance: WANDERER_KIT.getNormalAttackExtraHit?.(windfavoredContext, hit, 0)?.talentMultiplier,
      outsideExtraInstance: WANDERER_KIT.getNormalAttackExtraHit?.(outsideContext, hit, 0),
      outsideSpeed: WANDERER_KIT.getNormalAttackSpeedBonus?.(outsideContext),
      speed: WANDERER_KIT.getNormalAttackSpeedBonus?.(windfavoredContext),
    }).toStrictEqual({
      extraInstance: hit.talentMultiplier * 0.4,
      outsideExtraInstance: undefined,
      outsideSpeed: 0,
      speed: 0.1,
    });
  });

  test("kyougen: Five Ceremonial Plays strikes five times from 92 frames, every 6 frames", () => {
    expect.hasAssertions();
    expect(WANDERER_KIT.elementalBurst.hits.map(({ hitmarkSeconds }) => Math.round(hitmarkSeconds * 60))).toStrictEqual(
      [92, 98, 104, 110, 116],
    );
  });
});

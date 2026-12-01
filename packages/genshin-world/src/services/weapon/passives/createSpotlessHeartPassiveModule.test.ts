import type { Combatant } from "#src/models/kit/Combatant";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createSpotlessHeartPassiveModule } from "#src/services/weapon/passives/createSpotlessHeartPassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(createSpotlessHeartPassiveModule, () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const wielder: Combatant = createWielderCombatant([
    { attribute: Attribute.BaseDefense, value: 800 },
    { attribute: Attribute.Defense, value: 100 },
  ]);
  // Synthetic params, not the weapon's row: half of the wielder's DEF, an unread second value, a one-second cooldown
  // And a clear of two tenths of a second
  const spotlessHeartPassiveModule = createSpotlessHeartPassiveModule([0.5, 1, 1, 0.2]);
  const SKILL_USED = { characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.SkillUsed };

  test("a skill's strike gains the rank's share of DEF as base damage once the skill is used, and a normal attack gains none", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    spotlessHeartPassiveModule.onKitEvent?.(SKILL_USED, context, wielder);

    expect(
      spotlessHeartPassiveModule.getStrikeAdditiveBaseDamageBonus?.(
        createKitStrike(wielder, AttackTag.ElementalSkill),
        enemy,
        context.party,
        context.kitEffectState.effects,
        context.characterIdCombatantMap,
      ),
    ).toBe(0.5 * wielder.attributes.defense);
    expect(
      spotlessHeartPassiveModule.getStrikeAdditiveBaseDamageBonus?.(
        createKitStrike(wielder, AttackTag.NormalAttack),
        enemy,
        context.party,
        context.kitEffectState.effects,
        context.characterIdCombatantMap,
      ),
    ).toBe(0);
  });

  test("the effect stands until 0.2 seconds after the skill's last hit", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    spotlessHeartPassiveModule.onKitEvent?.(SKILL_USED, context, wielder);
    spotlessHeartPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.ElementalSkill, enemy),
      context,
      wielder,
    );
    stepKitSeconds(context, 0.05);

    expect(
      spotlessHeartPassiveModule.getStrikeAdditiveBaseDamageBonus?.(
        createKitStrike(wielder, AttackTag.ElementalSkill),
        enemy,
        context.party,
        context.kitEffectState.effects,
        context.characterIdCombatantMap,
      ),
    ).toBe(0.5 * wielder.attributes.defense);

    stepKitSeconds(context, 0.2);

    expect(
      spotlessHeartPassiveModule.getStrikeAdditiveBaseDamageBonus?.(
        createKitStrike(wielder, AttackTag.ElementalSkill),
        enemy,
        context.party,
        context.kitEffectState.effects,
        context.characterIdCombatantMap,
      ),
    ).toBe(0);
  });

  test("a use inside the cooldown triggers nothing, and one after it does", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    spotlessHeartPassiveModule.onKitEvent?.(SKILL_USED, context, wielder);
    spotlessHeartPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.ElementalSkill, enemy),
      context,
      wielder,
    );
    stepKitSeconds(context, 0.5);
    spotlessHeartPassiveModule.onKitEvent?.(SKILL_USED, context, wielder);

    expect(
      spotlessHeartPassiveModule.getStrikeAdditiveBaseDamageBonus?.(
        createKitStrike(wielder, AttackTag.ElementalSkill),
        enemy,
        context.party,
        context.kitEffectState.effects,
        context.characterIdCombatantMap,
      ),
    ).toBe(0);

    stepKitSeconds(context, 1.2);
    spotlessHeartPassiveModule.onKitEvent?.(SKILL_USED, context, wielder);

    expect(
      spotlessHeartPassiveModule.getStrikeAdditiveBaseDamageBonus?.(
        createKitStrike(wielder, AttackTag.ElementalSkill),
        enemy,
        context.party,
        context.kitEffectState.effects,
        context.characterIdCombatantMap,
      ),
    ).toBe(0.5 * wielder.attributes.defense);
  });
});

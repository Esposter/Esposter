import type { Combatant } from "#src/models/kit/Combatant";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createParty } from "#src/services/party/createParty";
import { createDaylightsAuguryPassiveModule } from "#src/services/weapon/passives/createDaylightsAuguryPassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(createDaylightsAuguryPassiveModule, () => {
  // Daylight's Augury with synthetic params: 15% Elemental Skill and Burst DMG, a stack for each hit of a normal,
  // Charged, Elemental Skill or Elemental Burst attack for three seconds, and 5%, 10%, 15% and 20% ATK for one to four
  // Stacks
  const daylightsAuguryPassiveModule = createDaylightsAuguryPassiveModule([0.15, 3, 0.05, 0.1, 0.15, 0.2]);
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const wielder: Combatant = createWielderCombatant();

  test("an Elemental Skill and an Elemental Burst the wielder deals are raised by the rank's percentage, and a normal attack is not", () => {
    expect.hasAssertions();

    const party = createParty([TRAVELER_CHARACTER_ID]);

    expect(
      daylightsAuguryPassiveModule.getStrikeDamageBonus?.(
        createKitStrike(wielder, AttackTag.ElementalSkill),
        enemy,
        party,
        [],
      ),
    ).toBe(0.15);
    expect(
      daylightsAuguryPassiveModule.getStrikeDamageBonus?.(
        createKitStrike(wielder, AttackTag.ElementalBurst),
        enemy,
        party,
        [],
      ),
    ).toBe(0.15);
    expect(
      daylightsAuguryPassiveModule.getStrikeDamageBonus?.(
        createKitStrike(wielder, AttackTag.NormalAttack),
        enemy,
        party,
        [],
      ),
    ).toBe(0);
  });

  test("a hit of each kind gains a stack, four stacks raise ATK by the rank's fourth share, and a fifth stack is not gained", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    for (const attackTag of [
      AttackTag.NormalAttack,
      AttackTag.ChargedAttack,
      AttackTag.ElementalSkill,
      AttackTag.ElementalBurst,
    ])
      daylightsAuguryPassiveModule.onKitEvent?.(createWeaponDamageTaken(wielder, attackTag, enemy), context, wielder);

    expect(
      daylightsAuguryPassiveModule.getPassiveBonuses?.(wielder, 1, [], context.kitEffectState.effects),
    ).toStrictEqual([{ amount: 0.2, attribute: Attribute.AttackPercent }]);

    daylightsAuguryPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(
      daylightsAuguryPassiveModule.getPassiveBonuses?.(wielder, 1, [], context.kitEffectState.effects),
    ).toStrictEqual([{ amount: 0.2, attribute: Attribute.AttackPercent }]);
  });

  test("a stack lasts three seconds", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    daylightsAuguryPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(
      daylightsAuguryPassiveModule.getPassiveBonuses?.(wielder, 1, [], context.kitEffectState.effects),
    ).toStrictEqual([{ amount: 0.05, attribute: Attribute.AttackPercent }]);

    stepKitSeconds(context, 3.1);

    expect(
      daylightsAuguryPassiveModule.getPassiveBonuses?.(wielder, 1, [], context.kitEffectState.effects),
    ).toStrictEqual([{ amount: 0, attribute: Attribute.AttackPercent }]);
  });
});

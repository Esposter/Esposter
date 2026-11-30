import type { Combatant } from "#src/models/kit/Combatant";

import { AttackTag } from "#src/models/combat/AttackTag";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { createParty } from "#src/services/party/createParty";
import { createSharpPassiveModule } from "#src/services/weapon/passives/createSharpPassiveModule";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

describe(createSharpPassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  // A synthetic DMG percentage of half
  const sharpPassiveModule = createSharpPassiveModule([0.5]);

  test("a normal attack its wielder deals is raised by the rank's percentage", () => {
    expect.hasAssertions();

    expect(
      sharpPassiveModule.getStrikeDamageBonus?.(
        createKitStrike(wielder, AttackTag.NormalAttack),
        enemy,
        createParty([TRAVELER_CHARACTER_ID]),
        [],
      ),
    ).toBe(0.5);
  });

  test("a charged attack its wielder deals is not raised", () => {
    expect.hasAssertions();

    expect(
      sharpPassiveModule.getStrikeDamageBonus?.(
        createKitStrike(wielder, AttackTag.ChargedAttack),
        enemy,
        createParty([TRAVELER_CHARACTER_ID]),
        [],
      ),
    ).toBe(0);
  });
});

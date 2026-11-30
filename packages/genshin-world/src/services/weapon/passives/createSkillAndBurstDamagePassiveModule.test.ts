import type { Combatant } from "#src/models/kit/Combatant";

import { AttackTag } from "#src/models/combat/AttackTag";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { createParty } from "#src/services/party/createParty";
import { createSkillAndBurstDamagePassiveModule } from "#src/services/weapon/passives/createSkillAndBurstDamagePassiveModule";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

describe(createSkillAndBurstDamagePassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  // A synthetic half more Elemental Skill and Elemental Burst DMG
  const skillAndBurstDamagePassiveModule = createSkillAndBurstDamagePassiveModule([0.5]);

  test("an elemental skill and an elemental burst are raised by the rank's percentage", () => {
    expect.hasAssertions();

    const party = createParty([TRAVELER_CHARACTER_ID]);

    expect(
      skillAndBurstDamagePassiveModule.getStrikeDamageBonus?.(
        createKitStrike(wielder, AttackTag.ElementalSkill),
        enemy,
        party,
        [],
      ),
    ).toBe(0.5);
    expect(
      skillAndBurstDamagePassiveModule.getStrikeDamageBonus?.(
        createKitStrike(wielder, AttackTag.ElementalBurst),
        enemy,
        party,
        [],
      ),
    ).toBe(0.5);
  });

  test("a normal attack is not raised", () => {
    expect.hasAssertions();

    const party = createParty([TRAVELER_CHARACTER_ID]);

    expect(
      skillAndBurstDamagePassiveModule.getStrikeDamageBonus?.(
        createKitStrike(wielder, AttackTag.NormalAttack),
        enemy,
        party,
        [],
      ),
    ).toBe(0);
  });
});

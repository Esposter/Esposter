import type { Combatant } from "#src/models/kit/Combatant";
import type { DeployedCombatant } from "#src/models/kit/DeployedCombatant";
import type { KitEffect } from "#src/models/kit/KitEffect";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { createDeployedCombatant } from "#src/services/party/createDeployedCombatant.test";
import { createParty } from "#src/services/party/createParty";
import { createDiffusingBoundaryPassiveModule } from "#src/services/weapon/passives/createDiffusingBoundaryPassiveModule";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

describe(createDiffusingBoundaryPassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  const deployed = (isOnField: boolean): DeployedCombatant[] => [createDeployedCombatant(wielder, { isOnField })];
  const liveShield: KitEffect = {
    characterId: OTHER_CHARACTER_ID,
    health: 100,
    kind: KitEffectKind.Shield,
    secondsRemaining: 5,
  };

  // Diffusing Boundary at its first rank: while the wielder is protected by a shield, its Normal and Charged Attacks
  // Deal 20% more DMG and take 8% more CRIT Rate
  const passiveModule = createDiffusingBoundaryPassiveModule([0.2, 0.08]);

  test("while a shield protects the wielder on the field, its Normal and Charged Attacks deal 20% more DMG", () => {
    expect.hasAssertions();

    expect(passiveModule.getPassiveBonuses?.(wielder, 1, deployed(true), [liveShield])).toStrictEqual([
      { amount: 0.2, attribute: Attribute.NormalAttackDamageBonus },
      { amount: 0.2, attribute: Attribute.ChargedAttackDamageBonus },
    ]);
    expect(passiveModule.getPassiveBonuses?.(wielder, 1, deployed(true), [])).toStrictEqual([]);
    expect(passiveModule.getPassiveBonuses?.(wielder, 1, deployed(false), [liveShield])).toStrictEqual([]);
  });

  test.each([
    [AttackTag.NormalAttack, 0, [liveShield], 0.08],
    [AttackTag.ChargedAttack, 0, [liveShield], 0.08],
    [AttackTag.ElementalSkill, 0, [liveShield], 0],
    [AttackTag.NormalAttack, 0, [], 0],
    [AttackTag.NormalAttack, 1, [liveShield], 0],
  ])(
    "a strike of the kind %s with the member at %s on the field takes the CRIT Rate a shield gives",
    (attackTag, activeIndex, effects, criticalRateBonus) => {
      expect.hasAssertions();

      const party = createParty([TRAVELER_CHARACTER_ID, OTHER_CHARACTER_ID]);
      party.activeIndex = activeIndex;

      expect(
        passiveModule.getStrikeCriticalRateBonus?.(createKitStrike(wielder, attackTag), enemy, party, effects),
      ).toBe(criticalRateBonus);
    },
  );
});

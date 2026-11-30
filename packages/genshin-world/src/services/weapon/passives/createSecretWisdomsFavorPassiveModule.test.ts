import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { createSecretWisdomsFavorPassiveModule } from "#src/services/weapon/passives/createSecretWisdomsFavorPassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { getBuff } from "#src/services/weapon/passives/getBuff.test";
import { describe, expect, test } from "vitest";

describe(createSecretWisdomsFavorPassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  // Secret Wisdom's Favor with synthetic params: 80 Elemental Mastery a stack, six seconds, two stacks, a half-second
  // Cooldown
  const secretWisdomsFavorPassiveModule = createSecretWisdomsFavorPassiveModule([80, 6, 2, 0.5]);

  test("a charged attack hit raises the wielder's Elemental Mastery by the rank's amount at one stack", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    secretWisdomsFavorPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.ChargedAttack, enemy),
      context,
      wielder,
    );

    expect(getBuff(kitEffectState, Attribute.ElementalMastery)?.amount).toBe(80);
  });

  test("a normal attack hit raises no Elemental Mastery", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    secretWisdomsFavorPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(getBuff(kitEffectState, Attribute.ElementalMastery)).toBeUndefined();
  });
});

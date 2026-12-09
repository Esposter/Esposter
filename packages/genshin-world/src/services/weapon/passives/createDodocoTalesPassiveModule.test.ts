import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { createDodocoTalesPassiveModule } from "#src/services/weapon/passives/createDodocoTalesPassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { getBuff } from "#src/services/weapon/passives/getBuff.test";
import { describe, expect, test } from "vitest";

describe(createDodocoTalesPassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  // Dodoco Tales with synthetic params: 32% charged attack DMG for six seconds after a normal attack, 16% ATK for six
  // After a charged attack
  const dodocoTalesPassiveModule = createDodocoTalesPassiveModule([0.32, 6, 0.16, 6]);
  const createDamageTaken = (attackTag: AttackTag) => createWeaponDamageTaken(wielder, attackTag, enemy);

  test("a normal attack hit raises the wielder's charged attack DMG by the rank's amount", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    dodocoTalesPassiveModule.onKitEvent?.(createDamageTaken(AttackTag.NormalAttack), context, wielder);

    expect(getBuff(kitEffectState, Attribute.ChargedAttackDamageBonus)).toStrictEqual({
      amount: 0.32,
      attribute: Attribute.ChargedAttackDamageBonus,
      characterId: wielder.characterId,
      kind: KitEffectKind.Buff,
      secondsRemaining: 6,
      source: "dodocoTalesNormalAttack",
    });
    expect(getBuff(kitEffectState, Attribute.AttackPercent)).toBeUndefined();
  });

  test("a charged attack hit raises the wielder's ATK by the rank's second amount", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    dodocoTalesPassiveModule.onKitEvent?.(createDamageTaken(AttackTag.ChargedAttack), context, wielder);

    expect(getBuff(kitEffectState, Attribute.AttackPercent)).toStrictEqual({
      amount: 0.16,
      attribute: Attribute.AttackPercent,
      characterId: wielder.characterId,
      kind: KitEffectKind.Buff,
      secondsRemaining: 6,
      source: "dodocoTalesChargedAttack",
    });
    expect(getBuff(kitEffectState, Attribute.ChargedAttackDamageBonus)).toBeUndefined();
  });
});

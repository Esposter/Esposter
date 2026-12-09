import type { Combatant } from "#src/models/kit/Combatant";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { EAGLE_SPEAR_ID } from "#src/services/weapon/passives/constants";
import { createEagleSpearOfJusticePassiveModule } from "#src/services/weapon/passives/createEagleSpearOfJusticePassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

const getStacks = (effects: Parameters<typeof findKitStatus>[0]) =>
  findKitStatus(effects, TRAVELER_CHARACTER_ID, EAGLE_SPEAR_ID)?.stacks;
const getMaximumBuffs = (effects: Parameters<typeof findKitStatus>[0]) =>
  effects.filter(
    (effect) =>
      effect.kind === KitEffectKind.Buff &&
      effect.source === EAGLE_SPEAR_ID &&
      effect.attribute === Attribute.AllDamageBonus,
  );

describe(createEagleSpearOfJusticePassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  // Primordial Jade Winged-Spear with synthetic params: 5% ATK a stack, and 15% DMG dealt at the maximum
  // Of seven stacks
  const eagleSpearOfJusticePassiveModule = createEagleSpearOfJusticePassiveModule([0.05, 0.15]);
  const createHit = (striker: Combatant) => createWeaponDamageTaken(striker, AttackTag.NormalAttack, enemy);

  test("a hit adds a stack, and each stack raises the wielder's ATK by the rank's percentage", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    eagleSpearOfJusticePassiveModule.onKitEvent?.(createHit(wielder), context, wielder);

    expect(getStacks(context.kitEffectState.effects)).toBe(1);

    const attackBuff = context.kitEffectState.effects.find(
      (effect) => effect.kind === KitEffectKind.Buff && effect.source === EAGLE_SPEAR_ID,
    );

    expect(attackBuff).toStrictEqual({
      amount: 0.05,
      attribute: Attribute.AttackPercent,
      characterId: TRAVELER_CHARACTER_ID,
      kind: KitEffectKind.Buff,
      secondsRemaining: 6,
      source: EAGLE_SPEAR_ID,
    });
  });

  test("a second hit inside the 0.3 second cooldown adds no stack, and one after it does", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    eagleSpearOfJusticePassiveModule.onKitEvent?.(createHit(wielder), context, wielder);
    eagleSpearOfJusticePassiveModule.onKitEvent?.(createHit(wielder), context, wielder);

    expect(getStacks(context.kitEffectState.effects)).toBe(1);

    stepKitSeconds(context, 0.31);
    eagleSpearOfJusticePassiveModule.onKitEvent?.(createHit(wielder), context, wielder);

    expect(getStacks(context.kitEffectState.effects)).toBe(2);
  });

  test("at seven stacks the wielder's DMG dealt is raised by the rank's second number, and no stack is added past seven", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    for (let hitIndex = 0; hitIndex < 6; hitIndex++) {
      eagleSpearOfJusticePassiveModule.onKitEvent?.(createHit(wielder), context, wielder);
      stepKitSeconds(context, 0.31);
    }

    expect(getMaximumBuffs(context.kitEffectState.effects)).toStrictEqual([]);

    eagleSpearOfJusticePassiveModule.onKitEvent?.(createHit(wielder), context, wielder);

    expect(getMaximumBuffs(context.kitEffectState.effects)).toStrictEqual([
      {
        amount: 0.15,
        attribute: Attribute.AllDamageBonus,
        characterId: TRAVELER_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 6,
        source: EAGLE_SPEAR_ID,
      },
    ]);

    stepKitSeconds(context, 0.31);
    eagleSpearOfJusticePassiveModule.onKitEvent?.(createHit(wielder), context, wielder);

    expect(getStacks(context.kitEffectState.effects)).toBe(7);
  });

  test("the stacks run out six seconds after the last one gained", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    eagleSpearOfJusticePassiveModule.onKitEvent?.(createHit(wielder), context, wielder);
    stepKitSeconds(context, 6.5);

    expect(getStacks(context.kitEffectState.effects)).toBeUndefined();
  });

  test("another character's hit adds no stack", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    eagleSpearOfJusticePassiveModule.onKitEvent?.(
      createHit({ ...wielder, characterId: OTHER_CHARACTER_ID }),
      context,
      wielder,
    );

    expect(getStacks(context.kitEffectState.effects)).toBeUndefined();
  });
});

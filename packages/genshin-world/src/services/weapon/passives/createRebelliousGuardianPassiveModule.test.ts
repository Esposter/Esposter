import type { Combatant } from "#src/models/kit/Combatant";

import { Attribute } from "#src/models/character/Attribute";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { createHealthChanged } from "#src/services/weapon/passives/createHealthChanged.test";
import { createRebelliousGuardianPassiveModule } from "#src/services/weapon/passives/createRebelliousGuardianPassiveModule";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

describe(createRebelliousGuardianPassiveModule, () => {
  const wielder: Combatant = createWielderCombatant([{ attribute: Attribute.BaseHealth, value: 10_000 }]);
  // Synthetic params: a shield of three tenths of Max HP, a cooldown of three seconds and a
  // Fifth DMG Bonus
  const rebelliousGuardianPassiveModule = createRebelliousGuardianPassiveModule([0.3, 3, 0.2]);

  test("an enemy's strike that takes the wielder's HP generates its shield and the DMG Bonus while it lasts", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    rebelliousGuardianPassiveModule.onKitEvent?.(
      createHealthChanged({ characterId: TRAVELER_CHARACTER_ID, healthShare: -0.1, healthShareBefore: 0.5 }),
      context,
      wielder,
    );

    expect(context.kitEffectState.effects.filter(({ kind }) => kind !== KitEffectKind.Status)).toStrictEqual([
      {
        characterId: TRAVELER_CHARACTER_ID,
        health: 0.3 * wielder.attributes.maxHealth,
        kind: KitEffectKind.Shield,
        secondsRemaining: 10,
      },
      {
        amount: 0.2,
        attribute: Attribute.AllDamageBonus,
        characterId: TRAVELER_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 10,
        source: "rebelliousGuardian",
      },
    ]);
  });

  test("a heal, or a loss another character caused, generates no shield", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    rebelliousGuardianPassiveModule.onKitEvent?.(
      createHealthChanged({ characterId: TRAVELER_CHARACTER_ID, healthShare: 0.1, healthShareBefore: 0.5 }),
      context,
      wielder,
    );
    rebelliousGuardianPassiveModule.onKitEvent?.(
      createHealthChanged({
        characterId: TRAVELER_CHARACTER_ID,
        healthShare: -0.1,
        healthShareBefore: 0.5,
        sourceCharacterId: OTHER_CHARACTER_ID,
      }),
      context,
      wielder,
    );

    expect(context.kitEffectState.effects).toStrictEqual([]);
  });

  test("a second loss inside the cooldown generates no second shield", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    const loss = createHealthChanged({ characterId: TRAVELER_CHARACTER_ID, healthShare: -0.1, healthShareBefore: 0.5 });
    rebelliousGuardianPassiveModule.onKitEvent?.(loss, context, wielder);
    rebelliousGuardianPassiveModule.onKitEvent?.(loss, context, wielder);

    expect(context.kitEffectState.effects.filter(({ kind }) => kind === KitEffectKind.Shield)).toHaveLength(1);
  });
});

import type { Combatant } from "#src/models/kit/Combatant";

import { Attribute } from "#src/models/character/Attribute";
import { ReactionType } from "#src/models/combat/ReactionType";
import { Element } from "#src/models/shared/Element";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { REPENTANCE_AND_REDEMPTION_SOURCE } from "#src/services/weapon/passives/constants";
import { createReaction } from "#src/services/weapon/passives/createReaction.test";
import { createRepentanceAndRedemptionPassiveModule } from "#src/services/weapon/passives/createRepentanceAndRedemptionPassiveModule";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { getBuffs } from "#src/services/weapon/passives/getBuffs.test";
import { describe, expect, test } from "vitest";

describe(createRepentanceAndRedemptionPassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  // Synthetic params: five Elemental Mastery for two seconds on an Elemental Reaction, and a
  // Fifth ATK for three seconds on a Stellar Glimmer reaction
  const repentanceAndRedemptionPassiveModule = createRepentanceAndRedemptionPassiveModule([5, 2, 0.2, 3]);

  test("an Elemental Reaction the wielder triggers raises its Elemental Mastery by the rank's amount for the rank's seconds", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    repentanceAndRedemptionPassiveModule.onKitEvent?.(
      createReaction(wielder, enemy, ReactionType.Overloaded, Element.Pyro),
      context,
      wielder,
    );

    expect(getBuffs(context.kitEffectState.effects)).toStrictEqual([
      {
        amount: 5,
        attribute: Attribute.ElementalMastery,
        characterId: TRAVELER_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 2,
        source: REPENTANCE_AND_REDEMPTION_SOURCE,
      },
    ]);
  });

  test("a Stellar Glimmer reaction the wielder triggers raises its Elemental Mastery and its ATK by the rank's amounts for the rank's seconds", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    repentanceAndRedemptionPassiveModule.onKitEvent?.(
      createReaction(wielder, enemy, ReactionType.StellarSwirl, Element.Anemo),
      context,
      wielder,
    );

    expect(getBuffs(context.kitEffectState.effects)).toStrictEqual([
      {
        amount: 5,
        attribute: Attribute.ElementalMastery,
        characterId: TRAVELER_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 2,
        source: REPENTANCE_AND_REDEMPTION_SOURCE,
      },
      {
        amount: 0.2,
        attribute: Attribute.AttackPercent,
        characterId: TRAVELER_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 3,
        source: REPENTANCE_AND_REDEMPTION_SOURCE,
      },
    ]);
  });
});

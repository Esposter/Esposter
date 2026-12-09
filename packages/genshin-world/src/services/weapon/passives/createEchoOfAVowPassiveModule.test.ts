import type { Combatant } from "#src/models/kit/Combatant";

import { Attribute } from "#src/models/character/Attribute";
import { ReactionType } from "#src/models/combat/ReactionType";
import { Element } from "#src/models/shared/Element";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { ECHO_OF_A_VOW_SOURCE } from "#src/services/weapon/passives/constants";
import { createEchoOfAVowPassiveModule } from "#src/services/weapon/passives/createEchoOfAVowPassiveModule";
import { createReaction } from "#src/services/weapon/passives/createReaction.test";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { getBuffs } from "#src/services/weapon/passives/getBuffs.test";
import { describe, expect, test } from "vitest";

describe(createEchoOfAVowPassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  // Echo of a Vow with synthetic params: 50 Elemental Mastery for three seconds after a reaction, and 10% Stellar
  // Glimmer reaction DMG for two seconds after a Stellar Glimmer reaction
  const echoOfAVowPassiveModule = createEchoOfAVowPassiveModule([50, 0.1, 3, 2]);

  test("an Elemental Reaction the wielder causes raises its Elemental Mastery by the rank's amount for the rank's seconds", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    echoOfAVowPassiveModule.onKitEvent?.(
      createReaction(wielder, enemy, ReactionType.Overloaded, Element.Pyro),
      context,
      wielder,
    );

    expect(getBuffs(context.kitEffectState.effects)).toStrictEqual([
      {
        amount: 50,
        attribute: Attribute.ElementalMastery,
        characterId: TRAVELER_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 3,
        source: ECHO_OF_A_VOW_SOURCE,
      },
    ]);
  });

  test("a Stellar Glimmer reaction is an Elemental Reaction too, so it raises the Elemental Mastery and its Stellar Glimmer reaction DMG", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    echoOfAVowPassiveModule.onKitEvent?.(
      createReaction(wielder, enemy, ReactionType.StellarConduct, Element.Electro),
      context,
      wielder,
    );

    expect(getBuffs(context.kitEffectState.effects)).toStrictEqual([
      {
        amount: 50,
        attribute: Attribute.ElementalMastery,
        characterId: TRAVELER_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 3,
        source: ECHO_OF_A_VOW_SOURCE,
      },
      {
        amount: 0.1,
        attribute: Attribute.StellarGlimmerReactionDamageBonus,
        characterId: TRAVELER_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 2,
        source: ECHO_OF_A_VOW_SOURCE,
      },
    ]);
  });
});

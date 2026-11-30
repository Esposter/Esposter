import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import { ReactionType } from "#src/models/combat/ReactionType";
import { Element } from "#src/models/shared/Element";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { createReaction } from "#src/services/weapon/passives/createReaction.test";
import { createReactionAttackPassiveModule } from "#src/services/weapon/passives/createReactionAttackPassiveModule";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { getBuff } from "#src/services/weapon/passives/getBuff.test";
import { describe, expect, test } from "vitest";

describe(createReactionAttackPassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  // A passive naming Overloaded and a Pyro Swirl, at a synthetic half ATK percentage
  const reactionAttackPassiveModule = createReactionAttackPassiveModule(
    [{ reactionType: ReactionType.Overloaded }, { element: Element.Pyro, reactionType: ReactionType.Swirl }],
    [0.5],
  );

  test("a reaction the wielder triggers from the ones it names raises ATK by the rank's percentage", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    reactionAttackPassiveModule.onKitEvent?.(
      createReaction(wielder, enemy, ReactionType.Overloaded, Element.Pyro),
      context,
      wielder,
    );

    expect(getBuff(kitEffectState, Attribute.AttackPercent)?.amount).toBe(0.5);
  });

  test("a Swirl of an element the passive does not name raises nothing", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    reactionAttackPassiveModule.onKitEvent?.(
      createReaction(wielder, enemy, ReactionType.Swirl, Element.Hydro),
      context,
      wielder,
    );

    expect(getBuff(kitEffectState, Attribute.AttackPercent)).toBeUndefined();
  });
});

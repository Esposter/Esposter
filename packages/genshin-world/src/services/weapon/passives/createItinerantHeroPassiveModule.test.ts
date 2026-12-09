import type { Combatant } from "#src/models/kit/Combatant";

import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { createItinerantHeroPassiveModule } from "#src/services/weapon/passives/createItinerantHeroPassiveModule";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

const createEnemyStrikeLoss = () => ({
  bondOfLifeShare: 0,
  characterId: TRAVELER_CHARACTER_ID,
  healthShare: -0.1,
  healthShareBefore: 0.5,
  isFallRefused: false,
  kind: KitEventKind.HealthChanged,
  overflowHealthShare: 0,
});

describe(createItinerantHeroPassiveModule, () => {
  const wielder: Combatant = createWielderCombatant();
  // Itinerant Hero with synthetic params: 15% DMG, disabled for five seconds by taking DMG
  const itinerantHeroPassiveModule = createItinerantHeroPassiveModule([0.15]);

  test("the DMG bonus is priced on the wielder as a passive", () => {
    expect.hasAssertions();

    expect(itinerantHeroPassiveModule.getPassiveBonuses?.(wielder, 1, [], [])).toStrictEqual([
      { amount: 0.15, attribute: Attribute.AllDamageBonus },
    ]);
  });

  test("taking DMG takes the bonus off for five seconds, once however much DMG is taken", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    itinerantHeroPassiveModule.onKitEvent?.(createEnemyStrikeLoss(), context, wielder);
    itinerantHeroPassiveModule.onKitEvent?.(createEnemyStrikeLoss(), context, wielder);

    expect(
      context.kitEffectState.effects
        .filter((effect) => effect.kind === KitEffectKind.Buff)
        .map(({ amount, attribute, secondsRemaining }) => ({ amount, attribute, secondsRemaining })),
    ).toStrictEqual([{ amount: -0.15, attribute: Attribute.AllDamageBonus, secondsRemaining: 5 }]);
  });

  test("a loss another character caused takes nothing off", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    itinerantHeroPassiveModule.onKitEvent?.(
      { ...createEnemyStrikeLoss(), sourceCharacterId: OTHER_CHARACTER_ID },
      context,
      wielder,
    );

    expect(context.kitEffectState.effects).toStrictEqual([]);
  });
});

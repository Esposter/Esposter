import type { Combatant } from "#src/models/kit/Combatant";

import { KitEventKind } from "#src/models/kit/KitEventKind";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { countKitHolds } from "#src/services/kit/effects/countKitHolds";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { SUCCESSION_ENERGY_ID, SUCCESSION_ID } from "#src/services/weapon/passives/constants";
import { createIwakuraSuccessionPassiveModule } from "#src/services/weapon/passives/createIwakuraSuccessionPassiveModule";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

describe(createIwakuraSuccessionPassiveModule, () => {
  const wielder: Combatant = createWielderCombatant();
  // Iwakura Succession with synthetic params: seeds last twenty-four seconds, two at most, and a seed on a
  // Three-second cooldown, and four Energy a seed
  const iwakuraSuccessionPassiveModule = createIwakuraSuccessionPassiveModule([24, 2, 3, 4]);
  const SKILL_USED = { characterId: TRAVELER_CHARACTER_ID, kind: KitEventKind.SkillUsed };
  const BURST_USED = { characterId: TRAVELER_CHARACTER_ID, energyCost: 0, kind: KitEventKind.BurstUsed };

  test("a skill use gains a seed, and a second use inside the cooldown gains none", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    iwakuraSuccessionPassiveModule.onKitEvent?.(SKILL_USED, context, wielder);
    iwakuraSuccessionPassiveModule.onKitEvent?.(SKILL_USED, context, wielder);

    expect(countKitHolds(context.kitEffectState.effects, TRAVELER_CHARACTER_ID, SUCCESSION_ID)).toBe(1);
  });

  test("a seed is gained again after the cooldown, up to the maximum", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    for (let use = 0; use < 4; use++) {
      iwakuraSuccessionPassiveModule.onKitEvent?.(SKILL_USED, context, wielder);
      stepKitSeconds(context, 4.5);
    }

    expect(countKitHolds(context.kitEffectState.effects, TRAVELER_CHARACTER_ID, SUCCESSION_ID)).toBe(2);
  });

  test("a burst consumes the seeds, and their energy is given when the status it leaves expires", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    iwakuraSuccessionPassiveModule.onKitEvent?.(SKILL_USED, context, wielder);
    stepKitSeconds(context, 4.5);
    iwakuraSuccessionPassiveModule.onKitEvent?.(SKILL_USED, context, wielder);
    iwakuraSuccessionPassiveModule.onKitEvent?.(BURST_USED, context, wielder);

    expect(countKitHolds(context.kitEffectState.effects, TRAVELER_CHARACTER_ID, SUCCESSION_ID)).toBe(0);
    expect(findKitStatus(context.kitEffectState.effects, TRAVELER_CHARACTER_ID, SUCCESSION_ENERGY_ID)?.stacks).toBe(8);

    iwakuraSuccessionPassiveModule.onKitEvent?.(
      {
        effect: {
          characterId: TRAVELER_CHARACTER_ID,
          id: SUCCESSION_ENERGY_ID,
          kind: KitEffectKind.Status,
          secondsRemaining: 0,
          stacks: 8,
        },
        kind: KitEventKind.EffectExpired,
      },
      context,
      wielder,
    );

    expect(getPartyMember(context.party, TRAVELER_CHARACTER_ID).energy).toBe(8);
  });
});

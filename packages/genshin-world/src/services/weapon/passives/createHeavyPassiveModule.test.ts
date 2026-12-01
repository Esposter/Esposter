import type { Combatant } from "#src/models/kit/Combatant";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createHeavyPassiveModule } from "#src/services/weapon/passives/createHeavyPassiveModule";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);
const createNormalAttackLanded = () => ({
  action: takeOne(TRAVELER_KIT.normalAttacks, 0),
  kind: KitEventKind.NormalAttackLanded,
});

describe(createHeavyPassiveModule, () => {
  const wielder: Combatant = createWielderCombatant();
  // Heavy with synthetic params: the multiplier and the cooldown in seconds
  const heavyPassiveModule = createHeavyPassiveModule([1.4, 8]);

  test("a normal attack the active wielder lands queues one extra hit at the rank's multiplier", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    heavyPassiveModule.onKitEvent?.(createNormalAttackLanded(), context, wielder);

    const normalAttack = takeOne(TRAVELER_KIT.normalAttacks, 0);
    const hitArea = takeOne(normalAttack.hits, 0).hitArea;

    expect(context.strikes).toStrictEqual([
      {
        body: context.body,
        combatant: wielder,
        hit: { hitArea, hitmarkSeconds: 0, poiseDamage: 0, talentMultiplier: 1.4 },
      },
    ]);
  });

  test("a normal attack inside the rank's cooldown queues no second extra hit, and one after it queues another", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    heavyPassiveModule.onKitEvent?.(createNormalAttackLanded(), context, wielder);
    heavyPassiveModule.onKitEvent?.(createNormalAttackLanded(), context, wielder);

    expect(context.strikes).toHaveLength(1);

    stepKitSeconds(context, 8.1);
    heavyPassiveModule.onKitEvent?.(createNormalAttackLanded(), context, wielder);

    expect(context.strikes).toHaveLength(1);
  });
});

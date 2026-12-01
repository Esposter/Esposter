import type { Combatant } from "#src/models/kit/Combatant";
import type { KitHit } from "#src/models/kit/KitHit";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { AttackTag } from "#src/models/combat/AttackTag";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createArchersMessagePassiveModule } from "#src/services/weapon/passives/createArchersMessagePassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(createArchersMessagePassiveModule, () => {
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  // Archer's Message with synthetic params: an extra forced critical hit at the multiplier given, once
  // Every ten seconds
  const archersMessagePassiveModule = createArchersMessagePassiveModule([2]);
  const weakPointHit: KitHit = { ...TRAVELER_KIT.plungeCollision, weakPoint: true };
  const createDamageTaken = (attackTag: AttackTag, hit: KitHit) => ({
    ...createWeaponDamageTaken(wielder, attackTag, enemy),
    hit,
  });

  test("a charged attack's hit on a weak point queues one forced critical hit at the rank's multiplier on the enemy it struck", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    archersMessagePassiveModule.onKitEvent?.(
      createDamageTaken(AttackTag.ChargedAttack, weakPointHit),
      context,
      wielder,
    );

    expect(
      context.strikes.map(({ hit, target }) => ({
        isForcedCritical: hit.isForcedCritical,
        talentMultiplier: hit.talentMultiplier,
        target,
      })),
    ).toStrictEqual([{ isForcedCritical: true, talentMultiplier: 2, target: enemy }]);
  });

  test("a hit that is no charged attack, or lands on no weak point, queues no extra hit", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    archersMessagePassiveModule.onKitEvent?.(
      createDamageTaken(AttackTag.ChargedAttack, TRAVELER_KIT.plungeCollision),
      context,
      wielder,
    );
    archersMessagePassiveModule.onKitEvent?.(createDamageTaken(AttackTag.NormalAttack, weakPointHit), context, wielder);

    expect(context.strikes).toHaveLength(0);
  });

  test("a second proc waits out the rank's ten seconds", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    archersMessagePassiveModule.onKitEvent?.(
      createDamageTaken(AttackTag.ChargedAttack, weakPointHit),
      context,
      wielder,
    );
    archersMessagePassiveModule.onKitEvent?.(
      createDamageTaken(AttackTag.ChargedAttack, weakPointHit),
      context,
      wielder,
    );

    expect(context.strikes).toHaveLength(1);

    // A step clears the strikes queued before it, so each count below is the hits queued since the last step
    stepKitSeconds(context, 9);
    archersMessagePassiveModule.onKitEvent?.(
      createDamageTaken(AttackTag.ChargedAttack, weakPointHit),
      context,
      wielder,
    );

    expect(context.strikes).toHaveLength(0);

    stepKitSeconds(context, 1.1);
    archersMessagePassiveModule.onKitEvent?.(
      createDamageTaken(AttackTag.ChargedAttack, weakPointHit),
      context,
      wielder,
    );

    expect(context.strikes).toHaveLength(1);
  });
});

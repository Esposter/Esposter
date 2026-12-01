import type { Combatant } from "#src/models/kit/Combatant";

import { AttackTag } from "#src/models/combat/AttackTag";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createBathhousesHawksAndNarukamiPassiveModule } from "#src/services/weapon/passives/createBathhousesHawksAndNarukamiPassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWeaponEnemy } from "#src/services/weapon/passives/createWeaponEnemy.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { readElementalMastery } from "#src/services/weapon/passives/readElementalMastery.test";
import { describe, expect, test } from "vitest";

describe(createBathhousesHawksAndNarukamiPassiveModule, () => {
  // Bathhouses, Hawks, and Narukami with synthetic params: 50 Elemental Mastery for two seconds after a Swirl, 40 for
  // Three seconds after an Elemental Skill hit and 30 for four seconds after an Elemental Burst hit
  const bathhousesHawksAndNarukamiPassiveModule = createBathhousesHawksAndNarukamiPassiveModule([50, 40, 30, 2, 3, 4]);
  const enemy = createWeaponEnemy();
  const wielder: Combatant = createWielderCombatant();
  const createReactionTriggered = (reactionType: ReactionType, striker: Combatant) => ({
    enemy,
    kind: KitEventKind.ReactionTriggered,
    reactions: [{ reactionType }],
    striker,
  });

  test.each([ReactionType.Swirl, ReactionType.StellarSwirl])(
    "a %s its wielder triggers raises Elemental Mastery by the rank's amount for two seconds",
    (reactionType) => {
      expect.hasAssertions();

      const context = createKitTestContext(wielder);
      bathhousesHawksAndNarukamiPassiveModule.onKitEvent?.(
        createReactionTriggered(reactionType, wielder),
        context,
        wielder,
      );

      expect(readElementalMastery(context, wielder)).toBe(50);

      stepKitSeconds(context, 2.1);

      expect(readElementalMastery(context, wielder)).toBe(0);
    },
  );

  test("a Swirl another party member triggers raises nothing", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    bathhousesHawksAndNarukamiPassiveModule.onKitEvent?.(
      createReactionTriggered(ReactionType.Swirl, { ...wielder, characterId: OTHER_CHARACTER_ID }),
      context,
      wielder,
    );

    expect(readElementalMastery(context, wielder)).toBe(0);
  });

  test.each([
    [AttackTag.ElementalSkill, 40, 3],
    [AttackTag.ElementalBurst, 30, 4],
  ])(
    "a %s hit its wielder lands raises Elemental Mastery by the rank's amount for the rank's seconds",
    (attackTag, amount, seconds) => {
      expect.hasAssertions();

      const context = createKitTestContext(wielder);
      bathhousesHawksAndNarukamiPassiveModule.onKitEvent?.(
        createWeaponDamageTaken(wielder, attackTag, enemy),
        context,
        wielder,
      );

      expect(readElementalMastery(context, wielder)).toBe(amount);

      stepKitSeconds(context, seconds + 0.1);

      expect(readElementalMastery(context, wielder)).toBe(0);
    },
  );

  test("a normal attack hit raises nothing", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    bathhousesHawksAndNarukamiPassiveModule.onKitEvent?.(
      createWeaponDamageTaken(wielder, AttackTag.NormalAttack, enemy),
      context,
      wielder,
    );

    expect(readElementalMastery(context, wielder)).toBe(0);
  });
});

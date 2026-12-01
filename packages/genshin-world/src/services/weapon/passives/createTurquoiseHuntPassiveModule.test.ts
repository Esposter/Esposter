import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { AttackTag } from "#src/models/combat/AttackTag";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { createTurquoiseHuntPassiveModule } from "#src/services/weapon/passives/createTurquoiseHuntPassiveModule";
import { createWeaponDamageTaken } from "#src/services/weapon/passives/createWeaponDamageTaken.test";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(createTurquoiseHuntPassiveModule, () => {
  // Synthetic params, not the weapon's row: a stack for each Elemental Skill hit every quarter second, and three stacks
  // For a Burning or Burgeon a nearby party member triggers every second, a fifth Elemental Skill and Burst DMG per
  // Stack, lasting two seconds
  const turquoiseHuntPassiveModule = createTurquoiseHuntPassiveModule([0.25, 1, 0.2, 2, 4]);
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const wielder: Combatant = createWielderCombatant();
  const elementalSkillHit = createWeaponDamageTaken(wielder, AttackTag.ElementalSkill, enemy);
  const createReactionTriggered = (reactionType: ReactionType, striker: Combatant) => ({
    enemy,
    kind: KitEventKind.ReactionTriggered,
    reactions: [{ reactionType }],
    striker,
  });
  const getStrikeBonus = (context: KitContext, attackTag: AttackTag) =>
    turquoiseHuntPassiveModule.getStrikeDamageBonus?.(
      createKitStrike(wielder, attackTag),
      enemy,
      context.party,
      context.kitEffectState.effects,
    );

  test("an Elemental Skill hit gains a stack that raises Elemental Skill and Burst DMG, and a normal attack is not raised", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    turquoiseHuntPassiveModule.onKitEvent?.(elementalSkillHit, context, wielder);

    expect(getStrikeBonus(context, AttackTag.ElementalSkill)).toBe(0.2);
    expect(getStrikeBonus(context, AttackTag.ElementalBurst)).toBe(0.2);
    expect(getStrikeBonus(context, AttackTag.NormalAttack)).toBe(0);
  });

  test("a second Elemental Skill hit inside the quarter second gains no stack, and the stack ends after two seconds", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    turquoiseHuntPassiveModule.onKitEvent?.(elementalSkillHit, context, wielder);
    turquoiseHuntPassiveModule.onKitEvent?.(elementalSkillHit, context, wielder);

    expect(getStrikeBonus(context, AttackTag.ElementalSkill)).toBe(0.2);

    stepKitSeconds(context, 2.1);

    expect(getStrikeBonus(context, AttackTag.ElementalSkill)).toBe(0);
  });

  test("a Burning triggered by a nearby party member gains the wielder three stacks", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    turquoiseHuntPassiveModule.onKitEvent?.(
      createReactionTriggered(ReactionType.Burning, { ...wielder, characterId: OTHER_CHARACTER_ID }),
      context,
      wielder,
    );

    expect(getStrikeBonus(context, AttackTag.ElementalSkill)).toBe(0.2 * 3);
  });

  test("a Burning the wielder itself triggers gains no stacks", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    turquoiseHuntPassiveModule.onKitEvent?.(createReactionTriggered(ReactionType.Burning, wielder), context, wielder);

    expect(getStrikeBonus(context, AttackTag.ElementalSkill)).toBe(0);
  });
});

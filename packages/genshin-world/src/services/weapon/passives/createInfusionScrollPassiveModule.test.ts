import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { readBuffTuples } from "#src/services/kit/readBuffTuples.test";
import { stepKitSeconds } from "#src/services/kit/stepKitSeconds.test";
import { ELEMENTAL_DAMAGE_BONUS_ATTRIBUTES } from "#src/services/weapon/passives/constants";
import { createInfusionScrollPassiveModule } from "#src/services/weapon/passives/createInfusionScrollPassiveModule";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { getBuff } from "#src/services/weapon/passives/getBuff.test";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe(createInfusionScrollPassiveModule, () => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const wielder: Combatant = createWielderCombatant();
  // Infusion Scroll with synthetic params, which reads its per-stack bonus from the first number
  const infusionScrollPassiveModule = createInfusionScrollPassiveModule([0.1]);

  const createReaction = (striker: Combatant) => ({
    enemy,
    kind: KitEventKind.ReactionTriggered,
    reactions: [{ element: Element.Pyro, reactionType: ReactionType.Melt }],
    striker,
  });

  test("a reaction the wielder triggers gives every element its bonus at one stack", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    infusionScrollPassiveModule.onKitEvent?.(createReaction(wielder), context, wielder);

    expect(readBuffTuples(kitEffectState.effects)).toStrictEqual(
      ELEMENTAL_DAMAGE_BONUS_ATTRIBUTES.map((attribute) => [attribute, 0.1, 10]),
    );
  });

  test("a second reaction stacks the bonus to two, and a third holds it there", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    infusionScrollPassiveModule.onKitEvent?.(createReaction(wielder), context, wielder);
    infusionScrollPassiveModule.onKitEvent?.(createReaction(wielder), context, wielder);

    expect(getBuff(kitEffectState, Attribute.PyroDamageBonus)?.amount).toBe(0.2);

    infusionScrollPassiveModule.onKitEvent?.(createReaction(wielder), context, wielder);

    expect(getBuff(kitEffectState, Attribute.PyroDamageBonus)?.amount).toBe(0.2);
  });

  test("a reaction another character triggers gives nothing", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    const other: Combatant = { ...wielder, characterId: OTHER_CHARACTER_ID };
    infusionScrollPassiveModule.onKitEvent?.(createReaction(other), context, wielder);

    expect(kitEffectState.effects).toStrictEqual([]);
  });

  test("the bonus ends ten seconds after its last reaction", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    const context = createKitTestContext(wielder, { kitEffectState });
    infusionScrollPassiveModule.onKitEvent?.(createReaction(wielder), context, wielder);
    stepKitSeconds(context, 10);

    expect(getBuff(kitEffectState, Attribute.PyroDamageBonus)).toBeUndefined();
  });
});

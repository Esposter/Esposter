import type { Combatant } from "#src/models/kit/Combatant";
import type { Kit } from "#src/models/kit/Kit";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Attribute } from "#src/models/character/Attribute";
import { ReactionType } from "#src/models/combat/ReactionType";
import { Element } from "#src/models/shared/Element";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { createReaction } from "#src/services/weapon/passives/createReaction.test";
import { createSolemnSilencePassiveModule } from "#src/services/weapon/passives/createSolemnSilencePassiveModule";
import { createWielderCombatant } from "#src/services/weapon/passives/createWielderCombatant.test";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(createSolemnSilencePassiveModule, () => {
  const MOONSIGN_KIT: Kit = { ...TRAVELER_KIT, moonsignBenediction: { lunarReactionTypes: [] } };
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  const wielder: Combatant = createWielderCombatant();
  // Synthetic params, not the weapon's row: a quarter Max HP for three seconds after a reaction, and half more under
  // Ascendant Gleam
  const solemnSilencePassiveModule = createSolemnSilencePassiveModule([0.25, 3, 0.5, 0]);

  test("a reaction the wielder causes raises its Max HP by the rank's percentage for the rank's seconds", () => {
    expect.hasAssertions();

    const context = createKitTestContext(wielder);
    solemnSilencePassiveModule.onKitEvent?.(
      createReaction(wielder, enemy, ReactionType.Overloaded, Element.Pyro),
      context,
      wielder,
    );

    expect(context.kitEffectState.effects).toStrictEqual([
      {
        amount: 0.25,
        attribute: Attribute.HealthPercent,
        characterId: TRAVELER_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 3,
        source: "solemnSilence",
      },
    ]);
  });

  test("under Ascendant Gleam the wielder's Max HP is raised by the rank's moonsign percentage more", () => {
    expect.hasAssertions();

    const moonsignWielder = { ...wielder, kit: MOONSIGN_KIT };
    const context = createKitTestContext(moonsignWielder, {
      characterIdCombatantMap: new Map([
        [OTHER_CHARACTER_ID, { ...wielder, characterId: OTHER_CHARACTER_ID, kit: MOONSIGN_KIT }],
        [TRAVELER_CHARACTER_ID, moonsignWielder],
      ]),
      party: createParty([TRAVELER_CHARACTER_ID, OTHER_CHARACTER_ID]),
    });
    solemnSilencePassiveModule.onKitEvent?.(
      createReaction(moonsignWielder, enemy, ReactionType.Overloaded, Element.Pyro),
      context,
      moonsignWielder,
    );

    expect(context.kitEffectState.effects).toStrictEqual([
      {
        amount: 0.75,
        attribute: Attribute.HealthPercent,
        characterId: TRAVELER_CHARACTER_ID,
        kind: KitEffectKind.Buff,
        secondsRemaining: 3,
        source: "solemnSilence",
      },
    ]);
  });
});

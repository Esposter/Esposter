import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { AttackTag } from "#src/models/combat/AttackTag";
import { StellarReactionType } from "#src/models/combat/StellarReactionType";
import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";
import { Element } from "#src/models/shared/Element";
import { DISENCHANTMENT_IN_DEEP_SHADOW_ARTIFACT_SET_ID } from "#src/services/artifact/constants";
import { createDisenchantmentInDeepShadowSetModule } from "#src/services/artifact/sets/createDisenchantmentInDeepShadowSetModule";
import { getArtifactSetBonus } from "#src/services/artifact/sets/getArtifactSetBonus.test";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { readStatTables } from "#src/services/character/readStatTables";
import { addSuperconductStatus } from "#src/services/enemy/addSuperconductStatus";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitStrike } from "#src/services/kit/createKitStrike.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { getPassiveKit } from "#src/services/kit/getPassiveKit";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const statTables = await readStatTables(GAME_DATA_LOCAL_BASE_URL);
const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(createDisenchantmentInDeepShadowSetModule, () => {
  const wearer = createKitCombatant(
    TRAVELER_CHARACTER_ID,
    getPassiveKit(KIT, [
      createDisenchantmentInDeepShadowSetModule(
        getArtifactSetBonus(statTables, DISENCHANTMENT_IN_DEEP_SHADOW_ARTIFACT_SET_ID, 4),
      ),
    ]),
  );

  test("the wearer's own Superconduct reaction DMG is raised by 80%, and another member's is not", () => {
    expect.hasAssertions();

    const other = createKitCombatant(OTHER_CHARACTER_ID, KIT);
    const party = createParty([TRAVELER_CHARACTER_ID, OTHER_CHARACTER_ID]);
    const context = createKitTestContext(wearer, {
      characterIdCombatantMap: new Map([
        [OTHER_CHARACTER_ID, other],
        [TRAVELER_CHARACTER_ID, wearer],
      ]),
      party,
    });
    const reactionType = TransformativeReactionType.Superconduct;
    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

    expect(
      wearer.kit.getPartyReactionBonus?.(
        wearer,
        { combatant: wearer, element: Element.Cryo, enemy, reactionType },
        context,
      )?.damageBonus,
    ).toBeCloseTo(0.8);
    expect(
      wearer.kit.getPartyReactionBonus?.(
        wearer,
        { combatant: other, element: Element.Cryo, enemy, reactionType },
        context,
      )?.damageBonus ?? 0,
    ).toBe(0);
  });

  test("the wearer's own Stellar-Conduct reaction DMG is raised by the set's third param", () => {
    expect.hasAssertions();

    const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

    expect(
      wearer.kit.getPartyReactionBonus?.(
        wearer,
        { combatant: wearer, element: Element.Cryo, enemy, reactionType: StellarReactionType.StellarConduct },
        createKitTestContext(wearer),
      )?.damageBonus,
    ).toBe(takeOne(getArtifactSetBonus(statTables, DISENCHANTMENT_IN_DEEP_SHADOW_ARTIFACT_SET_ID, 4).params, 2));
  });

  test("the wearer's attacks on an enemy under Superconduct gain 16% CRIT Rate, and on any other enemy gain none", () => {
    expect.hasAssertions();

    const party = createParty([TRAVELER_CHARACTER_ID]);
    const kitEffectState: KitEffectState = { effects: [] };
    const strike = createKitStrike(wearer, AttackTag.NormalAttack);
    const plainEnemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    const superconductedEnemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
    addSuperconductStatus(superconductedEnemy);

    expect(wearer.kit.getStrikeCriticalRateBonus?.(strike, plainEnemy, party, kitEffectState.effects)).toBe(0);
    expect(
      wearer.kit.getStrikeCriticalRateBonus?.(strike, superconductedEnemy, party, kitEffectState.effects),
    ).toBeCloseTo(0.16);
  });
});

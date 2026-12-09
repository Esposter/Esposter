import type { Reaction } from "#src/models/combat/Reaction";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { ReactionType } from "#src/models/combat/ReactionType";
import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";
import { DendroCoreKind } from "#src/models/kit/DendroCoreKind";
import { Element } from "#src/models/shared/Element";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import {
  DENDRO_CORE_DROP_SECONDS,
  DENDRO_CORE_LIFETIME_SECONDS,
  MAX_DENDRO_CORE_COUNT,
} from "#src/services/combat/dendroCore/constants";
import { ENEMY_CAPSULE_RADIUS, ENEMY_DROP_OFFSET } from "#src/services/enemy/constants";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { addDendroCores } from "#src/services/kit/addDendroCores";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { createKitEnemy } from "#src/services/kit/createKitEnemy.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { GOLDEN_CHALICE_BOUNTY_STATUS_ID } from "#src/services/party/constants";
import { describe, expect, test } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);

describe(addDendroCores, () => {
  const LEVEL = 90;
  const combatant = createKitCombatant(TRAVELER_CHARACTER_ID, TRAVELER_KIT, { level: LEVEL });
  const enemy = createKitEnemy(enemyTables, { x: 3, z: 4 });
  const bloom: Reaction = { reactionType: ReactionType.Bloom };
  const dropPosition = { x: 3 + ENEMY_CAPSULE_RADIUS + ENEMY_DROP_OFFSET, z: expect.closeTo(4) };

  test("leaves a Bloom's core out from the enemy's edge, bursting as Bloom six seconds after it stands", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    addDendroCores(
      kitEffectState,
      enemy,
      combatant,
      [{ element: Element.Hydro, reactionType: ReactionType.Swirl }, bloom],
      () => 0.25,
    );

    expect(kitEffectState.effects).toStrictEqual([
      {
        characterId: TRAVELER_CHARACTER_ID,
        coreKind: DendroCoreKind.Bloom,
        kind: KitEffectKind.DendroCore,
        position: dropPosition,
        reactionType: TransformativeReactionType.Bloom,
        secondsRemaining: DENDRO_CORE_DROP_SECONDS + DENDRO_CORE_LIFETIME_SECONDS,
      },
    ]);
  });

  test("leaves a Lunar-Bloom the same core as a Bloom, bursting as Bloom", () => {
    expect.hasAssertions();

    const bloomState: KitEffectState = { effects: [] };
    const lunarBloomState: KitEffectState = { effects: [] };
    addDendroCores(bloomState, enemy, combatant, [bloom], () => 0);
    addDendroCores(lunarBloomState, enemy, combatant, [{ reactionType: ReactionType.LunarBloom }], () => 0);

    expect(lunarBloomState.effects).toStrictEqual(bloomState.effects);
  });

  test.each<[string, number, DendroCoreKind, number]>([
    ["a Bountiful Core, bursting 0.4 seconds on, under Golden Chalice's Bounty", 30, DendroCoreKind.Bountiful, 0.4],
    [
      "a Bloom core once the Golden Chalice's Bounty has run out",
      0,
      DendroCoreKind.Bloom,
      DENDRO_CORE_DROP_SECONDS + DENDRO_CORE_LIFETIME_SECONDS,
    ],
  ])("leaves a Bloom's core as %s", (_title, bountySecondsRemaining, coreKind, secondsRemaining) => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = {
      effects: [
        {
          characterId: TRAVELER_CHARACTER_ID,
          id: GOLDEN_CHALICE_BOUNTY_STATUS_ID,
          kind: KitEffectKind.Status,
          secondsRemaining: bountySecondsRemaining,
        },
      ],
    };
    addDendroCores(kitEffectState, enemy, combatant, [bloom], () => 0.25);

    expect(kitEffectState.effects.filter(({ kind }) => kind === "dendroCore")).toStrictEqual([
      {
        characterId: TRAVELER_CHARACTER_ID,
        coreKind,
        kind: KitEffectKind.DendroCore,
        position: dropPosition,
        reactionType: TransformativeReactionType.Bloom,
        secondsRemaining,
      },
    ]);
  });

  test("bursts every core past the newest five as the newest stands", () => {
    expect.hasAssertions();

    const kitEffectState: KitEffectState = { effects: [] };
    for (let index = 0; index <= MAX_DENDRO_CORE_COUNT; index += 1)
      addDendroCores(kitEffectState, enemy, combatant, [bloom], () => 0);

    expect(kitEffectState.effects.map(({ secondsRemaining }) => secondsRemaining)).toStrictEqual([
      DENDRO_CORE_DROP_SECONDS,
      ...Array.from({ length: MAX_DENDRO_CORE_COUNT }, () => DENDRO_CORE_DROP_SECONDS + DENDRO_CORE_LIFETIME_SECONDS),
    ]);
  });
});

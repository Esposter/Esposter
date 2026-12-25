import type { StatTables } from "#src/models/character/StatTables";
import type { EnemyTables } from "#src/models/enemy/EnemyTables";
import type { Kit } from "#src/models/kit/Kit";
import type { KitHit } from "#src/models/kit/KitHit";
import type { InputState } from "genshin-engine";

import { createCharacter } from "#src/services/character/createCharacter";
import { WORLD_RANDOM_SEED } from "#src/services/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { createCombatant } from "#src/services/kit/createCombatant";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { createParty } from "#src/services/party/createParty";
import { createWorldParty } from "#src/services/party/createWorldParty";
import { getActiveCharacterId } from "#src/services/party/getActiveCharacterId";
import { getElementalResonances } from "#src/services/party/getElementalResonances";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { InvalidOperationError, Operation } from "@esposter/shared";
import {
  createCharacterController,
  createGroundQuery,
  createIdleInputState,
  createLandmarkCollider,
  createSeededRandom,
  STAMINA_MAX,
} from "genshin-engine";
import { Vector3 } from "three";
import { describe } from "vitest";

// The team standing at the origin, built fresh for one minute: a replay mutates everything it is handed, so each run
// Gets its own, and a bench builds it outside the timing
export const createScriptedMinute = ({
  characterIdKitMap,
  enemyTables,
  isInCombat,
  statTables,
}: {
  characterIdKitMap: ReadonlyMap<number, Kit>;
  enemyTables: EnemyTables;
  isInCombat: boolean;
  statTables: StatTables;
}) => {
  const { characterDataMap } = statTables;
  const characterIds = [...characterIdKitMap.keys()];
  const elementalResonances = getElementalResonances(
    characterIds.flatMap((characterId) => {
      const element = characterDataMap.get(characterId)?.element;
      return element ? [element] : [];
    }),
  );
  const characterIdCombatantMap = new Map(
    Array.from(characterIdKitMap, ([characterId, kit]) => [
      characterId,
      createCombatant(createCharacter(characterId, characterDataMap), kit, elementalResonances, statTables),
    ]),
  );
  const party = createWorldParty(createParty(characterIds));
  if (isInCombat)
    for (const [characterId, { kit }] of characterIdCombatantMap)
      getPartyMember(party, characterId).energy = kit.burstEnergyCost;
  // The enemies in reach stand at level 90, so each outlasts the minute's strikes
  const enemyMap = new Map(
    (isInCombat
      ? [
          { x: 0, z: -1 },
          { x: -1, z: -1.5 },
          { x: 1, z: -1.5 },
        ]
      : []
    ).map((position, index) => {
      const id = String(index);
      return [id, createEnemy(enemyTables, [], { ...ENEMY_CAMP_MEMBER, id, level: 90, position }, "")];
    }),
  );
  const ground = createGroundQuery(
    () => 0,
    () => -1,
  );
  const characterController = createCharacterController({
    ground,
    landmarkCollider: createLandmarkCollider(),
    position: new Vector3(),
    staminaMaximum: STAMINA_MAX,
  });
  // The body stands still, so the input it steps on holds nothing
  const inputState: InputState = createIdleInputState();
  const startingCombatant = characterIdCombatantMap.get(getActiveCharacterId(party));
  if (!startingCombatant)
    throw new InvalidOperationError(Operation.Read, createScriptedMinute.name, `${getActiveCharacterId(party)}`);
  const context = createKitTestContext(startingCombatant, {
    characterIdCombatantMap,
    enemyMap,
    enemyTables,
    party,
    random: createSeededRandom(WORLD_RANDOM_SEED),
  });
  const landedHits: KitHit[] = [];
  return {
    characterController,
    characterDataMap,
    characterIds,
    context,
    ground,
    inputState,
    isInCombat,
    landedHits,
    party,
  };
};

describe.todo("createScriptedMinute");

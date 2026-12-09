import type { KitTaunt } from "#src/models/kit/KitTaunt";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { computeCharacterAttributes } from "#src/services/character/computeCharacterAttributes";
import { AMBER_CHARACTER_ID } from "#src/services/kit/characters/amberKit";
import { createKitBody } from "#src/services/kit/createKitBody";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { describe } from "vitest";

const AMBER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, AMBER_CHARACTER_ID);

// Amber's Baron Bunny at the origin, with its health and seconds and the explosion it carries
export const createKitTaunt = (health: number, secondsRemaining: number): KitTaunt => ({
  body: createKitBody({ x: 0, z: 0 }),
  combatant: {
    ascension: 0,
    attributes: computeCharacterAttributes([]),
    characterId: AMBER_CHARACTER_ID,
    constellationCount: 0,
    elementalResonances: [],
    kit: AMBER_KIT,
    level: 90,
  },
  explosion: {
    hitArea: { angle: 2 * Math.PI, height: 2, radius: 3 },
    hitmarkSeconds: 0,
    poiseDamage: 260,
    talentMultiplier: 1.232,
  },
  health,
  kind: KitEffectKind.Taunt,
  secondsRemaining,
});

describe.todo("createKitTaunt");

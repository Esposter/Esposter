import type { KitTaunt } from "#src/models/kit/KitTaunt";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { AMBER_CHARACTER_ID } from "#src/services/kit/characters/amberKit";
import { createKitBody } from "#src/services/kit/createKitBody";
import { createKitCombatant } from "#src/services/kit/createKitCombatant.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { describe } from "vitest";

const AMBER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, AMBER_CHARACTER_ID);

// Amber's Baron Bunny at the origin, with its health and seconds and the explosion it carries
export const createKitTaunt = (health: number, secondsRemaining: number): KitTaunt => ({
  body: createKitBody({ x: 0, z: 0 }),
  combatant: createKitCombatant(AMBER_CHARACTER_ID, AMBER_KIT, { level: 90 }),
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

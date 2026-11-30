import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffect } from "#src/models/kit/KitEffect";

import { findLiveMelodyLoop } from "#src/services/kit/characters/barbara/findLiveMelodyLoop";

export const checkIsMelodyLoopLive = (striker: Combatant, effects: readonly KitEffect[]): boolean =>
  findLiveMelodyLoop(striker, effects) !== undefined;

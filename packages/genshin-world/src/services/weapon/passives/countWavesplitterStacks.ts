import type { KitEffect } from "#src/models/kit/KitEffect";

import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { WAVESPLITTER_ID } from "#src/services/weapon/passives/constants";

export const countWavesplitterStacks = (effects: readonly KitEffect[], characterId: number): number =>
  findKitStatus(effects, characterId, WAVESPLITTER_ID)?.stacks ?? 0;

import type { ContentSyncEffect } from "#src/models/resource/contentSync/ContentSyncEffect";
import type { ContentSyncEffectRunner } from "#src/models/resource/contentSync/ContentSyncEffectRunner";

import { ContentSyncEffectType } from "#src/models/resource/contentSync/ContentSyncEffect";
import { runContentSyncEffect } from "#src/services/resource/contentSync/runContentSyncEffect";

// An opening the blade has moved on from has no screen to read into or ask for content, so only its sends still run
export const runContentSyncEffects = async (
  syncOpening: symbol,
  currentOpening: symbol,
  effects: ContentSyncEffect[],
  runner: ContentSyncEffectRunner,
) => {
  const runnableEffects =
    syncOpening === currentOpening ? effects : effects.filter(({ type }) => type === ContentSyncEffectType.Send);
  /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Order is the contract: an effect acts on what the
     one before it left */
  for (const effect of runnableEffects) await runContentSyncEffect(syncOpening, effect, runner);
};

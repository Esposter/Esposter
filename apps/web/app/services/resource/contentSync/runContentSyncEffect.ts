import type { ContentSyncEffect } from "#src/models/resource/contentSync/ContentSyncEffect";
import type { ContentSyncEffectRunner } from "#src/models/resource/contentSync/ContentSyncEffectRunner";

import { ContentSyncEffectType } from "#src/models/resource/contentSync/ContentSyncEffect";
import { ResourceContentHookMap } from "#src/services/resource/ResourceContentHookMap";
import { exhaustiveGuard } from "@esposter/shared";

// Runs one effect the reducer asked for, against the runner the store supplies. A read applies its own content before
// Its effects reach here, so ApplyRead has nothing left to run
export const runContentSyncEffect = async (
  syncOpening: symbol,
  effect: ContentSyncEffect,
  runner: ContentSyncEffectRunner,
) => {
  switch (effect.type) {
    case ContentSyncEffectType.ApplyRead:
      return;
    case ContentSyncEffectType.ReadContent:
      await runner.adoptContent();
      return;
    case ContentSyncEffectType.ReadRow:
      await runner.readRow();
      return;
    case ContentSyncEffectType.RequestSave: {
      const resourceType = runner.getResourceType();
      if (resourceType) await ResourceContentHookMap.Keep.run(resourceType);
      return;
    }
    case ContentSyncEffectType.Send:
      runner.send(syncOpening, effect.snapshot, effect.version);
      return;
    default:
      exhaustiveGuard(effect);
  }
};

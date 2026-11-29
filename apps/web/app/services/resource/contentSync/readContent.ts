import type { ContentBase } from "#src/models/resource/contentSync/ContentBase";
import type { ContentSyncTransition } from "#src/models/resource/contentSync/ContentSyncTransition";

import { ContentSyncEffectType } from "#src/models/resource/contentSync/ContentSyncEffect";
import { ContentSyncKind } from "#src/models/resource/contentSync/ContentSyncKind";

export const readContent = (base: ContentBase, remoteVersion: number): ContentSyncTransition => ({
  effects: [{ type: ContentSyncEffectType.ReadContent }],
  state: { base, kind: ContentSyncKind.Adopting, remoteVersion },
});

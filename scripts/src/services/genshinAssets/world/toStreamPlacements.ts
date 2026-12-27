import type { WorldPlacement } from "#src/models/genshinAssets/world/WorldPlacement";

import { parseSceneTagChunks } from "#src/services/genshinAssets/world/parseSceneTagChunks";
import { parseStreamingIndex } from "#src/services/genshinAssets/world/parseStreamingIndex";
import { parseStreamingPlacements } from "#src/services/genshinAssets/world/parseStreamingPlacements";
import { splitStreamingChunks } from "#src/services/genshinAssets/world/splitStreamingChunks";

// What a stream places while the scene tags given hold, from its StreamGen blob and the index of its chunks: every
// Chunk but those its cells set aside for the tags' other states, so an event's props and the two sides of a quest
// Never stand at once
export const toStreamPlacements = (
  blobBytes: Buffer,
  indexBytes: Buffer,
  heldSceneTagIds: ReadonlySet<number>,
): WorldPlacement[] => {
  const chunks = splitStreamingChunks(blobBytes, parseStreamingIndex(indexBytes));
  const absentHashes = new Set(
    chunks
      .flatMap(({ bytes }) => parseSceneTagChunks(bytes))
      .flatMap(({ heldHashes, tagId, unheldHashes }) => (heldSceneTagIds.has(tagId) ? unheldHashes : heldHashes)),
  );
  return chunks.flatMap(({ bytes, hash }) => (absentHashes.has(hash) ? [] : parseStreamingPlacements(bytes)));
};

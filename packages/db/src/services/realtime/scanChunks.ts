import type { ChunkScan } from "#src/models/realtime/ChunkScan";

import { computeAliasDeclarations } from "#src/services/realtime/computeAliasDeclarations";
import { computeDepths } from "#src/services/realtime/computeDepths";

export const scanChunks = (chunks: unknown[]): ChunkScan => {
  const depths = computeDepths(chunks);
  return { declarations: computeAliasDeclarations(chunks, depths), depths };
};

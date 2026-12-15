import type { knockers, participants } from "@esposter/db-schema";

// A connection's row as a member is shown it: its columns and version, without the session it joined or knocked under
export const rowColumns = (table: typeof knockers | typeof participants) => ({
  deletedAt: table.deletedAt,
  id: table.id,
  image: table.image,
  isCameraEnabled: table.isCameraEnabled,
  isHandRaised: table.isHandRaised,
  isMuted: table.isMuted,
  name: table.name,
  userId: table.userId,
  version: table.version,
});

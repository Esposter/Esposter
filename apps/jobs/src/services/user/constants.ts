import { StorageBucket } from "@esposter/db-schema";
import { KIBIBYTE } from "@esposter/shared";

export const DATA_EXPORT_CONTENT_TYPE = "application/zip";
// R2 takes a stream of unknown length only as a multipart upload.
// The archive's length is not known until its last entry is written.
// Every part but the last is at least this large, which is R2's minimum for a part.
export const MIN_UPLOAD_PART_BYTES = 5 * KIBIBYTE * KIBIBYTE;
// The game buckets that hold a person's save, keyed by the game name the archive's saves entry is named after
export const SAVE_GAME_BUCKETS = {
  clicker: StorageBucket.ClickerAssets,
  dungeons: StorageBucket.UserAssets,
  genshin: StorageBucket.GenshinAssets,
} as const satisfies Record<string, StorageBucket>;

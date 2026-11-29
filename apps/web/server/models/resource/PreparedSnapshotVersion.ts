import type { WrittenVersion } from "keyframe-store";

export interface PreparedSnapshotVersion {
  assetHashes: Set<string>;
  summary: string;
  writtenVersion: WrittenVersion;
}

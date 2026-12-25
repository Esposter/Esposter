import type { HostedAssetPublication } from "#src/models/hostedAssets/HostedAssetPublication";

// What a builder returns: the notes its step reports, the records it publishes under their keys, and the collections it
// Publishes as an index each, every entry a record of its own. A key it retires leaves the lock with the publish, and
// Its object stays stored until a prune finds no live lock naming it
export interface GameDataBuild {
  indexes?: HostedAssetPublication["indexes"];
  notes: string[];
  objects: HostedAssetPublication["objects"];
  retired?: string[];
}

import type { HostedAssetFilesSource } from "#src/models/hostedAssets/HostedAssetFilesSource";
import type { HostedAssetSourceKind } from "#src/models/hostedAssets/HostedAssetSourceKind";
import type { StorageBucket } from "@esposter/db-schema";

// A product whose objects are stored once: in each environment's bucket of the shared hosted bucket, or, for one that
// Is too large for the free tier and the same in every environment, in one Hugging Face repository both read
export type HostedAssetProduct = (
  | { bucket: StorageBucket; huggingFaceRepository?: never }
  | { bucket?: never; huggingFaceRepository: string }
) &
  HostedAssetProductBase;
interface HostedAssetProductBase {
  // The committed lock that names the product's objects, from the repository root as git names it
  lockRepositoryPath: string;
  // The name the tools address the product by, on the command line and in the keys a lock renders under
  name: string;
  // The scopes its lock entries sit under, each the top-level prefix of an object's key. No two products share a scope
  scopes: readonly string[];
  // A records product's objects are published by its own commands, and a files product's are the files of a repository
  // Folder
  source: { kind: typeof HostedAssetSourceKind.Records } | HostedAssetFilesSource;
}

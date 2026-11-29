import type { ResourceVersionInResource } from "@esposter/db-schema";

export const getNamedHashes = (versions: Pick<ResourceVersionInResource, "baseHash" | "hash">[]) =>
  versions.flatMap(({ baseHash, hash }) => (baseHash ? [hash, baseHash] : [hash]));

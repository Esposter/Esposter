import type { Manifest } from "#src/models/fleet/data/Manifest";

import { assertEveryPath } from "#src/services/fleet/data/assertEveryPath";
import { checkIsContainedPath } from "#src/services/fleet/data/checkIsContainedPath";
import { InvalidOperationError, jsonDateParse, Operation } from "@esposter/shared";

// A manifest a peer printed, checked as a map from directory to digest before any of it is trusted, with every
// Directory in it held inside the parity directory
export const parseManifest = (text: string): Manifest => {
  const value: unknown = jsonDateParse(text);
  if (typeof value !== "object" || value === null || Array.isArray(value))
    throw new InvalidOperationError(Operation.Read, "manifest", "the peer's manifest is not a directory map");
  assertEveryPath(Object.keys(value), checkIsContainedPath, "is not a directory inside the parity directory");
  const manifest: Manifest = {};
  for (const [directory, digest] of Object.entries(value)) {
    if (typeof digest !== "string")
      throw new InvalidOperationError(Operation.Read, "manifest", `the digest of ${directory} is not a string`);
    manifest[directory] = digest;
  }
  return manifest;
};

import type { DirectoryListing } from "#src/models/fleet/data/DirectoryListing";

import { directoryListingSchema } from "#src/models/fleet/data/DirectoryListing";
import { checkIsContainedPath } from "#src/services/fleet/data/checkIsContainedPath";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation } from "@esposter/shared";

// One line of a peer's listing, checked before its files are compared with this machine's, and a directory outside the
// Parity directory refused before this machine reads it
export const parseDirectoryListing = (line: string): DirectoryListing => {
  const result = directoryListingSchema.safeParse(parseMachineJson(line));
  if (!result.success || !checkIsContainedPath(result.data.directory))
    throw new InvalidOperationError(Operation.Read, "listing", "the peer's listing line is malformed");
  return result.data;
};

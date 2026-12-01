import { toRepositoryPath } from "#src/services/shared/toRepositoryPath";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { existsSync } from "node:fs";

// A reference's committed file at a path, which must be on disk.
// One missing is refused with the path to add it at, and the advice that says how.
export const requireCommittedFile = (referenceId: string, path: string, kind: string, advice: string): string => {
  if (!existsSync(path))
    throw new InvalidOperationError(
      Operation.Read,
      referenceId,
      `has no committed ${kind} at ${toRepositoryPath(path)}: ${advice}`,
    );
  return path;
};

import type { ReferenceFilePlan } from "#src/models/genshinParity/reference/ReferenceFilePlan";

import { readReferenceFiles } from "#src/services/genshinParity/reference/readReferenceFiles";
import { ParityReferenceMap } from "#src/services/genshinParity/shared/ParityReferenceMap";
import { InvalidOperationError, Operation } from "@esposter/shared";

// Index the fixture plan once for a batch. File existence is still checked at the time of use.
let index: { files: readonly ReferenceFilePlan[]; paths: Map<string, string> } | undefined;

// Where a reference's committed image is planned to sit, whether or not a file is there yet.
// A command that reports a missing image reads this path and checks it itself
export const getPlannedReferencePath = async (referenceId: string): Promise<string> => {
  const files = await readReferenceFiles();
  if (index?.files !== files) index = { files, paths: new Map(files.map(({ id, path }) => [id, path])) };
  const path = index.paths.get(referenceId);
  if (path === undefined)
    throw new InvalidOperationError(
      Operation.Read,
      referenceId,
      ParityReferenceMap[referenceId] === undefined
        ? "is not a reference in ParityReferenceMap"
        : "is a pending reference, so it has no image to read",
    );
  return path;
};

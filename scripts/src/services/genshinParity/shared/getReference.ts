import type { ParityReference } from "#src/models/genshinParity/shared/ParityReference";

import { ParityReferenceMap } from "#src/services/genshinParity/shared/ParityReferenceMap";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The map's entry for a reference, every command that takes an id refusing an unknown one with the ids it could be
export const getReference = (referenceId: string): ParityReference => {
  const reference = ParityReferenceMap[referenceId];
  if (!reference)
    throw new InvalidOperationError(
      Operation.Read,
      referenceId,
      `not one of ${Object.keys(ParityReferenceMap).join(", ")}`,
    );
  return reference;
};

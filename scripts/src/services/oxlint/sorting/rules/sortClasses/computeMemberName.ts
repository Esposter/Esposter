import type { ESTree, SourceCode } from "@oxlint/plugins";

import { computeKeyNameOrSource } from "#src/services/oxlint/sorting/names/computeKeyName";
import { computePrivateName } from "#src/services/oxlint/sorting/names/computePrivateName";

// A member's name as it sorts and is depended on: a private member keeps its hash, and any other key with no name is
// Its source
export const computeMemberName = (
  sourceCode: SourceCode,
  key: ESTree.PropertyDefinition["key"],
): { hasPrivateHash: boolean; name: string } => {
  if (key.type === "PrivateIdentifier") return { hasPrivateHash: true, name: computePrivateName(key.name) };
  else return { hasPrivateHash: false, name: computeKeyNameOrSource(key, sourceCode) };
};

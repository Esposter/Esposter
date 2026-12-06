import type { SortingClassMember } from "#src/models/oxlint/sorting/SortingClassMember";
import type { ESTree } from "@oxlint/plugins";

import { checkIsDeferredRead } from "#src/services/oxlint/sorting/populateClassMemberDependencies/checkIsDeferredRead";
import { computeReadName } from "#src/services/oxlint/sorting/populateClassMemberDependencies/computeReadName";

// The first candidate a read of `reference` names; none when the read is deferred or is not a member's object
export const findReadProviders = (
  member: SortingClassMember,
  reference: ESTree.Node,
  candidates: SortingClassMember[],
): SortingClassMember[] => {
  if (checkIsDeferredRead(reference, member)) return [];
  const { parent } = reference;
  if (parent?.type !== "MemberExpression" || parent.object !== reference) return [];
  const readName = computeReadName(parent);
  const provider = candidates.find((candidate) => candidate.name === readName);
  return provider ? [provider] : [];
};

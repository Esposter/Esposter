import type { SortingClassMember } from "#src/models/oxlint/sorting/SortingClassMember";
import type { ESTree } from "@oxlint/plugins";

import { checkIsNodeInsideDeferredFunction } from "#src/services/oxlint/sorting/checkIsNodeInsideDeferredFunction";

// A static block reads everything it names, and any other member reads only outside the deferred functions in it
export const checkIsDeferredRead = (reference: ESTree.Node, member: SortingClassMember): boolean =>
  member.node.type !== "StaticBlock" && checkIsNodeInsideDeferredFunction(reference, member.node);

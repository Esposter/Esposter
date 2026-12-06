import type { ESTree } from "@oxlint/plugins";

import { ClassMemberSelector } from "#src/models/oxlint/sorting/ClassMemberSelector";

export const computeMethodSelectors = (kind: ESTree.MethodDefinition["kind"]): ClassMemberSelector[] => {
  switch (kind) {
    case "constructor":
      return [ClassMemberSelector.Constructor, ClassMemberSelector.Method];
    case "get":
      return [ClassMemberSelector.GetMethod, ClassMemberSelector.Method];
    case "set":
      return [ClassMemberSelector.SetMethod, ClassMemberSelector.Method];
    default:
      return [ClassMemberSelector.Method];
  }
};

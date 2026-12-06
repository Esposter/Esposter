import type { ESTree } from "@oxlint/plugins";

import { ClassMemberSelector } from "#src/models/oxlint/sorting/ClassMemberSelector";
import { checkIsFunctionProperty } from "#src/services/oxlint/sorting/checkIsFunctionProperty";
import { computeMethodSelectors } from "#src/services/oxlint/sorting/rules/sortClasses/computeMethodSelectors";

export const computeKeyedSelectors = (
  element: ESTree.AccessorProperty | ESTree.MethodDefinition | ESTree.PropertyDefinition,
): ClassMemberSelector[] => {
  switch (element.type) {
    case "AccessorProperty":
    case "TSAbstractAccessorProperty":
      return [ClassMemberSelector.AccessorProperty];
    case "MethodDefinition":
    case "TSAbstractMethodDefinition":
      return computeMethodSelectors(element.kind);
    default:
      return checkIsFunctionProperty(element)
        ? [ClassMemberSelector.FunctionProperty, ClassMemberSelector.Property]
        : [ClassMemberSelector.Property];
  }
};

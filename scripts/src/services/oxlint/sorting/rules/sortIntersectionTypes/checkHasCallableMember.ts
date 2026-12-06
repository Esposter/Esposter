import type { ESTree } from "@oxlint/plugins";

import { checkHasCallableType } from "#src/services/oxlint/sorting/rules/sortIntersectionTypes/checkHasCallableType";

export const checkHasCallableMember = (member: ESTree.TSSignature): boolean => {
  switch (member.type) {
    case "TSCallSignatureDeclaration":
    case "TSMethodSignature":
      return true;
    case "TSPropertySignature":
      return member.typeAnnotation
        ? checkHasCallableType(member.typeAnnotation.typeAnnotation, checkHasCallableMember)
        : false;
    default:
      return false;
  }
};

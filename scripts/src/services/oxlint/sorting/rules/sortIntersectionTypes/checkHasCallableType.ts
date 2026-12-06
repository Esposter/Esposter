import type { ESTree } from "@oxlint/plugins";

// Whether a type is callable: a function or constructor type, or a literal with a callable member. The member check is
// Passed in, since importing it here would make the two modules import each other
export const checkHasCallableType = (
  typeNode: ESTree.TSType,
  checkHasCallableMember: (member: ESTree.TSSignature) => boolean,
): boolean => {
  switch (typeNode.type) {
    case "TSConstructorType":
    case "TSFunctionType":
      return true;
    case "TSTypeLiteral":
      return typeNode.members.some((member) => checkHasCallableMember(member));
    default:
      return false;
  }
};

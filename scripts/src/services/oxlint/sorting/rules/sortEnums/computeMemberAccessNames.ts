import type { ESTree, Reference } from "@oxlint/plugins";

// The names read off the enum's own name by consecutive member accesses, `Enum.Member` reading the member `Member`
export const computeMemberAccessNames = (
  identifier: Reference["identifier"],
  referencingNode: ESTree.Node,
): string[] => {
  const names: string[] = [];
  let current = identifier.parent;
  while (current && current !== referencingNode && current.type === "MemberExpression") {
    const { property } = current;
    if (property.type === "Identifier") names.push(property.name);
    else if (property.type === "Literal" && typeof property.value === "string") names.push(property.value);
    current = current.parent;
  }
  return names;
};

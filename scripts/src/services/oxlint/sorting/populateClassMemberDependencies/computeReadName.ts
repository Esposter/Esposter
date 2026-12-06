import type { ESTree } from "@oxlint/plugins";

import { computePrivateName } from "#src/services/oxlint/sorting/names/computePrivateName";

// The name a member read names: a private name with its hash, a non-computed identifier, or a literal's value.
// A computed identifier is a variable, not a member, and any other property names none.
export const computeReadName = (member: ESTree.MemberExpression): string | undefined => {
  const { property } = member;
  if (property.type === "PrivateIdentifier") return computePrivateName(property.name);
  if (property.type === "Identifier") return member.computed ? undefined : property.name;
  if (property.type === "Literal") return String(property.value);
  return undefined;
};

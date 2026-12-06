import type { ESTree } from "@oxlint/plugins";

// Only the modifiers the default groups name, a private member being one whether it has a hash or the keyword
export const computeModifiers = (
  isStatic: boolean,
  accessibility: ESTree.PropertyDefinition["accessibility"],
  hasPrivateHash: boolean,
): string[] => {
  const modifiers = isStatic ? ["static"] : [];
  if (hasPrivateHash || accessibility === "private") return [...modifiers, "private"];
  else return accessibility === "protected" ? [...modifiers, "protected"] : modifiers;
};

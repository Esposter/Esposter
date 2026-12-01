import type { ObjectMethodProperty, ObjectProperty } from "oxc-parser";

// The name a property is written under, as an identifier or a string; a key of any other form has no name to match
export const readPropertyKey = (property: ObjectMethodProperty | ObjectProperty): string | undefined => {
  const { key } = property;
  if (key.type === "Identifier") return key.name;
  if (key.type === "Literal" && typeof key.value === "string") return key.value;
  return undefined;
};

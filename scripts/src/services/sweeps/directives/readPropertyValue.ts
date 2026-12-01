import type { Expression, ObjectExpression } from "oxc-parser";

import { readPropertyKey } from "#src/services/sweeps/directives/readPropertyKey";

// The value of the property an object literal writes under a name, or undefined when it writes none
export const readPropertyValue = (object: ObjectExpression, name: string): Expression | undefined => {
  for (const property of object.properties)
    if (property.type === "Property" && readPropertyKey(property) === name) return property.value;
  return undefined;
};

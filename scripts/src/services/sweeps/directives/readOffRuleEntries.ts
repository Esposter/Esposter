import { ROOT_OXLINT_CONFIGURATION_FILE, RULES_PROPERTY } from "#src/services/sweeps/directives/constants";
import { readOffLiteral } from "#src/services/sweeps/directives/readOffLiteral";
import { readPropertyKey } from "#src/services/sweeps/directives/readPropertyKey";
import { readPropertyValue } from "#src/services/sweeps/directives/readPropertyValue";
import { readRootConfigObject } from "#src/services/sweeps/directives/readRootConfigObject";
import { parseSync } from "oxc-parser";

// The names of the root rules that the configuration turns off
export const readOffRuleEntries = (text: string): string[] => {
  const rootObject = readRootConfigObject(parseSync(ROOT_OXLINT_CONFIGURATION_FILE, text).program);
  const rules = rootObject ? readPropertyValue(rootObject, RULES_PROPERTY) : undefined;
  if (rules?.type !== "ObjectExpression") return [];

  return rules.properties.flatMap((property) => {
    if (property.type !== "Property") return [];

    const key = readPropertyKey(property);
    return key !== undefined && readOffLiteral(property.value) !== undefined ? [key] : [];
  });
};

import type { RenovateRule } from "#src/models/outdatedDependencies/renovate/RenovateRule";

import { getLastSettingRule } from "#src/services/outdatedDependencies/renovate/getLastSettingRule";

// The last rule setting `enabled` for the package, when that rule switches the package off
export const getDisablingRule = (packageName: string, rules: RenovateRule[]) => {
  const enabledRule = getLastSettingRule(rules, packageName, "enabled");
  return enabledRule?.enabled === false ? enabledRule : undefined;
};

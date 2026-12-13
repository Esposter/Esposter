import type { RenovateRule } from "#src/models/outdatedDependencies/renovate/RenovateRule";
import type { DependencyEntry } from "#src/models/outdatedDependencies/shared/DependencyEntry";

import { getLastSettingRule } from "#src/services/outdatedDependencies/renovate/getLastSettingRule";

// The last rule setting `enabled` for the dependency, when that rule switches it off
export const getDisablingRule = (
  dependency: Pick<DependencyEntry, "dependencyName" | "packageName">,
  rules: RenovateRule[],
) => {
  const enabledRule = getLastSettingRule(rules, dependency, "enabled");
  return enabledRule?.enabled === false ? enabledRule : undefined;
};

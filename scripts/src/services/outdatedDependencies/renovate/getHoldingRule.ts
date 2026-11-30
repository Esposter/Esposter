import type { RenovateRule } from "#src/models/outdatedDependencies/renovate/RenovateRule";
import type { OutdatedDependency } from "#src/models/outdatedDependencies/shared/OutdatedDependency";

import { getDisablingRule } from "#src/services/outdatedDependencies/renovate/getDisablingRule";
import { getLastSettingRule } from "#src/services/outdatedDependencies/renovate/getLastSettingRule";
import { checkIsVersionInRange } from "#src/services/semver/checkIsVersionInRange";

// The rule under which Renovate would not propose `latest` for this package: the package is disabled, or `latest`
// Falls outside its `allowedVersions`. The rule that set the holding key is the answer, and its description is the
// Reason the report prints.
export const getHoldingRule = ({ latest, packageName }: OutdatedDependency, rules: RenovateRule[]) => {
  const disablingRule = getDisablingRule(packageName, rules);
  if (disablingRule) return disablingRule;

  const allowedVersionsRule = getLastSettingRule(rules, packageName, "allowedVersions");
  // A digest row's `latest` is its version with the short digest after an `@`, which no version parses, so the cap
  // Reads the version alone
  const version = latest.replace(/@.*$/u, "");
  if (
    allowedVersionsRule?.allowedVersions !== undefined &&
    !checkIsVersionInRange(version, allowedVersionsRule.allowedVersions, { includePrerelease: true })
  )
    return allowedVersionsRule;
  else return undefined;
};

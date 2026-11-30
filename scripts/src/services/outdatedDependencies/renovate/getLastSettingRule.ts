import type { RenovateRule } from "#src/models/outdatedDependencies/renovate/RenovateRule";

// The last rule naming the package that sets `key`.
export const getLastSettingRule = (rules: RenovateRule[], packageName: string, key: keyof RenovateRule) =>
  rules.findLast((rule) => rule[key] !== undefined && rule.matchPackageNames.includes(packageName));

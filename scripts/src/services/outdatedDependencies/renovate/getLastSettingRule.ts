import type { RenovateRule } from "#src/models/outdatedDependencies/renovate/RenovateRule";
import type { DependencyEntry } from "#src/models/outdatedDependencies/shared/DependencyEntry";

// The last rule naming the dependency that sets `key`. Renovate matches `matchPackageNames` against the package and
// `matchDepNames` against the name the dependency is declared under, which is the package's own unless it is a key
export const getLastSettingRule = (
  rules: RenovateRule[],
  { dependencyName, packageName }: Pick<DependencyEntry, "dependencyName" | "packageName">,
  key: keyof RenovateRule,
) =>
  rules.findLast(
    (rule) =>
      rule[key] !== undefined &&
      (rule.matchPackageNames?.includes(packageName) || rule.matchDepNames?.includes(dependencyName ?? packageName)),
  );

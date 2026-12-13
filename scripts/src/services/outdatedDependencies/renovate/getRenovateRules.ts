import type { RenovateRule } from "#src/models/outdatedDependencies/renovate/RenovateRule";

import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation } from "@esposter/shared";

// Renovate also reads a `matchPackageNames` or `matchDepNames` entry as a minimatch glob (`@scope/**`, `{h3,unocss}`)
// Or a `/regex/`; the report matches a name exactly and nothing else, so a rule written in either form throws rather
// Than silently holding nothing — the two readers of one policy must agree on what it names. Every character
// Minimatch gives a meaning is named here rather than the star alone, since none of them is legal in a package
// Name, so a brace list or a `?` can only be a pattern the report would read as a name matching no dependency.
const PATTERN_REGEX = /[!*?()[\]{}\\]|^\//u;

export const getRenovateRules = (renovateJson: string) => {
  const { packageRules = [] } = parseMachineJson<{ packageRules?: Partial<RenovateRule>[] }>(renovateJson);
  const rules = packageRules.filter(
    (rule): rule is RenovateRule => rule.matchDepNames !== undefined || rule.matchPackageNames !== undefined,
  );
  for (const rule of rules)
    for (const key of ["matchDepNames", "matchPackageNames"] as const)
      for (const name of rule[key] ?? [])
        if (PATTERN_REGEX.test(name))
          throw new InvalidOperationError(Operation.Read, "renovate.json", `${key} pattern ${name}`);
  return rules;
};

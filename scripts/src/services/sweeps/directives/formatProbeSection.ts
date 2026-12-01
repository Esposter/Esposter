import type { ProbedRule } from "#src/models/sweeps/directives/ProbedRule";

// An off rule that reports nothing is a deletion candidate, but only a planted violation can show the rule fires at all
export const formatProbeSection = (probedRules: ProbedRule[]): string[] =>
  probedRules.map(({ count, rule }) =>
    count === 0
      ? `  0  ${rule}  deletion candidate; a planted violation must confirm it fires before the entry is deleted`
      : `  ${count}  ${rule}`,
  );

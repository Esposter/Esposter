import type { FindingTally } from "#src/models/sweeps/directives/FindingTally";
import type { LintDiagnostic } from "#src/models/sweeps/directives/LintDiagnostic";
import type { RuleFindings } from "#src/models/sweeps/directives/RuleFindings";
import type { SelectorBanEntry } from "#src/models/sweeps/directives/SelectorBanEntry";
import type { SelectorEntryFindings } from "#src/models/sweeps/directives/SelectorEntryFindings";

import { attributeSelectorFinding } from "#src/services/sweeps/directives/attributeSelectorFinding";
import { checkIsReportedCode } from "#src/services/sweeps/directives/checkIsReportedCode";
import { SELECTOR_BAN_RULE_CODE } from "#src/services/sweeps/directives/constants";
import { countFindingSplit } from "#src/services/sweeps/directives/countFindingSplit";
import { compareText } from "@esposter/shared";

// The findings grouped by rule, and the selector-ban ones grouped by the entry each message belongs to.
// An entry reporting nothing stays listed with zero findings, so a clean entry is told apart from an absent one.
export const tallyFindings = (diagnostics: LintDiagnostic[], entries: SelectorBanEntry[]): FindingTally => {
  const reported = diagnostics.filter(({ code }) => checkIsReportedCode(code));
  const attributed = reported
    .filter(({ code }) => code === SELECTOR_BAN_RULE_CODE)
    .map(({ filename, message }) => ({ entry: attributeSelectorFinding(entries, message), filename }));
  const knownEntries = [...entries, ...attributed.map(({ entry }) => entry)];
  const uniqueEntries = [
    ...new Map(knownEntries.map((entry) => [JSON.stringify([entry.list, entry.message]), entry])).values(),
  ];

  const findings: RuleFindings[] = Array.from(new Set(reported.map(({ code }) => code)), (code) => ({
    code,
    ...countFindingSplit(reported.filter((diagnostic) => diagnostic.code === code).map(({ filename }) => filename)),
  })).toSorted(
    (firstFindings, secondFindings) =>
      secondFindings.handWritten + secondFindings.generated - (firstFindings.handWritten + firstFindings.generated) ||
      compareText(firstFindings.code, secondFindings.code),
  );
  const selectorEntries: SelectorEntryFindings[] = uniqueEntries
    .map(({ list, message }) => ({
      list,
      message,
      ...countFindingSplit(
        attributed
          .filter(({ entry }) => entry.list === list && entry.message === message)
          .map(({ filename }) => filename),
      ),
    }))
    .toSorted(
      (firstEntry, secondEntry) =>
        secondEntry.handWritten + secondEntry.generated - (firstEntry.handWritten + firstEntry.generated) ||
        compareText(firstEntry.list, secondEntry.list) ||
        compareText(firstEntry.message, secondEntry.message),
    );
  return { findings, selectorEntries };
};

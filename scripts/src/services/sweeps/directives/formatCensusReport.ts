import type { CensusReport } from "#src/models/sweeps/directives/CensusReport";

import { formatDirectiveSection } from "#src/services/sweeps/directives/formatDirectiveSection";
import { formatFindingSection } from "#src/services/sweeps/directives/formatFindingSection";
import { formatProbeSection } from "#src/services/sweeps/directives/formatProbeSection";
import { formatReasonSection } from "#src/services/sweeps/directives/formatReasonSection";

// The census as the session reads it: its commit, then the four sections in the order the program names them
export const formatCensusReport = (report: CensusReport): string[] => [
  `Directive census of ${report.commit}, the committed tree; the working tree is not read`,
  "",
  "Directives by rule and scope",
  ...formatDirectiveSection(report),
  "",
  "Findings with the directives removed, by rule and by selector entry",
  ...formatFindingSection(report.findings, report.selectorEntries),
  "",
  "Reasons repeated across directives, most repeated first",
  ...formatReasonSection(report.reasons),
  "",
  "Off rules, probed with each switched on",
  ...formatProbeSection(report.probedRules),
];

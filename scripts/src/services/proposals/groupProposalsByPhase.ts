import type { ProposalGroup } from "#src/models/proposals/ProposalGroup";
import type { ProposalSummary } from "#src/models/proposals/ProposalSummary";

import { MAX_GENSHIN_PHASE } from "#src/services/fleet/constants";

// A heading per phase from 0 to the last Genshin phase, in order, then one for the open proposals holding none, and one
// Last for the waiting ones, whatever phase they are picked at, since the fleet's pick takes none of them yet. Each
// Group keeps the order its summaries are given in, so the report's cheapest-first order holds within a group
export const groupProposalsByPhase = (summaries: readonly ProposalSummary[]): ProposalGroup[] => {
  const freeSummaries = summaries.filter(({ waiting }) => !waiting);
  return [
    ...Array.from({ length: MAX_GENSHIN_PHASE + 1 }, (_value, phase) => ({
      heading: `Phase ${phase}`,
      summaries: freeSummaries.filter((summary) => summary.phase === phase),
    })),
    { heading: "No phase", summaries: freeSummaries.filter((summary) => summary.phase === undefined) },
    { heading: "Waiting", summaries: summaries.filter(({ waiting }) => waiting) },
  ];
};

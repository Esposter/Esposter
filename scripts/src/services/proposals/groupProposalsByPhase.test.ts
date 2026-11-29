import type { ProposalSummary } from "#src/models/proposals/ProposalSummary";

import { createProposalSummary } from "#src/services/proposals/createProposalSummary.test";
import { groupProposalsByPhase } from "#src/services/proposals/groupProposalsByPhase";
import { describe, expect, test } from "vitest";

const getHeadingIds = (summaries: ProposalSummary[]) =>
  groupProposalsByPhase(summaries)
    .filter(({ summaries: group }) => group.length > 0)
    .map(({ heading, summaries: group }) => ({ heading, ids: group.map(({ id }) => id) }));

describe(groupProposalsByPhase, () => {
  test("puts each proposal under its phase, keeping the order the proposals are given in", () => {
    expect.hasAssertions();

    const summaries = [
      createProposalSummary({ id: "a", phase: 3 }),
      createProposalSummary({ id: "b" }),
      createProposalSummary({ id: "c", phase: 0 }),
      createProposalSummary({ id: "d", phase: 3 }),
    ];

    expect(getHeadingIds(summaries)).toStrictEqual([
      { heading: "Phase 0", ids: ["c"] },
      { heading: "Phase 3", ids: ["a", "d"] },
      { heading: "No phase", ids: ["b"] },
    ]);
  });

  test("puts a proposal the fleet reads as waiting under Waiting, whatever phase it is picked at", () => {
    expect.hasAssertions();

    const summaries = [
      createProposalSummary({ id: "a", phase: 3 }),
      createProposalSummary({ id: "b", phase: 0, waiting: "a" }),
      createProposalSummary({ id: "c", waiting: "a" }),
    ];

    expect(getHeadingIds(summaries)).toStrictEqual([
      { heading: "Phase 3", ids: ["a"] },
      { heading: "Waiting", ids: ["b", "c"] },
    ]);
  });
});

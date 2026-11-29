import type { ProposalSummary } from "#src/models/proposals/ProposalSummary";

import { groupProposalsByPhase } from "#src/services/proposals/groupProposalsByPhase";
import { describe, expect, test } from "vitest";

const createSummary = (overrides: Partial<ProposalSummary>): ProposalSummary => ({
  blockerIds: [],
  hasKeyFiles: true,
  id: "first",
  keyFileCount: 0,
  signals: [],
  waiting: "",
  ...overrides,
});

const getHeadingIds = (summaries: ProposalSummary[]) =>
  groupProposalsByPhase(summaries)
    .filter(({ summaries: group }) => group.length > 0)
    .map(({ heading, summaries: group }) => ({ heading, ids: group.map(({ id }) => id) }));

describe(groupProposalsByPhase, () => {
  test("puts each proposal under its phase, keeping the order the proposals are given in", () => {
    expect.hasAssertions();

    const summaries = [
      createSummary({ id: "phase-3-cheapest", phase: 3 }),
      createSummary({ id: "no-phase" }),
      createSummary({ id: "phase-0", phase: 0 }),
      createSummary({ id: "phase-3-next", phase: 3 }),
    ];

    expect(getHeadingIds(summaries)).toStrictEqual([
      { heading: "Phase 0", ids: ["phase-0"] },
      { heading: "Phase 3", ids: ["phase-3-cheapest", "phase-3-next"] },
      { heading: "No phase", ids: ["no-phase"] },
    ]);
  });

  test("puts a proposal the fleet reads as waiting under Waiting, whatever phase it is picked at", () => {
    expect.hasAssertions();

    const summaries = [
      createSummary({ id: "phase-3", phase: 3 }),
      createSummary({ id: "waiting-at-phase-0", phase: 0, waiting: "genshin-x task 1.1" }),
      createSummary({ id: "waiting-every-task", waiting: "namecard art" }),
    ];

    expect(getHeadingIds(summaries)).toStrictEqual([
      { heading: "Phase 3", ids: ["phase-3"] },
      { heading: "Waiting", ids: ["waiting-at-phase-0", "waiting-every-task"] },
    ]);
  });
});

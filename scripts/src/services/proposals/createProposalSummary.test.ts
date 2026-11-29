import type { ProposalSummary } from "#src/models/proposals/ProposalSummary";

import { describe } from "vitest";

export const createProposalSummary = (overrides: Partial<ProposalSummary> = {}): ProposalSummary => ({
  blockerIds: [],
  hasKeyFiles: true,
  id: "a",
  keyFileCount: 0,
  signals: [],
  waiting: "",
  ...overrides,
});

describe.todo("createProposalSummary");

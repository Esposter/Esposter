import type { ESTree } from "@oxlint/plugins";

// A run's case ends a body when it has statements of its own
export const checkHasCaseBody = (caseNode: ESTree.SwitchCase): boolean => caseNode.consequent.length > 0;

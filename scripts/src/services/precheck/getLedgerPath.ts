import { LEDGER_DIRECTORY } from "#src/services/sweeps/constants";

// The ledger's file, relative to the repository root
export const getLedgerPath = (ledger: string): string => `${LEDGER_DIRECTORY}/${ledger}.md`;

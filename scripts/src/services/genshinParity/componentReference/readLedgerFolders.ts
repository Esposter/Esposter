import { LEDGER_FOLDER_REGEX, LEDGER_ROW_REGEX } from "#src/services/genshinParity/componentReference/constants";

// Every folder each unit row names, read off the first cell of the component reference ledger's table
export const readLedgerFolders = (text: string): string[] =>
  Array.from(text.matchAll(LEDGER_ROW_REGEX), ({ groups }) =>
    Array.from((groups?.unit ?? "").matchAll(LEDGER_FOLDER_REGEX), ({ groups: folder }) => folder?.folder ?? ""),
  ).flat();

import { LEDGER_FOLDER_REGEX, LEDGER_ROW_REGEX } from "#src/services/genshinParity/componentReference/constants";

// Every unit row of the component reference ledger: the folders its first cell names, and its Notes, the cell after it
export const readLedgerRows = (text: string): { folders: string[]; notes: string }[] =>
  Array.from(text.matchAll(LEDGER_ROW_REGEX), ({ groups }) => ({
    folders: Array.from(
      (groups?.unit ?? "").matchAll(LEDGER_FOLDER_REGEX),
      ({ groups: folder }) => folder?.folder ?? "",
    ),
    notes: (groups?.notes ?? "").replace(/\|\s*$/u, "").trim(),
  }));

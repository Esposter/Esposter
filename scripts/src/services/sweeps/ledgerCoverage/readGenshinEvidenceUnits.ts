import { readOpenspecFolderUnits } from "#src/services/sweeps/ledgerCoverage/readOpenspecFolderUnits";

// A Genshin spec folder holding spec folders of its own is one row for its own documents, spelled `folder/*` as the
// Engine ledger spells a directory's direct files. Each sub-folder is a row of its own, and a row naming the folder
// Would cover its subtree too: kits' 244 files are a unit no pass can read beside its 121 character rows.
export const readGenshinEvidenceUnits = (): string[] => {
  const units = readOpenspecFolderUnits().filter((unit) => unit.startsWith("`openspec/specs/genshin/"));
  return units.map((unit) => {
    const folder = unit.slice(1, -1);
    return units.some((other) => other.startsWith(`\`${folder}/`)) ? `\`${folder}/*\`` : unit;
  });
};

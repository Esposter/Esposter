// Why a folder is a finding: it holds two layers' kinds side by side, holds more layered files than a folder should,
// Or holds a file of a kind its layer folder's name does not allow
export const FolderLayeringReason = { Flat: "flat", Misfiled: "misfiled", Mixed: "mixed" } as const;
export type FolderLayeringReason = (typeof FolderLayeringReason)[keyof typeof FolderLayeringReason];

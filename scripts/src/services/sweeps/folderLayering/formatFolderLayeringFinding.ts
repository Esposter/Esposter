import type { FolderLayeringFinding } from "#src/models/sweeps/folderLayering/FolderLayeringFinding";

// One line per folder: its path, why it is a finding, and the files it holds with the kind each was read as
export const formatFolderLayeringFinding = ({ directory, files, reasons }: FolderLayeringFinding): string =>
  `${directory}: ${reasons.join(", ")}: ${files.map(({ kind, name }) => `${name} (${kind})`).join(", ")}`;

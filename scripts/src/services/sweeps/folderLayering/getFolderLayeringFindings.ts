import type { FolderLayeringFile } from "#src/models/sweeps/folderLayering/FolderLayeringFile";
import type { FolderLayeringFinding } from "#src/models/sweeps/folderLayering/FolderLayeringFinding";
import type { FolderLayeringSourceFile } from "#src/models/sweeps/folderLayering/FolderLayeringSourceFile";

import { getFileKind } from "#src/services/sweeps/folderLayering/getFileKind";
import { getFolderReasons } from "#src/services/sweeps/folderLayering/getFolderReasons";
import { basename, dirname } from "node:path";

// Every folder that breaks the layer-placement rule, sorted by path, with the files it holds and why it is a finding
export const getFolderLayeringFindings = (sourceFiles: FolderLayeringSourceFile[]): FolderLayeringFinding[] => {
  const directoryFilesMap = new Map<string, FolderLayeringFile[]>();
  for (const { path, text } of sourceFiles) {
    const directory = dirname(path);
    const file: FolderLayeringFile = { kind: getFileKind(path, text), name: basename(path) };
    directoryFilesMap.set(directory, [...(directoryFilesMap.get(directory) ?? []), file]);
  }
  return Array.from(directoryFilesMap, ([directory, files]) => ({
    directory,
    files,
    reasons: getFolderReasons(directory, files),
  }))
    .filter(({ reasons }) => reasons.length > 0)
    .toSorted((firstFinding, secondFinding) => firstFinding.directory.localeCompare(secondFinding.directory));
};

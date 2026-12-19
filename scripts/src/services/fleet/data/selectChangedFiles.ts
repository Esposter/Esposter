import type { FileEntry } from "#src/models/fleet/data/FileEntry";

// Select source files whose content differs or whose name the target lacks
export const selectChangedFiles = (source: FileEntry[], target: FileEntry[]): FileEntry[] => {
  const targetFiles = new Map(target.map((file): [string, FileEntry] => [file.name, file]));
  return source.filter((file) => targetFiles.get(file.name)?.sha256 !== file.sha256);
};

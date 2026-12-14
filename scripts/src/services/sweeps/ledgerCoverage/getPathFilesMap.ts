import { getOrCreate } from "@esposter/shared";

// The tracked files under each tracked path, each file under itself and every folder above it, so a trailer or a note
// Row naming a file or a folder is one lookup
export const getPathFilesMap = (trackedFiles: readonly string[]): Map<string, string[]> => {
  const pathFilesMap = new Map<string, string[]>();
  for (const file of trackedFiles) {
    let path = file;
    while (path !== "") {
      getOrCreate(pathFilesMap, path, () => []).push(file);
      path = path.slice(0, Math.max(path.lastIndexOf("/"), 0));
    }
  }
  return pathFilesMap;
};

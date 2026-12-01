import { posix } from "node:path";

const CROWDED_DIRECTORY_FILE_COUNT = 10;
// Each directory holding that many files or more, as the `uniq -c` line macOS prints for it: its count in four
// Columns, then its path, sorted by path
export const getCrowdedDirectoryLines = (paths: string[]): string[] => {
  const fileCounts = new Map<string, number>();
  for (const path of paths) {
    const directory = posix.dirname(path);
    fileCounts.set(directory, (fileCounts.get(directory) ?? 0) + 1);
  }

  return [...fileCounts]
    .filter(([, count]) => count >= CROWDED_DIRECTORY_FILE_COUNT)
    .toSorted(([firstDirectory], [secondDirectory]) => firstDirectory.localeCompare(secondDirectory))
    .map(([directory, count]) => `${String(count).padStart(4)} ${directory}`);
};

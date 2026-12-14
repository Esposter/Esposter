import type { FileCluster } from "#src/models/sweeps/ledgerCoverage/FileCluster";

import { CLUSTER_BYTE_CAP, CLUSTER_FILE_CAP } from "#src/services/sweeps/ledgerCoverage/constants";

const getDirectory = (file: string): string => file.slice(0, file.lastIndexOf("/") + 1);
// The files in path order cut into clusters a reader takes in one sitting: a cluster closes at the file or byte cap, or
// At a folder boundary once it holds half the file cap, so a large folder stays whole where it fits and small
// Neighbours read together. `readBytes` sizes a file, and a file past the byte cap forms a cluster of its own
export const getFileClusters = (files: readonly string[], readBytes: (file: string) => number): FileCluster[] => {
  const clusters: FileCluster[] = [];
  let current: string[] = [];
  let bytes = 0;
  const close = () => {
    if (current.length === 0) return;
    clusters.push({ files: current, unit: current.map((file) => `\`${file}\``).join(", ") });
    current = [];
    bytes = 0;
  };
  for (const file of files.toSorted()) {
    const fileBytes = readBytes(file);
    const isFolderBoundary =
      current.length >= CLUSTER_FILE_CAP / 2 && getDirectory(file) !== getDirectory(current.at(-1) ?? "");
    if (
      current.length >= CLUSTER_FILE_CAP ||
      isFolderBoundary ||
      (current.length > 0 && bytes + fileBytes > CLUSTER_BYTE_CAP)
    )
      close();
    current.push(file);
    bytes += fileBytes;
  }
  close();
  return clusters;
};

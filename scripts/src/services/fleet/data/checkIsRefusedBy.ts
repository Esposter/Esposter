import { PROVENANCE_NAME, PROVENANCE_SIDECAR_SUFFIX } from "#src/services/provenance/constants";
import { posix } from "node:path";

// Whether the stamp at a path refuses a path: a folder's stamp refuses every path under its folder, and a file's
// Sidecar refuses the file it sits beside and the sidecar itself
export const checkIsRefusedBy = (path: string, stampPath: string): boolean => {
  if (posix.basename(stampPath) === PROVENANCE_NAME) {
    const directory = posix.dirname(stampPath);
    return path.startsWith(directory === "." ? "" : `${directory}/`);
  }
  return path === stampPath || path === stampPath.slice(0, -PROVENANCE_SIDECAR_SUFFIX.length);
};

import { neutraliseText } from "#src/services/sweeps/directives/neutraliseText";
import { readDirectiveKeywordPaths } from "#src/services/sweeps/directives/readDirectiveKeywordPaths";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Each committed file that names a directive keyword has the keyword neutralised in the copy. A file is rewritten as
// Bytes, so nothing but the keywords changes
export const neutraliseDirectives = (root: string, tree: string): void => {
  for (const path of readDirectiveKeywordPaths(root)) {
    const filePath = join(tree, path);
    const text = readFileSync(filePath).toString("latin1");
    writeFileSync(filePath, Buffer.from(neutraliseText(text), "latin1"));
  }
};

import type { ScriptFile } from "#src/models/sweeps/directives/ScriptFile";

import { readFileSync } from "node:fs";
import { join } from "node:path";

// The text of each script under the tree, keyed by its path relative to the tree
export const readScriptFiles = (tree: string, paths: string[]): ScriptFile[] =>
  paths.map((path) => ({ path, text: readFileSync(join(tree, path), "utf8") }));

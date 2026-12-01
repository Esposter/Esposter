import type { SelectorBanEntry } from "#src/models/sweeps/directives/SelectorBanEntry";

import { SELECTOR_BAN_DIRECTORY, TEST_PATH_REGEX } from "#src/services/sweeps/directives/constants";
import { readBanMessages } from "#src/services/sweeps/directives/readBanMessages";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parseSync } from "oxc-parser";

// Every message a selector-ban list of the scripts' lint configuration holds, once for each list and message.
// A tree with no such folder has no lists, so each of its selector-ban findings is attributed to no list.
export const readSelectorBanEntries = (tree: string): SelectorBanEntry[] => {
  const directory = join(tree, SELECTOR_BAN_DIRECTORY);
  if (!existsSync(directory)) return [];

  const entries = readdirSync(directory, { encoding: "utf8", recursive: true })
    .filter((path) => path.endsWith(".ts") && !TEST_PATH_REGEX.test(path))
    .flatMap((path) => {
      const { program } = parseSync(path, readFileSync(join(directory, path), "utf8"));
      return readBanMessages(path, program, basename(path, ".ts"));
    });
  return [...new Map(entries.map((entry) => [JSON.stringify([entry.list, entry.message]), entry])).values()];
};

import type { OpenChange } from "#src/models/openspec/OpenChange";

import { readScenarioTitles } from "#src/services/openspec/readScenarioTitles";
import { ARCHIVE_FOLDER, PROPOSAL_TASKS_FILE, PROPOSALS_DIRECTORY } from "#src/services/proposals/constants";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Every change under `openspec/changes/` short of the archive, whose shipped changes are history and open nothing
export const readOpenChanges = (): OpenChange[] => {
  const changesDirectory = join(REPOSITORY_ROOT, PROPOSALS_DIRECTORY);
  return readdirSync(changesDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== ARCHIVE_FOLDER)
    .map(({ name }) => {
      const changeDirectory = join(changesDirectory, name);
      const tasksPath = join(changeDirectory, PROPOSAL_TASKS_FILE);
      return {
        id: name,
        scenarioTitles: readScenarioTitles(changeDirectory),
        tasksText: existsSync(tasksPath) ? readFileSync(tasksPath, "utf8") : "",
      };
    });
};

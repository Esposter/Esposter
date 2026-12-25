import type { PublishObjectsStepOptions } from "#src/models/gameData/PublishObjectsStepOptions";

import { publishGameDataStep } from "#src/services/gameData/publishGameDataStep";
import { toGameDataKeyScopes } from "#src/services/gameData/toGameDataKeyScopes";

// A generator that publishes records and indexes under their own keys: each key is its own scope, so the step replaces
// Only what it names and keeps the rest of its dataset. A retired key is a scope too, with no record, so its line
// Leaves the lock
export const publishObjectsStep = ({
  indexes = {},
  isDryRun,
  objects,
  retired = [],
}: PublishObjectsStepOptions): Promise<string> =>
  publishGameDataStep({
    isDryRun,
    publication: { indexes, objects },
    scopes: toGameDataKeyScopes([...Object.keys(indexes), ...Object.keys(objects), ...retired]),
  });

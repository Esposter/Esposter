import { FIXTURE_FILE_NAME } from "#src/services/genshinParity/fixtures/constants";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

// A component folder holds a committed snapshot when its fixture sits beside an image: the approved render `approve`
// Writes, which the checkout carries as committed
export const checkCommittedSnapshot = (folder: string): boolean => {
  const directory = join(REPOSITORY_ROOT, folder);
  return existsSync(join(directory, FIXTURE_FILE_NAME)) && readdirSync(directory).some((file) => file.endsWith(".png"));
};

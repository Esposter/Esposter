import type { AuthoredCatalogue } from "genshin-world";

import { CATALOGUE_PATH } from "#src/services/genshinAssets/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { authoredCatalogueSchema } from "genshin-world/definitions";
import { readFile } from "node:fs/promises";

// The catalogue as people write it, from the file they edit
export const readAuthoredCatalogue = async (): Promise<AuthoredCatalogue> =>
  authoredCatalogueSchema.parse(parseMachineJson(await readFile(CATALOGUE_PATH, "utf8")));

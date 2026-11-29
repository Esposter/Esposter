import { DERIVED_COLUMNS_PATH } from "#src/services/derived/constants";
import { generateDerivedColumns } from "#src/services/derived/generateDerivedColumns";
import { readDerivedTables } from "#src/services/derived/readDerivedTables";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

// Regenerates the committed set from the declarations, the one writer of it
export const writeDerivedColumns = async (): Promise<void> => {
  await mkdir(dirname(DERIVED_COLUMNS_PATH), { recursive: true });
  await writeFile(DERIVED_COLUMNS_PATH, `${JSON.stringify(generateDerivedColumns(readDerivedTables()), null, 2)}\n`);
};

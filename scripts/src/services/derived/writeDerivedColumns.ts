import { DERIVED_COLUMNS_PATH } from "#src/services/derived/constants";
import { generateDerivedColumns } from "#src/services/derived/generateDerivedColumns";
import { readDerivedTables } from "#src/services/derived/readDerivedTables";
import { writeFileAtomically } from "#src/services/shared/writeFileAtomically";

// Regenerates the committed set from the declarations, the one writer of it
export const writeDerivedColumns = (): void => {
  writeFileAtomically(
    DERIVED_COLUMNS_PATH,
    `${JSON.stringify(generateDerivedColumns(readDerivedTables()), null, 2)}\n`,
  );
};

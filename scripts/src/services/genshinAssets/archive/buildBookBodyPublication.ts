import type { ExcelLocalizationRow } from "#src/models/genshinAssets/archive/ExcelLocalizationRow";
import type { HostedAssetPublication } from "#src/models/hostedAssets/HostedAssetPublication";

import { LOCALIZATION_TABLE_NAME } from "#src/services/genshinAssets/archive/constants";
import { readBookBody } from "#src/services/genshinAssets/archive/readBookBody";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { GameLanguages } from "genshin-text";
import { bookBodySchema, GameDataset } from "genshin-world/definitions";

// Every language's text of each book's body, read from the readable file its localization row names in that language,
// And published as one index a language, each body keyed by its id once `bookBodySchema` parses it.
// Returns the publication and a note of the count
export const buildBookBodyPublication = (
  bodyIds: readonly number[],
): { note: string; publication: HostedAssetPublication } => {
  const localizationRowMap = new Map(
    readExcelTable<ExcelLocalizationRow>(LOCALIZATION_TABLE_NAME).map((localizationRow) => [
      localizationRow.LAJGDDBHHPP,
      localizationRow,
    ]),
  );
  const sortedBodyIds = [...new Set(bodyIds)].toSorted((firstId, secondId) => firstId - secondId);
  const localizationRows = sortedBodyIds.map((bodyId) => {
    const localizationRow = localizationRowMap.get(bodyId);
    if (!localizationRow)
      throw new InvalidOperationError(Operation.Read, String(bodyId), "has no row in the localization table");
    return [bodyId, localizationRow] as const;
  });
  const indexes = Object.fromEntries(
    GameLanguages.map((language) => [
      `${GameDataset.BookBody}/${language}`,
      Object.fromEntries(
        localizationRows.map(([bodyId, localizationRow]) => [
          String(bodyId),
          bookBodySchema.parse(readBookBody(localizationRow, language)),
        ]),
      ),
    ]),
  );
  return {
    note: `${sortedBodyIds.length} book bodies built in ${GameLanguages.length} languages`,
    publication: { indexes, objects: {} },
  };
};

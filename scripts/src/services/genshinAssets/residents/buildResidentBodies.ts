import type { DumpedNpc } from "#src/models/genshinText/DumpedNpc";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

import { joinResidentBodies } from "#src/services/genshinAssets/residents/joinResidentBodies";
import { readRegionResidents } from "#src/services/genshinAssets/residents/readRegionResidents";
import { ANIME_GAME_DATA_COMMIT, NPC_TABLE_NAME } from "#src/services/genshinText/constants";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { GameDataset, residentBodiesSchema } from "genshin-world/definitions";

// Each resident the regions' data places, joined to the body type its NPC row in the community dump names, published as
// One record keyed by game id. Every resident has an entry, with "" where its row names no body, so a resident missing
// From the record is one the join dropped. The note names the dump's revision the rows are read at
export const buildResidentBodies = async (): Promise<GameDataBuild> => {
  const residentIds = [...new Set((await readRegionResidents()).map(({ id }) => id))];
  const bodyTypeMap = new Map(
    readExcelTable<DumpedNpc>(NPC_TABLE_NAME).flatMap(({ bodyType, id }) =>
      bodyType ? [[String(id), bodyType] as const] : [],
    ),
  );
  const bodies = residentBodiesSchema.parse(joinResidentBodies(residentIds, bodyTypeMap));
  const withBodyCount = Object.values(bodies).filter(Boolean).length;
  return {
    notes: [
      `${withBodyCount} of the ${residentIds.length} residents name a body type, and ${residentIds.length - withBodyCount} name none, read from the community dump at ${ANIME_GAME_DATA_COMMIT}`,
    ],
    objects: { [`${GameDataset.Residents}/bodies`]: bodies },
  };
};

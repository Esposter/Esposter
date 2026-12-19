import type { CabMapRecord } from "#src/models/recreation/animeStudio/CabMapRecord";

import { BLOCKS_DIRECTORY_NAME } from "#src/services/genshinAssets/blocks/constants";
import { readCabMap } from "#src/services/recreation/animeStudio/readCabMap";
import { writeCabMap } from "#src/services/recreation/animeStudio/writeCabMap";

// The CAB maps of several runs over the blocks, merged into one over the base folder they all are relative to. As
// AnimeStudio keeps the first file it finds of a name, a CAB two runs both hold keeps the record of the earlier map,
// And the records are written in name order, as AnimeStudio writes its own
export const mergeCabMaps = (maps: Buffer[]): Buffer => {
  const nameRecordMap = new Map<string, CabMapRecord>();
  for (const bytes of maps)
    for (const record of readCabMap(bytes).records) {
      const key = record.name.toLowerCase();
      if (!nameRecordMap.has(key)) nameRecordMap.set(key, { ...record, block: record.block.replaceAll("\\", "/") });
    }
  const records = [...nameRecordMap.entries()]
    .toSorted(([firstKey], [secondKey]) => (firstKey < secondKey ? -1 : Number(firstKey > secondKey)))
    .map(([, record]) => record);
  return writeCabMap({ baseFolder: BLOCKS_DIRECTORY_NAME, records });
};

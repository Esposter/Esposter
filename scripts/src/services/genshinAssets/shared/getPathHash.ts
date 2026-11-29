import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { getPathDigest } from "#src/services/genshinAssets/shared/getPathDigest";

// The name AnimeStudio exports an asset under, given its path: the path digest's bytes one to four read little-endian,
// so the low byte (PathHashLast) is dropped, in hex. `Data/_ExcelBinOutput/QuestExcelConfigData` is `3b87ae83`
// (RinoPaw/Genshin-Reverse's `mihoyo_name_hash`, checked against the installed asset index)
export const getPathHash = (path: string): string =>
  getPathDigest(path, AssetType.MiHoYoBinData).readUInt32LE(1).toString(16).padStart(8, "0");

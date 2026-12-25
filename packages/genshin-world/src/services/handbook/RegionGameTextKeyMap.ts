import { RegionId } from "#src/models/shared/RegionId";
import { GameTextKey } from "genshin-text";

// The game's own name of each region a commission is preferred in, by the region key its daily tasks carry. Nod-Krai
// Has no name key in the dump yet, so its commissions list no region until one is read
export const RegionGameTextKeyMap: Readonly<Record<RegionId, GameTextKey | undefined>> = {
  [RegionId.Fontaine]: GameTextKey.Fontaine,
  [RegionId.Inazuma]: GameTextKey.Inazuma,
  [RegionId.Liyue]: GameTextKey.Liyue,
  [RegionId.Mondstadt]: GameTextKey.Mondstadt,
  [RegionId.Natlan]: GameTextKey.Natlan,
  [RegionId.NodKrai]: undefined,
  [RegionId.Snezhnaya]: GameTextKey.Snezhnaya,
  [RegionId.Sumeru]: GameTextKey.Sumeru,
};

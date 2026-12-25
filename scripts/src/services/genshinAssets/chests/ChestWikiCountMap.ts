import { RegionId } from "genshin-world/definitions";

// The wiki's count of the chests in each region, the sum of its Chest page's route notes that name the region. Its
// Routes count some chests for a neighbouring region and leave others out, and Dragonspine and Enkanomiya, which no
// Region here names, are not compared, so a difference is the wiki's to settle as much as the fit's
export const ChestWikiCountMap: Readonly<Record<RegionId, number>> = {
  [RegionId.Fontaine]: 945,
  [RegionId.Inazuma]: 730,
  [RegionId.Liyue]: 1465,
  [RegionId.Mondstadt]: 741,
  [RegionId.Natlan]: 1002,
  [RegionId.NodKrai]: 752,
  [RegionId.Snezhnaya]: 345,
  [RegionId.Sumeru]: 1475,
};

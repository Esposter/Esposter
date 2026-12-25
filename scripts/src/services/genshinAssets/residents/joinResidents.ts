import type { ResidentJoin } from "#src/models/genshinAssets/residents/ResidentJoin";
import type { ResidentPlacement } from "#src/models/genshinAssets/residents/ResidentPlacement";
import type { GroundPoint } from "genshin-engine";
import type { RegionId, Resident, ResidentSpot } from "genshin-world";

// Each NPC placed in a region as a resident of it, at the place of its first birth record there, which is its day spot.
// Its night spot is the one the map gives it, and none otherwise, since the game's records give no second place to tell
// The day's from the night's. Its name and
// The talk F begins with it are the game's, and an NPC with no name or no talk is left out, since the schema takes
// Neither empty. An NPC a crafting bench stands for is left out first, since the bench is its interaction, not
// A person. An NPC no catalogued area is in reach of is left out too, rather than filed under a guess
export const joinResidents = (
  placements: readonly ResidentPlacement[],
  nameTextIdMap: ReadonlyMap<number, string>,
  talkIdMap: ReadonlyMap<number, number>,
  getAreaId: (region: RegionId, position: GroundPoint) => string | undefined,
  craftingBenchNpcIds: ReadonlySet<number>,
  nightSpotMap: ReadonlyMap<number, ResidentSpot>,
): ResidentJoin => {
  const join: ResidentJoin = { craftingBench: 0, noArea: 0, noName: 0, noTalk: 0, regions: new Map(), repeated: 0 };
  const placedKeys = new Set<string>();
  for (const { npcId, position, region, rotation } of placements) {
    const placedKey = `${region}:${npcId}`;
    if (placedKeys.has(placedKey)) {
      join.repeated++;
      continue;
    }
    placedKeys.add(placedKey);
    if (craftingBenchNpcIds.has(npcId)) {
      join.craftingBench++;
      continue;
    }
    const nameTextId = nameTextIdMap.get(npcId) ?? "";
    if (!nameTextId) {
      join.noName++;
      continue;
    }
    const talkId = talkIdMap.get(npcId);
    if (talkId === undefined) {
      join.noTalk++;
      continue;
    }
    const areaId = getAreaId(region, position);
    if (areaId === undefined) {
      join.noArea++;
      continue;
    }
    const night = nightSpotMap.get(npcId);
    const resident: Resident = {
      areaId,
      day: { position, rotation },
      id: String(npcId),
      nameTextId,
      ...(night && { night }),
      talkId: String(talkId),
    };
    const regionResidents = join.regions.get(region);
    if (regionResidents) regionResidents.push(resident);
    else join.regions.set(region, [resident]);
  }
  return join;
};

<script setup lang="ts">
import type { CharacterConstellationKit } from "#src/models/character/CharacterConstellationKit";
import type { TalentLevels } from "#src/models/character/TalentLevels";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { WorldScreenProps } from "#src/models/world/WorldScreenProps";
import type { TipTables, WorldTables } from "#src/models/world/WorldTables";

import WorldSession from "#src/components/World/Session/Index.vue";
import { GameDataKeys } from "#src/generated/gameDataKeys";
import { PuzzleKind } from "#src/models/puzzle/PuzzleKind";
import { puzzlePlaceSchema } from "#src/models/puzzle/PuzzlePlace";
import { readAdventureRankTables } from "#src/services/adventureRank/readAdventureRankTables";
import { createArtifactRarityDataMap } from "#src/services/artifact/createArtifactRarityDataMap";
import { readArtifactMainAffixPools } from "#src/services/artifact/readArtifactMainAffixPools";
import { readArtifactRarities } from "#src/services/artifact/readArtifactRarities";
import { TALENT_START_LEVELS } from "#src/services/character/constants";
import { getCharacterIdConstellationsMap } from "#src/services/character/getCharacterIdConstellationsMap";
import { getPlayedTalentLevels } from "#src/services/character/getPlayedTalentLevels";
import { NameTextLoaderMap } from "#src/services/character/NameTextLoaderMap";
import { readCharacterPackReaders } from "#src/services/character/readCharacterPackReaders";
import { readCharacterTalentKits } from "#src/services/character/readCharacterTalentKits";
import { readConstellationTables } from "#src/services/character/readConstellationTables";
import { readStatTables } from "#src/services/character/readStatTables";
import { readMondstadtCraftingBenchPlace } from "#src/services/crafting/readMondstadtCraftingBenchPlace";
import { readRegionPlaces } from "#src/services/data/readRegionPlaces";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { readHudInterfaceRects } from "#src/services/hud/readHudInterfaceRects";
import { readItemCategoryRoomMap } from "#src/services/inventory/readItemCategoryRoomMap";
import { readMaterialDataMap } from "#src/services/inventory/readMaterialDataMap";
import { readCharacterKits } from "#src/services/kit/readCharacterKits";
import { readRegionCityIds } from "#src/services/leyLine/readRegionCityIds";
import { measureLoadStep } from "#src/services/loading/measureLoadStep";
import { readFrostbearingTreeLevels } from "#src/services/offering/readFrostbearingTreeLevels";
import { readMondstadtFrostbearingTreePlaces } from "#src/services/offering/readMondstadtFrostbearingTreePlaces";
import { readResinParam } from "#src/services/originalResin/readResinParam";
import { pairSeelieCourts } from "#src/services/puzzle/pairSeelieCourts";
import { readMondstadtShrineKeySources } from "#src/services/puzzle/readMondstadtShrineKeySources";
import { createReliquaryPieceEntryMap } from "#src/services/reliquary/createReliquaryPieceEntryMap";
import { readReliquarySets } from "#src/services/reliquary/readReliquarySets";
import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { readTips } from "#src/services/tip/readTips";
import { TipTextLoaderMap } from "#src/services/tip/TipTextLoaderMap";
import { readMondstadtWildlifePlaces } from "#src/services/wildlife/readMondstadtWildlifePlaces";
import { readWindriseData } from "#src/services/windrise/readWindriseData";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { getResultAsync } from "@esposter/shared";
import { computed, shallowRef } from "vue";

// Whether the host holds the session back: the screen reads its tables all the same, and mounts the session once it is
// No longer held, so a host can have the tables arrive while something else plays
interface Props extends WorldScreenProps {
  isHeld?: boolean | undefined;
}
// The world, opened once the names and the game's tables it reads its save and runs its rules by have arrived, with the
// Starting team's kits its first frame builds their combatants from, and the ground, the catalogue and the animals its
// First frame draws. The bag's weapons, materials and names are read as the save loads, so the world is made only then.
// A record that fails to arrive is logged and the world stays shut, ready all the same, as a world that cannot start
// Is, so a host waiting on it moves on. A host that holds the screen has the tables read and the session not yet made
// vize-disable-next-line script/define-props-destructuring -- limit: the session takes all props but its hold
const props = defineProps<Props>();
const emit = defineEmits<{ grant: []; quit: []; ready: []; save: [save: GenshinSave] }>();
// The tips and their text, read at the first event that can trigger a tip rather than as the world opens
const loadTipTables = async (): Promise<TipTables> => {
  const [tips, tipText] = await Promise.all([
    measureLoadStep("tips", readTips(props.gameDataBaseUrl)),
    measureLoadStep("tip-text", TipTextLoaderMap[props.language](props.gameDataBaseUrl)),
  ]);
  return { tips, tipText };
};
// The props the session is mounted with: every one the screen takes but its own hold, which only the screen reads
const sessionProps = computed(() => {
  const { isHeld: _isHeld, ...rest } = props;
  return rest;
});
const tables = shallowRef<WorldTables>();
// The deployed team the save holds, whose kits the world reads before it opens: a new player's starting team, as a new
// Player's save holds it
const { characters: savedCharacters, party } = props.save ?? EMPTY_GENSHIN_SAVE;
const deployedCharacterIds = party.teams[party.deployedTeamIndex]?.characterIds ?? [];
// The starting team's kits play each talent at the level its save holds, with what its constellations add, and a
// Character the save does not hold yet, a new player's Traveler, at the levels it starts at
const getStartingTalentLevelMap = (characterConstellationKits: CharacterConstellationKit[]) => {
  const characterIdConstellationsMap = getCharacterIdConstellationsMap(characterConstellationKits);
  return new Map<number, TalentLevels>(
    deployedCharacterIds.map((characterId) => {
      const savedCharacter = savedCharacters.find(({ id }) => id === characterId);
      return [
        characterId,
        savedCharacter
          ? getPlayedTalentLevels(savedCharacter, characterIdConstellationsMap.get(characterId) ?? [])
          : TALENT_START_LEVELS,
      ] as const;
    }),
  );
};
const constellationKitsRequest = readConstellationTables(props.gameDataBaseUrl);
// The character kits at their starting talent levels, read once the constellation tables are
const readStartingCharacterKits = async () =>
  readCharacterKits(props.gameDataBaseUrl, getStartingTalentLevelMap(await constellationKitsRequest));
getResultAsync(() =>
  measureLoadStep(
    "world-gate",
    Promise.all([
      measureLoadStep("name-text", NameTextLoaderMap[props.language](props.gameDataBaseUrl)),
      measureLoadStep("stat-tables", readStatTables(props.gameDataBaseUrl)),
      measureLoadStep("character-talent-kits", readCharacterTalentKits(props.gameDataBaseUrl)),
      measureLoadStep("constellation-tables", constellationKitsRequest),
      measureLoadStep("enemy-tables", readEnemyTables(props.gameDataBaseUrl)),
      measureLoadStep("adventure-rank-tables", readAdventureRankTables(props.gameDataBaseUrl)),
      measureLoadStep("material-data-map", readMaterialDataMap(props.gameDataBaseUrl)),
      measureLoadStep("hud-interface-rects", readHudInterfaceRects(props.gameDataBaseUrl)),
      measureLoadStep("character-kits", readStartingCharacterKits()),
      measureLoadStep("windrise-data", readWindriseData(props.gameDataBaseUrl)),
      measureLoadStep("catalogue", readCatalogue(props.gameDataBaseUrl)),
      measureLoadStep("region-city-ids", readRegionCityIds(props.gameDataBaseUrl)),
      measureLoadStep("wildlife-places", readMondstadtWildlifePlaces(props.gameDataBaseUrl)),
      measureLoadStep("frostbearing-tree-places", readMondstadtFrostbearingTreePlaces(props.gameDataBaseUrl)),
      measureLoadStep("crafting-bench-place", readMondstadtCraftingBenchPlace(props.gameDataBaseUrl)),
      measureLoadStep(
        "puzzle-places",
        readRegionPlaces(props.gameDataBaseUrl, GameDataKeys.puzzles.mondstadt, puzzlePlaceSchema),
      ),
      measureLoadStep("shrine-key-sources", readMondstadtShrineKeySources(props.gameDataBaseUrl)),
      measureLoadStep("frostbearing-tree-levels", readFrostbearingTreeLevels(props.gameDataBaseUrl)),
      measureLoadStep("reliquary-sets", readReliquarySets(props.gameDataBaseUrl)),
      measureLoadStep("artifact-main-affix-pools", readArtifactMainAffixPools(props.gameDataBaseUrl)),
      measureLoadStep("artifact-rarities", readArtifactRarities(props.gameDataBaseUrl)),
      measureLoadStep("character-pack-readers", readCharacterPackReaders(props.gameDataBaseUrl)),
      measureLoadStep("item-rooms", readItemCategoryRoomMap(props.gameDataBaseUrl)),
      measureLoadStep("resin-param", readResinParam(props.gameDataBaseUrl)),
    ]),
  ),
).match(
  ([
    nameText,
    statTables,
    characterTalentKits,
    ,
    enemyTables,
    adventureRankTables,
    materialDataMap,
    hudInterfaceRects,
    startingCharacterIdKitMap,
    windriseData,
    catalogue,
    regionCityIds,
    wildlifePlaces,
    frostbearingTreePlaces,
    craftingBenchPlace,
    puzzlePlaces,
    shrineKeySources,
    frostbearingTreeLevels,
    reliquarySets,
    artifactMainAffixPools,
    artifactRarities,
    characterIdPackReaderMap,
    itemRooms,
    resinParam,
  ]) => {
    tables.value = {
      adventureRankTables,
      artifactMainAffixPools,
      artifactRarityDataMap: createArtifactRarityDataMap(artifactRarities),
      catalogue,
      characterIdPackReaderMap,
      characterTalentKits,
      craftingBenchPlace,
      enemyTables,
      frostbearingTreeLevels,
      frostbearingTreePlaces,
      hudInterfaceRects,
      itemRooms,
      loadTipTables,
      materialDataMap,
      monumentPlaces: puzzlePlaces.filter(({ kind }) => kind === PuzzleKind.ElementalMonument),
      nameText,
      regionCityIds,
      reliquaryPieceEntryMap: createReliquaryPieceEntryMap(reliquarySets),
      reliquarySets,
      resinParam,
      seelies: pairSeelieCourts(
        puzzlePlaces.filter(({ kind }) => kind === PuzzleKind.Seelie),
        puzzlePlaces.filter(({ kind }) => kind === PuzzleKind.SeelieCourt).map(({ position }) => position),
      ),
      shrineKeySources,
      shrinePlaces: puzzlePlaces.filter(({ kind }) => kind === PuzzleKind.ShrineOfDepths),
      startingCharacterIdKitMap,
      statTables,
      timeTrialPlaces: puzzlePlaces.filter(({ kind }) => kind === PuzzleKind.TimeTrialChallenge),
      wildlifePlaces,
      windriseData,
    };
  },
  (error) => {
    console.error(error);
    emit("ready");
  },
);
</script>

<template>
  <WorldSession
    v-if="tables && !isHeld"
    :="{ ...sessionProps, ...tables }"
    @grant="emit('grant')"
    @quit="emit('quit')"
    @ready="emit('ready')"
    @save="(newSave) => emit('save', newSave)"
  />
</template>

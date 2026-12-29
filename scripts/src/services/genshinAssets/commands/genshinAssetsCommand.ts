import type { CommandDef } from "citty";

import { achievementsCommand } from "#src/services/genshinAssets/commands/achievementsCommand";
import { archiveCommand } from "#src/services/genshinAssets/commands/archiveCommand";
import { assetFindCommand } from "#src/services/genshinAssets/commands/assetFindCommand";
import { assetIndexCommand } from "#src/services/genshinAssets/commands/assetIndexCommand";
import { avatarCommand } from "#src/services/genshinAssets/commands/avatarCommand";
import { behavioursCommand } from "#src/services/genshinAssets/commands/behavioursCommand";
import { boundsCommand } from "#src/services/genshinAssets/commands/boundsCommand";
import { cameraCommand } from "#src/services/genshinAssets/commands/cameraCommand";
import { characterPacksCommand } from "#src/services/genshinAssets/commands/characterPacksCommand";
import { characterTrialsCommand } from "#src/services/genshinAssets/commands/characterTrialsCommand";
import { chestsCommand } from "#src/services/genshinAssets/commands/chestsCommand";
import { cityAreasCommand } from "#src/services/genshinAssets/commands/cityAreasCommand";
import { clearanceCommand } from "#src/services/genshinAssets/commands/clearanceCommand";
import { clipsCommand } from "#src/services/genshinAssets/commands/clipsCommand";
import { commissionsCommand } from "#src/services/genshinAssets/commands/commissionsCommand";
import { cookingCommand } from "#src/services/genshinAssets/commands/cookingCommand";
import { craftingCommand } from "#src/services/genshinAssets/commands/craftingCommand";
import { cubeMapsCommand } from "#src/services/genshinAssets/commands/cubeMapsCommand";
import { domainLevelsCommand } from "#src/services/genshinAssets/commands/domainLevelsCommand";
import { domainsCommand } from "#src/services/genshinAssets/commands/domainsCommand";
import { effectShadersCommand } from "#src/services/genshinAssets/commands/effectShadersCommand";
import { emittersCommand } from "#src/services/genshinAssets/commands/emittersCommand";
import { enemiesCommand } from "#src/services/genshinAssets/commands/enemiesCommand";
import { enemyCampsCommand } from "#src/services/genshinAssets/commands/enemyCampsCommand";
import { enemyPagesCommand } from "#src/services/genshinAssets/commands/enemyPagesCommand";
import { expeditionsCommand } from "#src/services/genshinAssets/commands/expeditionsCommand";
import { explorationCommand } from "#src/services/genshinAssets/commands/explorationCommand";
import { extractCommand } from "#src/services/genshinAssets/commands/extractCommand";
import { familyLabelsCommand } from "#src/services/genshinAssets/commands/familyLabelsCommand";
import { fishingCommand } from "#src/services/genshinAssets/commands/fishingCommand";
import { fitCommand } from "#src/services/genshinAssets/commands/fitCommand";
import { forgingCommand } from "#src/services/genshinAssets/commands/forgingCommand";
import { friendshipCommand } from "#src/services/genshinAssets/commands/friendshipCommand";
import { gadgetsCommand } from "#src/services/genshinAssets/commands/gadgetsCommand";
import { gatheringCommand } from "#src/services/genshinAssets/commands/gatheringCommand";
import { gcgCommand } from "#src/services/genshinAssets/commands/gcgCommand";
import { gradesCommand } from "#src/services/genshinAssets/commands/gradesCommand";
import { homeCommand } from "#src/services/genshinAssets/commands/homeCommand";
import { imaginariumCommand } from "#src/services/genshinAssets/commands/imaginariumCommand";
import { indexFindCommand } from "#src/services/genshinAssets/commands/indexFindCommand";
import { interfaceCommand } from "#src/services/genshinAssets/commands/interfaceCommand";
import { inventoryCommand } from "#src/services/genshinAssets/commands/inventoryCommand";
import { itemsCommand } from "#src/services/genshinAssets/commands/itemsCommand";
import { kitsCommand } from "#src/services/genshinAssets/commands/kitsCommand";
import { lampsCommand } from "#src/services/genshinAssets/commands/lampsCommand";
import { leyLineCommand } from "#src/services/genshinAssets/commands/leyLineCommand";
import { loadingScreensCommand } from "#src/services/genshinAssets/commands/loadingScreensCommand";
import { locomotionCommand } from "#src/services/genshinAssets/commands/locomotionCommand";
import { mailCommand } from "#src/services/genshinAssets/commands/mailCommand";
import { mapCommand } from "#src/services/genshinAssets/commands/mapCommand";
import { materialSourcesCommand } from "#src/services/genshinAssets/commands/materialSourcesCommand";
import { measureCommand } from "#src/services/genshinAssets/commands/measureCommand";
import { miningOutcropsCommand } from "#src/services/genshinAssets/commands/miningOutcropsCommand";
import { missingTilesCommand } from "#src/services/genshinAssets/commands/missingTilesCommand";
import { monstersCommand } from "#src/services/genshinAssets/commands/monstersCommand";
import { motionCommand } from "#src/services/genshinAssets/commands/motionCommand";
import { musclesCommand } from "#src/services/genshinAssets/commands/musclesCommand";
import { musicCommand } from "#src/services/genshinAssets/commands/musicCommand";
import { namecardsCommand } from "#src/services/genshinAssets/commands/namecardsCommand";
import { oculiCommand } from "#src/services/genshinAssets/commands/oculiCommand";
import { offeringsCommand } from "#src/services/genshinAssets/commands/offeringsCommand";
import { outcropPlacesCommand } from "#src/services/genshinAssets/commands/outcropPlacesCommand";
import { paletteCommand } from "#src/services/genshinAssets/commands/paletteCommand";
import { playlistCommand } from "#src/services/genshinAssets/commands/playlistCommand";
import { pointsCommand } from "#src/services/genshinAssets/commands/pointsCommand";
import { pointsFitCommand } from "#src/services/genshinAssets/commands/pointsFitCommand";
import { profileCommand } from "#src/services/genshinAssets/commands/profileCommand";
import { puzzlesCommand } from "#src/services/genshinAssets/commands/puzzlesCommand";
import { rankCommand } from "#src/services/genshinAssets/commands/rankCommand";
import { reliefsCommand } from "#src/services/genshinAssets/commands/reliefsCommand";
import { reputationCommand } from "#src/services/genshinAssets/commands/reputationCommand";
import { residentBodiesCommand } from "#src/services/genshinAssets/commands/residentBodiesCommand";
import { residentsCommand } from "#src/services/genshinAssets/commands/residentsCommand";
import { rootFindCommand } from "#src/services/genshinAssets/commands/rootFindCommand";
import { sceneGroupsCommand } from "#src/services/genshinAssets/commands/sceneGroupsCommand";
import { sceneNpcBornCommand } from "#src/services/genshinAssets/commands/sceneNpcBornCommand";
import { sceneScriptsCommand } from "#src/services/genshinAssets/commands/sceneScriptsCommand";
import { shadersCommand } from "#src/services/genshinAssets/commands/shadersCommand";
import { shopsCommand } from "#src/services/genshinAssets/commands/shopsCommand";
import { shrineKeySourcesCommand } from "#src/services/genshinAssets/commands/shrineKeySourcesCommand";
import { skillGlyphsCommand } from "#src/services/genshinAssets/commands/skillGlyphsCommand";
import { soundsCommand } from "#src/services/genshinAssets/commands/soundsCommand";
import { spiralAbyssCommand } from "#src/services/genshinAssets/commands/spiralAbyssCommand";
import { spritesCommand } from "#src/services/genshinAssets/commands/spritesCommand";
import { statsCommand } from "#src/services/genshinAssets/commands/statsCommand";
import { statuesCommand } from "#src/services/genshinAssets/commands/statuesCommand";
import { timingsCommand } from "#src/services/genshinAssets/commands/timingsCommand";
import { tipsCommand } from "#src/services/genshinAssets/commands/tipsCommand";
import { torchesCommand } from "#src/services/genshinAssets/commands/torchesCommand";
import { transPointsCommand } from "#src/services/genshinAssets/commands/transPointsCommand";
import { treeCommand } from "#src/services/genshinAssets/commands/treeCommand";
import { uiFindCommand } from "#src/services/genshinAssets/commands/uiFindCommand";
import { uiTreeCommand } from "#src/services/genshinAssets/commands/uiTreeCommand";
import { waypointsCommand } from "#src/services/genshinAssets/commands/waypointsCommand";
import { weaponIconsCommand } from "#src/services/genshinAssets/commands/weaponIconsCommand";
import { weaponRootsCommand } from "#src/services/genshinAssets/commands/weaponRootsCommand";
import { wildlifeCommand } from "#src/services/genshinAssets/commands/wildlifeCommand";
import { wishScheduleCommand } from "#src/services/genshinAssets/commands/wishScheduleCommand";
import { witnessCommand } from "#src/services/genshinAssets/commands/witnessCommand";
import { defineCommand } from "citty";

// The derived assets' tool, one subcommand a step (openspec/specs/genshin/derived-assets/design.md)
export const genshinAssetsCommand: CommandDef = defineCommand({
  meta: { description: "Map, export and fit the game's own assets as parameters of ours", name: "genshin:assets" },
  subCommands: {
    map: mapCommand,
    extract: extractCommand,
    tree: treeCommand,
    behaviours: behavioursCommand,
    bounds: boundsCommand,
    clearance: clearanceCommand,
    "cube-maps": cubeMapsCommand,
    lamps: lampsCommand,
    shaders: shadersCommand,
    "effect-shaders": effectShadersCommand,
    inventory: inventoryCommand,
    interface: interfaceCommand,
    "ui-find": uiFindCommand,
    "asset-find": assetFindCommand,
    "root-find": rootFindCommand,
    find: indexFindCommand,
    "ui-tree": uiTreeCommand,
    clips: clipsCommand,
    locomotion: locomotionCommand,
    camera: cameraCommand,
    timings: timingsCommand,
    motion: motionCommand,
    muscles: musclesCommand,
    avatar: avatarCommand,
    measure: measureCommand,
    witness: witnessCommand,
    "city-areas": cityAreasCommand,
    "asset-index": assetIndexCommand,
    "missing-tiles": missingTilesCommand,
    music: musicCommand,
    sounds: soundsCommand,
    playlist: playlistCommand,
    namecards: namecardsCommand,
    "weapon-icons": weaponIconsCommand,
    "weapon-roots": weaponRootsCommand,
    points: pointsCommand,
    "points-fit": pointsFitCommand,
    profile: profileCommand,
    fit: fitCommand,
    grades: gradesCommand,
    fishing: fishingCommand,
    rank: rankCommand,
    statues: statuesCommand,
    "trans-points": transPointsCommand,
    offerings: offeringsCommand,
    torches: torchesCommand,
    palette: paletteCommand,
    friendship: friendshipCommand,
    mail: mailCommand,
    stats: statsCommand,
    "skill-glyphs": skillGlyphsCommand,
    sprites: spritesCommand,
    kits: kitsCommand,
    "character-packs": characterPacksCommand,
    emitters: emittersCommand,
    enemies: enemiesCommand,
    monsters: monstersCommand,
    items: itemsCommand,
    outcrops: leyLineCommand,
    chests: chestsCommand,
    residents: residentsCommand,
    "resident-bodies": residentBodiesCommand,
    "scene-groups": sceneGroupsCommand,
    "scene-npc-born": sceneNpcBornCommand,
    "scene-scripts": sceneScriptsCommand,
    oculi: oculiCommand,
    crafting: craftingCommand,
    cooking: cookingCommand,
    forging: forgingCommand,
    domains: domainsCommand,
    "domain-levels": domainLevelsCommand,
    waypoints: waypointsCommand,
    reliefs: reliefsCommand,
    "loading-screens": loadingScreensCommand,
    "outcrop-places": outcropPlacesCommand,
    "enemy-camps": enemyCampsCommand,
    "enemy-pages": enemyPagesCommand,
    "family-labels": familyLabelsCommand,
    home: homeCommand,
    achievements: achievementsCommand,
    archive: archiveCommand,
    tips: tipsCommand,
    exploration: explorationCommand,
    puzzles: puzzlesCommand,
    gathering: gatheringCommand,
    "mining-outcrops": miningOutcropsCommand,
    gcg: gcgCommand,
    gadgets: gadgetsCommand,
    shops: shopsCommand,
    shrineKeySources: shrineKeySourcesCommand,
    materialSources: materialSourcesCommand,
    wildlife: wildlifeCommand,
    "wish-schedule": wishScheduleCommand,
    reputation: reputationCommand,
    expeditions: expeditionsCommand,
    commissions: commissionsCommand,
    "character-trials": characterTrialsCommand,
    "spiral-abyss": spiralAbyssCommand,
    imaginarium: imaginariumCommand,
  },
});

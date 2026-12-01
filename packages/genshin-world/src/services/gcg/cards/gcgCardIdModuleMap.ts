import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { absorbingPrism } from "#src/services/gcg/cards/absorbingPrism";
import { abyssalSummons } from "#src/services/gcg/cards/abyssalSummons";
import { adventurersBandana } from "#src/services/gcg/cards/adventurersBandana";
import { aegisOfAbyssalFlame } from "#src/services/gcg/cards/aegisOfAbyssalFlame";
import { aquilaFavonia } from "#src/services/gcg/cards/aquilaFavonia";
import { archaicPetra } from "#src/services/gcg/cards/archaicPetra";
import { aurousBlaze } from "#src/services/gcg/cards/aurousBlaze";
import { bakeKurage } from "#src/services/gcg/cards/bakeKurage";
import { beaconOfTheReedSea } from "#src/services/gcg/cards/beaconOfTheReedSea";
import { blessingOfTheDivineRelicsInstallation } from "#src/services/gcg/cards/blessingOfTheDivineRelicsInstallation";
import { brokenRimesEcho } from "#src/services/gcg/cards/brokenRimesEcho";
import { burningFlame } from "#src/services/gcg/cards/burningFlame";
import { calxsArts } from "#src/services/gcg/cards/calxsArts";
import { capriciousVisage } from "#src/services/gcg/cards/capriciousVisage";
import { catalyzingField } from "#src/services/gcg/cards/catalyzingField";
import { ceremonialGarment } from "#src/services/gcg/cards/ceremonialGarment";
import { chainsOfWardingThunder } from "#src/services/gcg/cards/chainsOfWardingThunder";
import { changingShifts } from "#src/services/gcg/cards/changingShifts";
import { changTheNinth } from "#src/services/gcg/cards/changTheNinth";
import { chinjuForest } from "#src/services/gcg/cards/chinjuForest";
import { chonghuaFrostField } from "#src/services/gcg/cards/chonghuaFrostField";
import { conquerorOfEvilGuardianYaksha } from "#src/services/gcg/cards/conquerorOfEvilGuardianYaksha";
import {
  ABSORBING_PRISM_ID,
  ABYSSAL_SUMMONS_ID,
  ADVENTURERS_BANDANA_ID,
  AEGIS_OF_ABYSSAL_FLAME_ID,
  AQUILA_FAVONIA_ID,
  ARCHAIC_PETRA_ID,
  AUROUS_BLAZE_ID,
  BAKE_KURAGE_ID,
  BEACON_OF_THE_REED_SEA_ID,
  BROKEN_RIMES_ECHO_ID,
  CAPRICIOUS_VISAGE_ID,
  CEREMONIAL_GARMENT_ID,
  CHAINS_OF_WARDING_THUNDER_ID,
  CHANGING_SHIFTS_ID,
  CHINJU_FOREST_ID,
  CHONGHUA_FROST_FIELD_ID,
  CRIMSON_WITCH_OF_FLAMES_ID,
  CROWFEATHER_COVER_ID,
  CRYO_ELEMENTAL_INFUSION_ID,
  CRYO_HILICHURL_SHOOTER_ID,
  CUILEIN_ANBAR_ID,
  DANDELION_FIELD_ID,
  DARKFIRE_FURNACE_ID,
  DAWN_WINERY_ID,
  DRUNKEN_MIST_ID,
  DUNYARZAD_ID,
  ELECTRO_CRYSTAL_CORE_ID,
  ELECTRO_HILICHURL_SHOOTER_ID,
  ELECTRO_INFUSION_ID,
  ELEMENTAL_LIFEFORM_ELECTRO_ID,
  ELEMENTAL_RESONANCE_HIGH_VOLTAGE_ID,
  ELLIN_ID,
  EMBERS_REKINDLED_ID,
  EMBLEM_OF_SEVERED_FATE_ID,
  FIERY_REBIRTH_ID,
  FLOWFIRE_EDGE_ID,
  FRIED_EGG_ID,
  FROSTFLAKE_SEKI_NO_TO_ID,
  FULL_PLATE_ID,
  GENERALS_GLORY_ID,
  GENERALS_WAR_BANNER_ID,
  GRAND_NARUKAMI_SHRINE_ID,
  GUOBA_ID,
  HANACHIRUSATO_ID,
  HILICHURL_BERSERKER_ID,
  I_HAVENT_LOST_YET_ID,
  ICICLE_ID,
  ICY_QUILL_ID,
  ILLUSORY_BUBBLE_ID,
  INSPIRATION_FIELD_ID,
  INSTRUCTORS_CAP_ID,
  JUEYUN_GUOBA_ID,
  KANTEN_SENMYOU_BLESSING_ID,
  KATHERYNE_ID,
  KID_KUJIRAI_ID,
  KINGS_SQUIRE_ID,
  KINGS_SQUIRE_IN_EFFECT_ID,
  LARGE_WIND_SPIRIT_ID,
  LAUREL_CORONET_ID,
  LEAVE_IT_TO_ME_ID,
  LIGHTNING_STILETTO_ID,
  LIU_SU_ID,
  LOTUS_FLOWER_CRISP_ID,
  LUCKY_DOGS_SILVER_CIRCLET_ID,
  MASK_OF_SOLITUDE_BASALT_ID,
  MINTY_MEAT_ROLLS_ID,
  MONDSTADT_HASH_BROWN_ID,
  MUSHROOM_PIZZA_ID,
  MUSHROOM_PIZZA_IN_EFFECT_ID,
  MYSTICAL_ABANDON_ID,
  NIWABI_ENSHOU_ID,
  NORTHERN_SMOKED_CHICKEN_ID,
  OCEANIC_MIMIC_FROG_ID,
  OCEANIC_MIMIC_RAPTOR_ID,
  OCEANIC_MIMIC_SQUIRREL_ID,
  OZ_ID,
  PARAMETRIC_TRANSFORMER_ID,
  PYRO_INFUSION_ID,
  PYRO_SCORPION_ID,
  PYRONADO_FIELD_ID,
  RAGING_ONI_KING_ID,
  RAIN_SWORD_ID,
  RAINBOW_BLADEWORK_ID,
  RANA_ID,
  REFLECTION_ID,
  RUSHING_HOUND_ID,
  SACRIFICIAL_BOW_ID,
  SACRIFICIAL_GREATSWORD_ID,
  SACRIFICIAL_SWORD_ID,
  SANGONOMIYA_SHRINE_ID,
  SCORPION_BLESSING_ID,
  SCORPOCALYPSE_ID,
  SENHO_STATUS_ID,
  SESSHOU_SAKURA_ID,
  SHADOWSWORD_GALLOPING_FROST_ID,
  SHADOWSWORD_LONE_GALE_ID,
  SHATTERING_ICE_ID,
  SHIMENAWAS_REMINISCENCE_ID,
  SIN_OF_PRIDE_ID,
  STONE_AND_CONTRACTS_ID,
  STONE_FORCE_ID,
  STONEHIDE_ID,
  SUMERU_CITY_ID,
  SUPERLATIVE_SUPERSTRENGTH_ID,
  SWEEPING_TIME_ID,
  SWEET_MADAME_ID,
  TALISMAN_SPIRIT_ID,
  TENGU_JUURAI_AMBUSH_ID,
  TENGU_JUURAI_STORMCLUSTER_ID,
  TENKO_THUNDERBOLTS_ID,
  TENSHUKAKU_ID,
  THE_SHRINES_SACRED_SHADE_ID,
  THE_WOLF_WITHIN_ID,
  THUNDER_SUMMONERS_CROWN_ID,
  TIMAEUS_ID,
  TIMMIE_ID,
  TRANSCENDENT_AUTOMATON_ID,
  TUBBY_ID,
  USHI_ID,
  VERMILLION_HEREAFTER_ID,
  VERMILLION_HEREAFTER_STATUS_ID,
  VIRIDESCENT_VENERERS_DIADEM_ID,
  VOURUKASHAS_GLOW_ID,
  WAGNER_ID,
  WEEPING_WILLOW_OF_THE_LAKE_ID,
  WHEN_THE_CRANE_RETURNED_ID,
  WINE_STAINED_TRICORNE_ID,
  WITCHS_SCORCHING_HAT_ID,
  YAKSHAS_MASK_ID,
} from "#src/services/gcg/cards/constants";
import { crimsonWitchOfFlames } from "#src/services/gcg/cards/crimsonWitchOfFlames";
import { crossfire } from "#src/services/gcg/cards/crossfire";
import { crowfeatherCover } from "#src/services/gcg/cards/crowfeatherCover";
import { cryoElementalInfusion } from "#src/services/gcg/cards/cryoElementalInfusion";
import { cryoHilichurlShooter } from "#src/services/gcg/cards/cryoHilichurlShooter";
import { cuileinAnbar } from "#src/services/gcg/cards/cuileinAnbar";
import { dandelionField } from "#src/services/gcg/cards/dandelionField";
import { darkfireFurnace } from "#src/services/gcg/cards/darkfireFurnace";
import { dawnWinery } from "#src/services/gcg/cards/dawnWinery";
import { dendroCore } from "#src/services/gcg/cards/dendroCore";
import { drunkenMist } from "#src/services/gcg/cards/drunkenMist";
import { dunyarzad } from "#src/services/gcg/cards/dunyarzad";
import { electroCrystalCore } from "#src/services/gcg/cards/electroCrystalCore";
import { electroHilichurlShooter } from "#src/services/gcg/cards/electroHilichurlShooter";
import { electroInfusion } from "#src/services/gcg/cards/electroInfusion";
import { elementalLifeformElectro } from "#src/services/gcg/cards/elementalLifeformElectro";
import { elementalResonanceEnduringRock } from "#src/services/gcg/cards/elementalResonanceEnduringRock";
import { elementalResonanceHighVoltage } from "#src/services/gcg/cards/elementalResonanceHighVoltage";
import { elementalResonanceWovenFlames } from "#src/services/gcg/cards/elementalResonanceWovenFlames";
import { elementalResonanceWovenIce } from "#src/services/gcg/cards/elementalResonanceWovenIce";
import { elementalResonanceWovenStone } from "#src/services/gcg/cards/elementalResonanceWovenStone";
import { elementalResonanceWovenThunder } from "#src/services/gcg/cards/elementalResonanceWovenThunder";
import { ellin } from "#src/services/gcg/cards/ellin";
import { embersRekindled } from "#src/services/gcg/cards/embersRekindled";
import { emblemOfSeveredFate } from "#src/services/gcg/cards/emblemOfSeveredFate";
import { favoniusCathedral } from "#src/services/gcg/cards/favoniusCathedral";
import { fieryRebirth } from "#src/services/gcg/cards/fieryRebirth";
import { flowfireEdge } from "#src/services/gcg/cards/flowfireEdge";
import { flowingFlame } from "#src/services/gcg/cards/flowingFlame";
import { friedEgg } from "#src/services/gcg/cards/friedEgg";
import { frostflakeSekiNoTo } from "#src/services/gcg/cards/frostflakeSekiNoTo";
import { fullPlate } from "#src/services/gcg/cards/fullPlate";
import { gamblersEarrings } from "#src/services/gcg/cards/gamblersEarrings";
import { generalsGlory } from "#src/services/gcg/cards/generalsGlory";
import { generalsWarBanner } from "#src/services/gcg/cards/generalsWarBanner";
import { grandNarukamiShrine } from "#src/services/gcg/cards/grandNarukamiShrine";
import { guardiansOath } from "#src/services/gcg/cards/guardiansOath";
import { guoba } from "#src/services/gcg/cards/guoba";
import { hanachirusato } from "#src/services/gcg/cards/hanachirusato";
import { hilichurlBerserker } from "#src/services/gcg/cards/hilichurlBerserker";
import { iceLotus } from "#src/services/gcg/cards/iceLotus";
import { icicle } from "#src/services/gcg/cards/icicle";
import { icyQuill } from "#src/services/gcg/cards/icyQuill";
import { iHaventLostYet } from "#src/services/gcg/cards/iHaventLostYet";
import { illusoryBubble } from "#src/services/gcg/cards/illusoryBubble";
import { inspirationField } from "#src/services/gcg/cards/inspirationField";
import { instructorsCap } from "#src/services/gcg/cards/instructorsCap";
import { ironTongueTian } from "#src/services/gcg/cards/ironTongueTian";
import { jadeChamber } from "#src/services/gcg/cards/jadeChamber";
import { jadeScreen } from "#src/services/gcg/cards/jadeScreen";
import { jueyunGuoba } from "#src/services/gcg/cards/jueyunGuoba";
import { kamisatoArtSenho } from "#src/services/gcg/cards/kamisatoArtSenho";
import { kantenSenmyouBlessing } from "#src/services/gcg/cards/kantenSenmyouBlessing";
import { katheryne } from "#src/services/gcg/cards/katheryne";
import { kidKujirai } from "#src/services/gcg/cards/kidKujirai";
import { kingsSquire, kingsSquireInEffect } from "#src/services/gcg/cards/kingsSquire";
import { knightsOfFavoniusLibrary } from "#src/services/gcg/cards/knightsOfFavoniusLibrary";
import { largeWindSpirit } from "#src/services/gcg/cards/largeWindSpirit";
import { laurelCoronet } from "#src/services/gcg/cards/laurelCoronet";
import { leaveItToMe } from "#src/services/gcg/cards/leaveItToMe";
import { liben } from "#src/services/gcg/cards/liben";
import { lightningStiletto } from "#src/services/gcg/cards/lightningStiletto";
import { lithicSpear } from "#src/services/gcg/cards/lithicSpear";
import { liuSu } from "#src/services/gcg/cards/liuSu";
import { liyueHarborWharf } from "#src/services/gcg/cards/liyueHarborWharf";
import { lotusFlowerCrisp } from "#src/services/gcg/cards/lotusFlowerCrisp";
import { luckyDogsSilverCirclet } from "#src/services/gcg/cards/luckyDogsSilverCirclet";
import { magicGuide } from "#src/services/gcg/cards/magicGuide";
import { maskOfSolitudeBasalt } from "#src/services/gcg/cards/maskOfSolitudeBasalt";
import { masterOfWeaponry } from "#src/services/gcg/cards/masterOfWeaponry";
import { mintyMeatRolls } from "#src/services/gcg/cards/mintyMeatRolls";
import { mondstadtHashBrown } from "#src/services/gcg/cards/mondstadtHashBrown";
import { mushroomPizza } from "#src/services/gcg/cards/mushroomPizza";
import { mushroomPizzaInEffect } from "#src/services/gcg/cards/mushroomPizzaInEffect";
import { mysticalAbandon } from "#src/services/gcg/cards/mysticalAbandon";
import { naganoharaMeteorSwarm } from "#src/services/gcg/cards/naganoharaMeteorSwarm";
import { niwabiEnshou } from "#src/services/gcg/cards/niwabiEnshou";
import { northernSmokedChicken } from "#src/services/gcg/cards/northernSmokedChicken";
import { oceanicMimicFrog } from "#src/services/gcg/cards/oceanicMimicFrog";
import { oceanicMimicRaptor } from "#src/services/gcg/cards/oceanicMimicRaptor";
import { oceanicMimicSquirrel } from "#src/services/gcg/cards/oceanicMimicSquirrel";
import { oz } from "#src/services/gcg/cards/oz";
import { paimon } from "#src/services/gcg/cards/paimon";
import { parametricTransformer } from "#src/services/gcg/cards/parametricTransformer";
import { pyroInfusion } from "#src/services/gcg/cards/pyroInfusion";
import { pyronadoField } from "#src/services/gcg/cards/pyronadoField";
import { quickKnit } from "#src/services/gcg/cards/quickKnit";
import { ragingOniKing } from "#src/services/gcg/cards/ragingOniKing";
import { rainbowBladework } from "#src/services/gcg/cards/rainbowBladework";
import { rainSword } from "#src/services/gcg/cards/rainSword";
import { rana } from "#src/services/gcg/cards/rana";
import { ravenBow } from "#src/services/gcg/cards/ravenBow";
import { reflection } from "#src/services/gcg/cards/reflection";
import { rushingHound } from "#src/services/gcg/cards/rushingHound";
import { sacredCryoPearl } from "#src/services/gcg/cards/sacredCryoPearl";
import { sacrificialBow } from "#src/services/gcg/cards/sacrificialBow";
import { sacrificialGreatsword } from "#src/services/gcg/cards/sacrificialGreatsword";
import { sacrificialSword } from "#src/services/gcg/cards/sacrificialSword";
import { sangonomiyaShrine } from "#src/services/gcg/cards/sangonomiyaShrine";
import { scorpionBlessing } from "#src/services/gcg/cards/scorpionBlessing";
import { scorpocalypse } from "#src/services/gcg/cards/scorpocalypse";
import { sendOff } from "#src/services/gcg/cards/sendOff";
import { sesshouSakura } from "#src/services/gcg/cards/sesshouSakura";
import { shadowswordGallopingFrost } from "#src/services/gcg/cards/shadowswordGallopingFrost";
import { shadowswordLoneGale } from "#src/services/gcg/cards/shadowswordLoneGale";
import { shatteringIce } from "#src/services/gcg/cards/shatteringIce";
import { shimenawasReminiscence } from "#src/services/gcg/cards/shimenawasReminiscence";
import { sinOfPride } from "#src/services/gcg/cards/sinOfPride";
import { pyroScorpion } from "#src/services/gcg/cards/spiritOfOmenPyroScorpion";
import { starsigns } from "#src/services/gcg/cards/starsigns";
import { stoneAndContracts } from "#src/services/gcg/cards/stoneAndContracts";
import { stoneForce } from "#src/services/gcg/cards/stoneForce";
import { stonehide } from "#src/services/gcg/cards/stonehide";
import { strategize } from "#src/services/gcg/cards/strategize";
import { streamingSurge } from "#src/services/gcg/cards/streamingSurge";
import { sumeruCity } from "#src/services/gcg/cards/sumeruCity";
import { superlativeSuperstrength } from "#src/services/gcg/cards/superlativeSuperstrength";
import { sweepingTime } from "#src/services/gcg/cards/sweepingTime";
import { sweetMadame } from "#src/services/gcg/cards/sweetMadame";
import { talismanSpirit } from "#src/services/gcg/cards/talismanSpirit";
import { tenguJuuraiAmbush } from "#src/services/gcg/cards/tenguJuuraiAmbush";
import { tenguJuuraiStormcluster } from "#src/services/gcg/cards/tenguJuuraiStormcluster";
import { tenkoThunderbolts } from "#src/services/gcg/cards/tenkoThunderbolts";
import { tenshukaku } from "#src/services/gcg/cards/tenshukaku";
import { theBestestTravelCompanion } from "#src/services/gcg/cards/theBestestTravelCompanion";
import { theShrinesSacredShade } from "#src/services/gcg/cards/theShrinesSacredShade";
import { theWolfWithin } from "#src/services/gcg/cards/theWolfWithin";
import { thunderAndEternity } from "#src/services/gcg/cards/thunderAndEternity";
import { thunderSummonersCrown } from "#src/services/gcg/cards/thunderSummonersCrown";
import { timaeus } from "#src/services/gcg/cards/timaeus";
import { timmie } from "#src/services/gcg/cards/timmie";
import { tossUp } from "#src/services/gcg/cards/tossUp";
import { transcendentAutomaton } from "#src/services/gcg/cards/transcendentAutomaton";
import { travelersHandySword } from "#src/services/gcg/cards/travelersHandySword";
import { tubby } from "#src/services/gcg/cards/tubby";
import { ushi } from "#src/services/gcg/cards/ushi";
import { vermillionHereafter } from "#src/services/gcg/cards/vermillionHereafter";
import { vermillionHereafterBonus } from "#src/services/gcg/cards/vermillionHereafterBonus";
import { viridescentVenerersDiadem } from "#src/services/gcg/cards/viridescentVenerersDiadem";
import { vourukashasGlow } from "#src/services/gcg/cards/vourukashasGlow";
import { wagner } from "#src/services/gcg/cards/wagner";
import { wangshuInn } from "#src/services/gcg/cards/wangshuInn";
import { weepingWillowOfTheLake } from "#src/services/gcg/cards/weepingWillowOfTheLake";
import { whenTheCraneReturned } from "#src/services/gcg/cards/whenTheCraneReturned";
import { whiteIronGreatsword } from "#src/services/gcg/cards/whiteIronGreatsword";
import { whiteTassel } from "#src/services/gcg/cards/whiteTassel";
import { wineStainedTricorne } from "#src/services/gcg/cards/wineStainedTricorne";
import { witchsScorchingHat } from "#src/services/gcg/cards/witchsScorchingHat";
import { yakshasMask } from "#src/services/gcg/cards/yakshasMask";
import { GCG_BURNING_FLAME_ID, GCG_CATALYZING_FIELD_ID, GCG_DENDRO_CORE_ID } from "#src/services/gcg/constants";

// Every card a duel's module covers, by the card's id in the game's table
export const GcgCardIdModuleMap: Map<number, GcgCardModule> = new Map<number, GcgCardModule>([
  [111_011, sacredCryoPearl],
  [111_012, iceLotus],
  [116_011, jadeScreen],
  [213_011, flowingFlame],
  [213_021, crossfire],
  [213_051, naganoharaMeteorSwarm],
  [215_041, conquerorOfEvilGuardianYaksha],
  [222_011, streamingSurge],
  [311_101, magicGuide],
  [311_201, ravenBow],
  [311_301, whiteIronGreatsword],
  [311_401, whiteTassel],
  [311_402, lithicSpear],
  [311_501, travelersHandySword],
  [312_004, gamblersEarrings],
  [321_001, liyueHarborWharf],
  [321_002, knightsOfFavoniusLibrary],
  [321_003, jadeChamber],
  [321_005, wangshuInn],
  [321_006, favoniusCathedral],
  [322_001, paimon],
  [322_008, liben],
  [322_009, changTheNinth],
  [322_011, ironTongueTian],
  [331_101, elementalResonanceWovenIce],
  [331_301, elementalResonanceWovenFlames],
  [331_401, elementalResonanceWovenThunder],
  [331_601, elementalResonanceWovenStone],
  [331_602, elementalResonanceEnduringRock],
  [331_803, thunderAndEternity],
  [332_001, theBestestTravelCompanion],
  [332_003, tossUp],
  [332_004, strategize],
  [332_008, starsigns],
  [332_009, calxsArts],
  [332_010, masterOfWeaponry],
  [332_011, blessingOfTheDivineRelicsInstallation],
  [332_012, quickKnit],
  [332_013, sendOff],
  [332_014, guardiansOath],
  [ABSORBING_PRISM_ID, absorbingPrism],
  [ABYSSAL_SUMMONS_ID, abyssalSummons],
  [ADVENTURERS_BANDANA_ID, adventurersBandana],
  [AEGIS_OF_ABYSSAL_FLAME_ID, aegisOfAbyssalFlame],
  [AQUILA_FAVONIA_ID, aquilaFavonia],
  [ARCHAIC_PETRA_ID, archaicPetra],
  [AUROUS_BLAZE_ID, aurousBlaze],
  [BAKE_KURAGE_ID, bakeKurage],
  [BEACON_OF_THE_REED_SEA_ID, beaconOfTheReedSea],
  [BROKEN_RIMES_ECHO_ID, brokenRimesEcho],
  [CAPRICIOUS_VISAGE_ID, capriciousVisage],
  [CEREMONIAL_GARMENT_ID, ceremonialGarment],
  [CHAINS_OF_WARDING_THUNDER_ID, chainsOfWardingThunder],
  [CHANGING_SHIFTS_ID, changingShifts],
  [CHINJU_FOREST_ID, chinjuForest],
  [CHONGHUA_FROST_FIELD_ID, chonghuaFrostField],
  [CRIMSON_WITCH_OF_FLAMES_ID, crimsonWitchOfFlames],
  [CROWFEATHER_COVER_ID, crowfeatherCover],
  [CRYO_ELEMENTAL_INFUSION_ID, cryoElementalInfusion],
  [CRYO_HILICHURL_SHOOTER_ID, cryoHilichurlShooter],
  [CUILEIN_ANBAR_ID, cuileinAnbar],
  [DANDELION_FIELD_ID, dandelionField],
  [DARKFIRE_FURNACE_ID, darkfireFurnace],
  [DAWN_WINERY_ID, dawnWinery],
  [DRUNKEN_MIST_ID, drunkenMist],
  [DUNYARZAD_ID, dunyarzad],
  [ELECTRO_CRYSTAL_CORE_ID, electroCrystalCore],
  [ELECTRO_HILICHURL_SHOOTER_ID, electroHilichurlShooter],
  [ELECTRO_INFUSION_ID, electroInfusion],
  [ELEMENTAL_LIFEFORM_ELECTRO_ID, elementalLifeformElectro],
  [ELEMENTAL_RESONANCE_HIGH_VOLTAGE_ID, elementalResonanceHighVoltage],
  [ELLIN_ID, ellin],
  [EMBERS_REKINDLED_ID, embersRekindled],
  [EMBLEM_OF_SEVERED_FATE_ID, emblemOfSeveredFate],
  [FIERY_REBIRTH_ID, fieryRebirth],
  [FLOWFIRE_EDGE_ID, flowfireEdge],
  [FRIED_EGG_ID, friedEgg],
  [FROSTFLAKE_SEKI_NO_TO_ID, frostflakeSekiNoTo],
  [FULL_PLATE_ID, fullPlate],
  [GCG_BURNING_FLAME_ID, burningFlame],
  [GCG_CATALYZING_FIELD_ID, catalyzingField],
  [GCG_DENDRO_CORE_ID, dendroCore],
  [GENERALS_GLORY_ID, generalsGlory],
  [GENERALS_WAR_BANNER_ID, generalsWarBanner],
  [GRAND_NARUKAMI_SHRINE_ID, grandNarukamiShrine],
  [GUOBA_ID, guoba],
  [HANACHIRUSATO_ID, hanachirusato],
  [HILICHURL_BERSERKER_ID, hilichurlBerserker],
  [I_HAVENT_LOST_YET_ID, iHaventLostYet],
  [ICICLE_ID, icicle],
  [ICY_QUILL_ID, icyQuill],
  [ILLUSORY_BUBBLE_ID, illusoryBubble],
  [INSPIRATION_FIELD_ID, inspirationField],
  [INSTRUCTORS_CAP_ID, instructorsCap],
  [JUEYUN_GUOBA_ID, jueyunGuoba],
  [KANTEN_SENMYOU_BLESSING_ID, kantenSenmyouBlessing],
  [KATHERYNE_ID, katheryne],
  [KID_KUJIRAI_ID, kidKujirai],
  [KINGS_SQUIRE_ID, kingsSquire],
  [KINGS_SQUIRE_IN_EFFECT_ID, kingsSquireInEffect],
  [LARGE_WIND_SPIRIT_ID, largeWindSpirit],
  [LAUREL_CORONET_ID, laurelCoronet],
  [LEAVE_IT_TO_ME_ID, leaveItToMe],
  [LIGHTNING_STILETTO_ID, lightningStiletto],
  [LIU_SU_ID, liuSu],
  [LOTUS_FLOWER_CRISP_ID, lotusFlowerCrisp],
  [LUCKY_DOGS_SILVER_CIRCLET_ID, luckyDogsSilverCirclet],
  [MASK_OF_SOLITUDE_BASALT_ID, maskOfSolitudeBasalt],
  [MINTY_MEAT_ROLLS_ID, mintyMeatRolls],
  [MONDSTADT_HASH_BROWN_ID, mondstadtHashBrown],
  [MUSHROOM_PIZZA_ID, mushroomPizza],
  [MUSHROOM_PIZZA_IN_EFFECT_ID, mushroomPizzaInEffect],
  [MYSTICAL_ABANDON_ID, mysticalAbandon],
  [NIWABI_ENSHOU_ID, niwabiEnshou],
  [NORTHERN_SMOKED_CHICKEN_ID, northernSmokedChicken],
  [OCEANIC_MIMIC_FROG_ID, oceanicMimicFrog],
  [OCEANIC_MIMIC_RAPTOR_ID, oceanicMimicRaptor],
  [OCEANIC_MIMIC_SQUIRREL_ID, oceanicMimicSquirrel],
  [OZ_ID, oz],
  [PARAMETRIC_TRANSFORMER_ID, parametricTransformer],
  [PYRO_INFUSION_ID, pyroInfusion],
  [PYRO_SCORPION_ID, pyroScorpion],
  [PYRONADO_FIELD_ID, pyronadoField],
  [RAGING_ONI_KING_ID, ragingOniKing],
  [RAIN_SWORD_ID, rainSword],
  [RAINBOW_BLADEWORK_ID, rainbowBladework],
  [RANA_ID, rana],
  [REFLECTION_ID, reflection],
  [RUSHING_HOUND_ID, rushingHound],
  [SACRIFICIAL_BOW_ID, sacrificialBow],
  [SACRIFICIAL_GREATSWORD_ID, sacrificialGreatsword],
  [SACRIFICIAL_SWORD_ID, sacrificialSword],
  [SANGONOMIYA_SHRINE_ID, sangonomiyaShrine],
  [SCORPION_BLESSING_ID, scorpionBlessing],
  [SCORPOCALYPSE_ID, scorpocalypse],
  [SENHO_STATUS_ID, kamisatoArtSenho],
  [SESSHOU_SAKURA_ID, sesshouSakura],
  [SHADOWSWORD_GALLOPING_FROST_ID, shadowswordGallopingFrost],
  [SHADOWSWORD_LONE_GALE_ID, shadowswordLoneGale],
  [SHATTERING_ICE_ID, shatteringIce],
  [SHIMENAWAS_REMINISCENCE_ID, shimenawasReminiscence],
  [SIN_OF_PRIDE_ID, sinOfPride],
  [STONE_AND_CONTRACTS_ID, stoneAndContracts],
  [STONE_FORCE_ID, stoneForce],
  [STONEHIDE_ID, stonehide],
  [SUMERU_CITY_ID, sumeruCity],
  [SUPERLATIVE_SUPERSTRENGTH_ID, superlativeSuperstrength],
  [SWEEPING_TIME_ID, sweepingTime],
  [SWEET_MADAME_ID, sweetMadame],
  [TALISMAN_SPIRIT_ID, talismanSpirit],
  [TENGU_JUURAI_AMBUSH_ID, tenguJuuraiAmbush],
  [TENGU_JUURAI_STORMCLUSTER_ID, tenguJuuraiStormcluster],
  [TENKO_THUNDERBOLTS_ID, tenkoThunderbolts],
  [TENSHUKAKU_ID, tenshukaku],
  [THE_SHRINES_SACRED_SHADE_ID, theShrinesSacredShade],
  [THE_WOLF_WITHIN_ID, theWolfWithin],
  [THUNDER_SUMMONERS_CROWN_ID, thunderSummonersCrown],
  [TIMAEUS_ID, timaeus],
  [TIMMIE_ID, timmie],
  [TRANSCENDENT_AUTOMATON_ID, transcendentAutomaton],
  [TUBBY_ID, tubby],
  [USHI_ID, ushi],
  [VERMILLION_HEREAFTER_ID, vermillionHereafter],
  [VERMILLION_HEREAFTER_STATUS_ID, vermillionHereafterBonus],
  [VIRIDESCENT_VENERERS_DIADEM_ID, viridescentVenerersDiadem],
  [VOURUKASHAS_GLOW_ID, vourukashasGlow],
  [WAGNER_ID, wagner],
  [WEEPING_WILLOW_OF_THE_LAKE_ID, weepingWillowOfTheLake],
  [WHEN_THE_CRANE_RETURNED_ID, whenTheCraneReturned],
  [WINE_STAINED_TRICORNE_ID, wineStainedTricorne],
  [WITCHS_SCORCHING_HAT_ID, witchsScorchingHat],
  [YAKSHAS_MASK_ID, yakshasMask],
]);

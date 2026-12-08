import type { ProvenanceSource } from "#src/models/provenance/ProvenanceSource";

import { GAME_EXECUTABLE_PATH, PARITY_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { MEBIBYTE } from "@esposter/shared";
import { GameLanguage, GameLanguageTagMap } from "genshin-text";
import { GameDataset } from "genshin-world/definitions";
import { dirname, join } from "node:path";

// The game's text kept outside the repository like every other scratch file and never shipped: `ExcelBinOutput/` as the
// AnimeGameData Repository lays it out per patch, and `TextMap/`, which `decode` writes from the installed game's own
// Chunks. Only the strings a consumer names, which `write` reads out of it, enter a package
export const GAME_TEXT_DIRECTORY: string = process.env.GENSHIN_TEXT_DIRECTORY ?? join(PARITY_DIRECTORY, "text");
export const TEXT_MAP_DIRECTORY_NAME = "TextMap";
export const TEXT_MAP_DIRECTORY: string = join(GAME_TEXT_DIRECTORY, TEXT_MAP_DIRECTORY_NAME);
export const EXCEL_DIRECTORY: string = join(GAME_TEXT_DIRECTORY, "ExcelBinOutput");
// The readable texts the game's books and letters are read from, one folder a language named by its code, fetched into
// The dump from the AnimeGameData repository's `Readable/` like the tables, never committed
export const READABLE_DIRECTORY: string = join(GAME_TEXT_DIRECTORY, "Readable");
export const MANUAL_TEXT_MAP_TABLE_NAME = "ManualTextMapConfigData";
export const FETTERS_TABLE_NAME = "FettersExcelConfigData";
// The quest, dialog and character tables a quest's steps and talks are read from, and the binary output holding each
// Quest's steps under its id
export const MAIN_QUEST_TABLE_NAME = "MainQuestExcelConfigData";
// The quest type of an Archon quest, the table's enum's first value: 7.1 leaves a row at its default out, so a row
// With no type is an Archon quest
export const MAIN_QUEST_DEFAULT_TYPE = "AQ";
// The sub quest table, each sub quest of a world quest by its own id, and the giving table, the items a delivery asks
// For under the id its Reputation request names, with the giving group table of the items a giving by group takes any
// Of
export const SUB_QUEST_TABLE_NAME = "QuestExcelConfigData";
export const GIVING_TABLE_NAME = "GivingExcelConfigData";
export const GIVING_GROUP_TABLE_NAME = "GivingGroupExcelConfigData";
export const DIALOG_TABLE_NAME = "DialogExcelConfigData";
// The chapter table, each series of quests by its id with its title and number by text hash and the city it is in.
// The City table naming each city by its id
export const CHAPTER_TABLE_NAME = "ChapterExcelConfigData";
export const CITY_TABLE_NAME = "CityConfigData";
// The shop goods table, each good by its id with its shop, its price and its limit, which the shops and the items
// Builds read
export const SHOP_GOODS_TABLE_NAME = "ShopGoodsExcelConfigData";
// The series the world carries whole, by the chapter table's id: the first whose first quest a placed resident offers.
// Of every chapter's first quest in the dump, only 2029's is offered by a resident the region data places
export const CARRIED_CHAPTER_IDS: readonly number[] = [2029];
// The talk table, every talk with the characters it is begun on and what it waits on, which the dump splits into
// Numbered parts
export const TALK_CONFIG_TABLE_NAME = "TalkExcelConfigData";
// The trigger table, each trigger a quest fires by its id with the scene and the group that hold it
export const TRIGGER_TABLE_NAME = "TriggerExcelConfigData";
export const NPC_TABLE_NAME = "NpcExcelConfigData";
export const BIN_OUTPUT_DIRECTORY = "BinOutput";
// The quest binaries' folder under the dump, by its path from the dump's root, which the fetch lists to bring each
// Carried quest's binary the dump lacks
export const QUEST_BINARY_DIRECTORY_PATH: string = `${BIN_OUTPUT_DIRECTORY}/Quest`;
export const QUEST_BINARY_DIRECTORY: string = join(GAME_TEXT_DIRECTORY, QUEST_BINARY_DIRECTORY_PATH);
// The install's text chunks sit under this folder, each a MiHoYoBinData named by the path it is built from, and each
// Text map is split across the chunks of its kind's folder, numbered from its range's first to its last
export const EXCEL_BIN_OUTPUT_PATH = "Data/_ExcelBinOutput";
export const TextMapChunkRangeMap: Record<string, { first: number; last: number }> = {
  TextMap: { first: 512, last: 1023 },
  TextMap_Medium: { first: 0, last: 511 },
};
// The bit a dialog row's text hash and the English text map's key for the same line differ in: AnimeGameData's Dialog
// Table, which a refetch leaves as it is (its sha is the remote's), files about half its rows' hashes with bit 9
// Flipped (99,894 of its 203,908 rows resolve as filed, about 100,000 only with the bit flipped, 4,031 neither way). It
// Is the one table read so: the other tables resolve as filed once the dump is fresh, so a hash outside the Dialog
// Table is never flipped
export const DIALOG_TEXT_HASH_VARIANT_MASK = 512;
// The TextMap's obfuscation as the owomocha devkit (MIT, github.com/owomocha/genshin-7.0-local-re-devkit) decodes it
// For 7.0.0: the entry count is masked by an addend and an XOR; each entry's key and length are the low and high halves
// Of A 64-bit mixer's output, keyed by the entry's index and by the key; and each body is the bytes of its length,
// Padded to eight, each word added to the length's mixer output
export const TEXT_MAP_COUNT_ADDEND = 0x57f28181;
export const TEXT_MAP_COUNT_XOR = 0xdf7f775a;
export const TEXT_MAP_MAX_COUNT = 4_000_000;
export const TEXT_MAP_KEY_FINISH = 0x3fb6960056f173c2n;
export const TEXT_MAP_LENGTH_FINISH = 0x873aa2af7e6c0c67n;
export const TEXT_MAP_MIXER_FIRST_MULTIPLIER = 0xc2b2ae3d27d4eb4fn;
export const TEXT_MAP_MIXER_FIRST_ADDEND = 0xaef8026097596711n;
export const TEXT_MAP_MIXER_SECOND_MULTIPLIER = 0x9e3779b185ebca87n;
export const TEXT_MAP_MIXER_SECOND_ADDEND = 0x3020e9bdf1cb30ffn;
export const TEXT_MAP_MIXER_XOR = 0x7fcdb9dfc6a6de1dn;
export const TEXT_MAP_MIXER_THIRD_MULTIPLIER = 0x441e34c8d03cabe3n;
export const TEXT_MAP_MIXER_ROTATION = 31n;
// A dialog's own id sits under one of the names the dump scrambles, eleven capitals
export const SCRAMBLED_KEY_REGEX: RegExp = /^[A-Z]{11}$/u;
// The code each language's text map is filed under; the largest are split into numbered parts
export const GameLanguageCodeMap: Record<GameLanguage, string> = {
  [GameLanguage.ChineseSimplified]: "CHS",
  [GameLanguage.ChineseTraditional]: "CHT",
  [GameLanguage.English]: "EN",
  [GameLanguage.French]: "FR",
  [GameLanguage.German]: "DE",
  [GameLanguage.Indonesian]: "ID",
  [GameLanguage.Italian]: "IT",
  [GameLanguage.Japanese]: "JP",
  [GameLanguage.Korean]: "KR",
  [GameLanguage.Portuguese]: "PT",
  [GameLanguage.Russian]: "RU",
  [GameLanguage.Spanish]: "ES",
  [GameLanguage.Thai]: "TH",
  [GameLanguage.Turkish]: "TR",
  [GameLanguage.Vietnamese]: "VI",
};
// A fetter of this type is one of a character's voice-over lines, the ones their profile lists; the other type is
// What they say in combat
export const VOICE_LINE_FETTER_TYPE = 1;
export const GENSHIN_TEXT_SOURCE_DIRECTORY: string = join(REPOSITORY_ROOT, "packages", "genshin-text", "src");
export const GENSHIN_TEXT_GENERATED_DIRECTORY: string = join(GENSHIN_TEXT_SOURCE_DIRECTORY, "generated");
// The datasets of words, which hold no `nameTextId` to read and so are never walked for one
export const TEXT_GAME_DATASETS: readonly string[] = [
  GameDataset.AchievementText,
  GameDataset.ArchiveText,
  GameDataset.GcgText,
  GameDataset.NameText,
  GameDataset.QuestText,
  GameDataset.StandingTalkText,
];
// How many published records a read of the names fetches at once: all of them together overrun the fetch's own timeout
export const PUBLISHED_READ_BATCH_SIZE = 8;
// The `--languages` value that names every language the game is written in, and the one a lookup prints English alone
// With
export const ALL_LANGUAGES_ARGUMENT = "all";
export const DEFAULT_LANGUAGES_ARGUMENT = "en";
// How many matches a reverse lookup lists before it counts the rest instead, since a common word matches thousands
export const REVERSE_MATCH_LIMIT = 20;
const PERSONA_GENERATED_DIRECTORY: string = join(REPOSITORY_ROOT, "packages", "genshin-persona", "src", "generated");
export const CHARACTER_LINES_DIRECTORY: string = join(PERSONA_GENERATED_DIRECTORY, "characterLines");
// The persona is installed alone by a stranger's `npm ci` and so takes no workspace package; it gets a copy of the
// Modules of `genshin-text` it runs, its own alias prefix in place of the package's
export const PERSONA_COPY_DIRECTORY: string = join(PERSONA_GENERATED_DIRECTORY, "genshinText");
export const PersonaCopiedModules: string[] = [
  "generated/GameLanguageGameTextLoaderMap.ts",
  "models/GameLanguage.ts",
  "models/GameText.ts",
  "models/GameTextKey.ts",
  "models/TravelerGender.ts",
  "services/GameLanguageTagMap.ts",
  "services/checkIsGameLanguage.ts",
  "services/ElementColorMap.ts",
  "services/fillLinePlaceholders.ts",
  "services/getCanonicalLanguage.ts",
  "services/getLanguageDisplayName.ts",
];
// The account kit's own strings, which the game shows before it has loaded its text map (the welcome as the player
// Signs in): a table per language in the kit's resource bundle beside the game, exported by AnimeStudio into the dump
// The first time a write needs them, and read as references like the text map
export const SDK_BUNDLE_PATH: string = join(
  dirname(GAME_EXECUTABLE_PATH),
  "GenshinImpact_Data",
  "StreamingAssets",
  "MiHoYoSDKRes",
  "PC",
  "mihoyo_sdk_res",
);
export const SDK_TEXT_DIRECTORY: string = join(GAME_TEXT_DIRECTORY, "Sdk");
export const SDK_LANGUAGE_DIRECTORY: string = join(
  SDK_TEXT_DIRECTORY,
  "assets",
  "plugins",
  "mihoyosdk",
  "resources",
  "language",
);
// The file each language's account kit strings are in: the SDK names its files by the language tag, except the Chinese
// Pair, which it names by region
export const GameLanguageSdkFileMap: Record<GameLanguage, string> = {
  ...GameLanguageTagMap,
  [GameLanguage.ChineseSimplified]: "zh-cn",
  [GameLanguage.ChineseTraditional]: "zh-tw",
};
// The AnimeGameData repository the dump's readable texts and tables are fetched from when it lacks them or holds them
// With other content, at the one commit the install's build is read from. A branch moves with each patch, so a run
// Names a commit and never a branch. Its directories' trees give each file's git blob sha, which decides whether a file
// Held is replaced, and list every file, where the contents API stops at a thousand
export const ANIME_GAME_DATA_COMMIT = "a311cd77d7dafbd2bedc7d3cac4e986c6125b586";
export const ANIME_GAME_DATA_URL: string = `https://raw.githubusercontent.com/DimbreathBot/AnimeGameData/${ANIME_GAME_DATA_COMMIT}`;
export const ANIME_GAME_DATA_TREES_URL = "https://api.github.com/repos/DimbreathBot/AnimeGameData/git/trees";
// The text source as a provenance stamp names it, and the code the dump's outputs depend on, whose commits the stamp
// Lists
export const GENSHIN_TEXT_SOURCE: ProvenanceSource = { commit: ANIME_GAME_DATA_COMMIT, name: "text" };
// The code a text output depends on, whose commits its stamp lists: the text's own folders, and the AnimeStudio exports
// And name hashes the decode reads its chunks through. The shared utilities and the stamp writer sit beside every
// Producer's stamp, so no producer list names them
export const GENSHIN_TEXT_PRODUCER_PATHS: string[] = [
  "scripts/src/models/genshinAssets/shared",
  "scripts/src/models/genshinText",
  "scripts/src/models/recreation/animeStudio",
  "scripts/src/services/genshinAssets/shared",
  "scripts/src/services/genshinText",
  "scripts/src/services/recreation/animeStudio",
];
// The dump's scene 3 files a reader names, the open world's, fetched like the tables: its NPC births, and its areas'
// Outlines as the game draws them. Each one's directory and file name are split so the fetch can list the one and
// Select the other
export const SCENE_NPC_BORN_DIRECTORY = "BinOutput/Scene/SceneNpcBorn";
export const SCENE_NPC_BORN_FILE_NAME = "scene3_npcborn.json";
export const SCENE_WORLD_AREA_DIRECTORY = "BinOutput/Scene/WorldArea";
// The dump's talent configs, one file for each group of characters, which a reader takes whole, so a fetch lists the
// Folder whole and a new character's file comes with the patch that adds it
export const AVATAR_TALENT_DIRECTORY = "BinOutput/Talent/AvatarTalents";
export const SCENE_WORLD_AREA_FILE_NAME = "scene3_worldArea.json";
// How many files a fetch downloads at once, so the readable texts' thousands of small files do not open as many
// Requests
export const DUMP_FETCH_BATCH_SIZE = 8;
// How long one dump file may take to download: a language's text map is tens of megabytes, which the default bound cuts
// Off before its body is read
export const DUMP_FILE_DOWNLOAD_TIMEOUT_MS: number = Temporal.Duration.from({ minutes: 5 }).total("milliseconds");
// The most of a dump file held whole: the dump's largest table, the dialog table, is about 93 MB, so the bound sits
// Past it
export const DUMP_FILE_MAX_BYTES: number = 128 * MEBIBYTE;
// The keys a published record or data file holds a name's or a description's text hash under: a `nameTextId` the item
// And character tables cite, the `nameTextHash` and `descriptionTextHash` the Spiral Abyss's blessings and Benedictions
// Hold, and a weapon's passive name and each refinement rank's description, which the weapons record holds as a list
export const NAME_TEXT_ID_KEYS: readonly string[] = [
  "descriptionTextHash",
  "nameTextHash",
  "nameTextId",
  "passiveNameTextId",
  "passiveRankDescriptionTextIds",
];
// The keys whose text a screen splits into coloured runs, a weapon's refinement description: the names build keeps its
// Colour tags, where every other name and description loses them
export const COLORED_DESCRIPTION_TEXT_ID_KEYS: readonly string[] = ["passiveRankDescriptionTextIds"];

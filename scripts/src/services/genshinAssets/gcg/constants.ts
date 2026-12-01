import { RESIDENT_DUEL_GAME_ID_MAP, RESIDENT_WEEK_GAME_MAP } from "#src/services/genshinAssets/residents/constants";
import { Element, GcgWeaponKind } from "genshin-world/definitions";

// The rule the duels against the game's own residents run. Its clocks are all zero, since a duel against a resident
// Has no round to run out; its reactions and hand limit are the matchmaking rule's
export const GCG_STANDARD_RULE_ID = 2;
// The duels the world's residents play, by their game id in the game table: the games their seats name, and the
// Normal challengers' duels below. Their decks are published beside the standard rule
// The normal challengers' duels whose enemy decks are built: games 1011 and 1012 play deck 11105, and game 1083 plays
// Deck 12005. Games 1104 and 1105 (Kimiya) and game 13105 (Furuya Noboru) play deck 13105, with their regions from
// The wiki. NPC pages: https://genshin-impact.fandom.com/wiki/Kimiya (Sumeru) and
// Furuya Noboru: https://genshin-impact.fandom.com/wiki/Furuya_Noboru (Inazuma).
// Stage list: https://genshin-impact.fandom.com/wiki/Genius_Invokation_TCG/Stage, whose Adventure Challenges in Sumeru
// And duels in Inazuma sections name them.
// The other challengers' games wait for their decks, since a game whose enemy deck has no slice is refused
const GCG_CHALLENGER_DUEL_GAME_IDS: number[] = [1011, 1012, 1083, 1104, 1105, 13105];
// The residents' seats' duels and the challengers' duels, each game once, since game 1104 is both a seat's and a
// Challenger's duel
export const GCG_DUEL_GAME_IDS: number[] = [
  ...new Set([...RESIDENT_DUEL_GAME_ID_MAP.values(), ...GCG_CHALLENGER_DUEL_GAME_IDS]),
];
// The week games the residents offer in their weekly guest challenge, read from the seats. They publish beside the
// Duels' games
export const GCG_CHALLENGER_WEEK_GAME_IDS: number[] = Array.from(
  RESIDENT_WEEK_GAME_MAP.values(),
  ({ gameId }) => gameId,
);
// The deck the player plays when the game names one no slice is published for: deck 3 stands in until the game's own
// Deck is built, a provisional call recorded on the as-built page
export const GCG_PLACEHOLDER_PLAYER_DECK_ID = 3;
// The card game's table names each element by its own name in capitals, which the world's Element enum spells otherwise
export const GcgElementTableNameMap: Map<string, Element> = new Map<string, Element>([
  ["GCG_ELEMENT_ANEMO", Element.Anemo],
  ["GCG_ELEMENT_CRYO", Element.Cryo],
  ["GCG_ELEMENT_DENDRO", Element.Dendro],
  ["GCG_ELEMENT_ELECTRO", Element.Electro],
  ["GCG_ELEMENT_GEO", Element.Geo],
  ["GCG_ELEMENT_HYDRO", Element.Hydro],
  ["GCG_ELEMENT_PYRO", Element.Pyro],
]);
// The decks the duels run as opponents, each with the cards its skills create on the field, which a duel needs as cards
// Of their own: the tutorial deck's Pyro Infusion, Inspiration Field, Reflection and Illusory Bubble; deck 3's Chonghua
// Frost field, Niwabi Enshou, Aurous Blaze and The Wolf Within; deck 4's Niwabi Enshou, Aurous Blaze and Shadowsword
// Summons; deck 11005's Cat-Claw Shield; the Oceanic Mimics of decks 2, 4 and 11005, which the Oceanid Mimic (122010)
// That Rhodeia of Loch's skills name stands for; and deck 13105's Shadowsword summons, Niwabi Enshou, Aurous Blaze and
// Oz, which its characters' skills create. Deck 12305's are Chonghua Frost Field, Icy Quill, Talisman Spirit and
// Yaksha's Mask, which its characters' skills create too. Deck 14410's are Tengu Juurai: Ambush and Stormcluster,
// Crowfeather Cover, Darkfire Furnace, Fiery Rebirth, Aegis of Abyssal Flame, Chains of Warding Thunder, Electro
// Crystal Core and the three Hilichurl summons, which its characters' skills and cards create
export const GcgDeckIdCreatedCardIdsMap: Map<number, number[]> = new Map<number, number[]>([
  [1, [113_011, 113_031, 112_031, 112_032]],
  [2, [113_021, 113_022, 114_011, 122_010, 122_011, 122_012, 122_013]],
  [3, [111_041, 113_051, 113_052, 114_021]],
  [4, [113_051, 113_052, 122_010, 122_011, 122_012, 122_013, 125_011, 125_012]],
  [7, [113_011, 111_031, 115_011]],
  [11_002, [133_021, 134_061]],
  [11_005, [111_021, 111_023, 115_021, 122_010, 122_011, 122_012, 122_013]],
  [11_105, [112_031, 112_032, 113_031, 114_011]],
  [12_005, [111_011, 111_012, 114_031, 116_011]],
  [12_107, [112_021, 112_022, 116_021, 116_022, 126_011, 126_012]],
  [12_305, [111_041, 111_071, 111_073, 115_041]],
  [13_005, [111_051, 111_052]],
  [13_105, [113_051, 113_052, 114_011, 125_011, 125_012]],
  [14_405, [112_051, 112_052, 114_081, 114_083, 116_051, 116_053, 116_054]],
  [14_410, [114_061, 114_062, 114_063, 123_021, 123_022, 123_024, 124_013, 124_014, 303_211, 303_213, 303_214]],
  [15_004, [116_061, 116_062, 123_031, 123_032, 301_103]],
  [30_111, [113_011, 111_031, 115_011]],
  [30_112, [113_031, 114_011, 111_031]],
]);
// The cost types the dump names, each mapped to the duel's cost: a die of an element, a Matching die of the character's
// Element, an Unaligned die of any face, or energy. Invalid costs are the dump's empty rows and are left out
export const GcgCostTableElementMap: Map<string, Element> = new Map<string, Element>([
  ["GCG_COST_DICE_ANEMO", Element.Anemo],
  ["GCG_COST_DICE_CRYO", Element.Cryo],
  ["GCG_COST_DICE_DENDRO", Element.Dendro],
  ["GCG_COST_DICE_ELECTRO", Element.Electro],
  ["GCG_COST_DICE_GEO", Element.Geo],
  ["GCG_COST_DICE_HYDRO", Element.Hydro],
  ["GCG_COST_DICE_PYRO", Element.Pyro],
]);
// The weapon tags the dump names after their prefix, each mapped to the weapon kind it names
export const GcgWeaponTagKindMap: Map<string, GcgWeaponKind> = new Map<string, GcgWeaponKind>([
  ["BOW", GcgWeaponKind.Bow],
  ["CATALYST", GcgWeaponKind.Catalyst],
  ["CLAYMORE", GcgWeaponKind.Claymore],
  ["NONE", GcgWeaponKind.None],
  ["POLE", GcgWeaponKind.Polearm],
  ["SWORD", GcgWeaponKind.Sword],
]);
// The invalid cost type, which the dump's empty cost slots hold at its default: the table's first value, so the dump
// Leaves the field out of each such slot
export const GCG_COST_TYPE_INVALID = "GCG_COST_INVALID";

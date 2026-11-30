import { Element } from "#src/models/shared/Element";
import { WeatherKind } from "genshin-engine";

// The most dishes one batch of Auto Cook makes at once
export const COOKING_BATCH_LIMIT = 99;
// The milliseconds between two collects while the processing screen is open, each moving the units done by now into the
// Bag
export const PROCESSING_COLLECT_INTERVAL_MS = 1000;
// The percent a chance in a specialty row is out of
export const PERCENT_TOTAL = 100;
// The one character the game refuses to cook at all, so no dish is made with her
export const RAIDEN_SHOGUN_AVATAR_ID = 10000052;
// Pyro lights a campfire, Anemo, Cryo, Electro, Geo and Hydro put it out, and so do rain and thunderstorms in the open
export const CAMPFIRE_LIGHTING_ELEMENT = Element.Pyro;
export const CAMPFIRE_PUTTING_OUT_ELEMENTS: Element[] = [
  Element.Anemo,
  Element.Cryo,
  Element.Electro,
  Element.Geo,
  Element.Hydro,
];
export const CAMPFIRE_PUTTING_OUT_WEATHERS: WeatherKind[] = [WeatherKind.Rain, WeatherKind.Thunderstorm];
// The share of the regular zone the delicious zone takes, centred on the same point. It is measured off the cooking
// Recording at 110 seconds, the frame the cooking-screen reference is taken from, and stays provisional until the
// Game's cooking data reads the delicious zone
export const DELICIOUS_ZONE_SHARE = 0.24;
// The name the scene gives Mondstadt's stove among its building points, and the id of the stove's row in the prompts,
// Which holds the one stove the world offers
export const MONDSTADT_COOKING_STOVE_BUILDING_NAME = "Restaurant";
export const COOKING_STOVE_INTERACTABLE_ID = "cookingStove";
// The stove's second row, which opens its processing screen beside the cooking one
export const COOKING_PROCESSING_INTERACTABLE_ID = "cookingProcessing";
// Provisional: the seconds the pointer takes to cross the indicator's bar from one end to the other, measured off one
// PC clip of the cooking screen from February 2026 and extrapolated from partial sweeps, the Cooking pointer sweep item
// Of the genshin roadmap settles it, and whether it swings back or loops is not yet seen
export const COOKING_POINTER_SWEEP_SECONDS = 3;

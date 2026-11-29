import type { Item } from "#src/models/shared/Item";

export const BLANK_VALUE = "-";
export const AUTO_SEARCH_THROTTLE_MS = Temporal.Duration.from({ seconds: 1 }).total("milliseconds");
export const AUTOSAVE_INTERVAL_MS = Temporal.Duration.from({ seconds: 60 }).total("milliseconds");
export const COUNTDOWN_INTERVAL_MS = Temporal.Duration.from({ seconds: 1 }).total("milliseconds");
// The pace of a failed read's retry, owned by the batched refresh rather than borrowed from another read's constants
export const BATCHED_REFRESH_BASE_DELAY_MS = Temporal.Duration.from({ seconds: 1 }).total("milliseconds");
export const BATCHED_REFRESH_MAX_DELAY_MS = Temporal.Duration.from({ seconds: 30 }).total("milliseconds");
export const LOCAL_STORAGE_KEY_SEPARATOR = ":";
// A row is always in the map it was built from, so this only satisfies the lookup type
export const NO_ACTION_ITEMS: Item[] = [];
// The largest value of one 8-bit colour channel, which a colour the browser computes in rgb and a canvas pixel both
// State
export const MAX_COLOR_CHANNEL = 255;
// A popover from an anchor on the right opens to its left, from the anchor's bottom edge, into the content beside it
export const LEFT_SPAN_BOTTOM_POSITION_AREA = "left span-bottom";

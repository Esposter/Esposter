import type { SelectorBanEntry } from "#src/models/sweeps/directives/SelectorBanEntry";

// A selector-ban finding carries its entry's message, so the list that holds the message is the one it belongs to; a
// Message no listed entry holds is attributed to no list
export const attributeSelectorFinding = (entries: SelectorBanEntry[], message: string): SelectorBanEntry =>
  entries.find((entry) => entry.message === message) ?? { list: "", message };

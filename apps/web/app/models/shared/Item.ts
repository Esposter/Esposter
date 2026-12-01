import type { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import type { Promisable } from "type-fest";

// An action a menu or a list shows. Its icon is what it says, drawn in the nearest style's glyph, or a whole class for
// A glyph no meaning names. Every row leads with one, so a menu's titles line up and each reads at a glance
export type Item = {
  [key: string]: unknown;
  active?: boolean | undefined;
  // The short words a reader types to find the item in a search, beside its title, such as `h1` for Heading 1
  aliases?: string[];
  badges?: { count: number; icon: string }[];
  // The actions a menu keeps under this one, shown and hidden by it: an item with children is a group's heading and
  // Runs nothing itself. One level deep
  children?: Item[];
  // Drawn after the title in the muted colour, and for a disabled action, the reason it cannot be taken
  description?: string;
  disabled?: boolean | undefined;
  // A setting that is on or off, drawn with its mark while on, as a checkbox is: an item of its own, not a choice in a
  // Group
  isChecked?: boolean | undefined;
  // Drawn in the error colour, for an action that destroys what it acts on
  isDanger?: boolean;
  // Opens a divider-separated group in renderings that draw them; a flat menu ignores it
  isGroupStart?: boolean;
  // The member of a group of choices the reader has now, which makes each of the group's rows a radio
  isSelected?: boolean;
  // An action that needs no selection, such as an image picker or undo, stays enabled while its editor is unfocused
  isSelectionFree?: boolean;
  loading?: boolean;
  // The event is optional so an item runs without one, from a suggestion's selection or a list's keys
  onClick?: ((event?: KeyboardEvent | MouseEvent) => Promisable<void>) | undefined;
  shortTitle?: string;
  title: string;
} & ({ icon: string; meaning?: never } | { icon?: never; meaning: UiIconMeaning });

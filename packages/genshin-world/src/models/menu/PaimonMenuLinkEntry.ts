import type { MenuEntryIcon } from "#src/models/menu/MenuEntryIcon";
import type { GameTextKey } from "genshin-text";

// A Paimon menu entry that opens a web page, labelled by its game text
export interface PaimonMenuLinkEntry {
  icon: MenuEntryIcon;
  labelKey: GameTextKey;
}

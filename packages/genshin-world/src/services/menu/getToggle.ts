import type { SettingsRow } from "#src/models/menu/SettingsRow";
import type { ToggleSetting } from "#src/models/menu/ToggleSetting";
import type { GameTextKey } from "genshin-text";

import { SettingsRowKind } from "#src/models/menu/SettingsRowKind";

// A switch the world flips between On and Off, drawn with the words its setting holds
export const getToggle = (labelKey: GameTextKey, setting: ToggleSetting): SettingsRow => ({
  kind: SettingsRowKind.Toggle,
  labelKey,
  setting,
});

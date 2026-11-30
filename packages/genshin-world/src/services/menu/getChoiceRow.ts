import type { SettingsRow } from "#src/models/menu/SettingsRow";
import type { GameText, GameTextKey } from "genshin-text";

import { SettingsRowKind } from "#src/models/menu/SettingsRowKind";

export const getChoiceRow = (labelKey: GameTextKey, getValue: (gameText: GameText) => string): SettingsRow => ({
  getValue,
  kind: SettingsRowKind.Choice,
  labelKey,
});

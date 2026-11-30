import type { SettingsRow } from "#src/models/menu/SettingsRow";
import type { GameTextKey } from "genshin-text";

import { getChoiceRow } from "#src/services/menu/getChoiceRow";

export const getChoice = (labelKey: GameTextKey, valueKey: GameTextKey): SettingsRow =>
  getChoiceRow(labelKey, (gameText) => gameText[valueKey]);

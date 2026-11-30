import type { SettingsRow } from "#src/models/menu/SettingsRow";
import type { GameTextKey } from "genshin-text";

import { getChoiceRow } from "#src/services/menu/getChoiceRow";

// A key the world does not rebind, drawn as its key cap
export const getKey = (labelKey: GameTextKey, key: string): SettingsRow => getChoiceRow(labelKey, () => key);

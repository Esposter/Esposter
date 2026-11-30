import type { SettingRange } from "#src/models/menu/SettingRange";
import type { SettingsRow } from "#src/models/menu/SettingsRow";
import type { GameTextKey } from "genshin-text";

import { SettingsRowKind } from "#src/models/menu/SettingsRowKind";

// A slider the world does not back, drawn at the value the English PC client's settings show it at
export const getUnbackedSlider = (labelKey: GameTextKey, range: SettingRange, value: number): SettingsRow => ({
  kind: SettingsRowKind.Slider,
  labelKey,
  range,
  value,
});

import type { RangeSetting } from "#src/models/menu/RangeSetting";
import type { SettingRange } from "#src/models/menu/SettingRange";
import type { SettingsRow } from "#src/models/menu/SettingsRow";
import type { GameTextKey } from "genshin-text";

import { SettingsRowKind } from "#src/models/menu/SettingsRowKind";

export const getRange = (labelKey: GameTextKey, setting: RangeSetting, range: SettingRange): SettingsRow => ({
  kind: SettingsRowKind.Range,
  labelKey,
  range,
  setting,
});

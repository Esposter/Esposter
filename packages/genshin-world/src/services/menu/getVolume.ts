import type { SettingsRow } from "#src/models/menu/SettingsRow";
import type { VolumeSetting } from "#src/models/menu/VolumeSetting";
import type { GameTextKey } from "genshin-text";

import { SettingsRowKind } from "#src/models/menu/SettingsRowKind";
import { VOLUME_RANGE } from "#src/services/menu/constants";

export const getVolume = (labelKey: GameTextKey, setting: VolumeSetting): SettingsRow => ({
  kind: SettingsRowKind.Volume,
  labelKey,
  range: VOLUME_RANGE,
  setting,
});

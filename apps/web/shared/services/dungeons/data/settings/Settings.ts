import type { Settings } from "#shared/models/dungeons/data/settings/Settings";

import { AnimationsSetting } from "#shared/models/dungeons/data/settings/AnimationsSetting";
import { BattleStyleSetting } from "#shared/models/dungeons/data/settings/BattleStyleSetting";
import { SettingsOption } from "#shared/models/dungeons/data/settings/SettingsOption";
import { SoundSetting } from "#shared/models/dungeons/data/settings/SoundSetting";
import { TextSpeedSetting } from "#shared/models/dungeons/data/settings/TextSpeedSetting";
import { ThemeModeSetting } from "#shared/models/dungeons/data/settings/ThemeModeSetting";
import { IS_PRODUCTION } from "#shared/util/environment/constants";

// Typed by the schema, so every option it holds needs an initial value of its own set
const InitialSettings: Settings = {
  [SettingsOption.Animations]: AnimationsSetting.On,
  [SettingsOption.Sound]: SoundSetting.On,
  [SettingsOption.VolumePercentage]: IS_PRODUCTION ? 100 : 0,
  [SettingsOption["Battle Style"]]: BattleStyleSetting.Shift,
  [SettingsOption["Text Speed"]]: TextSpeedSetting.Mid,
  [SettingsOption["Theme Mode"]]: ThemeModeSetting.Blue,
};
export const getInitialSettings = () => structuredClone(InitialSettings);

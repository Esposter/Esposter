import { animationsSettingSchema } from "#shared/models/dungeons/data/settings/AnimationsSetting";
import { battleStyleSettingSchema } from "#shared/models/dungeons/data/settings/BattleStyleSetting";
import { SettingsOption } from "#shared/models/dungeons/data/settings/SettingsOption";
import { soundSettingSchema } from "#shared/models/dungeons/data/settings/SoundSetting";
import { textSpeedSettingSchema } from "#shared/models/dungeons/data/settings/TextSpeedSetting";
import { themeModeSettingSchema } from "#shared/models/dungeons/data/settings/ThemeModeSetting";
import { z } from "zod";

export const settingsSchema = z.object({
  [SettingsOption.Animations]: animationsSettingSchema,
  [SettingsOption.Sound]: soundSettingSchema,
  [SettingsOption.VolumePercentage]: z.int().nonnegative().max(100),
  [SettingsOption["Battle Style"]]: battleStyleSettingSchema,
  [SettingsOption["Text Speed"]]: textSpeedSettingSchema,
  [SettingsOption["Theme Mode"]]: themeModeSettingSchema,
});
export type Settings = z.infer<typeof settingsSchema>;

import type { SettingsSection } from "#src/models/menu/SettingsSection";
import type { SettingsTab } from "#src/models/menu/SettingsTab";

import { RangeSetting } from "#src/models/menu/RangeSetting";
import { SettingsRowKind } from "#src/models/menu/SettingsRowKind";
import { SettingsTab as Tab } from "#src/models/menu/SettingsTab";
import { ToggleSetting } from "#src/models/menu/ToggleSetting";
import { VolumeSetting } from "#src/models/menu/VolumeSetting";
import { CAMERA_DISTANCE_RANGE, CAMERA_SENSITIVITY_RANGE, VOLUME_RANGE } from "#src/services/menu/constants";
import { getChoice } from "#src/services/menu/getChoice";
import { getKey } from "#src/services/menu/getKey";
import { getRange } from "#src/services/menu/getRange";
import { getToggle } from "#src/services/menu/getToggle";
import { getUnbackedSlider } from "#src/services/menu/getUnbackedSlider";
import { getVolume } from "#src/services/menu/getVolume";
import { fillGameTextValues, GameLanguage, GameTextKey, getLanguageDisplayName } from "genshin-text";

// The rows of each tab built, in the game's order under its headings, with the values the English PC client's settings
// Show in `yt-5EmJX_RyuY8-menu-settings`: the Controls tab at 13 seconds, its Key Bindings at 30, the Graphics tab at
// 144.5 seconds and scrolled to its end at 170, the Audio tab at 178, and the Language tab at 190. The world backs the
// Camera's sensitivities, default distance and Y-axis reset, the graphics quality, the game language and the three
// Volume settings the Audio tab names with the overall Volume; every other row is the clip's, drawn disabled as it
// Stands
export const SettingsTabSectionsMap: Readonly<Partial<Record<SettingsTab, SettingsSection[]>>> = {
  [Tab.Audio]: [
    { headingKey: GameTextKey.SettingsAudioTitle, rows: [getVolume(GameTextKey.SettingsVolume, VolumeSetting.Master)] },
    {
      headingKey: GameTextKey.SettingsAudioBalance,
      rows: [
        getVolume(GameTextKey.SettingsMusicVolume, VolumeSetting.Music),
        getUnbackedSlider(GameTextKey.SettingsDialogueVolume, VOLUME_RANGE, VOLUME_RANGE.max),
        getVolume(GameTextKey.SettingsSfxVolume, VolumeSetting.Sfx),
      ],
    },
    {
      headingKey: GameTextKey.SettingsOtherSettings,
      rows: [
        getChoice(GameTextKey.SettingsDynamicRange, GameTextKey.SettingsFull),
        getChoice(GameTextKey.SettingsOutputSettings, GameTextKey.SettingsStereoSound),
        getChoice(GameTextKey.SettingsMuteWhenMinimized, GameTextKey.SettingsOff),
      ],
    },
  ],
  [Tab.Controls]: [
    {
      headingKey: GameTextKey.SettingsControlsTitle,
      rows: [getChoice(GameTextKey.SettingsControlType, GameTextKey.SettingsInputTypeKeyboard)],
    },
    {
      headingKey: GameTextKey.SettingsCameraTitle,
      rows: [
        getRange(
          GameTextKey.SettingsHorizontalSensitivity,
          RangeSetting.HorizontalSensitivity,
          CAMERA_SENSITIVITY_RANGE,
        ),
        getRange(GameTextKey.SettingsVerticalSensitivity, RangeSetting.VerticalSensitivity, CAMERA_SENSITIVITY_RANGE),
        getUnbackedSlider(GameTextKey.SettingsAimedHorizontalSensitivity, CAMERA_SENSITIVITY_RANGE, 3),
        getUnbackedSlider(GameTextKey.SettingsAimedVerticalSensitivity, CAMERA_SENSITIVITY_RANGE, 3),
        getToggle(GameTextKey.SettingsCameraYAxisReset, ToggleSetting.SlopePitch),
        getChoice(GameTextKey.SettingsCombatCamera, GameTextKey.SettingsOn),
        getRange(GameTextKey.SettingsDefaultCameraDistance, RangeSetting.DefaultDistance, CAMERA_DISTANCE_RANGE),
        getChoice(GameTextKey.SettingsBoatCameraCorrection, GameTextKey.SettingsOnlyWhenNotInCombat),
      ],
    },
  ],
  [Tab.Graphics]: [
    {
      headingKey: GameTextKey.SettingsGraphicsTitle,
      rows: [
        { kind: SettingsRowKind.Quality, labelKey: GameTextKey.SettingsGraphicsQuality },
        {
          getValue: (gameText) =>
            fillGameTextValues(
              gameText[GameTextKey.SettingsResolution],
              2560,
              1440,
              gameText[GameTextKey.SettingsFullscreen],
            ),
          kind: SettingsRowKind.Choice,
          labelKey: GameTextKey.SettingsDisplayMode,
        },
        {
          kind: SettingsRowKind.Action,
          labelKey: GameTextKey.SettingsBrightness,
          valueKey: GameTextKey.SettingsSetNow,
        },
      ],
    },
    {
      headingKey: GameTextKey.SettingsCustom,
      rows: [
        { getValue: () => "60", kind: SettingsRowKind.Choice, labelKey: GameTextKey.SettingsFps },
        getChoice(GameTextKey.SettingsVSync, GameTextKey.SettingsOn),
        { getValue: () => "1.0", kind: SettingsRowKind.Choice, labelKey: GameTextKey.SettingsRenderResolution },
        getChoice(GameTextKey.SettingsShadowQuality, GameTextKey.SettingsHigh),
        getChoice(GameTextKey.SettingsGlobalIllumination, GameTextKey.SettingsHigh),
        getChoice(GameTextKey.SettingsVisualEffects, GameTextKey.SettingsHigh),
        getChoice(GameTextKey.SettingsSfxQuality, GameTextKey.SettingsHigh),
        getChoice(GameTextKey.SettingsEnvironmentDetail, GameTextKey.SettingsHigh),
        getChoice(GameTextKey.SettingsAntiAliasing, GameTextKey.SettingsFsr),
        getChoice(GameTextKey.SettingsVolumetricFog, GameTextKey.SettingsOn),
        getChoice(GameTextKey.SettingsReflections, GameTextKey.SettingsOn),
        getChoice(GameTextKey.SettingsMotionBlur, GameTextKey.SettingsExtreme),
        getChoice(GameTextKey.SettingsBloom, GameTextKey.SettingsOn),
        getChoice(GameTextKey.SettingsCrowdDensity, GameTextKey.SettingsHigh),
        getChoice(GameTextKey.SettingsCoOpTeammateEffects, GameTextKey.SettingsOn),
        getChoice(GameTextKey.SettingsSubsurfaceScattering, GameTextKey.SettingsHigh),
        // The game has no words for a filter's sample count; it writes the number with an x after it, as the
        // Clip shows. Provisional: written alike in every language
        { getValue: () => "8x", kind: SettingsRowKind.Choice, labelKey: GameTextKey.SettingsAnisotropicFiltering },
        getChoice(GameTextKey.SettingsDynamicCharacterResolution, GameTextKey.SettingsOn),
      ],
    },
  ],
  [Tab.KeyBindings]: [
    {
      headingKey: GameTextKey.SettingsKeyBindingActions,
      rows: [
        getKey(GameTextKey.MoveForward, "W"),
        getKey(GameTextKey.MoveBackward, "S"),
        getKey(GameTextKey.MoveLeft, "A"),
        getKey(GameTextKey.MoveRight, "D"),
        getChoice(GameTextKey.SwitchToWalkRun, GameTextKey.KeyCodeLeftControl),
        getChoice(GameTextKey.NormalAttack, GameTextKey.KeyCodeMouse0),
        getKey(GameTextKey.ElementalSkill, "E"),
        getKey(GameTextKey.ElementalBurst, "Q"),
        getChoice(GameTextKey.Sprint, GameTextKey.KeyCodeLeftShift),
        getChoice(GameTextKey.Sprint, GameTextKey.KeyCodeMouse1),
        getKey(GameTextKey.SwitchAimingMode, "R"),
        getChoice(GameTextKey.JumpOrMoveUpward, GameTextKey.KeyCodeSpace),
      ],
    },
  ],
  [Tab.Language]: [
    {
      headingKey: GameTextKey.SettingsLanguageTitle,
      rows: [
        { kind: SettingsRowKind.Language, labelKey: GameTextKey.SettingsGameLanguage },
        {
          getValue: (_gameText, language) => getLanguageDisplayName(GameLanguage.English, language),
          kind: SettingsRowKind.Choice,
          labelKey: GameTextKey.SettingsVoiceOverLanguage,
        },
      ],
    },
  ],
};

import type { GenshinSettings } from "#src/models/menu/GenshinSettings";

import { useFollowCameraSettings } from "#src/composables/useFollowCameraSettings";
import { GENSHIN_SETTINGS_DEFAULTS } from "#src/services/menu/constants";
import { getFollowCameraSettings } from "#src/services/menu/getFollowCameraSettings";
import { describe, expect, test } from "vitest";
import { nextTick, ref } from "vue";

describe(useFollowCameraSettings, () => {
  test("starts from the stored settings", () => {
    expect.hasAssertions();

    const stored = ref<GenshinSettings>(GENSHIN_SETTINGS_DEFAULTS);

    const settings = useFollowCameraSettings(stored);

    expect(settings).toStrictEqual(getFollowCameraSettings(GENSHIN_SETTINGS_DEFAULTS));
  });

  test("a change in the stored settings reaches the same object the camera holds", async () => {
    expect.hasAssertions();

    const stored = ref<GenshinSettings>(GENSHIN_SETTINGS_DEFAULTS);
    const settings = useFollowCameraSettings(stored);
    stored.value = {
      ...GENSHIN_SETTINGS_DEFAULTS,
      defaultDistance: GENSHIN_SETTINGS_DEFAULTS.defaultDistance + 1,
      horizontalSensitivity: GENSHIN_SETTINGS_DEFAULTS.horizontalSensitivity + 1,
      slopePitch: !GENSHIN_SETTINGS_DEFAULTS.slopePitch,
      verticalSensitivity: GENSHIN_SETTINGS_DEFAULTS.verticalSensitivity + 1,
    };

    await nextTick();

    expect(settings).toStrictEqual({
      defaultDistance: GENSHIN_SETTINGS_DEFAULTS.defaultDistance + 1,
      horizontalSensitivity: GENSHIN_SETTINGS_DEFAULTS.horizontalSensitivity + 1,
      slopePitch: !GENSHIN_SETTINGS_DEFAULTS.slopePitch,
      verticalSensitivity: GENSHIN_SETTINGS_DEFAULTS.verticalSensitivity + 1,
    });
  });
});

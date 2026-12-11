import type { GenshinSettings } from "#src/models/menu/GenshinSettings";
import type { FollowCameraSettings } from "genshin-engine";
import type { Ref } from "vue";

import { getFollowCameraSettings } from "#src/services/menu/getFollowCameraSettings";
import { watchDeep } from "@vueuse/core";

// The follow camera's settings as the stored settings hold them now, as one object the camera keeps for its life: a
// Change in the stored settings is written into that object in place, so the camera reads it on its next frame
// Without a remount
export const useFollowCameraSettings = (stored: Ref<GenshinSettings>): FollowCameraSettings => {
  const settings = getFollowCameraSettings(stored.value);
  watchDeep(stored, (nextSettings) => {
    Object.assign(settings, getFollowCameraSettings(nextSettings));
  });
  return settings;
};

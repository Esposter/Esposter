import {
  BAND_SETTING_PREFIX,
  COLOR_SETTINGS,
  COMPONENT_REGEX,
  COVERAGE_SETTING,
} from "#src/services/genshinParity/sky/constants";

// The settings the game keeps within none to one: how opaque the layer is, how much of the sky it and its wisps cover,
// How high it stands between its two projections, its weather's shares, and the clouds' two colours' channels
const SHARE_SETTINGS: ReadonlySet<string> = new Set([
  COVERAGE_SETTING,
  ...COLOR_SETTINGS,
  "height",
  "opacity",
  "weather",
  "wispsCoverage",
]);
// A solved setting's value held in the range the game draws it in, by its name or a vector's component's: a share
// Within none to one, and any other as it is. The simplex steps anywhere, and a coverage under none darkens the clouds
// In place of drawing a layer, so a solve left free lands on a sky the game cannot draw
export const boundCloudSetting = (name: string, value: number): number => {
  const setting = COMPONENT_REGEX.exec(name)?.groups?.name ?? name;
  return SHARE_SETTINGS.has(setting) || setting.startsWith(BAND_SETTING_PREFIX)
    ? Math.min(Math.max(value, 0), 1)
    : value;
};

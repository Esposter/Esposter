import type { Enemy } from "#src/models/enemy/Enemy";
import type { RegionId } from "#src/models/shared/RegionId";
import type { GradeId } from "#src/models/world/GradeId";
import type {
  FogUniforms,
  LightUniforms,
  Locomotion,
  PostUniforms,
  SkyUniforms,
  SunLight,
  WindUniforms,
} from "genshin-engine";
import type { Data3DTexture, HemisphereLight, Object3D, Scene, Vector3 } from "three";

import { useSky } from "#src/composables/useSky";
import { useSunShadow } from "#src/composables/useSunShadow";
import { SUN_DISTANCE, WINDRISE_START_MINUTES } from "#src/services/windrise/constants";
import { watch } from "vue";

interface WindriseSkyOptions {
  // Whether the clock stands still this frame, as a screen holding it or the witness's clock asks
  checkIsHeld: () => boolean;
  // The enemies in the world, whose moves redraw the sun's shadow
  enemyMap: Map<string, Enemy>;
  fogUniforms: FogUniforms;
  // The character's body, whose moves redraw the shadow it casts where a character stands on the field
  // What has arrived in the world to cast a shadow, whose change draws the shadows again
  getArrivals: () => readonly unknown[];
  getCharacterBody: () => Object3D | undefined;
  // How the character on the field moves, whose body's height lifts the cascades' anchor to the camera's pivot
  getCharacterLocomotion: () => Locomotion | undefined;
  // The game's own grades the skies of the region the camera stands in are shown through, undefined until it has loaded
  getGradeLutMap: () => ReadonlyMap<GradeId, Uint8Array> | undefined;
  // The game's minute of the day the clock is held at, in place of its running from the region's start
  getHeldMinutes: () => number | undefined;
  // The region the camera stands in, whose sky is drawn, empty until it is known
  getRegionId: () => "" | RegionId;
  // The id of the subarea the camera stands in, which may have a sky of its own, and empty where it is in none
  getSubareaId: () => string;
  // The cube the post chain grades the frame through, which the sky's grade is written into
  gradeLutTexture: Data3DTexture;
  hemisphere: HemisphereLight;
  lightUniforms: LightUniforms;
  // The world's place the scene's origin stands on
  origin: Vector3;
  postUniforms: PostUniforms;
  // The scene the sky is the background of
  scene: Scene;
  skyUniforms: SkyUniforms;
  sunLight: SunLight;
  windUniforms: WindUniforms;
}
// The world's sky and the game's clock running under it, which the sun's shadow follows: the clock starts at its held
// Minute or the region's start, and a minute held anew is set on it. The clock is handed back for
// The clock control to set, and the region's clouds and haze for its weather to raise
export const useWindriseSky = ({
  checkIsHeld,
  enemyMap,
  fogUniforms,
  getArrivals,
  getCharacterBody,
  getCharacterLocomotion,
  getGradeLutMap,
  getHeldMinutes,
  getRegionId,
  getSubareaId,
  gradeLutTexture,
  hemisphere,
  lightUniforms,
  origin,
  postUniforms,
  scene,
  skyUniforms,
  sunLight,
  windUniforms,
}: WindriseSkyOptions) => {
  const { cloudBankCover, cloudCoverage, fogDensity, gameClock } = useSky({
    checkIsHeld,
    getGradeLutMap,
    getRegionId,
    getSubareaId,
    gradeLutTexture,
    origin,
    scene,
    skyTargets: {
      cloudShadowUniforms: sunLight.cloudShadowUniforms,
      fogUniforms,
      hemisphere,
      light: sunLight.light,
      lightDistance: SUN_DISTANCE,
      lightUniforms,
      postUniforms,
      skyUniforms,
    },
    startMinutes: getHeldMinutes() ?? WINDRISE_START_MINUTES,
    windUniforms,
  });
  // The sun's shadows are drawn again only when the sun, the view or a caster has moved, after the sky has turned the
  // Sun
  useSunShadow({ enemyMap, getArrivals, getCharacterBody, getCharacterLocomotion, sunLight });
  // The clock only starts at its held minute, so a minute held anew is set on it
  watch(getHeldMinutes, (minutes) => {
    if (minutes !== undefined) gameClock.minutes = minutes;
  });
  return { cloudBankCover, cloudCoverage, fogDensity, gameClock };
};

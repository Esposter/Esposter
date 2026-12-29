import type { RegionSky } from "#src/models/world/RegionSky";
import type { SkyKeyframe } from "genshin-engine";

import { GradeId } from "#src/models/world/GradeId";
import { Color } from "three";

// The colours the whole night holds, from the last of the dusk to the first of the dawn
const night = {
  cloudLitColor: new Color(0x77b2da),
  cloudShadeColor: new Color(0x5b98c6),
  hemisphereGroundColor: new Color(0x003c82),
  hemisphereIntensity: 3.4,
  hemisphereSkyColor: new Color(0x0052ae),
  horizonColor: new Color(0x39abd3),
  lightColor: new Color(0xa5e0ff),
  lightIntensity: 1,
  moonGlowColor: new Color(0x1899db),
  zenithColor: new Color(0x184b9b),
} as const satisfies Partial<RegionSky["keyframes"][number]>;
const keyframes = [
  { ...night, minutes: 0, starIntensity: 1 },
  { ...night, minutes: 300, starIntensity: 0.6 },
  {
    cloudLitColor: new Color(0xe1d6bb),
    cloudShadeColor: new Color(0x3688d5),
    hemisphereGroundColor: new Color(0x6da1cf),
    hemisphereIntensity: 0.8,
    hemisphereSkyColor: new Color(0x6fb2f2),
    horizonColor: new Color(0x60aac0),
    lightColor: new Color(0xc2e6ff),
    lightIntensity: 0.05,
    minutes: 360,
    starIntensity: 0.1,
    zenithColor: new Color(0x115398),
  },
  {
    cloudLitColor: new Color(0xffdfae),
    cloudShadeColor: new Color(0x2b9ce0),
    hemisphereGroundColor: new Color(0x8ec4f2),
    hemisphereIntensity: 1,
    hemisphereSkyColor: new Color(0x74c0ff),
    horizonColor: new Color(0x87bfb6),
    lightColor: new Color(0xe9f0f3),
    lightIntensity: 1.1,
    minutes: 400,
    starIntensity: 0,
    zenithColor: new Color(0x186cb9),
  },
  {
    cloudLitColor: new Color(0xfde0b2),
    cloudShadeColor: new Color(0x59aae5),
    hemisphereGroundColor: new Color(0xb2d9ff),
    hemisphereIntensity: 1.15,
    hemisphereSkyColor: new Color(0x87aaff),
    horizonColor: new Color(0x99c8ba),
    lightColor: new Color(0xf7f5c6),
    lightIntensity: 1.9,
    minutes: 480,
    starIntensity: 0,
    zenithColor: new Color(0x3f8fc5),
  },
  {
    cloudLitColor: new Color(0xd7eef6),
    cloudShadeColor: new Color(0x8daee5),
    hemisphereGroundColor: new Color(0xb0d3fb),
    hemisphereIntensity: 1.3,
    hemisphereSkyColor: new Color(0x7c9eff),
    horizonColor: new Color(0x94c5f8),
    lightColor: new Color(0xe7e4cc),
    lightIntensity: 2.5,
    minutes: 560,
    starIntensity: 0,
    zenithColor: new Color(0x4688e9),
  },
  {
    cloudLitColor: new Color(0xd2effe),
    cloudShadeColor: new Color(0x8daee5),
    hemisphereGroundColor: new Color(0xbabec1),
    hemisphereIntensity: 1.3,
    hemisphereSkyColor: new Color(0x9ac6f5),
    horizonColor: new Color(0x93c5ff),
    lightColor: new Color(0xdddad0),
    lightIntensity: 2.5,
    minutes: 960,
    starIntensity: 0,
    zenithColor: new Color(0x448ae0),
  },
  {
    cloudLitColor: new Color(0xd87d98),
    cloudShadeColor: new Color(0x4f76ae),
    hemisphereGroundColor: new Color(0x938caa),
    hemisphereIntensity: 1.05,
    hemisphereSkyColor: new Color(0xa5a4dc),
    horizonColor: new Color(0xe0afba),
    lightColor: new Color(0xfbd7b3),
    lightIntensity: 1.4,
    minutes: 1037,
    starIntensity: 0,
    zenithColor: new Color(0x3e90c2),
  },
  {
    cloudLitColor: new Color(0xc185a4),
    cloudShadeColor: new Color(0x486aa2),
    hemisphereGroundColor: new Color(0x6b7a9e),
    hemisphereIntensity: 0.8,
    hemisphereSkyColor: new Color(0xb8add9),
    horizonColor: new Color(0xc8abe4),
    lightColor: new Color(0xeccbf2),
    lightIntensity: 0.05,
    minutes: 1080,
    starIntensity: 0.2,
    zenithColor: new Color(0x4076bf),
  },
  { ...night, minutes: 1150, starIntensity: 0.9 },
] as const satisfies RegionSky["keyframes"];
const settings: RegionSky["settings"] = {
  cloudBankCover: 1,
  cloudCoverage: 0.24,
  cloudOpacity: 0.5,
  cloudShadowCover: 0.6,
  fogBaseHeight: 0,
  fogDensity: 0.0015,
  fogHeightFalloff: 0.015,
  fogStartDistance: 400,
  horizonBand: 0.25,
  moonSize: 6,
};
// The sky, the haze and the light over Snezhnograd's streets through the night, each the colour the city's own grade
// Then changes. The light and the clouds are the profile's below. The sky, the haze and how much of each channel of the
// Profile's ambient reaches the walls are solved under that grade from the palace's reference (ParityReferenceMap's
// Zapolyarny-palace-location)
const cityNight = {
  cloudLitColor: new Color(0x8abde2),
  cloudShadeColor: new Color(0x294ea4),
  fogColor: new Color(0x7dc4ef),
  hemisphereGroundColor: new Color(0x3e70ff),
  hemisphereIntensity: 1,
  hemisphereSkyColor: new Color(0x3556dc),
  horizonColor: new Color(0x507dd6),
  lightColor: new Color(0x7daeff),
  moonGlowColor: new Color(0x53ade4),
  zenithColor: new Color(0x314b8b),
} as const satisfies Partial<SkyKeyframe>;
// The same at each of the region's key hours, by day as the profile the game lights the streets by states them
// (ESP_Zd70_ZDB_GJY, block 00/10418262.blk; its neighbour ESP_Zd70_ZDB_Inside lights rooms)
const minutesCityLightMap: Readonly<Record<(typeof keyframes)[number]["minutes"], Partial<SkyKeyframe>>> = {
  0: cityNight,
  300: cityNight,
  360: {
    cloudLitColor: new Color(0xd0c6ab),
    cloudShadeColor: new Color(0x3a77ae),
    hemisphereGroundColor: new Color(0x64aeec),
    hemisphereSkyColor: new Color(0x4f90d2),
    horizonColor: new Color(0xc8d4aa),
    lightColor: new Color(0xbfcbce),
    zenithColor: new Color(0x1c64ac),
  },
  400: {
    cloudLitColor: new Color(0xe8c999),
    cloudShadeColor: new Color(0x4693b4),
    hemisphereGroundColor: new Color(0x73bff1),
    hemisphereSkyColor: new Color(0x5ba3de),
    horizonColor: new Color(0xfff5a8),
    lightColor: new Color(0xffe79f),
    zenithColor: new Color(0x2c88e3),
  },
  480: {
    cloudLitColor: new Color(0xe3c9a0),
    cloudShadeColor: new Color(0x6098ba),
    hemisphereGroundColor: new Color(0x96c6f9),
    hemisphereSkyColor: new Color(0x8caefd),
    horizonColor: new Color(0xb0c9cb),
    lightColor: new Color(0xffeed3),
    zenithColor: new Color(0x4f89ff),
  },
  560: {
    cloudLitColor: new Color(0xbed2d8),
    cloudShadeColor: new Color(0x7591be),
    hemisphereGroundColor: new Color(0xb2ccff),
    hemisphereSkyColor: new Color(0x9cb8f1),
    horizonColor: new Color(0x85b1de),
    lightColor: new Color(0xffeed7),
    zenithColor: new Color(0x6b78ff),
  },
  960: {
    cloudLitColor: new Color(0xbdd7e5),
    cloudShadeColor: new Color(0x8daee5),
    hemisphereGroundColor: new Color(0xa8bfff),
    hemisphereSkyColor: new Color(0x96ace6),
    horizonColor: new Color(0x85b1de),
    lightColor: new Color(0xffd9ae),
    zenithColor: new Color(0x656feb),
  },
  1037: {
    cloudLitColor: new Color(0xed7ca0),
    cloudShadeColor: new Color(0x6b4ddb),
    hemisphereGroundColor: new Color(0x99a9ff),
    hemisphereSkyColor: new Color(0x858acc),
    horizonColor: new Color(0xd69e6d),
    lightColor: new Color(0xffaf5f),
    zenithColor: new Color(0x454080),
  },
  1080: {
    cloudLitColor: new Color(0xf06692),
    cloudShadeColor: new Color(0x6034c2),
    hemisphereGroundColor: new Color(0x99a9ff),
    hemisphereSkyColor: new Color(0x858acc),
    horizonColor: new Color(0xbb9878),
    lightColor: new Color(0xfeaf60),
    zenithColor: new Color(0x3f3e7c),
  },
  1150: cityNight,
};
// The sky over Snezhnograd: the city's own colours at the region's hours, shown through the grade its profile names.
// How far off its haze begins and how thick it is, how high its horizon reaches and the size of its moon's glow are
// Solved from the palace's reference, whose open sky holds no cloud
const SNEZHNOGRAD_SKY: RegionSky = {
  grade: GradeId.SnezhnogradStreets,
  keyframes: keyframes.map((keyframe) => ({ ...keyframe, ...minutesCityLightMap[keyframe.minutes] })),
  settings: {
    ...settings,
    cloudCoverage: 0,
    fogDensity: 0.004,
    fogHeightFalloff: 0,
    fogStartDistance: 160,
    horizonBand: 0.37,
    moonSize: 3,
  },
};
// Snezhnaya's sky. The night is fitted to Everfrozen Earth's reference (ParityReferenceMap's everfrozen-earth-location)
// At its solved camera: its zenith, horizon and clouds, and how high the horizon reaches, to the open sky; its ambient
// To the snow that stands in the clouds' shade, where no moonlight falls; and its moonlight, whose colour is the night
// Light of the region's environment profile, to the city and the snow that stand clear of it. Its haze is solved from
// How much of each surface seen in both images it hides, by the surface's distance and height. It is never solved from
// The frame's mean colours, which the city's lit windows and snowy roofs brighten. Provisional: the other hours'
// Colours are that profile's at its key hours (ESP_Zd70_General, block 00/10418262.blk), each field's role told by how
// It moves over the day, and the strengths are Windrise's at the same hours
export const SNEZHNAYA_SKY: RegionSky = {
  keyframes,
  settings,
  // The capital is four of the game's subareas, each lit as its streets are
  subareaSkyMap: {
    "central-station": SNEZHNOGRAD_SKY,
    snezhnograd: SNEZHNOGRAD_SKY,
    "the-korolevskiy-theater": SNEZHNOGRAD_SKY,
    "zapolyarny-palace": SNEZHNOGRAD_SKY,
  },
};

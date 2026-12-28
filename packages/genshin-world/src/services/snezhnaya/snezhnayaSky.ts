import type { RegionSky } from "#src/models/world/RegionSky";
import type { SkyKeyframe } from "genshin-engine";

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
  // The colours above are the game's as it shows them, and its own grade changes none
  gradeStrength: 0,
  horizonBand: 0.25,
  moonSize: 6,
};
// The haze, the ambient and the light inside Snezhnograd's walls through the night. The haze and the ambient are solved
// From the palace's reference (ParityReferenceMap's zapolyarny-palace-location), the ambient over its walls and great
// Stair with each of the lights drawn alone. By day the haze is the region's own horizon
const cityNight = {
  fogColor: new Color(0x6fc7fa),
  hemisphereGroundColor: new Color(0x0a33a5),
  hemisphereIntensity: 1,
  hemisphereSkyColor: new Color(0x1041dd),
  lightColor: new Color(0x82c2ff),
} as const satisfies Partial<SkyKeyframe>;
// The same at each of the region's key hours, by day as the city's own profile states them (ESP_Zd70_ZDB_Inside). It
// Leaves its zenith unset, so the sky over the streets is the region's
const minutesCityLightMap: Readonly<Record<(typeof keyframes)[number]["minutes"], Partial<SkyKeyframe>>> = {
  0: cityNight,
  300: cityNight,
  360: {
    hemisphereGroundColor: new Color(0x79a5d4),
    hemisphereSkyColor: new Color(0x749dcf),
    lightColor: new Color(0xe1e3d4),
  },
  400: {
    hemisphereGroundColor: new Color(0x8cc0f2),
    hemisphereSkyColor: new Color(0x78a9d4),
    lightColor: new Color(0xffe4ba),
  },
  480: {
    hemisphereGroundColor: new Color(0x99b3ff),
    hemisphereSkyColor: new Color(0x92b2ff),
    lightColor: new Color(0xffd8ae),
  },
  560: {
    hemisphereGroundColor: new Color(0x92aefa),
    hemisphereSkyColor: new Color(0xc7d8ff),
    lightColor: new Color(0xfffdfc),
  },
  960: {
    hemisphereGroundColor: new Color(0xbabdc1),
    hemisphereSkyColor: new Color(0xbfcaf5),
    lightColor: new Color(0xe4edff),
  },
  1037: {
    hemisphereGroundColor: new Color(0x988eac),
    hemisphereSkyColor: new Color(0x9199d8),
    lightColor: new Color(0xdde7ff),
  },
  1080: {
    hemisphereGroundColor: new Color(0x7d81a6),
    hemisphereSkyColor: new Color(0x7285cc),
    lightColor: new Color(0xe6ceff),
  },
  1150: cityNight,
};
// The sky over Snezhnograd: the region's, with the city's own haze, light and ambient under it. How far off its haze
// Begins and how thick it is are solved from the palace's reference, over the depth of what stands in it
const SNEZHNOGRAD_SKY: RegionSky = {
  keyframes: keyframes.map((keyframe) => ({ ...keyframe, ...minutesCityLightMap[keyframe.minutes] })),
  settings: { ...settings, fogDensity: 0.004, fogHeightFalloff: 0, fogStartDistance: 160 },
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

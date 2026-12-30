import type { DistanceFade } from "#src/models/atmosphere/DistanceFade";
import type { LightningBoltOptions } from "#src/models/atmosphere/LightningBoltOptions";
import type { LightningFlashPulse } from "#src/models/atmosphere/LightningFlashPulse";
import type { PrecipitationSettings } from "#src/models/atmosphere/PrecipitationSettings";
import type { SkyGradient } from "#src/models/atmosphere/SkyGradient";
import type { SkyShape } from "#src/models/atmosphere/SkyShape";
import type { WeatherSettings } from "#src/models/atmosphere/WeatherSettings";

import { PrecipitationKind } from "#src/models/atmosphere/PrecipitationKind";
import { WeatherKind } from "#src/models/atmosphere/WeatherKind";
import { MathUtils } from "three";

// A sun shadow map is drawn again once the sun has turned this far, a little over the angle it turns in two real
// Seconds, so a moving sun costs its shadow passes every other second rather than one a frame
export const SUN_REDRAW_COSINE: number = Math.cos((0.6 * Math.PI) / 180);
// The lowest the world's light stands, as the height of its direction: the game's shadows stop lengthening once the sun
// Is this low, while its disc goes on down
export const LEAST_LIGHT_HEIGHT = 0.2;
// The clouds' shade over the ground: how wide in metres its tile is, over which it repeats, and its texels a side; how
// Fast its spectrum falls with frequency, the faster the softer its banks; and the share of the ground its edge fades
// Across
export const CLOUD_SHADOW_TILE_SIZE = 4096;
export const CLOUD_SHADOW_RESOLUTION = 128;
export const CLOUD_SHADOW_SPECTRUM_FALLOFF = 2;
export const CLOUD_SHADOW_SOFTNESS = 0.08;
// The sky's shape where a state sets none of its own
export const DEFAULT_SKY_SHAPE: Readonly<SkyShape> = Object.freeze({
  frontBackBlend: 1,
  haloHeight: 1,
  horizonBand: 0.45,
  moonSize: 1,
  sunHaloSize: 1,
} satisfies SkyShape);
// The smoothstep a sky with no gradient of its own falls by, as 33 samples
const DEFAULT_SAMPLE_COUNT = 33;
export const DEFAULT_SKY_GRADIENT: Readonly<SkyGradient> = Object.freeze({
  green: Object.freeze(Array.from({ length: DEFAULT_SAMPLE_COUNT }, () => 0)),
  red: Object.freeze(
    Array.from(
      { length: DEFAULT_SAMPLE_COUNT },
      (_value, index) => 1 - MathUtils.smoothstep(index, 0, DEFAULT_SAMPLE_COUNT - 1),
    ),
  ),
} satisfies SkyGradient);
// The particles a weather draws, one draw of this many streaks in a box round the eye this many metres across and up,
// And the rate their sway turns
export const PRECIPITATION_COUNT = 2048;
export const PRECIPITATION_VOLUME_SIZE = 60;
export const PRECIPITATION_VOLUME_HEIGHT = 30;
export const PRECIPITATION_SWAY_SPEED = 1.3;
// How a flake fades by its distance from the eye, as the game's own snow does ("Eff_Stages_Weather_Zd_SnowLevel1_02"):
// It grows from nothing by this share of its size a metre past an offset, so none looms however near it falls, and
// Turns whole over this many metres past the nearest it is seen from
export const FLAKE_SIZE_FADE_SCALE = 0.05;
export const FLAKE_SIZE_FADE_OFFSET = -0.1;
export const FLAKE_OPACITY_FADE_START = 1;
export const FLAKE_OPACITY_FADE_DISTANCE = 5;
// Where a flake's soft edge starts and ends, as shares of the way from its middle to its square's side. The four blobs
// Of the game's flake sheet, averaged round their middles, fade so to within a hundredth
export const FLAKE_EDGE_START = 0.1;
export const FLAKE_EDGE_END = 0.85;
// The smallest flake's size as a share of the largest's. Provisional: the game's emitter holds it, whose bytes are
// Unread
export const FLAKE_LEAST_SIZE = 0.3;
// Each kind's look, as starting values to be fitted to the game's recordings: rain's streaks fall fast and lean with
// The wind a little, snow's flakes drift down slowly and sway, and sand is carried along the wind
export const PRECIPITATION_SETTINGS_MAP: Readonly<Record<PrecipitationKind, PrecipitationSettings>> = {
  [PrecipitationKind.Rain]: {
    fallSpeed: 14,
    length: 0.9,
    opacity: 0.35,
    roundness: 0,
    sway: 0,
    width: 0.03,
    windDrift: 0.2,
  },
  [PrecipitationKind.Sand]: {
    fallSpeed: 1.5,
    length: 2.5,
    opacity: 0.3,
    roundness: 0,
    sway: 0.2,
    width: 0.05,
    windDrift: 1,
  },
  [PrecipitationKind.Snow]: {
    fallSpeed: 1.6,
    length: 0.24,
    opacity: 0.9,
    roundness: 1,
    sway: 0.8,
    width: 0.24,
    windDrift: 0.3,
  },
};
// The snow's sky, fog and snowfall. It falls under the region's own clouds, as Everfrozen Earth's reference shows it,
// And as thickly as that picture's flakes count over its cliffs
const SNOW_WEATHER_SETTINGS: WeatherSettings = {
  cloudCoverage: 0,
  fogDensity: 0.001,
  precipitation: { density: 0.35, kind: PrecipitationKind.Snow },
  wetness: 0,
};
// Each weather's sky, fog, wetness, particles and lightning, as starting values to be fitted to the game's own weather
// Settings. Clear keeps the region's own sky and haze; the others raise them over it. Provisional: the sandstorm's sand
// Haze is measured off a recording of the Desert of Hadramaveth's storm. The thunderstorm's strikes a minute are its
// Flashes over Yashiori Island's perpetual storm, 50 seconds on a fixed camera at 60 stills a second, scaled to a
// Minute: 23 runs of stills whose sky's darkness falls 40 or more under its median
export const WEATHER_SETTINGS_MAP: Readonly<Record<WeatherKind, WeatherSettings>> = {
  [WeatherKind.Clear]: { cloudCoverage: 0, fogDensity: 0, wetness: 0 },
  [WeatherKind.Cloudy]: { cloudCoverage: 0.6, fogDensity: 0, wetness: 0 },
  [WeatherKind.Eruption]: { cloudCoverage: 0.8, fogDensity: 0.004, wetness: 0 },
  [WeatherKind.Fog]: { cloudCoverage: 0.4, fogDensity: 0.006, wetness: 0 },
  [WeatherKind.Rain]: {
    cloudCoverage: 0.85,
    fogDensity: 0.001,
    precipitation: { density: 0.6, kind: PrecipitationKind.Rain },
    wetness: 1,
  },
  [WeatherKind.Sandstorm]: {
    cloudCoverage: 0.3,
    fogColor: 0xc9a66b,
    fogDensity: 0.008,
    precipitation: { density: 0.8, kind: PrecipitationKind.Sand },
    wetness: 0,
  },
  [WeatherKind.Snow]: SNOW_WEATHER_SETTINGS,
  // Provisional: the snowstorm's sky and snow are unmeasured, so it starts at the snow's settings under a closed sky.
  // No area lists it yet, so nothing draws these until a recording of a snowstorm is fitted
  [WeatherKind.Snowstorm]: { ...SNOW_WEATHER_SETTINGS, cloudCoverage: 0.8 },
  [WeatherKind.Thunderstorm]: {
    cloudCoverage: 1,
    fogDensity: 0.002,
    lightningRate: 27.6,
    precipitation: { density: 1, kind: PrecipitationKind.Rain },
    wetness: 1,
  },
};
// A weather changes over this many seconds, eased in and out, so the sky darkens and the rain thickens together.
// Read off a recording of a thunderstorm clearing to sun on a fixed camera: the sky's frame-to-frame change over its
// Top left, smoothed over a second, spikes as the weather turns, and its width at half its height is the take's length
export const WEATHER_TRANSITION_SECONDS = 9;
// A strike's flash: two pulses, the second dimmer, each dying away over its decay, so the sky flickers and is dark
// Again within a second. The flash turns the sky's colours this far toward its own, sRGB as the palette sees it, and
// Adds this much to the ambient light, at its brightest. Provisional: each read off a recording of a thunderstorm
export const LIGHTNING_FLASH_PULSES: readonly LightningFlashPulse[] = [
  { seconds: 0, strength: 1 },
  { seconds: 0.15, strength: 0.6 },
];
export const LIGHTNING_FLASH_DECAY_SECONDS = 0.08;
export const LIGHTNING_FLASH_COLOR = 0xdadfff;
export const LIGHTNING_FLASH_SKY = 0.6;
export const LIGHTNING_FLASH_AMBIENT = 1.2;
// A flash dimmer than this is over: its bolt is hidden and the sky is the weather's own again
export const LIGHTNING_FLASH_END = 0.01;
// A bolt's shape, a new seed each strike, and its glow, sRGB as the palette sees it and brighter than white. It falls
// Between these distances from the eye, in metres. Provisional: each read off a recording of a thunderstorm
export const LIGHTNING_BOLT_OPTIONS: Readonly<
  Pick<LightningBoltOptions, "branchCount" | "height" | "roughness" | "segmentCount" | "width">
> = { branchCount: 3, height: 240, roughness: 1.2, segmentCount: 24, width: 1.6 };
export const LIGHTNING_BOLT_COLOR = 0xe8e6ff;
export const LIGHTNING_BOLT_BRIGHTNESS = 3;
export const LIGHTNING_MIN_DISTANCE = 150;
export const LIGHTNING_MAX_DISTANCE = 600;
// Where rain meets the ground: this many splashes in a square this many metres from the eye to its side, each living
// This many seconds, as wide as this at its widest, at this opacity, lifted this far off what it stands on so the
// Ground never hides it. Provisional: matched to a recording of rain by its statistics
export const SPLASH_COUNT = 768;
export const SPLASH_RADIUS = 16;
export const SPLASH_LIFETIME = 0.35;
export const SPLASH_SIZE = 0.4;
export const SPLASH_OPACITY = 0.5;
export const SPLASH_LIFT = 0.03;
// The game's glow disc, metres across at a scale of one, and its texture's light by the share of that radius it is read
// At: `exp(-(share / HALO_FALLOFF_RADIUS) ** HALO_FALLOFF_POWER)`, fitted to it
export const HALO_RADIUS = 2.87;
export const HALO_FALLOFF_RADIUS = 0.445;
export const HALO_FALLOFF_POWER = 2.6;
// The game's ray, two sheets that cross along its length: the metres from its foot to its head at a scale of one, the
// Half width of each sheet at the foot, and the head's share of that width
export const BEAM_LENGTH = 1.287;
export const BEAM_HALF_WIDTHS: readonly number[] = [0.901, 0.824];
export const BEAM_HEAD_SHARE = 0.4216;
// The shares of a ray's half width, from its sides, and of its length, from its foot and its head, it fades in over
export const BEAM_SIDE_FADE = 0.25;
export const BEAM_FOOT_FADE = 0.375;
export const BEAM_HEAD_FADE = 0.25;
// The game's ray ramp by how far along it is read from its middle, in the form of the disc's own falloff, fitted to it
export const BEAM_FALLOFF_RADIUS = 0.262;
export const BEAM_FALLOFF_POWER = 1.45;
// The game's streak texture in linear light, fitted to it: the light of the corner a ray's even light is read from, and
// Across the ray a mean with waves about it, each by how many cross the texture, how far it swings, and how many times
// Over it passes in the time the texture's own drift does once
export const BEAM_BASE_LIGHT = 0.78;
export const BEAM_STREAK_MEAN = 0.39;
export const BEAM_STREAK_WAVES: readonly { count: number; drift: number; swing: number }[] = [
  { count: 1, drift: 1, swing: 0.2 },
  { count: 2, drift: -1, swing: 0.11 },
  { count: 3, drift: 2, swing: 0.08 },
];
export const BEAM_STREAK_DRIFT = 0.03;
// The metres a halo's fade is taken to be at the least, so one no metres long steps in place of dividing by nothing
export const HALO_MIN_FADE = 1e-4;
// Where a halo that never fades out as the camera leaves it is taken to start to, in metres, past any the world draws
export const HALO_ENDLESS_FADE: DistanceFade = { length: 0, start: 1e9 };
// How bright one of the game's own light is in our scene, for a halo's. Provisional: measured over both of
// Snezhnograd's references, the palace's and the city's, since our night is lit to the screen's colours and not by the
// Game's numbers
export const HALO_LIGHT_SCALE = 0.15;
// The least of a halo the frame's haze is taken to leave, so none is brightened without end to make up for it
export const HALO_MIN_CLEARNESS = 0.05;

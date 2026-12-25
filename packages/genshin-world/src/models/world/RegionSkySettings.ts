// What a region's sky holds at every hour: how much of it its fair weather's clouds cover and how much of the sky they
// Hide, how far up the horizon's colour reaches as a share of a right angle, its haze's density at its base height, how
// Fast it thins above that and how far from the eye it starts, and how much of the world's colour grade it takes
export interface RegionSkySettings {
  cloudCoverage: number;
  cloudOpacity: number;
  fogBaseHeight: number;
  fogDensity: number;
  fogHeightFalloff: number;
  fogStartDistance: number;
  gradeStrength: number;
  horizonBand: number;
}

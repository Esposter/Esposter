// What a region's sky holds at every hour: the share of the cloud banks along its horizon it draws, how much of it its
// Fair weather's clouds cover overhead and how much of the sky either hides, how far up the horizon's colour reaches,
// As a share of a right angle, its haze's density at its base height, how fast it thins above that and how far from the
// Eye it starts, and how much of the world's colour grade it takes
export interface RegionSkySettings {
  cloudBankCover: number;
  cloudCoverage: number;
  cloudOpacity: number;
  fogBaseHeight: number;
  fogDensity: number;
  fogHeightFalloff: number;
  fogStartDistance: number;
  gradeStrength: number;
  horizonBand: number;
}

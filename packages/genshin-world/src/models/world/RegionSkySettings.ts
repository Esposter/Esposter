// What a region's sky holds at every hour: the share of the cloud banks along its horizon it draws, how much of it its
// Fair weather's clouds cover overhead and how much of the sky either hides, the share of its ground they shade, how
// Far up the horizon's colour reaches, as a share of a right angle, how wide its moon's glow spreads (`SkyShape`), its
// Haze's density at its base height, how fast it thins above that and how far from the eye it starts, and how much of
// The world's colour grade it takes
export interface RegionSkySettings {
  cloudBankCover: number;
  cloudCoverage: number;
  cloudOpacity: number;
  cloudShadowCover: number;
  fogBaseHeight: number;
  fogDensity: number;
  fogHeightFalloff: number;
  fogStartDistance: number;
  gradeStrength: number;
  horizonBand: number;
  moonSize: number;
}

export interface SunLightOptions {
  cascadeCount: number;
  // The seed the banks of the clouds' shade lie by
  cloudShadowSeed: number;
  // How far from the eye the last cascade reaches, past which nothing casts
  maxFar: number;
  shadowMapSize: number;
}

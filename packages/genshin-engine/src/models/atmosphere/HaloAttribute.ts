// What each corner of a halo's quad carries, by the name its material reads it under. Every kind of halo carries them
// All, so one material draws every kind
export const HaloAttribute = {
  // A ray's even light, where its ramp starts and how much of it the ray runs, and the light of its streaks
  Beam: "haloBeam",
  Color: "haloColor",
  Corner: "haloCorner",
  // The start and length of its fade near the camera, then those it grows to its size over
  Fade: "haloFade",
  // Where it starts to fade out as the camera leaves it, and over how many metres
  FarFade: "haloFarFade",
  // One where it is a ray, one where it covers what is behind it, and one where it turns to the camera
  Kind: "haloKind",
  Position: "position",
  Right: "haloRight",
  // The metres it fades over before a surface, its fade edge on, its share of the haze and that fade's power
  Softness: "haloSoftness",
  // How many times a ray's streaks repeat across it
  StreakScale: "haloStreakScale",
  Up: "haloUp",
} as const;
export type HaloAttribute = (typeof HaloAttribute)[keyof typeof HaloAttribute];

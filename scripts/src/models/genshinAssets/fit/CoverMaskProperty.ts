// The names the game's building and stone shaders both read by where a material's cover, such as snow, may lie: whether
// It is masked at all, and the mask, laid by projection or read off a channel of the vertices' colour
export const CoverMaskProperty = {
  Channel: "_VertColorChannel",
  Intensity: "_CoverIntensity",
  Mask: "_EnableGrassCoverMask",
  Offset: "_CoverProjOffset",
  Presence: "_HasGrassCover",
  Projection: "_IsProjection",
  Reversal: "_ReverseMask",
  Softness: "_CoverSoft",
} as const;
export type CoverMaskProperty = (typeof CoverMaskProperty)[keyof typeof CoverMaskProperty];

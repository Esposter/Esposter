// The names the game's stone and cracked ice shaders both lay their snow by, past where it may lie
// (`CoverMaskProperty`): the tints of what it covers and leaves bare, and the height blend its edge runs by
export const SnowCoverProperty = {
  CoverTint: "_CoverTint",
  HeightContrast: "_HeightBlendContrast",
  HeightInversion: "_InverseHeightBlend",
  HeightOffset: "_HeightBlendOffset",
  HeightSpread: "_HeightBlendSpread",
  UncoveredTint: "_NoneCoverAreaTint",
} as const;
export type SnowCoverProperty = (typeof SnowCoverProperty)[keyof typeof SnowCoverProperty];

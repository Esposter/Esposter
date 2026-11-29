// A capability this machine detects about itself, which every run rewrites onto its profile
export const DetectedCapability = {
  GameExports: "game-exports",
  GameInstall: "game-install",
  Linux: "linux",
  MacOs: "macos",
  MediaEngine: "media-engine",
  Windows: "windows",
} as const;
export type DetectedCapability = (typeof DetectedCapability)[keyof typeof DetectedCapability];

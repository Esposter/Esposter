import { DetectedCapability } from "#src/models/fleet/DetectedCapability";

// The capability a platform name stands for, or undefined for a platform the fleet has no name for
export const getOperatingSystemCapability = (platform: string): string | undefined => {
  switch (platform) {
    case "darwin":
      return DetectedCapability.MacOs;
    case "linux":
      return DetectedCapability.Linux;
    case "win32":
      return DetectedCapability.Windows;
    default:
      return undefined;
  }
};

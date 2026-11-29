import { DetectedCapability } from "#src/models/fleet/DetectedCapability";
import { checkHasMediaEngine } from "#src/services/fleet/checkHasMediaEngine";
import { getOperatingSystemCapability } from "#src/services/fleet/getOperatingSystemCapability";
import { GAME_DIRECTORY, PARITY_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { existsSync } from "node:fs";
import { join } from "node:path";

// The capabilities this machine holds, read off the machine: its OS, the game's install and the exports the parity
// Tools read, and a media engine. macOS always has one, and Windows has one when FFmpeg lists the Direct3D acceleration
export const readDetectedCapabilities = async (): Promise<string[]> => {
  const capabilities: string[] = [];
  const operatingSystem = getOperatingSystemCapability(process.platform);
  if (operatingSystem !== undefined) capabilities.push(operatingSystem);
  if (existsSync(join(GAME_DIRECTORY, "GenshinImpact_Data", "StreamingAssets", "AssetBundles", "blocks")))
    capabilities.push(DetectedCapability.GameInstall);
  if (existsSync(join(PARITY_DIRECTORY, "extracted"))) capabilities.push(DetectedCapability.GameExports);
  if (process.platform === "darwin" || (await checkHasMediaEngine())) capabilities.push(DetectedCapability.MediaEngine);
  return capabilities;
};

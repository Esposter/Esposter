import { MEDIA_ENGINE_ACCELERATION } from "#src/services/fleet/constants";
import { parseHardwareAccelerations } from "#src/services/fleet/parseHardwareAccelerations";
import { runMachineCommand } from "#src/services/machine/runMachineCommand";
import { matchNotFoundAsync } from "#src/services/shared/matchNotFoundAsync";

// Whether FFmpeg lists the hardware acceleration the media engine decodes with. A missing FFmpeg is no engine, not an
// Error; any other failure of the probe is one, since reading it as no engine would drop the capability from the
// Profile
export const checkHasMediaEngine = (): Promise<boolean> =>
  matchNotFoundAsync(
    () => runMachineCommand("ffmpeg", ["-hide_banner", "-hwaccels"]),
    (output) => parseHardwareAccelerations(output).includes(MEDIA_ENGINE_ACCELERATION),
    () => false,
  );

import { REFERENCE_DOWNLINK_MBPS } from "#src/services/imageStudio/constants";

const BITS_PER_BYTE = 8;
const BITS_PER_MEGABIT = 1_000_000;
const SECONDS_PER_MINUTE = 60;
// The whole minutes a download of these bytes takes at the stated speed, at least one. The browser's own figure for
// The connection is not used, since Chrome caps it far below a home line's speed
export const estimateDownloadMinutes = (bytes: number): number => {
  const seconds = (bytes * BITS_PER_BYTE) / (REFERENCE_DOWNLINK_MBPS * BITS_PER_MEGABIT);
  return Math.max(1, Math.ceil(seconds / SECONDS_PER_MINUTE));
};

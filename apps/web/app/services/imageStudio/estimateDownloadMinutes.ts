// The connection a browser reports, which the DOM types do not declare, and which only Chromium reports
interface NavigatorWithConnection {
  connection?: { downlink?: number };
}

// The speed a browser that reports no connection is assumed to have, a typical home line in megabits a second
const ASSUMED_DOWNLINK_MBPS = 10;
const BITS_PER_BYTE = 8;
const BITS_PER_MEGABIT = 1_000_000;
const SECONDS_PER_MINUTE = 60;

// The whole minutes a download of these bytes takes at the reader's connection speed, at least one
export const estimateDownloadMinutes = (bytes: number): number => {
  const { connection } = window.navigator as Navigator & NavigatorWithConnection;
  // A browser that reports no connection speed gets the assumed one, so the estimate still reads as a figure
  const downlinkMbps = connection?.downlink ?? ASSUMED_DOWNLINK_MBPS;
  const seconds = (bytes * BITS_PER_BYTE) / (downlinkMbps * BITS_PER_MEGABIT);
  return Math.max(1, Math.ceil(seconds / SECONDS_PER_MINUTE));
};

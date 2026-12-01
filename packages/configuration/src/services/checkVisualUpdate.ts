/* oxlint-disable no-restricted-properties -- runtime: Vitest parses its own command line; this reads its update flag */

// Whether this run writes images: `-u`, `--update`, or the environment variable a suite names as its update variable
export const checkVisualUpdate = (updateEnvironmentVariable?: string): boolean =>
  (updateEnvironmentVariable !== undefined && Boolean(process.env[updateEnvironmentVariable])) ||
  process.argv.includes("-u") ||
  process.argv.includes("--update");

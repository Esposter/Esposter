import type { StampEntry } from "#src/models/fleet/data/StampEntry";

import { checkIsRefusedBy } from "#src/services/fleet/data/checkIsRefusedBy";
import { checkIsVouchedBy } from "#src/services/provenance/checkIsVouchedBy";

// The paths a copy may move and the ones it refuses, given the stamps that name another game version than the
// Install's. With no install there is no version to disagree with, so nothing is refused
export const selectVouchedPaths = (
  paths: string[],
  stamps: StampEntry[],
  gameVersion: string | undefined,
): { refused: string[]; vouched: string[] } => {
  const unvouched =
    gameVersion === undefined ? [] : stamps.filter(({ provenance }) => !checkIsVouchedBy(provenance, gameVersion));
  const refused: string[] = [];
  const vouched: string[] = [];
  for (const path of paths)
    (unvouched.some(({ path: stampPath }) => checkIsRefusedBy(path, stampPath)) ? refused : vouched).push(path);
  return { refused, vouched };
};

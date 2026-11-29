import { PARITY_REFERENCE_MAP_PATH } from "#src/services/genshinParity/commands/constants";
import { getPoseBar } from "#src/services/genshinParity/witness/getPoseBar";
import { replaceReferenceCameraPose } from "#src/services/genshinParity/witness/replaceReferenceCameraPose";
import { readFile, writeFile } from "node:fs/promises";

// A solved pose written as its reference's held camera in the parity reference map, only when no refinement moved it
// Off its landmarks and its reprojection holds the reference's bar, so a miss leaves the map as it was. Returns the
// Line the command prints for it
export const writeHeldCameraPose = async ({
  pose,
  reference,
  refined,
  rms,
}: {
  pose: readonly number[];
  reference: string;
  refined: boolean;
  rms: number | undefined;
}): Promise<string> => {
  const bar = getPoseBar(reference);
  if (refined) return "not written: a refinement moved the pose off its landmarks";
  if (rms === undefined) return "not written: no landmark held to solve from";
  if (rms > bar) return `not written: ${rms.toFixed(2)} px over ${reference}'s bar of ${bar}`;
  const source = await readFile(PARITY_REFERENCE_MAP_PATH, "utf8");
  await writeFile(PARITY_REFERENCE_MAP_PATH, replaceReferenceCameraPose(source, reference, pose));
  return `written as ${reference}'s held camera: ${PARITY_REFERENCE_MAP_PATH}`;
};

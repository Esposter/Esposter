import type { SubCommandsDef } from "citty";

import { poseArg } from "#src/services/genshinParity/commands/poseArg";
import { witnessArg } from "#src/services/genshinParity/commands/witnessArg";
import { CAMERA_POSE_AXES } from "#src/services/genshinParity/shared/constants";
import { fetchReferences } from "#src/services/genshinParity/shared/fetchReferences";
import { readReferenceGbuffer } from "#src/services/genshinParity/shared/readReferenceGbuffer";
import { toPageCamera } from "#src/services/genshinParity/shared/toPageCamera";
import { writeOverlay } from "#src/services/genshinParity/witness/writeOverlay";
import { parseNumbers } from "#src/services/shared/parseNumbers";
import { defineCommand } from "citty";

export const overlayCommand: SubCommandsDef[string] = defineCommand({
  args: {
    pose: poseArg,
    reference: { description: "A reference's id in ParityReferenceMap", required: true, type: "positional" },
    witness: witnessArg,
  },
  meta: {
    description:
      "Draw the witness's family boundaries over a reference, coloured by family, beside the reference's edges coloured by their distance from them, and print each family's distance from the reference's edges",
    name: "overlay",
  },
  run: async ({ args }) => {
    await fetchReferences();
    const { gbuffer, image } = await readReferenceGbuffer(
      args.reference,
      args.witness,
      args.pose ? toPageCamera(parseNumbers(args.pose, "pose", CAMERA_POSE_AXES.length)) : undefined,
    );
    const { families, path } = await writeOverlay(args.reference, { gbuffer, image });
    for (const { distance, name, pixelCount } of families)
      console.log(`${name}: ${distance.toFixed(2)} px from the reference's edges over ${pixelCount} boundary pixels`);
    console.log(`overlay | edge distance: ${path}`);
  },
});

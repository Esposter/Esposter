import type { RectangleProbe } from "#src/models/genshinParity/probe/RectangleProbe";
import type { ImageRegion } from "#src/models/recreation/image/ImageRegion";

import { ProbeSide } from "#src/models/genshinParity/probe/ProbeSide";
import { readRectangleSide } from "#src/services/genshinParity/probe/readRectangleSide";
import { getReferencePath } from "#src/services/genshinParity/shared/getReferencePath";
import { getShotPath } from "#src/services/genshinParity/shared/getShotPath";
import { ParityReferenceMap } from "#src/services/genshinParity/shared/ParityReferenceMap";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { existsSync } from "node:fs";
import sharp from "sharp";

// A rectangle of a reference read on each side asked for: the reference's own pixels, and our last shot of its screen
// Sized to the reference, so the two rectangles lie over the same pixels. The rectangle must lie inside the reference
export const probeRectangle = async (
  referenceId: string,
  rectangle: ImageRegion,
  side: ProbeSide,
): Promise<RectangleProbe> => {
  const reference = ParityReferenceMap[referenceId];
  if (!reference)
    throw new InvalidOperationError(
      Operation.Read,
      referenceId,
      `not one of ${Object.keys(ParityReferenceMap).join(", ")}`,
    );
  const referencePath = await getReferencePath(referenceId);
  const { height, width } = await sharp(referencePath).metadata();
  const isInside =
    [rectangle.x, rectangle.y, rectangle.width, rectangle.height].every((value) => Number.isInteger(value)) &&
    rectangle.x >= 0 &&
    rectangle.y >= 0 &&
    rectangle.width >= 1 &&
    rectangle.height >= 1 &&
    rectangle.x + rectangle.width <= width &&
    rectangle.y + rectangle.height <= height;
  if (!isInside)
    throw new InvalidOperationError(
      Operation.Read,
      referenceId,
      `${JSON.stringify(rectangle)} is not a whole rectangle inside its ${width}×${height}`,
    );
  const probe: RectangleProbe = { rectangle };
  if (side !== ProbeSide.Ours) probe.reference = await readRectangleSide(sharp(referencePath), rectangle);
  if (side !== ProbeSide.Reference) {
    const shotPath = getShotPath(reference.screen);
    if (!existsSync(shotPath))
      throw new InvalidOperationError(
        Operation.Read,
        referenceId,
        `no shot of ${reference.screen} at ${shotPath}, so compare it first`,
      );
    probe.ours = await readRectangleSide(sharp(shotPath).resize(width, height, { fit: "fill" }), rectangle);
  }
  return probe;
};

import type { BloomResize } from "#src/models/genshinParity/passes/BloomResize";

import { getBloomPageWidth } from "#src/services/genshinParity/passes/getBloomPageWidth";
import { getReferencePath } from "#src/services/genshinParity/shared/getReferencePath";
import { InvalidOperationError, Operation } from "@esposter/shared";
import sharp from "sharp";

export const readPageWidth = async (referenceId: string, resize: BloomResize): Promise<number> => {
  const { width } = await sharp(await getReferencePath(referenceId)).metadata();
  if (!width) throw new InvalidOperationError(Operation.Read, referenceId, "has no width to draw its frames at");
  return getBloomPageWidth(resize, width);
};

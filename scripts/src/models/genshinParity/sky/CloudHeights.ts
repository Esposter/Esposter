import { createRecordSchema } from "@esposter/shared";
import { z } from "zod";

// The login sky has three cloud bands, one per cloud emitter, each keyed by its name
const CLOUD_BAND_COUNT = 3;
// The heights each band's clouds stand between, by the band's name, as the page hands them back
export const cloudHeightsSchema = createRecordSchema(
  z.string(),
  z.tuple([z.number(), z.number()]),
  CLOUD_BAND_COUNT,
) satisfies z.ZodType<Record<string, [number, number]>>;

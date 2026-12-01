import { createUniquePrimitiveArraySchema } from "@esposter/shared";
import { z } from "zod";

// The names of the clouds' bands a cover is set by, each band named once
export const cloudBandNamesSchema = createUniquePrimitiveArraySchema(z.string()) satisfies z.ZodType<string[]>;

import type { ParityStoredFile } from "#src/models/genshinParity/reference/ParityStoredFile";

import { parityStoredFileSchema } from "#src/models/genshinParity/reference/ParityStoredFile";
import { sourceFormatSchema } from "#src/models/genshinParity/reference/SourceFormat";
import { z } from "zod";

// A record: a file a person can only have on disk, named by its path from the parity folder it is restored to
export interface ParityRecordManifestRow extends ParityStoredFile {
  path: string;
  sourceFormat: string;
}

export const parityRecordManifestRowSchema: z.ZodType<ParityRecordManifestRow> = z.object({
  ...parityStoredFileSchema.shape,
  // A restore joins the path under the parity folder, so a parent-directory segment would write outside it
  path: z
    .string()
    .regex(/^[^\\/][^\\]*$/u)
    .refine((path) => !path.split("/").includes(".."), {
      error: "climbs out of the parity folder, so a record has no place to restore it to",
    }),
  sourceFormat: sourceFormatSchema,
});

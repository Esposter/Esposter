import type { ParityReferenceAttribution } from "#src/models/genshinParity/reference/ParityReferenceAttribution";
import type { ParityReferenceManifestImage } from "#src/models/genshinParity/reference/ParityReferenceManifestImage";

import { parityFolderPathSchema } from "#src/models/genshinParity/reference/ParityFolderPath";
import { parityReferenceAttributionSchema } from "#src/models/genshinParity/reference/ParityReferenceAttribution";
import { ParityReferenceKind } from "#src/models/genshinParity/reference/ParityReferenceKind";
import { parityReferenceManifestImageSchema } from "#src/models/genshinParity/reference/ParityReferenceManifestImage";
import { sourceFormatSchema } from "#src/models/genshinParity/reference/SourceFormat";
import { z } from "zod";

// One reference, by its id: its committed image's hash and dimensions, and its plate when its entry has one.
// It also holds what it was drawn from and when.
// The committed file is checked against the hash of its bytes, so a changed file reads as a changed row.
export interface ParityReferenceManifestRow extends ParityReferenceManifestImage {
  attribution: ParityReferenceAttribution;
  capturedAt: string;
  clientBuild?: string | undefined;
  id: string;
  kind: ParityReferenceKind;
  language?: string | undefined;
  plate?: ParityReferenceManifestImage | undefined;
  source?: string | undefined;
  // The format the screenshot was sniffed as from its bytes, never from its file name
  sourceFormat: string;
}

export const parityReferenceManifestRowSchema: z.ZodType<ParityReferenceManifestRow> =
  parityReferenceManifestImageSchema.extend({
    attribution: parityReferenceAttributionSchema,
    capturedAt: z.iso.datetime(),
    clientBuild: z.string().min(1).optional(),
    id: parityFolderPathSchema,
    kind: z.enum(ParityReferenceKind),
    language: z
      .string()
      .regex(/^[a-z]{2,3}$/u)
      .optional(),
    plate: parityReferenceManifestImageSchema.optional(),
    source: parityFolderPathSchema.optional(),
    sourceFormat: sourceFormatSchema,
  });

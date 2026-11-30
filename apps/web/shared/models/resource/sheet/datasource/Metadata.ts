import { metadataDataSourceTypeSchema } from "#shared/models/resource/sheet/datasource/MetadataDataSourceType";
import { MAX_RESOURCE_CONTENT_SIZE } from "#shared/services/resource/constants";
import { z } from "zod";

export interface Metadata {
  dataSourceType: z.infer<typeof metadataDataSourceTypeSchema>;
  importedAt: Date;
  name: string;
  size: number;
}

export const metadataSchema = z.object({
  dataSourceType: metadataDataSourceTypeSchema,
  importedAt: z.coerce.date(),
  name: z.string().max(MAX_RESOURCE_CONTENT_SIZE),
  size: z.int().nonnegative(),
}) satisfies z.ZodType<Metadata>;

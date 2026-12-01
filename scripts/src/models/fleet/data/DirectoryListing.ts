import type { FileEntry } from "#src/models/fleet/data/FileEntry";

import { fileEntrySchema } from "#src/models/fleet/data/FileEntry";
import { z } from "zod";

// The files directly inside one directory, keyed by the directory's path from the parity directory
export interface DirectoryListing {
  directory: string;
  files: FileEntry[];
}

export const directoryListingSchema: z.ZodType<DirectoryListing> = z.object({
  directory: z.string(),
  files: z.array(fileEntrySchema),
});

import { z } from "zod";

// A file directly inside a directory, its size in bytes and its mtime in whole seconds
export interface FileEntry {
  mtime: number;
  name: string;
  size: number;
}

export const fileEntrySchema: z.ZodType<FileEntry> = z.object({
  mtime: z.number(),
  name: z.string(),
  size: z.number(),
});

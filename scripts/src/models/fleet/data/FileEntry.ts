import { z } from "zod";

// A file directly inside a directory, its content digest and size in bytes
export interface FileEntry {
  name: string;
  sha256: string;
  size: number;
}

export const fileEntrySchema: z.ZodType<FileEntry> = z.object({
  name: z.string(),
  sha256: z.hash("sha256"),
  size: z.number(),
});

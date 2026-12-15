import { z } from "zod";

// A name joined under the parity folder: relative, and with no parent-directory segment that would climb out of it
export const parityFolderPathSchema: z.ZodString = z
  .string()
  .regex(/^[^\\/][^\\]*$/u)
  .refine((path) => !path.split("/").includes(".."), {
    error: "climbs out of the parity folder, so it has no place inside it",
  });

import { z } from "zod";

// The extension a file was sniffed as from its bytes, lowercase letters and digits
export const sourceFormatSchema: z.ZodString = z.string().regex(/^[\da-z]+$/u);

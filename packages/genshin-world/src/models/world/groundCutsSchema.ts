import type { GroundCuts } from "genshin-engine";

import { z } from "zod";

// A region's ground cuts record, `regions/<region>/ground-cuts`
export const groundCutsSchema = z.object({
  runs: z.array(z.object({ column: z.int(), depths: z.array(z.number().nonnegative()).min(1), row: z.int() })),
  spacing: z.number().positive(),
}) satisfies z.ZodType<GroundCuts>;

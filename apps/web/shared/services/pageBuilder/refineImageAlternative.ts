import type { z } from "zod";

import { checkIsBlankText } from "@esposter/shared";

// An image needs its alternative text or an explicit decorative flag, so a reader who cannot see it is never left
// Without it
export const refineImageAlternative = (
  { alt, decorative }: { alt: string; decorative: boolean },
  context: z.RefinementCtx,
) => {
  if (!decorative && checkIsBlankText(alt))
    context.addIssue({ code: "custom", message: "needs alternative text or a decorative flag", path: ["alt"] });
};

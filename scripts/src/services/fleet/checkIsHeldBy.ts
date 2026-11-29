import type { ClaimHolder } from "#src/models/fleet/ClaimHolder";
import type { ClaimMessage } from "#src/models/fleet/ClaimMessage";

// Whether a claim's message names `holder` as its worker on its machine, both fields matching
export const checkIsHeldBy = (message: ClaimMessage, holder: ClaimHolder): boolean =>
  message.machine === holder.machine && message.worker === holder.worker;

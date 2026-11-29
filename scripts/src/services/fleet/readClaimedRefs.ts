import type { ClaimedRef } from "#src/models/shared/ClaimedRef";

import { CLAIM_REF_PREFIX, FLEET_LOCAL_CLAIM_PREFIX } from "#src/services/fleet/constants";
import { parseClaimMessage } from "#src/services/fleet/parseClaimMessage";
import { readFleetRefMap } from "#src/services/fleet/readFleetRefMap";

// Every claim on the remote, by entry id. A ref whose message is not a claim this fleet wrote is not a claim
export const readClaimedRefs = (): Map<string, ClaimedRef> =>
  readFleetRefMap(CLAIM_REF_PREFIX, FLEET_LOCAL_CLAIM_PREFIX, ({ message, sha }) => {
    const claimMessage = parseClaimMessage(message);
    return claimMessage === undefined ? undefined : { message: claimMessage, sha };
  });

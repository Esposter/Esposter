import type { PartyDownClaimOrder } from "#src/models/world/PartyDownClaimOrder";

// A claim as the store holds it: the order it is asked at, and whether it handled the fall when asked
export interface HeldPartyDownClaim {
  claim: () => boolean;
  order: PartyDownClaimOrder;
}

import type { PartyDownClaimOrder } from "#src/models/world/PartyDownClaimOrder";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { insertByOrder } from "#src/services/shared/insertByOrder";
import { useWorldScreenStore } from "#src/store/session/screen";
import { defineStore, storeToRefs } from "pinia";

// A claim as the store holds it: the order it is asked at, and whether it handled the fall when asked
interface HeldPartyDownClaim {
  claim: () => boolean;
  order: PartyDownClaimOrder;
}
// A team's fall, handed to the claims its owners register. Each claim is asked in its order and reports whether it
// Handled the fall, and the first that did ends the asking. The game over screen takes the fall when no claim does, so
// Combat hands a fall over and names no arena, and an arena that ends a fall registers its claim here
export const useWorldPartyDownStore = defineStore("world/partyDown", () => {
  const worldScreenStore = useWorldScreenStore();
  const { screenKind } = storeToRefs(worldScreenStore);
  // Replaced rather than pushed to, and a claim takes its order's place, so an owner that registers again replaces its
  // Claim instead of doubling it
  let claims: HeldPartyDownClaim[] = [];
  const register = (order: PartyDownClaimOrder, claim: () => boolean) => {
    claims = insertByOrder(
      claims.filter((held) => held.order !== order),
      { claim, order },
      (held) => held.order,
    );
  };
  const dispatchPartyDown = () => {
    for (const { claim } of claims) if (claim()) return;
    screenKind.value = ScreenKind.GameOver;
  };
  const stop = () => {
    claims = [];
  };
  return { dispatchPartyDown, register, stop };
});

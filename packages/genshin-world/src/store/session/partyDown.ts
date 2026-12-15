import type { HeldPartyDownClaim } from "#src/models/world/HeldPartyDownClaim";
import type { PartyDownClaimOrder } from "#src/models/world/PartyDownClaimOrder";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { insertReplacingByOrder } from "#src/services/shared/insertReplacingByOrder";
import { useWorldScreenStore } from "#src/store/session/screen";
import { defineStore } from "pinia";

// A team's fall, handed to the claims its owners register. Each claim is asked in its order and reports whether it
// Handled the fall, and the first that did ends the asking. The game over screen takes the fall when no claim does, so
// Combat hands a fall over and names no arena, and an arena that ends a fall registers its claim here
export const useWorldPartyDownStore = defineStore("world/partyDown", () => {
  const worldScreenStore = useWorldScreenStore();
  // Replaced rather than pushed to, and a claim takes its order's place, so an owner that registers again replaces its
  // Claim instead of doubling it
  let claims: HeldPartyDownClaim[] = [];
  const register = (order: PartyDownClaimOrder, claim: () => boolean) => {
    claims = insertReplacingByOrder(claims, { claim, order }, (held) => held.order);
  };
  const dispatchPartyDown = () => {
    for (const { claim } of claims) if (claim()) return;
    worldScreenStore.screenKind = ScreenKind.GameOver;
  };
  const stop = () => {
    claims = [];
  };
  return { dispatchPartyDown, register, stop };
});

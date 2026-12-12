import type { Ref } from "vue";

// What the session reads from where it starts and never changes: the world's clock, which the session store hands to
// Every feature that needs one of them. The game's tables and words are the tables store's, filled before the session
export interface WorldSessionContext {
  getWorldNow: () => Temporal.Instant;
  worldNow: Readonly<Ref<Temporal.Instant>>;
}

import { createHookRegistry } from "#src/services/shared/createHookRegistry";

type MemberRoleChangeHook = (roomId: string) => void;
// Fired when a room's roles are refreshed, which a write to a member's roles brings about through the topic the refresh
// Watches, and when a member leaves the room. The room's group totals are the server's, and only a read of them is
// Exact, so a hook re-reads rather than working out a delta. Stores owning derived per-role state register here so the
// Role store never has to import them.
export const memberRoleChangeHooks = createHookRegistry<MemberRoleChangeHook>();

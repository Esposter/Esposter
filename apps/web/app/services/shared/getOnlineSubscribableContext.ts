import type { OnlineSubscribableContext } from "#src/models/shared/OnlineSubscribableContext";

// A subscription established outside a setup frame — inside a watcher, a callback, after an await — has no current
// Scope of its own to bind its teardown to, and no frame left to register a mount hook in. Capturing the scope and
// Registering the hook where there still is a frame, and handing them over as a flag, is what lets the subscribable be
// Established later and still be torn down and started with its owner
export const getOnlineSubscribableContext = (): OnlineSubscribableContext => ({
  isMounted: useIsMounted(),
  scope: getCurrentScope(),
});

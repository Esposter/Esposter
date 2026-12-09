import type { PanzoomContext } from "#src/internal/models/panzoom/PanzoomContext";
import type { PanzoomEventDetail } from "#src/internal/models/panzoom/PanzoomEventDetail";
import type { PanzoomEventName } from "#src/internal/models/panzoom/PanzoomEventName";
import type { PanzoomOptions } from "#src/models/panzoom/PanzoomOptions";

// A custom event carrying the values after a change. It does not bubble, and a silent call or instance, or a destroyed
// One, sends none. The destroyed flag is read at each send, so a listener that destroys the panzoom stops the events
// After it
export const dispatchPanzoomEvent = (
  { element, isDestroyed }: Pick<PanzoomContext, "element" | "isDestroyed">,
  name: PanzoomEventName,
  detail: PanzoomEventDetail,
  { silent }: Pick<PanzoomOptions, "silent">,
): void => {
  if (silent || isDestroyed) return;

  element.dispatchEvent(new CustomEvent(name, { detail }));
};

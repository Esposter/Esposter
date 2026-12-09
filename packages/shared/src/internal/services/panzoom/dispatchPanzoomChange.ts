import type { PanzoomContext } from "#src/internal/models/panzoom/PanzoomContext";
import type { PanzoomEventDetail } from "#src/internal/models/panzoom/PanzoomEventDetail";
import type { PanzoomOptions } from "#src/models/panzoom/PanzoomOptions";

import { PanzoomEventName } from "#src/internal/models/panzoom/PanzoomEventName";
import { dispatchPanzoomEvent } from "#src/internal/services/panzoom/dispatchPanzoomEvent";

// A change sends the event for what caused it, and then the change, both with the same detail
export const dispatchPanzoomChange = (
  context: Pick<PanzoomContext, "element" | "isDestroyed">,
  name: PanzoomEventName,
  detail: PanzoomEventDetail,
  options: Pick<PanzoomOptions, "silent">,
): void => {
  dispatchPanzoomEvent(context, name, detail, options);
  dispatchPanzoomEvent(context, PanzoomEventName.Change, detail, options);
};

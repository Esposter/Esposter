import type { PanzoomContext } from "#src/internal/models/panzoom/PanzoomContext";

import { PanzoomEventName } from "#src/internal/models/panzoom/PanzoomEventName";
import { applyPanzoomStyles } from "#src/internal/services/panzoom/applyPanzoomStyles";
import { PANZOOM_PRIMARY_BUTTON } from "#src/internal/services/panzoom/constants";
import { dispatchPanzoomEvent } from "#src/internal/services/panzoom/dispatchPanzoomEvent";
import { getPanzoomDrag } from "#src/internal/services/panzoom/getPanzoomDrag";
import { getPanzoomEventDetail } from "#src/internal/services/panzoom/getPanzoomEventDetail";
import { restorePanzoomStyles } from "#src/internal/services/panzoom/restorePanzoomStyles";
import { takeOne } from "#src/util/array/takeOne";

// A pointer that was down leaves the gesture. Leaving the last one ends it. A drag that passed its threshold swallows
// The click that follows its primary button's release, and a cancelled one swallows none. The pointer left when a pinch
// Breaks carries on as a drag from where it is, gated by the threshold from the point the pinch broke, so a tap
// Swallows no click.
// The panzoomend event goes last, so a listener that destroys the panzoom has the final word on the styles
export const endPanzoomGesture = (context: PanzoomContext, event: PointerEvent): void => {
  const { options, pointers, state } = context;
  if (!pointers.has(event.pointerId)) return;

  pointers.delete(event.pointerId);
  if (context.drag?.isDragging && event.type === "pointerup" && event.button === PANZOOM_PRIMARY_BUTTON)
    context.isClickSuppressed = true;
  context.drag = undefined;
  context.pinch = undefined;
  const remainingPoints = [...pointers.values()];
  if (remainingPoints.length === 1) context.drag = getPanzoomDrag(state, takeOne(remainingPoints, 0));
  if (pointers.size > 0) return;

  restorePanzoomStyles(context, ["user-select"]);
  applyPanzoomStyles(context);
  dispatchPanzoomEvent(context, PanzoomEventName.End, getPanzoomEventDetail(context, event), options);
};

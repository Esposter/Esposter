import type { PanzoomContext } from "#src/internal/models/panzoom/PanzoomContext";
import type { PanzoomEventDetail } from "#src/internal/models/panzoom/PanzoomEventDetail";
import type { PanzoomZoomOptions } from "#src/internal/models/panzoom/PanzoomZoomOptions";

import { PanzoomEventName } from "#src/internal/models/panzoom/PanzoomEventName";
import { checkIsZoomRefused } from "#src/internal/services/panzoom/checkIsZoomRefused";
import { dispatchPanzoomChange } from "#src/internal/services/panzoom/dispatchPanzoomChange";
import { getPanzoomCallOptions } from "#src/internal/services/panzoom/getPanzoomCallOptions";
import { getPanzoomEventDetail } from "#src/internal/services/panzoom/getPanzoomEventDetail";
import { getPanzoomMeasure } from "#src/internal/services/panzoom/getPanzoomMeasure";
import { getPanzoomZoomedState } from "#src/internal/services/panzoom/getPanzoomZoomedState";
import { reanchorPanzoomDrag } from "#src/internal/services/panzoom/reanchorPanzoomDrag";
import { writePanzoomState } from "#src/internal/services/panzoom/writePanzoomState";

// Zooms to the scale, about the focal point when the call names one. A disabled zoom returns the values it found,
// Unless forced
export const zoomPanzoom = (
  context: PanzoomContext,
  scale: number,
  callOptions: PanzoomZoomOptions,
  originalEvent?: Event,
): PanzoomEventDetail => {
  const options = getPanzoomCallOptions(context, callOptions);
  if (checkIsZoomRefused(options)) return getPanzoomEventDetail(context, originalEvent);

  const { element, parent, state } = context;
  const measure = getPanzoomMeasure(element, parent, state);
  writePanzoomState(context, getPanzoomZoomedState(state, measure, options, scale, options.focal), options);
  const detail = getPanzoomEventDetail(context, originalEvent);
  dispatchPanzoomChange(context, PanzoomEventName.Zoom, detail, options);
  reanchorPanzoomDrag(context);

  return detail;
};

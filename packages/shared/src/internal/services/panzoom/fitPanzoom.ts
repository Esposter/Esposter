import type { PanzoomContext } from "#src/internal/models/panzoom/PanzoomContext";
import type { PanzoomEventDetail } from "#src/internal/models/panzoom/PanzoomEventDetail";
import type { PanzoomZoomOptions } from "#src/internal/models/panzoom/PanzoomZoomOptions";

import { PanzoomEventName } from "#src/internal/models/panzoom/PanzoomEventName";
import { constrainPanzoomPan } from "#src/internal/services/panzoom/constrainPanzoomPan";
import { constrainPanzoomScale } from "#src/internal/services/panzoom/constrainPanzoomScale";
import { dispatchPanzoomChange } from "#src/internal/services/panzoom/dispatchPanzoomChange";
import { getPanzoomCallOptions } from "#src/internal/services/panzoom/getPanzoomCallOptions";
import { getPanzoomCentredPan } from "#src/internal/services/panzoom/getPanzoomCentredPan";
import { getPanzoomEventDetail } from "#src/internal/services/panzoom/getPanzoomEventDetail";
import { getPanzoomFitScale } from "#src/internal/services/panzoom/getPanzoomFitScale";
import { getPanzoomMeasure } from "#src/internal/services/panzoom/getPanzoomMeasure";
import { reanchorPanzoomDrag } from "#src/internal/services/panzoom/reanchorPanzoomDrag";
import { writePanzoomState } from "#src/internal/services/panzoom/writePanzoomState";

// Scales the element to fit its parent's content box and centres it there, as a zoom: forced unless the call says
// Otherwise
export const fitPanzoom = (context: PanzoomContext, callOptions: PanzoomZoomOptions): PanzoomEventDetail => {
  const options = getPanzoomCallOptions(context, { force: true, ...callOptions });
  const { element, parent, state } = context;
  const measure = getPanzoomMeasure(element, parent, state);
  const scale = constrainPanzoomScale(getPanzoomFitScale(measure), measure, options);
  const pan = constrainPanzoomPan(state, getPanzoomCentredPan(scale, measure), scale, measure, {
    ...options,
    relative: false,
  });
  writePanzoomState(context, { scale, x: pan.x, y: pan.y }, options);
  const detail = getPanzoomEventDetail(context);
  dispatchPanzoomChange(context, PanzoomEventName.Zoom, detail, options);
  reanchorPanzoomDrag(context);

  return detail;
};

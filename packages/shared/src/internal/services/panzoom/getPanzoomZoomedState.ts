import type { PanzoomMeasure } from "#src/internal/models/panzoom/PanzoomMeasure";
import type { PanzoomPanOptions } from "#src/internal/models/panzoom/PanzoomPanOptions";
import type { PanzoomPoint } from "#src/internal/models/panzoom/PanzoomPoint";
import type { PanzoomState } from "#src/internal/models/panzoom/PanzoomState";

import { constrainPanzoomPan } from "#src/internal/services/panzoom/constrainPanzoomPan";
import { constrainPanzoomScale } from "#src/internal/services/panzoom/constrainPanzoomScale";
import { getPanzoomFocalPan } from "#src/internal/services/panzoom/getPanzoomFocalPan";

// The state a zoom lands on. The scale is clamped first, so the focal pan is taken at the scale the zoom reaches.
// Without a focal point the pan stays where it is, contained at the new scale. The pan is forced and absolute, as a
// Zoom never pans
export const getPanzoomZoomedState = (
  state: PanzoomState,
  measure: PanzoomMeasure,
  options: PanzoomPanOptions,
  scale: number,
  focal?: PanzoomPoint,
): PanzoomState => {
  const toScale = constrainPanzoomScale(scale, measure, options);
  const requested = focal ? getPanzoomFocalPan(state, toScale, focal, measure) : { x: state.x, y: state.y };
  const pan = constrainPanzoomPan(state, requested, toScale, measure, { ...options, force: true, relative: false });

  return { scale: toScale, x: pan.x, y: pan.y };
};

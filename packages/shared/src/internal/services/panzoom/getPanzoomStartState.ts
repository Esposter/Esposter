import type { PanzoomMeasure } from "#src/internal/models/panzoom/PanzoomMeasure";
import type { PanzoomPanOptions } from "#src/internal/models/panzoom/PanzoomPanOptions";
import type { PanzoomState } from "#src/internal/models/panzoom/PanzoomState";

import { PANZOOM_DEFAULT_START_PAN } from "#src/internal/services/panzoom/constants";
import { constrainPanzoomPan } from "#src/internal/services/panzoom/constrainPanzoomPan";
import { getPanzoomStartScale } from "#src/internal/services/panzoom/getPanzoomStartScale";

// The state a start or a reset lands on has the start scale, clamped and contained.
// Its pan is the start pan, contained at that scale.
// The pan is forced and absolute, since a start is never refused by disablePan or read relative to the current pan.
export const getPanzoomStartState = (
  state: PanzoomState,
  measure: PanzoomMeasure,
  options: PanzoomPanOptions,
): PanzoomState => {
  const { startX = PANZOOM_DEFAULT_START_PAN, startY = PANZOOM_DEFAULT_START_PAN } = options;
  const scale = getPanzoomStartScale(measure, options);
  const pan = constrainPanzoomPan(state, { x: startX, y: startY }, scale, measure, {
    ...options,
    force: true,
    relative: false,
  });

  return { scale, x: pan.x, y: pan.y };
};

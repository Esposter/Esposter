import type { PanzoomContext } from "#src/internal/models/panzoom/PanzoomContext";
import type { PanzoomPinch } from "#src/internal/models/panzoom/PanzoomPinch";

import { getPanzoomPinchFrame } from "#src/internal/services/panzoom/getPanzoomPinchFrame";
import { getPanzoomPinchScale } from "#src/internal/services/panzoom/getPanzoomPinchScale";
import { panPanzoom } from "#src/internal/services/panzoom/panPanzoom";
import { zoomPanzoom } from "#src/internal/services/panzoom/zoomPanzoom";

// A pinch zooms to the scale its fingers' distance gives, about the midpoint its last step ended on, so the content
// There stays put. With pinchAndPan the midpoint's movement pans as well, which keeps the content under the fingers
// Under them
export const movePanzoomPinch = (context: PanzoomContext, pinch: PanzoomPinch, event: PointerEvent): void => {
  const frame = getPanzoomPinchFrame(context.pointers);
  const scale = getPanzoomPinchScale(pinch.startScale, pinch.startDistance, frame.distance);
  zoomPanzoom(context, scale, { animate: false, focal: pinch.midpoint }, event);
  if (context.options.pinchAndPan) {
    const { state } = context;
    panPanzoom(
      context,
      {
        x: state.x + (frame.midpoint.x - pinch.midpoint.x) / state.scale,
        y: state.y + (frame.midpoint.y - pinch.midpoint.y) / state.scale,
      },
      { animate: false, relative: false },
      event,
    );
  }

  pinch.midpoint = frame.midpoint;
};

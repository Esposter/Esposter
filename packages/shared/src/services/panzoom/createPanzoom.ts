import type { PanzoomContext } from "#src/internal/models/panzoom/PanzoomContext";
import type { PanzoomElement } from "#src/internal/models/panzoom/PanzoomElement";
import type { Panzoom } from "#src/models/panzoom/Panzoom";
import type { PanzoomOptions } from "#src/models/panzoom/PanzoomOptions";

import { PanzoomZoomDirection } from "#src/internal/models/panzoom/PanzoomZoomDirection";
import { applyPanzoomStyles } from "#src/internal/services/panzoom/applyPanzoomStyles";
import { bindPanzoom } from "#src/internal/services/panzoom/bindPanzoom";
import { checkIsZoomRefused } from "#src/internal/services/panzoom/checkIsZoomRefused";
import { PANZOOM_DEFAULT_OPTIONS, PANZOOM_TRANSFORM_ORIGIN } from "#src/internal/services/panzoom/constants";
import { fitPanzoom } from "#src/internal/services/panzoom/fitPanzoom";
import { getPanzoomCallOptions } from "#src/internal/services/panzoom/getPanzoomCallOptions";
import { getPanzoomMeasure } from "#src/internal/services/panzoom/getPanzoomMeasure";
import { getPanzoomParent } from "#src/internal/services/panzoom/getPanzoomParent";
import { getPanzoomStartState } from "#src/internal/services/panzoom/getPanzoomStartState";
import { getPanzoomTarget } from "#src/internal/services/panzoom/getPanzoomTarget";
import { getPanzoomWheelScale } from "#src/internal/services/panzoom/getPanzoomWheelScale";
import { panPanzoom } from "#src/internal/services/panzoom/panPanzoom";
import { resetPanzoom } from "#src/internal/services/panzoom/resetPanzoom";
import { restorePanzoomStyles } from "#src/internal/services/panzoom/restorePanzoomStyles";
import { writePanzoomState } from "#src/internal/services/panzoom/writePanzoomState";
import { writePanzoomStyle } from "#src/internal/services/panzoom/writePanzoomStyle";
import { zoomPanzoom } from "#src/internal/services/panzoom/zoomPanzoom";
import { zoomPanzoomStep } from "#src/internal/services/panzoom/zoomPanzoomStep";
import { InvalidOperationError } from "#src/models/error/InvalidOperationError";
import { Operation } from "#src/models/shared/Operation";

// One panzoom on an element: it moves the element by writing its transform, and reads the element and its parent to
// Contain it. Construction applies the start state synchronously and sends no event, so a pan made on the next line is
// Not overwritten
export const createPanzoom = (element: PanzoomElement, options: PanzoomOptions = {}): Panzoom => {
  if (element.nodeType !== Node.ELEMENT_NODE)
    throw new InvalidOperationError(Operation.Create, createPanzoom.name, "the element is not an Element");
  if (!element.isConnected)
    throw new InvalidOperationError(Operation.Create, createPanzoom.name, "the element is not attached to a document");

  const parent = getPanzoomParent(element);
  if (!parent)
    throw new InvalidOperationError(Operation.Create, createPanzoom.name, "the element has no parent to contain it");

  const context: PanzoomContext = {
    element,
    isClickSuppressed: false,
    isDestroyed: false,
    options: { ...PANZOOM_DEFAULT_OPTIONS, ...options },
    parent,
    pointers: new Map(),
    state: { scale: 1, x: 0, y: 0 },
    styles: new Map(),
  };
  // The identity transform is written first, so the start state is taken from a measure of the element as it is laid
  // Out
  writePanzoomState(context, context.state, { animate: false });
  const start = getPanzoomStartState(context.state, getPanzoomMeasure(element, parent, context.state), context.options);
  writePanzoomState(context, start, { animate: false });
  writePanzoomStyle(context, element, "transform-origin", PANZOOM_TRANSFORM_ORIGIN);
  applyPanzoomStyles(context);

  let controller: AbortController | undefined;
  const bind = (): void => {
    if (controller || context.isDestroyed) return;

    controller = new AbortController();
    bindPanzoom(context, controller.signal);
  };
  const destroy = (): void => {
    context.isDestroyed = true;
    controller?.abort();
    controller = undefined;
    context.drag = undefined;
    context.pinch = undefined;
    context.pointers.clear();
    restorePanzoomStyles(context);
  };

  const panzoom: Panzoom = {
    bind,
    destroy,
    fit: (fitOptions = {}) => fitPanzoom(context, fitOptions),
    getOptions: () => ({ ...context.options }),
    getPan: () => ({ x: context.state.x, y: context.state.y }),
    getScale: () => context.state.scale,
    pan: (x, y, panOptions = {}) => panPanzoom(context, { x, y }, panOptions),
    reset: (resetOptions = {}) => resetPanzoom(context, resetOptions),
    resetStyle: () => {
      restorePanzoomStyles(context, ["cursor", "overflow", "touch-action", "user-select"]);
    },
    setOptions: (newOptions = {}) => {
      const previousTarget = getPanzoomTarget(context);
      context.options = { ...context.options, ...newOptions };
      if (controller && getPanzoomTarget(context) !== previousTarget) {
        controller.abort();
        controller = undefined;
        restorePanzoomStyles(context, ["cursor"]);
        bind();
      }

      applyPanzoomStyles(context);
    },
    zoom: (scale, zoomOptions = {}) => zoomPanzoom(context, scale, zoomOptions),
    zoomIn: (zoomOptions = {}) => zoomPanzoomStep(context, PanzoomZoomDirection.In, zoomOptions),
    zoomOut: (zoomOptions = {}) => zoomPanzoomStep(context, PanzoomZoomDirection.Out, zoomOptions),
    zoomToPoint: (scale, point, zoomOptions, originalEvent) =>
      zoomPanzoom(context, scale, { ...zoomOptions, focal: { x: point.clientX, y: point.clientY } }, originalEvent),
    zoomWithWheel: (event, zoomOptions = {}) => {
      const callOptions = getPanzoomCallOptions(context, zoomOptions);
      if (!checkIsZoomRefused(callOptions)) event.preventDefault();

      return zoomPanzoom(
        context,
        getPanzoomWheelScale(context.state.scale, event, context.options.step),
        { ...zoomOptions, animate: false, focal: { x: event.clientX, y: event.clientY } },
        event,
      );
    },
  };
  if (!context.options.noBind) bind();

  return panzoom;
};

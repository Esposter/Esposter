import type { PanzoomEventDetail } from "#src/internal/models/panzoom/PanzoomEventDetail";
import type { PanzoomPanOptions } from "#src/internal/models/panzoom/PanzoomPanOptions";
import type { PanzoomPoint } from "#src/internal/models/panzoom/PanzoomPoint";
import type { PanzoomZoomOptions } from "#src/internal/models/panzoom/PanzoomZoomOptions";
import type { PanzoomOptions } from "#src/models/panzoom/PanzoomOptions";

// The object createPanzoom returns: the methods that move one element, read its state and change its options
export interface Panzoom {
  bind: () => void;
  destroy: () => void;
  fit: (fitOptions?: PanzoomPanOptions) => PanzoomEventDetail;
  getOptions: () => PanzoomOptions;
  getPan: () => PanzoomPoint;
  getScale: () => number;
  pan: (x: number, y: number, panOptions?: PanzoomPanOptions) => PanzoomEventDetail;
  reset: (resetOptions?: PanzoomPanOptions) => PanzoomEventDetail;
  resetStyle: () => void;
  setOptions: (options?: PanzoomOptions) => void;
  zoom: (scale: number, zoomOptions?: PanzoomZoomOptions) => PanzoomEventDetail;
  zoomIn: (zoomOptions?: PanzoomZoomOptions) => PanzoomEventDetail;
  zoomOut: (zoomOptions?: PanzoomZoomOptions) => PanzoomEventDetail;
  zoomToPoint: (
    scale: number,
    point: Pick<MouseEvent, "clientX" | "clientY">,
    zoomOptions?: PanzoomZoomOptions,
    originalEvent?: Event,
  ) => PanzoomEventDetail;
  zoomWithWheel: (event: WheelEvent, zoomOptions?: PanzoomZoomOptions) => PanzoomEventDetail;
}

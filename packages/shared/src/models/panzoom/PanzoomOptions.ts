import type { PanzoomContain } from "#src/internal/models/panzoom/PanzoomContain";
import type { PanzoomElement } from "#src/internal/models/panzoom/PanzoomElement";
import type { PanzoomEventDetail } from "#src/internal/models/panzoom/PanzoomEventDetail";
import type { PanzoomStartScale } from "#src/internal/models/panzoom/PanzoomStartScale";

// The options an instance is created with and changed by setOptions, with PANZOOM_DEFAULT_OPTIONS as the defaults
export interface PanzoomOptions {
  animate?: boolean;
  canvas?: boolean;
  contain?: PanzoomContain;
  cursor?: string;
  disablePan?: boolean;
  disableXAxis?: boolean;
  disableYAxis?: boolean;
  disableZoom?: boolean;
  duration?: number;
  easing?: string;
  exclude?: Element[];
  excludeClass?: string;
  filter?: (event: PointerEvent) => boolean;
  handleStartEvent?: (event: Event) => void;
  maxScale?: number;
  minScale?: number;
  noBind?: boolean;
  overflow?: string;
  panCursor?: string;
  panOnlyWhenZoomed?: boolean;
  panThreshold?: number;
  pinchAndPan?: boolean;
  relative?: boolean;
  roundPixels?: boolean;
  setTransform?: (element: PanzoomElement, detail: Pick<PanzoomEventDetail, "isSVG" | "scale" | "x" | "y">) => void;
  silent?: boolean;
  startScale?: PanzoomStartScale;
  startX?: number;
  startY?: number;
  step?: number;
  touchAction?: string;
}

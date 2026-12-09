import type { PanzoomDrag } from "#src/internal/models/panzoom/PanzoomDrag";
import type { PanzoomElement } from "#src/internal/models/panzoom/PanzoomElement";
import type { PanzoomPinch } from "#src/internal/models/panzoom/PanzoomPinch";
import type { PanzoomPoint } from "#src/internal/models/panzoom/PanzoomPoint";
import type { PanzoomState } from "#src/internal/models/panzoom/PanzoomState";
import type { PanzoomOptions } from "#src/models/panzoom/PanzoomOptions";

// What one panzoom keeps and every function acting on it shares: the element and its parent, the options and the
// Transform's values. The pointers down and the gesture they make, and each inline style it wrote with the value that
// Style held before the write
export interface PanzoomContext {
  drag?: PanzoomDrag | undefined;
  element: PanzoomElement;
  isClickSuppressed: boolean;
  isDestroyed: boolean;
  options: PanzoomOptions;
  parent: PanzoomElement;
  pinch?: PanzoomPinch | undefined;
  pointers: Map<number, PanzoomPoint>;
  state: PanzoomState;
  styles: Map<PanzoomElement, Map<string, string>>;
}

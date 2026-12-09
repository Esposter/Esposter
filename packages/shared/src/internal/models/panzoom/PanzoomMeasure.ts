import type { PanzoomBox } from "#src/internal/models/panzoom/PanzoomBox";
import type { PanzoomPoint } from "#src/internal/models/panzoom/PanzoomPoint";
import type { PanzoomSize } from "#src/internal/models/panzoom/PanzoomSize";

// One read of the element and its parent, in viewport coordinates: the layout centre, the unscaled size and the
// Parent's content box
export interface PanzoomMeasure {
  center: PanzoomPoint;
  parent: PanzoomBox;
  size: PanzoomSize;
}

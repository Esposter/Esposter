import type { PanzoomElement } from "#src/internal/models/panzoom/PanzoomElement";

// An element from any document carries an inline style, whichever window it was created in, so the check is on the
// Property
export const checkIsPanzoomElement = (value: Element): value is PanzoomElement => "style" in value;

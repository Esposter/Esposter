import type { DuplicateCodeFragment } from "#src/models/sweeps/duplicateCode/DuplicateCodeFragment";
import type { JscpdFragment } from "jscpd";

import { getSourceId } from "#src/services/sweeps/duplicateCode/getSourceId";

export const toDuplicateCodeFragment = (fragment: JscpdFragment): DuplicateCodeFragment => ({
  end: fragment.endLoc,
  sourceId: getSourceId(fragment),
  start: fragment.startLoc,
});

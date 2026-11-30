import type { CritiqueSources } from "#shared/models/pageBuilder/CritiqueSources";
import type { SrgbColor } from "#shared/models/shared/SrgbColor";

import { checkIsBlankText } from "@esposter/shared";

// A colour a node draws in: the one its own style sets, read through the caller's reader, or else the one it inherits.
// A blank value sets no colour, so it inherits too
export const getEffectiveColor = (
  value: string | undefined,
  inherited: SrgbColor | undefined,
  readColor: CritiqueSources["readColor"],
): SrgbColor | undefined => (value && !checkIsBlankText(value) ? readColor(value) : inherited);

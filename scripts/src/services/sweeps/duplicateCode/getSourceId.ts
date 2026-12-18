import type { JscpdFragment } from "jscpd";

import { FORMAT_SUFFIX_REGEX, WINDOWS_VERBATIM_PREFIX_REGEX } from "#src/services/sweeps/duplicateCode/constants";

export const getSourceId = ({ name }: JscpdFragment): string =>
  name.replace(WINDOWS_VERBATIM_PREFIX_REGEX, "").replace(FORMAT_SUFFIX_REGEX, "");

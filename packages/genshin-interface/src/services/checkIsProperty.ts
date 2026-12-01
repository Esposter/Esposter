import type { InterfaceClipProperty } from "#src/models/InterfaceClipProperty";

import { INTERFACE_CLIP_PROPERTY_NAMES } from "#src/services/constants";

export const checkIsProperty = (property: string): property is InterfaceClipProperty =>
  INTERFACE_CLIP_PROPERTY_NAMES.includes(property);

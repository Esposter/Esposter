import type { ScreenKind } from "#src/models/screen/ScreenKind";
import type { TitledScreenKind } from "#src/models/screen/TitledScreenKind";

import { ScreenKindGameTextKeyMap } from "#src/services/screen/ScreenKindGameTextKeyMap";

// Only menu and shortcut destinations have a title to show when their slot is missing.
export const checkIsTitledScreenKind = (screenKind: ScreenKind): screenKind is TitledScreenKind =>
  Object.hasOwn(ScreenKindGameTextKeyMap, screenKind);

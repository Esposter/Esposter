import type { ScreenKind } from "#src/models/screen/ScreenKind";
import type { ScreenKindOpenerMap } from "#src/services/screen/ScreenKindOpenerMap";

// The menu and shortcut destinations whose titles the menu host supplies.
export type TitledScreenKind = Exclude<ScreenKind, keyof typeof ScreenKindOpenerMap | typeof ScreenKind.PaimonMenu>;

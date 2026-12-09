import type { UiStyle } from "#src/models/ui/UiStyle";
import type { ResolvedThemeMode } from "#src/services/ui/ResolvedThemeMode";

// A library theme: one design style in one mode, each registered with Vuetify 0 under this name
export type UiTheme = `${UiStyle}-${ResolvedThemeMode}`;

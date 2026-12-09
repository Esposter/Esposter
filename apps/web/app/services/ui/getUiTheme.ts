import type { UiStyle } from "#src/models/ui/UiStyle";
import type { UiTheme } from "#src/models/ui/UiTheme";
import type { ResolvedThemeMode } from "#src/services/ui/ResolvedThemeMode";

// The library theme a style and a mode select: one Vuetify 0 theme is registered under this name for each pair
export const getUiTheme = (uiStyle: UiStyle, themeMode: ResolvedThemeMode): UiTheme => `${uiStyle}-${themeMode}`;

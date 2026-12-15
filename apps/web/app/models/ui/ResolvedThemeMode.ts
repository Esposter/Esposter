import { ThemeMode } from "#src/models/ui/ThemeMode";

// A mode once the system preference is resolved, which is what a palette and a theme are keyed by
export const ResolvedThemeMode = { Dark: ThemeMode.Dark, Light: ThemeMode.Light } as const;
export type ResolvedThemeMode = (typeof ResolvedThemeMode)[keyof typeof ResolvedThemeMode];

export const ResolvedThemeModes = Object.values(ResolvedThemeMode);

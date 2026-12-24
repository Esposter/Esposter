import type { UiStyle } from "#src/models/ui/UiStyle";

import { DEFAULT_UI_STYLE } from "#configuration/constants";
import { uiStyleSchema } from "#src/models/ui/UiStyle";
import { THEME_COOKIE_OPTIONS, UI_STYLE_COOKIE_NAME } from "#src/services/ui/constants";

// The reader's design style. A cookie, as the theme is, so the first response already renders it and a reader signed
// Out has one too; a value no style answers to any more, or one written by hand, reads as the default
export const useUiStyleStore = defineStore("ui/style", () => {
  const uiStyle = useCookie<UiStyle>(UI_STYLE_COOKIE_NAME, {
    ...THEME_COOKIE_OPTIONS,
    decode: (value) => uiStyleSchema.safeParse(value).data ?? DEFAULT_UI_STYLE,
    default: () => DEFAULT_UI_STYLE,
  });
  return { uiStyle };
});

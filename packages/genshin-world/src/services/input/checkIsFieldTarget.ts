import { FIELD_SELECTOR } from "genshin-engine";

// The browser also knows when an element inherits editability or accepts plain text only.
export const checkIsFieldTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement && (target.isContentEditable || target.matches(FIELD_SELECTOR));

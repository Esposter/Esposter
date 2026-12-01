import { SKIN_TONE_MODIFIERS, VARIATION_SELECTOR } from "#src/services/message/emoji/constants";

// `characterEmojiMap` is built and queried on this key, so one emoji has exactly one identity however it arrived:
// A toned pick (👋🏽), an unqualified legacy glyph (❤) and the dataset's own form (❤️) all collapse onto it
export const getEmojiCharacterKey = (character: string) =>
  // oxlint-disable-next-line typescript/no-misused-spread -- runtime: code points are exactly the unit being filtered
  [...character]
    .filter((codePoint) => codePoint !== VARIATION_SELECTOR && !SKIN_TONE_MODIFIERS.has(codePoint))
    .join("");

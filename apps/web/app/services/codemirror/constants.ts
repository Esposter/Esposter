import { LanguageDescription } from "@codemirror/language";
import { languages } from "@codemirror/language-data";

// `@codemirror/language-data` ships no Vue entry, so the one the app needs most is appended here
export const EXTENDED_LANGUAGES = [
  ...languages,
  LanguageDescription.of({
    extensions: ["vue"],
    load: async () => {
      // LanguageDescription.load is codemirror's lazy-loader contract.
      /* oxlint-disable-next-line selector-ban/no-restricted-syntax -- exception: the grammar loads when a .vue file
         first opens */
      const { vue } = await import("@codemirror/lang-vue");
      return vue();
    },
    name: "Vue",
  }),
];

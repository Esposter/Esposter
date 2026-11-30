import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { TEST_FILE_PATTERNS } from "#src/services/oxlint/selectorBan/constants";

// A list of numbers read out of one string is `parseNumbers`'s, in the scripts package where it lives: `Number`
// Reads an empty or non-numeric entry as 0 or NaN with no error, which is how a size with no separator read as a zero
// Side. The selector matches the split whatever its separator, since a separator held in a constant is the same
// Mistake. A test builds its expectations with `Number` and is exempt
export const RESTRICTED_NUMBER_LIST_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "Use `parseNumbers(value, name, count?)` for a list of numbers — `split(...).map(Number)` reads an empty or non-numeric entry as 0 or NaN without an error. See the cli skill.",
      selector:
        "CallExpression[callee.property.name='map'][arguments.0.name='Number'][callee.object.callee.property.name='split']",
    },
  ],
  excludeFiles: TEST_FILE_PATTERNS,
  files: ["**/scripts/**/*.ts"],
};

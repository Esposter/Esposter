import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { TEST_FILE_PATTERNS, VUE_PACKAGES } from "#src/services/oxlint/selectorBan/constants";

// A component compiled without a virtual DOM has no instance proxy, so a test that emits from a child's `vm`, awaits
// The tick through it or reads state the component never exposed has nothing to read there, and the same test fails the
// Day that component converts. Clicking the child's own element, reading the rendered DOM and awaiting `nextTick`
// Each run in both modes. State a component exposes on purpose is read through `vm` under a disable directive that says
// So, which is also the list of what a component exposes.
export const RESTRICTED_WRAPPER_INSTANCE_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "A mounted component's instance proxy is banned in a test — click the child's own element, read the rendered DOM, or await `nextTick`, which run in both rendering modes. State the component exposes on purpose is read with a disable directive saying so. See the testing skill.",
      selector: "MemberExpression[property.name='vm']",
    },
  ],
  files: TEST_FILE_PATTERNS.map((pattern) => `${VUE_PACKAGES}/${pattern}`),
};

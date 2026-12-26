import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { TEST_FILE_PATTERNS, VUE_PACKAGES } from "#src/services/oxlint/selectorBan/constants";

// A wrapper can see setup state that a parent cannot. Check the public API through a parent ref.
// Component lookups walk a VNode tree that Vapor children do not supply.
export const RESTRICTED_WRAPPER_INSTANCE_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "Drive the DOM or await nextTick. Test defineExpose through a parent ref, since wrapper.vm also sees private state. See the testing skill.",
      selector: "MemberExpression[property.name='vm']",
    },
    {
      message:
        "Component lookups depend on virtual DOM children. Check rendered elements, listen for events or use a parent ref for an exposed API. See the testing skill.",
      selector: "CallExpression[callee.property.name=/^(findComponent|findAllComponents|getComponent)$/]",
    },
  ],
  files: TEST_FILE_PATTERNS.map((pattern) => `${VUE_PACKAGES}/${pattern}`),
};

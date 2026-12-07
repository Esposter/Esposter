import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { VUE_PACKAGES } from "#src/services/oxlint/selectorBan/constants";

// A component compiled without a virtual DOM has no instance object, and Vue returns null from this getter there on
// Purpose, so what a composable captures from it registers nothing in such a component. The scope and a mounted flag
// Are the same in both modes and cover every use the app had: a hook registers in the setup frame, and what continues
// After an await runs in a captured scope. The attributes API reads a parent's attributes.
export const RESTRICTED_INSTANCE_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "`getCurrentInstance` is banned — register the hook in the setup frame (`useIsMounted`), tear down through a captured scope (`getCurrentScope`, then `scope.run`), and read attributes with `useAttrs`. See the vue-composable-patterns skill.",
      selector: "CallExpression[callee.name='getCurrentInstance']",
    },
  ],
  files: [`${VUE_PACKAGES}/**/*.ts`, `${VUE_PACKAGES}/**/*.vue`],
};

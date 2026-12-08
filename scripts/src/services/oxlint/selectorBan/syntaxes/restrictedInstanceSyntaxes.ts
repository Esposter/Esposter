// @TODO: no upstream issue — oxc-project/oxc: no-restricted-globals and no-restricted-properties take no per-folder additions (oxc#20881 asks it of no-restricted-imports); this scoped ban becomes a native entry once they do
import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { VUE_PACKAGES } from "#src/services/oxlint/selectorBan/constants";

// A component compiled without a virtual DOM has no instance object, so Vue returns null from this getter by design.
// What a composable captures from it therefore registers nothing in such a component.
// The scope and a mounted flag are the same in both modes, and they cover every use the app had.
// A hook registers in the setup frame, and what continues after an await runs in a captured scope.
// The attributes API reads a parent's attributes.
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

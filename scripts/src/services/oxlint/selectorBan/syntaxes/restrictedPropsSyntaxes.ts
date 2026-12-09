import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

// A component binds the props its script reads by destructuring them, so each read is visible at the top of the script.
// A binding that takes the whole props object, from `defineProps` or from `withDefaults` around it, is the shape the
// Props page does not allow. The one whole-object forward a native group needs takes a `limit` directive naming it.
const DEFINE_PROPS_CALL = "/^(defineProps|withDefaults)$/";

export const RESTRICTED_PROPS_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "Destructure the props the script reads — `const { title } = defineProps<Props>()` — or leave `defineProps<Props>()` unbound when only the template reads them. A whole props object bound to a name takes a disable directive naming the pass-through. See the vue skill's props page.",
      selector: `VariableDeclarator[id.type='Identifier'][init.callee.name=${DEFINE_PROPS_CALL}]`,
    },
  ],
  files: ["**/*.vue"],
};

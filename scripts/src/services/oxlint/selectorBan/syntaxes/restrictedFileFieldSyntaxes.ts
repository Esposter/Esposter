import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

// A field that takes a pick into a write draws that write's pending state, since the pick is accepted as the upload
// Starts. A field whose pick only sets a draft (`v-model`) writes nothing, so it binds no pending state
export const RESTRICTED_FILE_FIELD_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "A file field that takes a pick through `@update:model-value` binds `is-pending` to the write it starts, so a pick is refused while the upload is out — see the ui-library skill's buttons page.",
      selector:
        "VElement[rawName='UiFileField'] > VStartTag:has(VAttribute[key.argument.name='update:model-value']):not(:has(VAttribute[key.argument.name='is-pending']))",
    },
  ],
  files: [],
  isTemplate: true,
};

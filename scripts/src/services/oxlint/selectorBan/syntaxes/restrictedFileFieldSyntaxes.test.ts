import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_FILE_FIELD_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedFileFieldSyntaxes";
import { describe } from "vitest";

describe("restrictedFileFieldSyntaxes", () => {
  setupSelectorBanSuite({
    entries: RESTRICTED_FILE_FIELD_SYNTAXES.bans,
    fixtures: [
      {
        filePath: "pickWrite.vue",
        name: "pickWrite",
        source:
          '<template>\n  <UiFileField :model-value="[]" label="Upload" @update:model-value="upload" />\n</template>',
        violations: 1,
      },
      {
        filePath: "pickWritePending.vue",
        name: "pickWritePending",
        source:
          '<template>\n  <UiFileField :is-pending="isPending" :model-value="[]" label="Upload" @update:model-value="upload" />\n</template>',
        violations: 0,
      },
      // A draft the pick only sets writes nothing, so there is no write to be pending
      {
        filePath: "draftPick.vue",
        name: "draftPick",
        source: '<template>\n  <UiFileField v-model="files" label="Image" />\n</template>',
        violations: 0,
      },
    ],
  });
});

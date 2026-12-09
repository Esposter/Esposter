import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_PROPS_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedPropsSyntaxes";
import { describe } from "vitest";

describe("restrictedPropsSyntaxes", () => {
  setupSelectorBanSuite({
    entries: RESTRICTED_PROPS_SYNTAXES.bans,
    fixtures: [
      {
        filePath: "AssignedProps.vue",
        name: "assignedProps",
        source: '<script setup lang="ts">\nconst props = defineProps<Props>();\n</script>',
        violations: 1,
      },
      {
        filePath: "AssignedWithDefaults.vue",
        name: "assignedWithDefaults",
        source: '<script setup lang="ts">\nconst props = withDefaults(defineProps<Props>(), { a: 1 });\n</script>',
        violations: 1,
      },
      {
        filePath: "DestructuredProps.vue",
        name: "destructuredProps",
        source: '<script setup lang="ts">\nconst { title } = defineProps<Props>();\n</script>',
        violations: 0,
      },
      {
        filePath: "UnboundProps.vue",
        name: "unboundProps",
        source: '<script setup lang="ts">\ndefineProps<Props>();\n</script>',
        violations: 0,
      },
      {
        filePath: "ForwardedProps.vue",
        name: "forwardedProps",
        source:
          '<script setup lang="ts">\n// oxlint-disable-next-line selector-ban/no-restricted-syntax -- limit: the whole object is spread onto a native group\nconst props = defineProps<Props>();\n</script>',
        violations: 0,
      },
    ],
  });
});

import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_LISTENER_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedListenerSyntaxes";
import { describe } from "vitest";

describe("restrictedListenerSyntaxes", () => {
  setupSelectorBanSuite({
    entries: RESTRICTED_LISTENER_SYNTAXES.bans,
    fixtures: [
      {
        filePath: "app/components/blockListener.vue",
        name: "blockListener",
        source:
          '<script setup lang="ts">\nusePhaserListener("useItem", () => {\n  isVisible.value = true;\n});\n</script>',
        violations: 1,
      },
      {
        filePath: "app/components/expressionListener.vue",
        name: "expressionListener",
        source: '<script setup lang="ts">\nusePhaserListener("useItem", () => (isVisible.value = true));\n</script>',
        violations: 1,
      },
      {
        filePath: "app/services/busOn.ts",
        name: "busOn",
        source: 'phaserEventEmitter.on("levelUp", () => {\n  isVisible.value = true;\n});',
        violations: 2,
      },
      {
        filePath: "app/services/dungeons/rawOn.ts",
        name: "rawOn",
        source: 'phaserEventEmitter.on("levelUp", listener);\nphaserEventEmitter.off("levelUp", listener);',
        violations: 2,
      },
      {
        filePath: "app/services/dungeons/rawOnce.ts",
        name: "rawOnce",
        source: 'phaserEventEmitter.once("levelUpComplete", listener);',
        violations: 0,
      },
      {
        filePath: "app/services/phaser/createPhaserSubscriptions.ts",
        name: "subscriptionHelper",
        source: 'phaserEventEmitter.on("levelUp", listener);\nphaserEventEmitter.off("levelUp", listener);',
        violations: 0,
      },
      {
        filePath: "app/components/commandListener.vue",
        name: "commandListener",
        source:
          '<script setup lang="ts">\nusePhaserListener("playerTeleport", (position) => {\n  onNextTick(() => {\n    frame.value = 1;\n  });\n});\n</script>',
        violations: 0,
      },
      {
        filePath: "app/components/actionListener.vue",
        name: "actionListener",
        source: '<script setup lang="ts">\nusePhaserListener("useItem", () => {\n  showMessages();\n});\n</script>',
        violations: 0,
      },
      {
        filePath: "app/components/watcher.vue",
        name: "watcher",
        source: '<script setup lang="ts">\nwatch(source, () => {\n  isVisible.value = true;\n});\n</script>',
        violations: 0,
      },
      {
        filePath: "app/services/dungeons/rawEmit.ts",
        name: "rawEmit",
        source: 'phaserEventEmitter.emit("levelUpComplete");',
        violations: 1,
      },
      {
        filePath: "app/services/phaser/sendPhaserCommand.ts",
        name: "commandHelper",
        source: 'phaserEventEmitter.emit("levelUpComplete");',
        violations: 0,
      },
    ],
  });
});

import type { SubCommandsDef } from "citty";

import { IMAGE_STUDIO_PRODUCT_DIRECTORY, ORT_WASM_SPECIFIER } from "#src/services/imageStudio/constants";
import { stageImageStudioRuntime } from "#src/services/imageStudio/stageImageStudioRuntime";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { defineCommand } from "citty";
import { createRequire } from "node:module";
import { join } from "node:path";

export const runtimeCommand: SubCommandsDef[string] = defineCommand({
  meta: {
    description: "Stage the installed ONNX Runtime Web wasm, cut into the parts the page joins, for publishing",
    name: "runtime",
  },
  async run() {
    // Resolved from the web app, whose installed copy is the one its bundled glue matches
    const webRequire = createRequire(join(REPOSITORY_ROOT, "apps", "web", "package.json"));
    await stageImageStudioRuntime(webRequire.resolve(ORT_WASM_SPECIFIER), IMAGE_STUDIO_PRODUCT_DIRECTORY);
  },
});

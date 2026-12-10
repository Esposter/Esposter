import type { TresRendererSetupContext } from "@tresjs/core";

import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { unref } from "vue";

// The renderer a TresJS canvas is handed, built on the canvas it set up. The context holds that canvas as a ref
export const createTresRenderer = (context: TresRendererSetupContext) => createSceneRenderer(unref(context.canvas));

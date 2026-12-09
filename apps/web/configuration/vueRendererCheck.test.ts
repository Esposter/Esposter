import { readRendererCheckFailure } from "#configuration/vueRendererCheck";
import { describe, expect, test } from "vitest";

describe(readRendererCheckFailure, () => {
  const RUNTIME_CORE_ID = "node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js";
  const RUNTIME_VAPOR_ID = "node_modules/@vue/runtime-vapor/dist/runtime-vapor.esm-bundler.js";
  // A client chunk that keeps the renderer: its export survives and its declaration is rendered
  const VDOM_BUNDLE = {
    "index.js": {
      modules: {
        [RUNTIME_CORE_ID]: { code: "function baseCreateRenderer(options) {}", renderedExports: ["createRenderer"] },
      },
      type: "chunk",
    },
  };
  // A Vapor-only client chunk: the renderer's name survives only in a comment the bundler kept with another function
  const VAPOR_BUNDLE = {
    "index.js": {
      modules: {
        [RUNTIME_VAPOR_ID]: {
          code: "/** It is called when a renderer is created, in `baseCreateRenderer`. */\nfunction template() {}",
          renderedExports: ["createVaporApp"],
        },
      },
      type: "chunk",
    },
    "style.css": { type: "asset" },
  };

  test("the bundle check fails on a build that still renders the renderer", () => {
    expect.hasAssertions();

    expect(readRendererCheckFailure("vapor-only", VDOM_BUNDLE)).toContain(RUNTIME_CORE_ID);
  });

  test("the bundle check passes on a Vapor-only build", () => {
    expect.hasAssertions();

    expect(readRendererCheckFailure("vapor-only", VAPOR_BUNDLE)).toBeUndefined();
  });

  test("an interop build is allowed the renderer", () => {
    expect.hasAssertions();

    expect(readRendererCheckFailure("interop", VDOM_BUNDLE)).toBeUndefined();
  });
});

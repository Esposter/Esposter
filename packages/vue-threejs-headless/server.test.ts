import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

// Plain Node, not Vitest: the child imports the package by its own name, so the `node` export condition resolves its
// server build, the one a Node server renders. It runs from the package folder, where that name resolves to this package
const PACKAGE_DIRECTORY = join(import.meta.dirname);
const RENDER_SCRIPT = `
const { SceneCanvas } = await import("vue-threejs-headless");
const { createSSRApp, h } = await import("vue");
const { renderToString } = await import("vue/server-renderer");
process.stdout.write(await renderToString(createSSRApp({ render: () => h(SceneCanvas) })));
`;

describe("SceneCanvas server build", () => {
  test("plain Node renders the package's canvas host to a string", () => {
    expect.hasAssertions();

    const markup = execFileSync(process.execPath, ["--input-type=module", "--eval", RENDER_SCRIPT], {
      cwd: PACKAGE_DIRECTORY,
      encoding: "utf8",
    });

    expect(markup).toBe(
      '<div class="scene-canvas" style="position:relative;"><canvas style="height:100%;inset:0;position:absolute;width:100%;"></canvas><!----></div>',
    );
  });
});

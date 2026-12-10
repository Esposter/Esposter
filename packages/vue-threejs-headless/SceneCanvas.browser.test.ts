import type { VaporComponent } from "vue";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import { afterEach, describe, expect, test, vi } from "vitest";
import { createSSRApp, createVaporSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
// The server build, which the `node` export condition resolves for Node, is read here as a file, since the browser
// cannot take that condition
import { SceneCanvas as ServerSceneCanvas } from "./dist/server/index.js";

// The server build's canvas host is the markup a Vapor client build hydrates. A mismatch between the two is a warning
// Vue logs, and the one this test refuses; the canvas element the server sent is the one the client keeps
describe("SceneCanvas server build", () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  test("the Vapor client build hydrates the server build's canvas host with no mismatch", async () => {
    expect.hasAssertions();

    const markup = await renderToString(createSSRApp({ render: () => h(ServerSceneCanvas) }));
    const container = document.createElement("div");
    container.innerHTML = markup;
    document.body.append(container);
    const serverCanvas = container.querySelector("canvas");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    // The SFC is typed as a virtual-DOM component, and the Vapor client build compiles it as the Vapor one it is at run time
    const VaporSceneCanvas = SceneCanvas as unknown as VaporComponent;

    createVaporSSRApp(VaporSceneCanvas).mount(container);

    expect(warn).not.toHaveBeenCalled();
    expect(container.querySelector("canvas")).toBe(serverCanvas);
  });
});

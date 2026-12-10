import type { VaporComponent } from "vue";

import GameButton from "#src/components/GameButton/Index.vue";
import { GameButtonKind } from "#src/models/GameButtonKind";
import { afterEach, describe, expect, test, vi } from "vitest";
import { createSSRApp, createVaporSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
// The server build, which the `node` export condition resolves for Node and the SSR render, is read here as a file
// Because the browser cannot take that condition
import { GameButton as ServerGameButton } from "../../../dist/server/index.js";

// The server build's markup is the one a Vapor client build hydrates: the page the server sent is mounted over, and a
// mismatch between the two is a warning Vue logs and the one this test refuses
describe("GameButton server build", () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  test("the Vapor client build hydrates the server build's markup with no mismatch", async () => {
    expect.hasAssertions();

    const props = { kind: GameButtonKind.Disc, tip: "" };
    const markup = await renderToString(createSSRApp({ render: () => h(ServerGameButton, props) }));
    const container = document.createElement("div");
    container.innerHTML = markup;
    document.body.append(container);
    const serverButton = container.querySelector("button");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    // The SFC is typed as a virtual-DOM component, and the Vapor client build compiles it as the Vapor one it is at run time
    const VaporGameButton = GameButton as unknown as VaporComponent;

    createVaporSSRApp(VaporGameButton, props).mount(container);

    expect(warn).not.toHaveBeenCalled();
    expect(container.querySelector("button")).toBe(serverButton);
  });
});
